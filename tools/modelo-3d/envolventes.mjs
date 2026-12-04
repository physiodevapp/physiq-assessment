// ============================================================
// PhysiQ-Assessment · TOOLS/MODELO-3D/ENVOLVENTES.MJS
// Formas intermedias (morph targets) de los tendones que se doblan en la flexión (piloto: semimembranoso;
// docs/entrena-3d.md, «Tendones que se doblan: trayectoria con envolventes»). Paso 7b2 de exportar.py, sobre el
// .glb sin comprimir (antes de comprimir.mjs). No lo carga la app.
//
//   node tools/modelo-3d/envolventes.mjs <entrada.glb> <salida.glb>
//
// Con la piel lineal, el peso de tibia del semimembranoso pasa de 0 a 1 en unos 10 mm (2–3,2 cm por debajo del
// eje), así que toda la flexión se concentra ahí y el tendón hace un codo y se aplasta (a 23–36°). Aquí el
// tramo libre del tendón, entre el final del vientre (con el fémur) y su apoyo en la tibia (con la tibia),
// sigue una línea media que se dobla de forma repartida: en el plano de la flexión, cada tramo de la línea de
// reposo gira θ·S(u) (u = 0 arriba, 1 abajo; S suave), y lo que falta para llegar donde la tibia lleva el
// extremo se reparte con S(u). Cada vértice guarda su nivel u (por altura) y su desplazamiento respecto a la
// línea, que gira con ella. Es el doblez de menor curvatura para ese ángulo, como el de un tendón apoyado en
// una polea (la envolvente de los modelos de OpenSim); la envolvente cilíndrica de Rajagopal 2016 no se copia
// porque sus huesos no son los nuestros (como con la rótula, bloque 0.5).
//
// Por cada ángulo de ANGULOS se guarda una forma: lo que hay que sumar al vértice en reposo para que, tras la
// piel lineal del visor (mismas matrices: lib/movimiento3d.js y las de entrena-3d.js), quede en la línea
// doblada. El visor mezcla las dos formas más cercanas según la flexión. Los pesos no cambian, así que en los
// tests (Lachman, cajones, rotación) el músculo sigue a la tibia como antes, con la forma de su flexión base.
// Las formas se llaman «flexion_<ángulo>» (extras.targetNames, que gltfpack conserva). Cuánto gira cada vértice
// con la tibia (S(u)) no se guarda: lo calcula el visor con el mismo tramo (gltfpack quita los atributos propios).
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const REPO = fileURLToPath(new URL('../../', import.meta.url));
export const ANGULOS = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 110, 120, 130, 140];
// Tramo libre de cada tendón: en data/modelo3d.js (envolventes), que el visor lee también para saber cuánto
// gira cada vértice con la tibia (lib/modelo3d.js, fraccionEnvolvente).
const { MODELOS_3D } = await import(REPO + 'data/modelo3d.js');
const { suave: S } = await import(REPO + 'lib/modelo3d.js');
export const TENDONES = MODELOS_3D.rodilla.envolventes;
export const PASO_LINEA = 5;   // mm entre puntos de la línea media de reposo

export async function calcular(glbBuffer) {
  await import(REPO + 'tests/dom-shim.mjs');
  const THREE = await import(REPO + 'lib/vendor/three/three.module.js');
  const { GLTFLoader } = await import(REPO + 'lib/vendor/three/addons/loaders/GLTFLoader.js');
  const { poseHuesos } = await import(REPO + 'lib/movimiento3d.js');
  const { MOVIMIENTOS_3D } = await import(REPO + 'data/movimientos3d.js');
  const PUNTOS = JSON.parse(readFileSync(REPO + 'modelos/rodilla-puntos.json', 'utf8'));
  const LISTA = MOVIMIENTOS_3D.rodilla, FLEX = LISTA.find(m => m.id === 'flexion');
  const b = glbBuffer, gltf = await new Promise((ok, ko) => new GLTFLoader().parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength), '', ok, ko));
  gltf.scene.updateMatrixWorld(true);
  const mallas = {}; gltf.scene.traverse(o => { if (o.isMesh) mallas[o.name] = o; });
  const ea = PUNTOS.epicondilo_femoral_lateral, eb = PUNTOS.epicondilo_femoral_medial;
  const PIVOTE = new THREE.Vector3((ea[0] + eb[0]) / 2, (ea[1] + eb[1]) / 2, (ea[2] + eb[2]) / 2);
  const EJE = new THREE.Vector3(eb[0] - ea[0], eb[1] - ea[1], eb[2] - ea[2]).normalize();
  const arriba = new THREE.Vector3(0, 1, 0), E1 = arriba.clone().addScaledVector(EJE, -arriba.dot(EJE)).normalize(), E2 = new THREE.Vector3().crossVectors(EJE, E1);
  // Matrices del visor (entrena-3d.js: matrizGiros, fraccionTibia, posarMovimiento)
  const matrizGiros = giros => { const m = new THREE.Matrix4();
    for (const g of giros || []) { if (g.desplazar) { m.premultiply(new THREE.Matrix4().makeTranslation(...g.desplazar)); continue; }
      const t = new THREE.Matrix4().makeTranslation(...g.pivote), r = new THREE.Matrix4().makeRotationAxis(new THREE.Vector3(...g.eje).normalize(), THREE.MathUtils.degToRad(g.grados));
      m.premultiply(t.multiply(r).multiply(new THREE.Matrix4().makeTranslation(-g.pivote[0], -g.pivote[1], -g.pivote[2]))); }
    return m; };
  const fraccion = (g, f) => { const q = new THREE.Quaternion().setFromRotationMatrix(g), d = PIVOTE.clone().applyMatrix4(g).sub(PIVOTE), qf = new THREE.Quaternion().slerp(q, f);
    return new THREE.Matrix4().makeTranslation(PIVOTE.x + f * d.x, PIVOTE.y + f * d.y, PIVOTE.z + f * d.z).multiply(new THREE.Matrix4().makeRotationFromQuaternion(qf)).multiply(new THREE.Matrix4().makeTranslation(-PIVOTE.x, -PIVOTE.y, -PIVOTE.z)); };
  const matrices = a => { const giros = poseHuesos(FLEX, a, PUNTOS, LISTA), gT = matrizGiros(giros.tibia);
    return { seg_femur: new THREE.Matrix4(), seg_tibia: gT, seg_rotula: matrizGiros(giros.rotula), seg_medio_25: fraccion(gT, .25), seg_medio_50: fraccion(gT, .5), seg_medio_75: fraccion(gT, .75) }; };
  // Giro de la tibia en el plano (E2, E1): rot2(v, a) gira −a alrededor de EJE; la flexión gira +θ alrededor
  // de EJE (comprobado abajo), así que en el plano es −θ.
  const q90 = new THREE.Quaternion().setFromRotationMatrix(matrices(90).seg_tibia);
  if (new THREE.Vector3(q90.x, q90.y, q90.z).normalize().dot(EJE) < 0.999) throw new Error('la flexión no gira alrededor del eje transepicondíleo');
  const rot2 = (v, a) => [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[0] * Math.sin(a) + v[1] * Math.cos(a)];

  const resultado = {};
  for (const [id, cfg] of Object.entries(TENDONES)) {
    const m = mallas[id]; if (!m || !m.isSkinnedMesh) throw new Error(`${id}: no está o no lleva piel`);
    const pos = m.geometry.attributes.position, nor = m.geometry.attributes.normal, n = pos.count;
    const loc = i => { const d = new THREE.Vector3().fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld).sub(PIVOTE); return [d.dot(E2), d.dot(E1), d.dot(EJE)]; };
    // Línea media de reposo: centroides por tramos de PASO_LINEA mm de altura, de `desde` a `hasta`
    const yB = cfg.desde / 1000, yI = cfg.hasta / 1000, tramos = Math.round((cfg.desde - cfg.hasta) / PASO_LINEA);
    const acc = Array.from({ length: tramos + 1 }, () => [0, 0, 0]);
    for (let i = 0; i < n; i++) { const [z, y] = loc(i), k = Math.round((yB - y) * 1000 / PASO_LINEA); if (k >= 0 && k <= tramos) { acc[k][0] += z; acc[k][1]++; } }
    if (acc.some(a => !a[1])) throw new Error(`${id}: algún tramo de la línea media sin vértices`);
    const linea = acc.map((a, k) => [a[0] / a[1], yB - k * PASO_LINEA / 1000]);
    const enU = (L, u) => { const x = Math.max(0, Math.min(1, u)) * tramos, k = Math.min(tramos - 1, Math.floor(x)), f = x - k; return [L[k][0] + f * (L[k + 1][0] - L[k][0]), L[k][1] + f * (L[k + 1][1] - L[k][1])]; };
    const doblada = th => { const P = [linea[0]];
      for (let k = 0; k < tramos; k++) { const seg = [linea[k + 1][0] - linea[k][0], linea[k + 1][1] - linea[k][1]], r = rot2(seg, th * S((k + 0.5) / tramos)); P.push([P[k][0] + r[0], P[k][1] + r[1]]); }
      const fin = rot2(linea[tramos], th), res = [fin[0] - P[tramos][0], fin[1] - P[tramos][1]];
      return P.map((p, k) => [p[0] + res[0] * S(k / tramos), p[1] + res[1] * S(k / tramos)]); };
    const formas = [];
    const inv = new THREE.Matrix4().copy(m.matrixWorld).invert();
    for (const a of ANGULOS) {
      const M = matrices(a), th = -THREE.MathUtils.degToRad(a), L = doblada(th), dP = new Float32Array(3 * n), dN = new Float32Array(3 * n);
      const si = m.geometry.attributes.skinIndex, sw = m.geometry.attributes.skinWeight;
      for (let i = 0; i < n; i++) {
        const [z, y, k] = loc(i), u = (yB - y) / (yB - yI);
        if (u <= 0 || u >= 1) continue;   // vientre (con el fémur) y apoyo (con la tibia): como la piel lineal
        const g = th * S(u), C0 = enU(linea, u), C1 = enU(L, u), o = rot2([z - C0[0], y - C0[1]], g);
        const dest = PIVOTE.clone().addScaledVector(E2, C1[0] + o[0]).addScaledVector(E1, C1[1] + o[1]).addScaledVector(EJE, k);   // en la escena
        // Matriz de piel lineal de este vértice (bindMatrix = identidad y la malla en el origen: comprobado)
        const B = new THREE.Matrix4().set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
        for (let c = 0; c < 4; c++) { const w = sw.getComponent(i, c); if (w) { const mb = M[m.skeleton.bones[si.getComponent(i, c)].name]; for (let e = 0; e < 16; e++) B.elements[e] += w * mb.elements[e]; } }
        const Bi = B.clone().invert(), x = new THREE.Vector3().fromBufferAttribute(pos, i), d = dest.applyMatrix4(inv).applyMatrix4(Bi).sub(x);
        dP.set([d.x, d.y, d.z], 3 * i);
        // Normal: la de reposo girada g (−g alrededor de EJE), llevada atrás por la rotación de la mezcla
        const nr = new THREE.Vector3().fromBufferAttribute(nor, i), nn = nr.clone().applyAxisAngle(EJE, -g);
        const R = new THREE.Matrix3().setFromMatrix4(Bi), nb = nn.applyMatrix3(R).normalize().sub(nr);
        dN.set([nb.x, nb.y, nb.z], 3 * i);
      }
      formas.push({ angulo: a, dP, dN });
    }
    resultado[id] = { formas, linea: linea.map(p => p.map(x => +(x * 1000).toFixed(1))) };
  }
  return resultado;
}

// Escribe el .glb con las formas: accesores nuevos al final del bloque binario.
export function escribir(glbBuffer, resultado) {
  const b = Buffer.from(glbBuffer), lj = b.readUInt32LE(12), j = JSON.parse(b.subarray(20, 20 + lj));
  const lb = b.readUInt32LE(20 + lj), bin0 = 20 + lj + 8, partes = [b.subarray(bin0, bin0 + lb)];
  if (j.extensionsUsed && j.extensionsUsed.includes('EXT_meshopt_compression')) throw new Error('el .glb ya está comprimido: las formas van antes de comprimir.mjs');
  let largo = lb;
  const anadir = (datos, tipo, extra = {}) => {
    while (largo % 4) { partes.push(Buffer.alloc(1)); largo++; }
    const buf = Buffer.from(datos.buffer, datos.byteOffset, datos.byteLength); partes.push(buf);
    j.bufferViews.push({ buffer: 0, byteOffset: largo, byteLength: buf.length }); largo += buf.length;
    const acc = { bufferView: j.bufferViews.length - 1, componentType: 5126, count: datos.length / (tipo === 'VEC3' ? 3 : 1), type: tipo, ...extra };
    if (tipo === 'VEC3') { const mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity]; for (let i = 0; i < datos.length; i++) { mn[i % 3] = Math.min(mn[i % 3], datos[i]); mx[i % 3] = Math.max(mx[i % 3], datos[i]); } acc.min = mn; acc.max = mx; }
    j.accessors.push(acc); return j.accessors.length - 1; };
  for (const [id, r] of Object.entries(resultado)) {
    const nodo = j.nodes.find(x => x.name === id), malla = j.meshes[nodo.mesh];
    if (malla.primitives.length !== 1) throw new Error(`${id}: más de una primitiva`);
    const pr = malla.primitives[0];
    pr.targets = r.formas.map(f => ({ POSITION: anadir(f.dP, 'VEC3'), NORMAL: anadir(f.dN, 'VEC3') }));
    malla.weights = r.formas.map(() => 0);
    malla.extras = { ...(malla.extras || {}), targetNames: r.formas.map(f => `flexion_${f.angulo}`) };
  }
  while (largo % 4) { partes.push(Buffer.alloc(1)); largo++; }
  j.buffers[0].byteLength = largo;
  let js = Buffer.from(JSON.stringify(j)); if (js.length % 4) js = Buffer.concat([js, Buffer.alloc(4 - js.length % 4, 0x20)]);
  const cab = Buffer.alloc(12), cj = Buffer.alloc(8), cb = Buffer.alloc(8);
  cab.writeUInt32LE(0x46546C67, 0); cab.writeUInt32LE(2, 4); cab.writeUInt32LE(12 + 8 + js.length + 8 + largo, 8);
  cj.writeUInt32LE(js.length, 0); cj.writeUInt32LE(0x4E4F534A, 4); cb.writeUInt32LE(largo, 0); cb.writeUInt32LE(0x004E4942, 4);
  return Buffer.concat([cab, cj, js, cb, ...partes]);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [, , entrada, salida] = process.argv;
  if (!entrada || !salida) { console.error('Uso: node tools/modelo-3d/envolventes.mjs <entrada.glb> <salida.glb>'); process.exit(1); }
  const b = readFileSync(entrada), r = await calcular(new Uint8Array(b));
  writeFileSync(salida, escribir(b, r));
  for (const [id, x] of Object.entries(r)) console.log(`${id}: ${x.formas.length} formas (${ANGULOS[0]}–${ANGULOS.at(-1)}°), línea media ${JSON.stringify(x.linea)}`);
}
