import json, struct, sys, numpy as np
def quat_mat(q):
    x,y,z,w=q
    return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
def local(n):
    M=np.eye(4)
    if 'matrix' in n: return np.array(n['matrix']).reshape(4,4).T
    S=np.diag(n.get('scale',[1,1,1])+[1]) if 'scale' in n else np.eye(4)
    R=np.eye(4); 
    if 'rotation' in n: R[:3,:3]=quat_mat(n['rotation'])
    T=np.eye(4); T[:3,3]=n.get('translation',[0,0,0])
    return T@R@S
def cargar(ruta):
    b=open(ruta,'rb').read(); jl=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+jl])
    off=20+jl; bl=struct.unpack('<I',b[off:off+4])[0]; bin_=b[off+8:off+8+bl]
    def acc(i):
        a=j['accessors'][i]; bv=j['bufferViews'][a['bufferView']]
        dt={5126:np.float32,5125:np.uint32,5123:np.uint16,5121:np.uint8}[a['componentType']]
        nc={'SCALAR':1,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']]
        o=bv.get('byteOffset',0)+a.get('byteOffset',0)
        return np.frombuffer(bin_,dt,a['count']*nc,o).reshape(a['count'],nc)
    world={}
    def walk(i,P):
        W=P@local(j['nodes'][i]); world[i]=W
        for c in j['nodes'][i].get('children',[]): walk(c,W)
    for r in j['scenes'][j.get('scene',0)]['nodes']: walk(r,np.eye(4))
    piezas={}
    for i,n in enumerate(j['nodes']):
        if 'mesh' not in n: continue
        p=j['meshes'][n['mesh']]['primitives'][0]
        v=acc(p['attributes']['POSITION']).astype(float)
        if 'skin' not in n:
            W=world[i]; v=v@W[:3,:3].T+W[:3,3]
        piezas[n['name']]=(v, acc(p['indices']).reshape(-1,3) if 'indices' in p else None)
    return piezas
