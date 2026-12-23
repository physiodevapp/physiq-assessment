// ============================================================
// PhysiQ-Assessment · LIB/INDICE3D.JS
// «Qué la toca»: tocar una estructura del modelo 3D de Entrena enseña todo lo
// que el contenido de la región dice de ella (docs/entrena-3d.md, bloque 0.1,
// aceptado por el usuario, 2026-11-28). No añade ningún dato clínico: cruza lo
// que ya existe —el `lugar` de cada hipótesis, las claves `anatomia` de los
// tests de la 4b y de las preguntas de cribado (Fase K) y los pasos del árbol
// que llevan a esas hipótesis—. Pura: sin DOM ni three.js.
// ============================================================

// `A` es ANATOMIA_3D[región] (data/anatomia3d.js, lado Entrena): pieza → clave de anatomía y los alias.
// El modelo (vendor/kinatomia/data/modelo3d.js) no lleva ninguna clave de PhysiQ: así puede irse con el visor (kinatomia).

// Claves de anatomía que cuentan para una pieza: la suya y las que el modelo
// enseña en ella sin pieza propia (`A.claves[...].piezas`).
export function clavesPieza(A, id) {
  const otras = Object.entries(A?.claves || {}).filter(([, c]) => (c.piezas || []).includes(id)).map(([k]) => k);
  return [...new Set([A?.piezas?.[id], ...otras].filter(Boolean))];
}

// Piezas que enseñan unas claves de anatomía: las que llevan esa clave y las que el modelo usa para una
// clave sin pieza propia (`A.claves[...].piezas`). Una clave fuera del modelo no da ninguna.
export function piezasDeClaves(A, claves) {
  const out = new Set();
  for (const k of claves || []) {
    Object.entries(A?.piezas || {}).filter(([, c]) => c === k).forEach(([id]) => out.add(id));
    (A?.claves?.[k]?.piezas || []).forEach(id => out.add(id));
  }
  return [...out];
}

const textoBandera = b => typeof b === 'string' ? b : b.texto;
const preguntasDe = b => typeof b === 'string' || !b.pregunta ? [] : [].concat(b.pregunta);

// Lo relacionado con la pieza `id`:
//   hipotesis — su `lugar` incluye la pieza o una zona en su superficie (zona.hueso)
//   tests     — de las hipótesis de la región, los que nombran una de sus claves
//   pasos     — los pasos del árbol con una respuesta que activa una de esas hipótesis
//   preguntas — las de cribado de los sistemas propios de la región (nunca los transversales,
//               que no llevan anatomía) con una de sus claves, con sus banderas enlazadas
// `datos` es datosRegion() (lib/entrena.js); `hipotesis` el HYPOTHESES completo (por las claves de
// cada test); `sistemas` el SYSTEMIC_SCREENING[región].sistemas.
export function indiceEstructura({ M, A, id, datos, hipotesis, sistemas = [] }) {
  // El cartílago articular es la superficie de su hueso (`de`): lo relacionado es lo de su hueso.
  const de = M.piezas.find(p => p.id === id)?.de;
  if (de) return indiceEstructura({ M, A, id: de, datos, hipotesis, sistemas });
  const claves = clavesPieza(A, id), enClave = a => (a || []).some(k => claves.includes(k));
  const zonas = new Map((M.zonas || []).filter(z => z.hueso === id).map(z => [z.id, z.nombre]));
  const hips = [];
  for (const [hid, h] of Object.entries(datos.hyp)) {
    if (!h.lugar) continue;
    const enPieza = h.lugar.piezas.includes(id), enZona = h.lugar.zonas.filter(z => zonas.has(z)).map(z => zonas.get(z));
    if (enPieza || enZona.length) hips.push({ id: hid, clave: 'h:' + hid, ver: true, n: h.n, nombre: h.name, deriva: !!h.deriva, zonas: enPieza ? [] : enZona });
  }
  const ids = new Set(hips.map(h => h.id));
  const tests = [];
  for (const hid of Object.keys(datos.hyp)) {
    (hipotesis[hid]?.tests || []).forEach((t, i) => {
      if (!enClave(t.anatomia)) return;
      const x = datos.hyp[hid].tests[i];
      tests.push({ hid, hn: datos.hyp[hid].n, i, clave: `t:${hid}:${i}`, ver: piezasDeClaves(A, t.anatomia).length > 0, nombre: t.name, peso: x?.c || '', pesoTexto: x?.p || '' });
    });
  }
  const pasos = datos.steps.filter(s => s.opts.some(o => o.h.some(h => ids.has(h))))
    .map(s => ({ id: s.id, clave: 'p:' + s.id, ver: true, num: s.num, titulo: s.tit || s.q, hip: [...new Set(s.opts.flatMap(o => o.h.filter(h => ids.has(h))))] }));
  const preguntas = [];
  for (const sis of sistemas) {
    if (sis.id.startsWith('transversal_')) continue;
    for (const q of sis.preguntas || []) {
      if (!enClave(q.anatomia)) continue;
      const banderas = [...(sis.banderasRojas || []), ...(sis.banderasAmarillas || [])]
        .filter(b => preguntasDe(b).includes(q.id)).map(textoBandera);
      preguntas.push({ sis: sis.id, sistema: sis.nombre, id: q.id, clave: `q:${sis.id}:${q.id}`, ver: piezasDeClaves(A, q.anatomia).length > 0, texto: q.text, urgencia: q.urgencia || null, derivacion: q.derivacion || null, banderas });
    }
  }
  return { claves, hipotesis: hips, tests, pasos, preguntas, total: hips.length + tests.length + preguntas.length };
}

// Lo que se enseña en el modelo al tocar una tarjeta de «Relacionado» (clave de indiceEstructura):
//   h:<hip>        — el lugar de la hipótesis (piezas y zonas)
//   t:<hip>:<i>    — las piezas de las claves de anatomía del test (lo que explora; no el lugar de la hipótesis)
//   p:<paso>       — cada hipótesis del paso con lugar, en su color (como Recorre el árbol)
//   q:<sis>:<preg> — las piezas de las claves de anatomía de la pregunta, con su urgencia o derivación
// → { tipo, titulo, aviso, lugares: [{ piezas, zonas, color, etiqueta }], paso? } o null si no hay nada que enseñar.
// `colores`: COLORES_LUGARES (data/anatomia3d.js); el primero, para todo lo que no es un paso.
export function vistaIndice(clave, { A, datos, hipotesis, sistemas = [], colores }) {
  const [tipo, a, b] = String(clave).split(':');
  const nombreHip = id => `${datos.hyp[id].n} ${datos.hyp[id].name}`;
  if (tipo === 'h') {
    const h = datos.hyp[a]; if (!h?.lugar) return null;
    return { tipo, titulo: nombreHip(a), aviso: h.deriva ? 'Derivación' : '', lugares: [{ ...h.lugar, color: colores[0], etiqueta: nombreHip(a) }] };
  }
  if (tipo === 't') {
    const t = hipotesis[a]?.tests?.[+b]; if (!t) return null;
    const piezas = piezasDeClaves(A, t.anatomia); if (!piezas.length) return null;
    return { tipo, titulo: t.name, aviso: '', lugares: [{ piezas, zonas: [], color: colores[0], etiqueta: t.name }] };
  }
  if (tipo === 'p') {
    const s = datos.steps.find(x => x.id === a); if (!s) return null;
    const hs = [...new Set(s.opts.flatMap(o => o.h))].filter(id => datos.hyp[id]?.lugar);
    if (!hs.length) return null;
    return { tipo, titulo: `Paso ${s.num} · ${s.tit || s.q}`, aviso: '', paso: s.id,
      lugares: hs.map((id, k) => ({ ...datos.hyp[id].lugar, color: colores[k % colores.length], etiqueta: nombreHip(id) })) };
  }
  if (tipo === 'q') {
    const sis = sistemas.find(x => x.id === a), q = sis?.preguntas?.find(x => x.id === b); if (!q) return null;
    const piezas = piezasDeClaves(A, q.anatomia); if (!piezas.length) return null;
    return { tipo, titulo: q.text, aviso: q.urgencia ? 'Urgencia' : q.derivacion ? 'Derivación' : '', lugares: [{ piezas, zonas: [], color: colores[0], etiqueta: sis.nombre }] };
  }
  return null;
}

// «Banderas rojas en 3D» (paso 10 de docs/entrena-3d.md): las preguntas de cribado de la región que piden
// derivar (urgencia o derivación) y cuyo sitio está en el modelo, por sus claves `anatomia` (las de la
// Fase K, ya revisadas). Sin datos nuevos: el texto es el de la pregunta y su mensaje. Quietas, sin
// animación (decisión 6). Solo los sistemas propios de la región, nunca los transversales (condiciones
// especiales, que no tienen un sitio de la rodilla).
export function banderasRegion(M, A, cribado) {
  const out = [];
  for (const s of cribado?.sistemas || []) {
    if (s.id.startsWith('transversal')) continue;
    for (const q of s.preguntas || []) {
      if (!q.urgencia && !q.derivacion) continue;
      const piezas = piezasDeClaves(A, q.anatomia).filter(id => M.piezas.some(p => p.id === id));
      if (!piezas.length) continue;
      out.push({ id: q.id, sistema: s.nombre, texto: q.text, urgencia: q.urgencia || null, derivacion: q.derivacion || null, piezas });
    }
  }
  return out;
}
