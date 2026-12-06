# Opción A: recorrido del nervio peroneo común SOLO desde huesos, bíceps y puntos óseos. No lee ninguna pieza 'nervio_*'.
import sys, json, numpy as np
sys.path.insert(0, '.')
from leer import cargar
p = cargar(sys.argv[1]); pts = json.load(open(sys.argv[2]))
fem, per = p['femur'][0], p['perone'][0]
bic = np.vstack([p['biceps_largo'][0], p['biceps_corto'][0]])
LAT, POST, ANT = np.array([-1,0,0.]), np.array([0,0,-1.]), np.array([0,0,1.])
def corte(v, y, h=0.003): return v[np.abs(v[:,1]-y) < h]
def borde(s, d): c = s.mean(0); return c, max((s-c)@d)
cab, cue = np.array(pts['cabeza_perone']), np.array(pts['cuello_perone'])
y_art = pts['condilo_tibial_lateral'][1]
# P0: división del ciático, por mi conocimiento ~7 cm sobre la interlínea, detrás del fémur ~1,5 cm, centrado en el fémur
y0 = y_art + 0.07; s = corte(fem, y0); c, r = borde(s, POST)
P = [np.array([c[0], y0, c[2] - r - 0.015])]
# P1, P2: pegado al borde medial del bíceps (medial = +x), a la profundidad media del bíceps
for y in (y_art + 0.035, y_art + 0.005):
    s = corte(bic, y); xm = s[:,0].max(); cerca = s[s[:,0] > xm - 0.006]
    P.append(np.array([xm + 0.002, y, cerca[:,2].mean()]))
# P3..P6: alrededor del peroné (cabeza posterior, cuello posterolateral, lateral, anterolateral), 3 mm por fuera del hueso
def alrededor(y, ang):  # ang 0 = posterior, 90 = lateral, 180 = anterior
    s = corte(per, y); c = s.mean(0); a = np.radians(ang)
    d = np.cos(a)*POST + np.sin(a)*LAT
    return c + d*(max((s-c)@d) + 0.003) * np.array([1,0,1]) + np.array([0, 0, 0])
for y, ang in ((cab[1], 20), (cue[1]+0.004, 55), (cue[1], 90), (cue[1]-0.006, 125)):
    q = alrededor(y, ang); q[1] = y; P.append(q)
P = np.array(P)
# Catmull-Rom centrípeta, muestras cada ~1 mm
def cr(P, paso=0.001):
    Q = np.vstack([2*P[0]-P[1], P, 2*P[-1]-P[-2]]); out = []
    for i in range(1, len(Q)-2):
        p0,p1,p2,p3 = Q[i-1:i+3]
        t0=0; t1=t0+np.linalg.norm(p1-p0)**.5; t2=t1+np.linalg.norm(p2-p1)**.5; t3=t2+np.linalg.norm(p3-p2)**.5
        n = max(2, int(np.linalg.norm(p2-p1)/paso))
        for t in np.linspace(t1, t2, n, endpoint=False):
            A1=(t1-t)/(t1-t0)*p0+(t-t0)/(t1-t0)*p1; A2=(t2-t)/(t2-t1)*p1+(t-t1)/(t2-t1)*p2; A3=(t3-t)/(t3-t2)*p2+(t-t2)/(t3-t2)*p3
            B1=(t2-t)/(t2-t0)*A1+(t-t0)/(t2-t0)*A2; B2=(t3-t)/(t3-t1)*A2+(t-t1)/(t3-t1)*A3
            out.append((t2-t)/(t2-t1)*B1+(t-t1)/(t2-t1)*B2)
    out.append(P[-1]); return np.array(out)
L = cr(P)
json.dump({'puntos_paso': P.round(5).tolist(), 'linea': L.round(5).tolist(), 'radio': 0.002,
           'y_cabeza': cab[1]}, open('dibujado.json', 'w'))
print(P.round(4)); print(len(L), 'muestras; longitud', round(float(np.linalg.norm(np.diff(L,axis=0),axis=1).sum())*1000), 'mm')
