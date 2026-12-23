# ============================================================
# PhysiQ-Assessment · TOOLS/ARTEFACTO-ENTRENA.PY
# Copia de prueba de Entrena (con su visor 3D) para publicarla como artefacto privado de claude.ai y
# probarla en el móvil cuando no hay vista previa de Cloudflare (p. ej., la cuenta de GitHub bloqueada,
# 2026-11-29). No la carga la app ni se despliega.
#
#   python3 tools/artefacto-entrena.py <carpeta de salida>
#
# Escribe en <carpeta>: entrena.html y los módulos que importa (siguiendo los import), los datos del
# modelo y <carpeta>/mapa.json (la lista para el campo `files` de la herramienta Artifact, con `root` =
# <carpeta> y `file_path` = <carpeta>/entrena.html). Dos cambios solo en la copia, porque claude.ai no
# sirve .glb ni deja leer datos «data:»:
#   1. El modelo va como texto en base64 (modelos/rodilla-glb.txt) y data/modelo3d.js apunta a él.
#   2. entrena-3d.js lo descarga como texto y se lo pasa a GLTFLoader.parse() (con el decodificador meshopt) en vez de loadAsync().
# El repositorio no cambia. Si una de las dos sustituciones deja de encontrar su texto, el script falla:
# revisa la línea en entrena-3d.js o data/modelo3d.js y actualiza el script.
# ============================================================

import base64, json, os, re, shutil, sys

REPO = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
SALIDA = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else sys.exit('Uso: python3 tools/artefacto-entrena.py <carpeta>')
EXTRA = ['entrena.html', 'vendor/kinatomia/entrena-3d.css', 'vendor/kinatomia/LICENSE', 'vendor/kinatomia/VERSION.json', 'vendor/kinatomia/lib/vendor/three/LICENSE', 'entrena.svg', 'entrena.webmanifest', 'icons/entrena-192.png',
         'vendor/kinatomia/modelos/rodilla-puntos.json', 'vendor/kinatomia/modelos/rodilla-inserciones.json', 'vendor/kinatomia/modelos/rodilla-pliegue.json', 'vendor/kinatomia/modelos/rodilla-cruzados.json', 'vendor/kinatomia/modelos/rodilla-colateral.json', 'vendor/kinatomia/modelos/rodilla-meniscos.json', 'vendor/kinatomia/modelos/LICENCIA.txt']
VISOR = os.path.join(SALIDA, 'vendor', 'kinatomia')   # el visor 3D, copia fijada de kinatomia
IMPORT = re.compile(r"""(?:from|import)\s*\(?\s*['"](\.[^'"]+)['"]""")

def modulos(inicio):
    vistos, pila = set(), list(inicio)
    while pila:
        f = os.path.normpath(pila.pop())
        if f in vistos: continue
        vistos.add(f)
        for m in IMPORT.findall(open(os.path.join(REPO, f), encoding='utf-8').read()):
            pila.append(os.path.join(os.path.dirname(f), m))
    return vistos

def sustituir(ruta, viejo, nuevo):
    s = open(ruta, encoding='utf-8').read()
    if viejo not in s: sys.exit(f'No encuentro «{viejo}» en {ruta}: actualiza tools/artefacto-entrena.py')
    open(ruta, 'w', encoding='utf-8').write(s.replace(viejo, nuevo))

shutil.rmtree(SALIDA, ignore_errors=True)
for f in sorted(modulos(['entrena.js']) | set(EXTRA)):
    destino = os.path.join(SALIDA, f)
    os.makedirs(os.path.dirname(destino), exist_ok=True)
    shutil.copy(os.path.join(REPO, f), destino)
with open(os.path.join(VISOR, 'modelos', 'rodilla-glb.txt'), 'w') as t:
    t.write(base64.b64encode(open(os.path.join(REPO, 'vendor', 'kinatomia', 'modelos', 'rodilla.glb'), 'rb').read()).decode())
sustituir(os.path.join(VISOR, 'data', 'modelo3d.js'), 'modelos/rodilla.glb', 'modelos/rodilla-glb.txt')
sustituir(os.path.join(VISOR, 'entrena-3d.js'), 'cargador().loadAsync(ruta(M.archivo))',
          "fetch(ruta(M.archivo)).then(r => { if (!r.ok) throw new Error('modelo ' + r.status); return r.text(); })"
          ".then(t => { const b = Uint8Array.from(atob(t.trim()), c => c.charCodeAt(0)); "
          "return new Promise((ok, ko) => cargador().parse(b.buffer, '', ok, ko)); })")
mapa = {}
for raiz, _, archivos in os.walk(SALIDA):
    for a in archivos:
        r = os.path.relpath(os.path.join(raiz, a), SALIDA).replace(os.sep, '/')
        if r not in ('entrena.html', 'mapa.json'): mapa[r] = r
json.dump(mapa, open(os.path.join(SALIDA, 'mapa.json'), 'w'), indent=1, sort_keys=True)
total = sum(os.path.getsize(os.path.join(SALIDA, r)) for r in mapa)
print(f'{len(mapa)} archivos ({total / 1e6:.1f} MB) en {SALIDA}; lista para `files` en {SALIDA}/mapa.json')
