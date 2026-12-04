// ============================================================
// PhysiQ-Assessment · TOOLS/MODELO-3D/AJUSTES.MJS
// Paso 7a de exportar.py: dos arreglos de la geometría de Z-Anatomy sobre el .glb sin comprimir, después de los
// pesos en 8 bits (7b) y antes de las formas intermedias (7b2). No lo carga la app. docs/entrena-3d.md,
// «Cuádriceps cortado en la rótula» y «Músculos fuera del hueso».
//
//   node tools/modelo-3d/ajustes.mjs <entrada.glb> <salida.glb>
//
//   1. Cuádriceps cortado en la base de la rótula (CORTES). En Z-Anatomy las cuatro cabezas rodean y atraviesan la
//      rótula, y el vasto medial, el lateral y el intermedio bajan por el ligamento rotuliano hasta la tibia: aislados
//      parecía que se insertaban en la tibia, y en flexión su tramo con la tibia se plegaba (usuario, 2026-12-04).
//      Se quitan los triángulos por debajo del plano horizontal de cada una, el borde se lleva al plano y se tapa
//      con una tapa plana (la pieza sigue siendo un volumen cerrado). Lo que hay por debajo ya lo dibujan la rótula,
//      el ligamento rotuliano (separado del recto femoral en el paso 4) y los retináculos.
//   2. Músculos fuera del hueso (MUSCULOS_FUERA). Z-Anatomy dibuja el origen y la inserción de algunos músculos un
//      poco metidos en el hueso; aislado el músculo, el hueso de fondo (translúcido) se pintaba encima, como manchas
//      claras (gemelo lateral, usuario, 2026-12-04). Cada vértice dentro de un hueso, o a menos de FUERA_MM por fuera,
//      se lleva a FUERA_MM por fuera, a lo largo de la normal del triángulo de hueso más cercano. En reposo.
//
// Solo toca mallas con piel (sin transformación de nodo); los pesos de cada vértice no cambian (los de la tapa
// son los de su vértice del borde).
import { readFileSync, writeFileSync } from 'node:fs';
const REPO = new URL('../../', import.meta.url).pathname;

export const FUERA_MM = 0.5;
// Altura del corte, en mm por encima del borde superior de la rótula (negativo: por debajo). La base de la rótula es
// donde se insertan las cuatro cabezas (el tendón del cuádriceps); 2 mm por debajo, el extremo queda tocándola.
export const CORTES = { recto_femoral: -12, vasto_intermedio: -2, vasto_medial: -38, vasto_lateral: -38 };
export const HUESOS = ['femur', 'tibia', 'perone', 'rotula'];

export async function ajustar(glbBuffer, { cortes = CORTES, fuera = true } = {}) {
  await import(REPO + 'tests/dom-shim.mjs');
  const THREE = await import(REPO + 'lib/vendor/three/three.module.js');
  const { GLTFLoader } = await import(REPO + 'lib/vendor/three/addons/loaders/GLTFLoader.js');
  const { MODELOS_3D } = await import(REPO + 'data/modelo3d.js');
  const b = Buffer.from(glbBuffer);
  const lj = b.readUInt32LE(12), J = JSON.parse(b.subarray(20, 20 + lj)), bin0 = 20 + lj + 8, binLen = b.readUInt32LE(20 + lj);
  if ((J.extensionsUsed || []).includes('EXT_meshopt_compression')) throw new Error('el .glb ya está comprimido: los ajustes van antes de comprimir.mjs');
  const gltf = await new Promise((ok, ko) => new GLTFLoader().parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength), '', ok, ko));
  gltf.scene.updateMatrixWorld(true);
  const mallas = {}; gltf.scene.traverse(o => { if (o.isMesh) mallas[o.name] = o; });

  // Lectura y escritura de accesores (sin compresión, sin entrelazar)
  const TAM = { 5126: 4, 5125: 4, 5123: 2, 5121: 1 }, NC = { SCALAR: 1, VEC3: 3, VEC4: 4 };
  const leer = i => { const a = J.accessors[i], v = J.bufferViews[a.bufferView], n = a.count * NC[a.type], off = bin0 + (v.byteOffset || 0) + (a.byteOffset || 0);
    if (v.byteStride && v.byteStride !== TAM[a.componentType] * NC[a.type]) throw new Error('accesor entrelazado');
    const C = { 5126: Float32Array, 5125: Uint32Array, 5123: Uint16Array, 5121: Uint8Array }[a.componentType];
    return C.from(new C(b.buffer.slice(b.byteOffset + off, b.byteOffset + off + n * TAM[a.componentType]))); };
  const partes = [b.subarray(bin0, bin0 + binLen)]; let largo = binLen;
  const anadir = (datos, plantilla, count) => {
    while (largo % 4) { partes.push(Buffer.alloc(1)); largo++; }
    const buf = Buffer.from(datos.buffer, datos.byteOffset, datos.byteLength); partes.push(buf);
    J.bufferViews.push({ buffer: 0, byteOffset: largo, byteLength: buf.length, ...(plantilla.type === 'SCALAR' ? { target: 34963 } : { target: 34962 }) }); largo += buf.length;
    const acc = { ...plantilla, bufferView: J.bufferViews.length - 1, count }; delete acc.byteOffset; delete acc.min; delete acc.max;
    if (plantilla.type === 'VEC3' && plantilla.min) { const mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity]; for (let i = 0; i < datos.length; i++) { mn[i % 3] = Math.min(mn[i % 3], datos[i]); mx[i % 3] = Math.max(mx[i % 3], datos[i]); } acc.min = mn; acc.max = mx; }
    J.accessors.push(acc); return J.accessors.length - 1; };
  const nodoMalla = id => { const n = J.nodes.find(x => x.name === id && x.mesh !== undefined); if (!n) throw new Error(`${id}: no está`);
    if (n.translation || n.rotation || n.scale || n.matrix || n.skin === undefined) throw new Error(`${id}: se esperaba una malla con piel y sin transformación`);
    const m = J.meshes[n.mesh]; if (m.primitives.length !== 1 || m.primitives[0].targets) throw new Error(`${id}: una primitiva y sin formas`); return m.primitives[0]; };
  const hechos = new Map();   // lo ya cambiado en este paso (leer() solo ve el bloque binario de entrada)
  const cargar = id => { if (hechos.has(id)) return hechos.get(id); const pr = nodoMalla(id), at = Object.fromEntries(Object.entries(pr.attributes).map(([k, i]) => [k, leer(i)])); return { pr, at, idx: leer(pr.indices) }; };
  const guardar = (id, M) => {
    const { pr, at, idx } = M, n = at.POSITION.length / 3; hechos.set(id, M);
    for (const [k, i] of Object.entries(pr.attributes)) pr.attributes[k] = anadir(at[k], J.accessors[i], n);
    pr.indices = anadir(n > 65535 ? Uint32Array.from(idx) : Uint16Array.from(idx), { ...J.accessors[pr.indices], componentType: n > 65535 ? 5125 : 5123 }, idx.length);
  };
  const informe = {};

  // Rótula en la escena (su borde superior, en Y de glTF)
  const rot = mallas.rotula; rot.updateMatrixWorld(true);
  const pR = rot.geometry.attributes.position; let yTop = -Infinity;
  for (let i = 0; i < pR.count; i++) yTop = Math.max(yTop, new THREE.Vector3().fromBufferAttribute(pR, i).applyMatrix4(rot.matrixWorld).y);

  // 1. Cortes
  for (const [id, mm] of Object.entries(cortes)) {
    const M = cargar(id), P = M.at.POSITION, h = yTop + mm / 1000, n = P.length / 3;
    const abajo = i => P[3 * i + 1] < h;
    const nuevos = [];
    for (let t = 0; t < M.idx.length; t += 3) { const tri = [M.idx[t], M.idx[t + 1], M.idx[t + 2]]; if (!tri.every(abajo)) nuevos.push(...tri); }
    // Los vértices de los triángulos que quedan y estaban por debajo, al plano
    const usados = new Set(nuevos); let subidos = 0;
    for (const i of usados) if (abajo(i)) { P[3 * i + 1] = h; subidos++; }
    // Borde (aristas de un solo triángulo, uniendo vértices por posición) → lazos → tapa
    const clave = i => `${P[3 * i].toFixed(6)},${P[3 * i + 1].toFixed(6)},${P[3 * i + 2].toFixed(6)}`, rep = new Map(), canon = i => { const k = clave(i); if (!rep.has(k)) rep.set(k, i); return rep.get(k); };
    const aristas = new Map();
    for (let t = 0; t < nuevos.length; t += 3) for (const [u, v] of [[nuevos[t], nuevos[t + 1]], [nuevos[t + 1], nuevos[t + 2]], [nuevos[t + 2], nuevos[t]]]) {
      const a = canon(u), c = canon(v); if (a === c) continue; const k = a < c ? `${a},${c}` : `${c},${a}`; const e = aristas.get(k); if (e) e.n++; else aristas.set(k, { n: 1, de: a, a: c }); }
    // Lazos del borde, sin fiarse del sentido de cada arista (se recorren por vecinos)
    const vec = new Map(); for (const e of aristas.values()) if (e.n === 1) for (const [u, w] of [[e.de, e.a], [e.a, e.de]]) { if (!vec.has(u)) vec.set(u, []); vec.get(u).push(w); }
    // Por aristas sin usar (un vértice del borde puede tener cuatro vecinas, donde la sección se estrecha)
    const usadas = new Set(), ar = (u, w) => u < w ? `${u},${w}` : `${w},${u}`, lazos = [];
    for (const ini of vec.keys()) for (const pri of vec.get(ini)) {
      if (usadas.has(ar(ini, pri))) continue;
      const l = [ini]; usadas.add(ar(ini, pri)); let v = pri;
      while (v !== ini) { l.push(v); const nx = vec.get(v).find(w => !usadas.has(ar(v, w))); if (nx === undefined) throw new Error(`${id}: un borde del corte no se cierra`); usadas.add(ar(v, nx)); v = nx; }
      if (l.length >= 3) lazos.push(l);
    }
    // Tapa: vértices nuevos (copia del borde, normal hacia abajo), en abanico desde su centro
    const extra = { POSITION: [], NORMAL: [], JOINTS_0: [], WEIGHTS_0: [] }; let base = n, tris = 0;
    for (const l of lazos) {
      // Orientación: el borde de un triángulo que queda va en su sentido; la tapa mira hacia abajo (−Y).
      const pts = l.map(i => [P[3 * i], P[3 * i + 2]]);
      let area = 0; for (let k = 0; k < pts.length; k++) { const [x1, z1] = pts[k], [x2, z2] = pts[(k + 1) % pts.length]; area += x1 * z2 - x2 * z1; }
      for (const i of l) { extra.POSITION.push(P[3 * i], P[3 * i + 1], P[3 * i + 2]); extra.NORMAL.push(0, -1, 0);
        for (const k of ['JOINTS_0', 'WEIGHTS_0']) extra[k].push(...M.at[k].slice(4 * i, 4 * i + 4)); }
      const idsL = l.map((_, k) => base + k); base += l.length;
      // Abanico desde el centro del lazo (un vértice más, con los pesos del vértice del borde más cercano): no falla
      // con lazos que no son convexos del todo; cada triángulo, con la normal hacia abajo (−Y).
      const cx = pts.reduce((a, q) => a + q[0], 0) / pts.length, cz = pts.reduce((a, q) => a + q[1], 0) / pts.length;
      let cerca = 0; pts.forEach((q, k) => { if (Math.hypot(q[0] - cx, q[1] - cz) < Math.hypot(pts[cerca][0] - cx, pts[cerca][1] - cz)) cerca = k; });
      extra.POSITION.push(cx, h, cz); extra.NORMAL.push(0, -1, 0);
      for (const k of ['JOINTS_0', 'WEIGHTS_0']) extra[k].push(...M.at[k].slice(4 * l[cerca], 4 * l[cerca] + 4));
      const centro = base; base++;
      for (let k = 0; k < l.length; k++) { const a = k, c = (k + 1) % l.length;
        const cr = (pts[a][0] - cx) * (pts[c][1] - cz) - (pts[a][1] - cz) * (pts[c][0] - cx);
        nuevos.push(...(cr > 0 ? [centro, idsL[a], idsL[c]] : [centro, idsL[c], idsL[a]])); tris++; }
    }
    // Compacta: solo los vértices usados
    const mapa = new Int32Array(base).fill(-1), at = {}; let k2 = 0;
    for (const i of nuevos) if (mapa[i] < 0) mapa[i] = k2++;
    for (const [k, arr] of Object.entries(M.at)) { const nc = k === 'POSITION' || k === 'NORMAL' ? 3 : 4, todo = [...arr, ...(extra[k] || [])], out = new arr.constructor(k2 * nc);
      for (let i = 0; i < base; i++) if (mapa[i] >= 0) for (let c = 0; c < nc; c++) out[mapa[i] * nc + c] = todo[i * nc + c];
      at[k] = out; }
    M.at = at; M.idx = nuevos.map(i => mapa[i]);
    guardar(id, M);
    informe[id] = { corte: +((h - yTop) * 1000).toFixed(1), quitados: n - (k2 - (base - n)), subidos, lazos: lazos.length, tapa: tris };
  }

  // 2. Músculos fuera del hueso (en reposo; los huesos, con su transformación de la escena)
  if (fuera) {
    const tris = []; const rej = new Map();
    for (const hid of HUESOS) { const m = mallas[hid]; m.updateMatrixWorld(true); const p = m.geometry.attributes.position, ix = m.geometry.index;
      const V = Array.from({ length: p.count }, (_, i) => new THREE.Vector3().fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld));
      for (let f = 0; f < ix.count; f += 3) { const t = new THREE.Triangle(V[ix.getX(f)], V[ix.getX(f + 1)], V[ix.getX(f + 2)]); if (t.getArea() < 1e-12) continue;
        const e = { t, n: t.getNormal(new THREE.Vector3()), h: hid }; tris.push(e);
        const bb = new THREE.Box3().setFromPoints([t.a, t.b, t.c]);
        for (let x = Math.floor(bb.min.x / 0.005); x <= Math.floor(bb.max.x / 0.005); x++) for (let y = Math.floor(bb.min.y / 0.005); y <= Math.floor(bb.max.y / 0.005); y++) for (let z = Math.floor(bb.min.z / 0.005); z <= Math.floor(bb.max.z / 0.005); z++) { const k = `${x},${y},${z}`; if (!rej.has(k)) rej.set(k, []); rej.get(k).push(e); } } }
    // Dentro: paridad de cortes de un rayo +X con los triángulos de ese hueso
    const ray = new THREE.Ray(), q = new THREE.Vector3(), DIRS = [[1, 0.0001, 0.0002], [-0.0003, 1, 0.0001], [0.0002, -0.0001, 1]].map(d => new THREE.Vector3(...d).normalize()), SALIDAS = [...DIRS, ...DIRS.map(d => d.clone().negate())];
    const porHueso = Object.fromEntries(HUESOS.map(h => [h, tris.filter(e => e.h === h)]));
    const cajas = Object.fromEntries(HUESOS.map(h => [h, new THREE.Box3().setFromObject(mallas[h])]));
    // Los cortes del recorte (paso 3: arriba del fémur, abajo de tibia y peroné) cortan músculo y hueso en el mismo
    // plano: en él no hay «dentro» que valga, y sacar el vértice lo llevaría fuera del recorte.
    const enCorte = (v, h) => (h === 'femur' && v.y > cajas[h].max.y - 0.002) || ((h === 'tibia' || h === 'perone') && v.y < cajas[h].min.y + 0.002);
    const dentroDe = (v, h) => { if (!cajas[h].containsPoint(v) || enCorte(v, h)) return false; let votos = 0;   // tres rayos y mayoría: uno solo se equivoca al rozar una arista
      for (const d of DIRS) { ray.set(v, d); let c = 0; for (const e of porHueso[h]) if (ray.intersectTriangle(e.t.a, e.t.b, e.t.c, false, q)) c++; votos += c % 2; }
      return votos >= 2; };
    const cercano = (v, solo) => { let mejor = null, d0 = 0.02; const c = [v.x, v.y, v.z].map(x => Math.floor(x / 0.005));
      for (let dx = -4; dx <= 4; dx++) for (let dy = -4; dy <= 4; dy++) for (let dz = -4; dz <= 4; dz++) for (const e of rej.get(`${c[0] + dx},${c[1] + dy},${c[2] + dz}`) || []) { if (solo && e.h !== solo) continue; e.t.closestPointToPoint(v, q); const d = q.distanceTo(v); if (d < d0) { d0 = d; mejor = { p: q.clone(), n: e.n, h: e.h }; } }
      return mejor; };
    const musculos = MODELOS_3D.rodilla.piezas.filter(p => p.tipo === 'musculo').map(p => p.id);
    for (const id of musculos) {
      const M = cargar(id), P = M.at.POSITION, n = P.length / 3, v = new THREE.Vector3(); let movidos = 0, dentro = 0, maxmm = 0, rescatados = 0;
      for (let i = 0; i < n; i++) {
        v.set(P[3 * i], P[3 * i + 1], P[3 * i + 2]);
        for (let vuelta = 0; vuelta < 6; vuelta++) {
          const en = HUESOS.find(h => dentroDe(v, h)), c = cercano(v, en); if (!c) break;
          const d = v.clone().sub(c.p).dot(c.n), metido = !!en;
          if (!metido && d >= FUERA_MM / 1000 - 1e-6) break;
          if (!metido && v.distanceTo(c.p) >= FUERA_MM / 1000 - 1e-6) break;
          if (vuelta === 0 && metido) dentro++;
          // La normal del triángulo debería mirar fuera; si alguno de Z-Anatomy mira dentro, al otro lado.
          let destino = c.p.clone().addScaledVector(c.n, FUERA_MM / 1000);
          if (dentroDe(destino, c.h)) destino = c.p.clone().addScaledVector(c.n, -FUERA_MM / 1000);
          maxmm = Math.max(maxmm, destino.distanceTo(v) * 1000); v.copy(destino);
        }
        // Si aún queda dentro (normales raras, partes finas del hueso), sale por el camino más corto de seis rayos.
        const resto = HUESOS.find(h => dentroDe(v, h));
        if (resto) { let mejor = null;
          for (const d of SALIDAS) { ray.set(v, d); let t = Infinity; for (const e of porHueso[resto]) if (ray.intersectTriangle(e.t.a, e.t.b, e.t.c, false, q)) t = Math.min(t, q.distanceTo(v)); if (t < (mejor?.t ?? Infinity)) mejor = { d, t }; }
          if (mejor) { v.addScaledVector(mejor.d, mejor.t + FUERA_MM / 1000); maxmm = Math.max(maxmm, (mejor.t + FUERA_MM / 1000) * 1000); rescatados++; } }
        if (v.x !== P[3 * i] || v.y !== P[3 * i + 1] || v.z !== P[3 * i + 2]) { P[3 * i] = v.x; P[3 * i + 1] = v.y; P[3 * i + 2] = v.z; movidos++; }
      }
      if (movidos) guardar(id, M);
      informe[id] = { ...(informe[id] || {}), dentroHueso: dentro, movidos, rescatados, maxMm: +maxmm.toFixed(1) };
    }
  }

  while (largo % 4) { partes.push(Buffer.alloc(1)); largo++; }
  J.buffers[0].byteLength = largo;
  let js = Buffer.from(JSON.stringify(J)); if (js.length % 4) js = Buffer.concat([js, Buffer.alloc(4 - js.length % 4, 0x20)]);
  const cab = Buffer.alloc(12), cj = Buffer.alloc(8), cb = Buffer.alloc(8);
  cab.writeUInt32LE(0x46546C67, 0); cab.writeUInt32LE(2, 4); cab.writeUInt32LE(12 + 8 + js.length + 8 + largo, 8);
  cj.writeUInt32LE(js.length, 0); cj.writeUInt32LE(0x4E4F534A, 4); cb.writeUInt32LE(largo, 0); cb.writeUInt32LE(0x004E4942, 4);
  return { glb: Buffer.concat([cab, cj, js, cb, ...partes]), informe };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [, , entrada, salida] = process.argv;
  if (!entrada || !salida) { console.error('Uso: node tools/modelo-3d/ajustes.mjs <entrada.glb> <salida.glb>'); process.exit(1); }
  const { glb, informe } = await ajustar(readFileSync(entrada));
  writeFileSync(salida, glb);
  for (const [id, r] of Object.entries(informe)) console.log(id, JSON.stringify(r));
}
