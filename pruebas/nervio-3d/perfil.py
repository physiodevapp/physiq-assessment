import sys, json, numpy as np
sys.path.insert(0,'.')
from leer import cargar
p=cargar(sys.argv[1]); d=json.load(open('dibujado.json')); L=np.array(d['linea'])
def media(V):
    C=V.copy()
    for _ in range(4): C=np.array([V[np.linalg.norm(V-c,axis=1)<0.005].mean(0) for c in C])
    return C
Cc=media(p['nervio_peroneo_comun'][0])
Cr=np.vstack([Cc]+[media(p[k][0])[p[k][0][:,1]>-0.15] for k in ('nervio_peroneo_superficial','nervio_peroneo_profundo')])
y_art=json.load(open(sys.argv[2]))['condilo_tibial_lateral'][1]
for i in range(0,len(L),8):
    a=L[i]; dc=np.linalg.norm(Cc-a,axis=1); dr=np.linalg.norm(Cr-a,axis=1); j=dr.argmin()
    print(f"{(a[1]-y_art)*100:+5.1f} cm  común {dc.min()*1000:5.1f}  con ramas {dr.min()*1000:5.1f}  Δ(x,y,z) mm {((Cr[j]-a)*1000).round(0)}")
z=L[:,1]<=d['y_cabeza']+0.008
dr=np.array([np.linalg.norm(Cr-a,axis=1).min() for a in L])
print('Peroné con ramas: media %.1f máx %.1f'%(dr[z].mean()*1000, dr[z].max()*1000))
json.dump({'real':Cc[::3].round(5).tolist(),'ramas':Cr[len(Cc):][::3].round(5).tolist(),'dist_mm':(dr*1000).round(1).tolist()},open('medidas.json','w'))
