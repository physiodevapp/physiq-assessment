// ============================================================
// PhysiQ-Assessment · LIB/INDICE3D.JS
// «Qué la toca»: tocar una estructura del modelo 3D de Entrena enseña todo lo
// que el contenido de la región dice de ella (docs/entrena-3d.md, bloque 0.1,
// aceptado por el usuario, 2026-11-28). No añade ningún dato clínico: cruza lo
// que ya existe —el `lugar` de cada hipótesis, las claves `anatomia` de los
// tests de la 4b y de las preguntas de cribado (Fase K) y los pasos del árbol
// que llevan a esas hipótesis—. Pura: sin DOM ni three.js.
// ============================================================

// Claves de anatomía que cuentan para una pieza: la suya y las que el modelo
// enseña en ella sin pieza propia (`claves[...].piezas`, data/modelo3d.js).
export function clavesPieza(M, id) {
  const p = M.piezas.find(x => x.id === id); if (!p) return [];
  const otras = Object.entries(M.claves || {}).filter(([, c]) => (c.piezas || []).includes(id)).map(([k]) => k);
  return [...new Set([p.anatomia, ...otras].filter(Boolean))];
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
export function indiceEstructura({ M, id, datos, hipotesis, sistemas = [] }) {
  const claves = clavesPieza(M, id), enClave = a => (a || []).some(k => claves.includes(k));
  const zonas = new Map((M.zonas || []).filter(z => z.hueso === id).map(z => [z.id, z.nombre]));
  const hips = [];
  for (const [hid, h] of Object.entries(datos.hyp)) {
    if (!h.lugar) continue;
    const enPieza = h.lugar.piezas.includes(id), enZona = h.lugar.zonas.filter(z => zonas.has(z)).map(z => zonas.get(z));
    if (enPieza || enZona.length) hips.push({ id: hid, n: h.n, nombre: h.name, deriva: !!h.deriva, zonas: enPieza ? [] : enZona });
  }
  const ids = new Set(hips.map(h => h.id));
  const tests = [];
  for (const hid of Object.keys(datos.hyp)) {
    (hipotesis[hid]?.tests || []).forEach((t, i) => {
      if (!enClave(t.anatomia)) return;
      const x = datos.hyp[hid].tests[i];
      tests.push({ hid, hn: datos.hyp[hid].n, i, nombre: t.name, peso: x?.c || '', pesoTexto: x?.p || '' });
    });
  }
  const pasos = datos.steps.filter(s => s.opts.some(o => o.h.some(h => ids.has(h))))
    .map(s => ({ id: s.id, num: s.num, titulo: s.tit || s.q, hip: [...new Set(s.opts.flatMap(o => o.h.filter(h => ids.has(h))))] }));
  const preguntas = [];
  for (const sis of sistemas) {
    if (sis.id.startsWith('transversal_')) continue;
    for (const q of sis.preguntas || []) {
      if (!enClave(q.anatomia)) continue;
      const banderas = [...(sis.banderasRojas || []), ...(sis.banderasAmarillas || [])]
        .filter(b => preguntasDe(b).includes(q.id)).map(textoBandera);
      preguntas.push({ sis: sis.id, sistema: sis.nombre, id: q.id, texto: q.text, urgencia: q.urgencia || null, derivacion: q.derivacion || null, banderas });
    }
  }
  return { claves, hipotesis: hips, tests, pasos, preguntas, total: hips.length + tests.length + preguntas.length };
}
