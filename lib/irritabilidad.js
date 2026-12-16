// Nivel de irritabilidad de la matriz de la fase 3 (decisiones 99–101 de
// docs/plan-tratamiento.md). Puro: lo usan la fase 3 (calcIrritabilidad,
// app.js) y la fase 6 (irritabilidadSINSS, lib/plan-tratamiento.js), así que
// las dos fases dan el mismo nivel.
//
// Regla (decisión 100, del usuario; ninguna fuente combina los ítems así):
//  · el tiempo en calmarse marca el suelo: minutos → baja, horas → moderada,
//    día siguiente → alta (Maitland 2005, cap. 6, p. 117; Petersen 2021);
//  · reposo + movimiento + tolerancia (0–2 cada uno) solo pueden subirlo, con
//    los cortes de la decisión 25: 0–1 baja, 2–4 moderada, 5–6 alta;
//  · nivel = el más alto de los dos. Se calcula con lo contestado; sin nada,
//    null («no registrada»). `incompleta` = falta alguna fila (puede quedarse
//    corto); `sinCalma` = falta justo el tiempo en calmarse.
// El dolor y la discapacidad de las sesiones antiguas (gravedad) no cuentan.
import { ITEMS_IRRITABILIDAD, CORTES_OTROS, GRUPOS_IRRITABILIDAD, DETALLE_MOVIMIENTO } from '../data/irritabilidad.js';

export const NIVELES = ['baja', 'moderada', 'alta'];
export const NOMBRE_NIVEL = { baja: 'Baja', moderada: 'Moderada', alta: 'Alta' };

// Lo que suma una opción (0–2): su `puntos` si lo trae (el arco doloroso suma
// como «Antes FR»), si no su posición en la fila.
export const puntosOpcion = (item, idx) => item.opciones[idx]?.puntos ?? idx;

// Puntos de la respuesta de una fila; -1 si no está contestada
const indice = (irr, clave) => {
  const item = ITEMS_IRRITABILIDAD.find(i => i.clave === clave);
  const idx = item ? item.opciones.findIndex(o => o.valor === irr?.[clave]) : -1;
  return idx < 0 ? -1 : puntosOpcion(item, idx);
};

// Detalle del dolor con movimiento (DETALLE_MOVIMIENTO): solo los campos que
// pide la opción elegida; lo demás se descarta.
export function detalleMovimiento(irr = {}) {
  const campos = DETALLE_MOVIMIENTO.campos[irr?.movimiento] || [];
  const d = irr?.movDetalle || {};
  const grados = v => (v === '' || v == null || !Number.isFinite(Number(v)) ? '' : String(Math.round(Number(v))));
  const out = {};
  for (const c of campos) if (grados(d[c]) !== '') out[c] = grados(d[c]);
  if (DETALLE_MOVIMIENTO.conFase.includes(irr?.movimiento) && DETALLE_MOVIMIENTO.fases.some(f => f.valor === d.fase)) out.fase = d.fase;
  return out;
}

// «Arco doloroso de 90° a 100°, a la ida» · «Antes del final del rango, desde 70°»
export function textoMovimiento(irr = {}) {
  if (!irr?.movimiento) return '';
  const { desde, hasta, fase } = detalleMovimiento(irr);
  const grados = desde && hasta ? `de ${desde}° a ${hasta}°` : desde ? `desde ${desde}°` : hasta ? `hasta ${hasta}°` : '';
  const f = DETALLE_MOVIMIENTO.fases.find(x => x.valor === fase)?.texto || '';
  return [irr.movimiento + (grados ? (irr.movimiento === 'Arco doloroso' ? ` ${grados}` : `, ${grados}`) : ''), f].filter(Boolean).join(', ');
}

// Una matriz sin contestar, conservando el impacto en las actividades si se
// pasa (es gravedad: no es de P1 ni del P2 que pasa a ser principal).
export function matrizVacia(discapacidad = '') {
  return { ...Object.fromEntries(ITEMS_IRRITABILIDAD.map(i => [i.clave, ''])), discapacidad };
}

export function nivelMatriz(irr = {}) {
  const calma = indice(irr, 'calma');
  const otros = ['reposo', 'movimiento', 'tolerancia'].map(k => indice(irr, k)).filter(i => i >= 0);
  if (calma < 0 && !otros.length) return { nivel: null, incompleta: true, sinCalma: true };
  const suma = otros.reduce((a, b) => a + b, 0);
  const porOtros = !otros.length ? -1 : suma <= CORTES_OTROS.bajaHasta ? 0 : suma <= CORTES_OTROS.moderadaHasta ? 1 : 2;
  const faltan = ITEMS_IRRITABILIDAD.filter(i => indice(irr, i.clave) < 0);
  return {
    nivel: NIVELES[Math.max(calma, porOtros)],
    incompleta: calma < 0 || otros.length < 3,
    sinCalma: calma < 0,
    // Decisión 124: solo faltan filas de la exploración (el dolor con movimiento)
    soloExploracion: faltan.length > 0 && faltan.every(i => i.grupo === 'exploracion'),
  };
}

// Los ítems de la matriz agrupados para pintarlos (decisión 124): «Lo que cuenta
// el paciente» y «Al explorar», cada grupo con sus ítems en el orden de siempre.
export function gruposMatriz() {
  return GRUPOS_IRRITABILIDAD.map(g => ({ ...g, items: ITEMS_IRRITABILIDAD.filter(i => i.grupo === g.id) }));
}

// Aviso del dolor en reposo presente (decisión 124): no cambia el nivel.
export const avisoReposo = (irr = {}) => irr?.reposo === 'Presente';

// La regla en tres frases (HTML con <b>), la misma en la guía de consulta (pestaña
// Irritabilidad) y en su hoja impresa (docs/esquemas/hojas.mjs).
export function reglaIrritabilidad() {
  const c = CORTES_OTROS;
  return [
    'El <b>tiempo en calmarse</b> marca el suelo: minutos → baja, horas → moderada, día siguiente → alta (Maitland 2005, cap. 6, p. 117; Petersen 2021).',
    `<b>Reposo + movimiento + tolerancia</b> (0–2 cada uno, el número de cada opción; el arco doloroso suma como «antes del final del rango») solo pueden subirlo: 0–${c.bajaHasta} baja, ${c.bajaHasta + 1}–${c.moderadaHasta} moderada, ${c.moderadaHasta + 1}–6 alta (criterio propio de PhysiQ, inclinado a lo prudente; no hay cortes publicados).`,
    'El nivel es el más alto de los dos. Se calcula con lo contestado y avisa si falta alguna fila, porque quedarse corto es el error peligroso. El impacto en las actividades es gravedad y no cuenta aquí.',
    'Se decide con lo que cuenta el paciente (reposo, tolerancia, tiempo en calmarse); el dolor con movimiento sale de la exploración y lo confirma o lo corrige. El dolor en reposo presente no sube el nivel por sí solo: si no cambia con la postura ni con el movimiento, mira la naturaleza del cuadro y el cribado.',
  ];
}

// Texto de la banda fija de la matriz (fase 3 de la app y pestaña Irritabilidad de
// la guía; usuario, 2026-11): una línea con el nivel calculado y lo que falta, que
// cambia con cada toque mientras el recuadro completo no está a la vista.
export const EMOJI_NIVEL = { baja: '🟢', moderada: '🟠', alta: '🔴' };
export function bandaIrritabilidad(irr = {}) {
  const { nivel, sinCalma, soloExploracion } = nivelMatriz(irr);
  const total = ITEMS_IRRITABILIDAD.length;
  const hechas = ITEMS_IRRITABILIDAD.filter(i => indice(irr, i.clave) >= 0).length;
  if (!nivel) return { emoji: '⚪', nivel: 'Irritabilidad sin registrar', detalle: `0 de ${total} filas` };
  const detalle = hechas === total ? 'matriz completa' : sinCalma ? 'falta tiempo en calmarse' : soloExploracion ? 'falta confirmar al explorar' : `${hechas} de ${total} filas`;
  return { emoji: EMOJI_NIVEL[nivel], nivel: `Irritabilidad ${nivel}`, detalle };
}
