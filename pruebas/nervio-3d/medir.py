# Compara la línea dibujada con la línea media del nervio real. Criterio fijado antes de medir:
# cuello/cabeza del peroné (muestras por debajo de la cabeza del peroné): máximo < 5 mm; resto: máximo < 10 mm.
import sys, json, numpy as np
sys.path.insert(0, '.')
from leer import cargar
p = cargar(sys.argv[1]); d = json.load(open('dibujado.json'))
V = p['nervio_peroneo_comun'][0]
C = V.copy()
for _ in range(4):  # contracción a la línea media: media de los vértices reales a menos de 5 mm
    C = np.array([V[np.linalg.norm(V-c, axis=1) < 0.005].mean(0) for c in C])
L = np.array(d['linea'])
def dist(A, B): return np.array([np.linalg.norm(B-a, axis=1).min() for a in A])
dL = dist(L, C)
zona = L[:,1] <= d['y_cabeza'] + 0.008   # desde 8 mm por encima del centro de la cabeza
def res(x): return f"media {x.mean()*1000:.1f} mm · máx {x.max()*1000:.1f} mm"
print('Peroné  ', res(dL[zona]), '→', 'PASA' if dL[zona].max() < 0.005 else 'NO PASA')
print('Resto   ', res(dL[~zona]), '→', 'PASA' if dL[~zona].max() < 0.010 else 'NO PASA')
# dónde está lo peor del resto, por altura respecto a la interlínea
y_art = json.load(open(sys.argv[2]))['condilo_tibial_lateral'][1]
for lo, hi in ((0.05, 0.08), (0.02, 0.05), (-0.01, 0.02), (-0.03, -0.01), (-0.06, -0.03)):
    m = (L[:,1]-y_art > lo) & (L[:,1]-y_art <= hi)
    if m.any(): print(f"  {lo*100:+.0f}…{hi*100:+.0f} cm de la interlínea: {res(dL[m])}")
top = C[C[:,1].argmax()]; bot = C[C[:,1].argmin()]
print('Inicio real (división del ciático) vs mío:', (top*1000).round(0), (L[0]*1000).round(0), f'→ {np.linalg.norm(top-L[0])*1000:.0f} mm, {(top[1]-L[0][1])*1000:.0f} mm de altura')
print('Final real vs mío:', f'{np.linalg.norm(bot-L[-1])*1000:.0f} mm')
json.dump({'real_media': C[::3].round(5).tolist(), 'dist_mm': (dL*1000).round(1).tolist()}, open('medidas.json','w'))
