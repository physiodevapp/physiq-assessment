// ============================================================
// PhysiQ-Assessment · LIB/MODELO3D.JS
// Lógica pura del modo «Anatomía 3D» de Entrena (docs/entrena-3d.md): qué
// piezas se ven con una capa y unos sistemas, qué se ve al aislar una, y la
// lectura de los nombres de malla de un .glb (para el test unitario). Sin
// DOM ni three.js.
// ============================================================

// Estado de la vista: capa = la más externa que se ve (1 = todas, 7 = solo
// huesos); soloCapa = ver solo esa capa, no de ella hacia dentro; sistemas = los
// encendidos; aislada = id de la pieza aislada o null.
export function estadoInicial3d(modelo) {
  return { capa: 1, soloCapa: false, sistemas: new Set(['hueso', 'articular', 'musculo', 'neurovascular']), aislada: null, elegida: null, modelo };
}

export function piezaVisible(pieza, estado) {
  if (estado.aislada) return pieza.id === estado.aislada;
  return (estado.soloCapa ? pieza.capa === estado.capa : pieza.capa >= estado.capa) && estado.sistemas.has(pieza.sistema);
}

// Con «Solo esta capa», los huesos quedan de fondo en transparente para no perder la orientación
// (no se pueden elegir ni cuentan como visibles); no si la capa es la de los huesos, si están
// apagados en Tejidos o con una pieza aislada.
export function piezaFondo(pieza, estado) {
  return !!estado.soloCapa && !estado.aislada && pieza.tipo === 'hueso' && pieza.capa !== estado.capa && estado.sistemas.has(pieza.sistema);
}

export function piezasVisibles(modelo, estado) {
  return modelo.piezas.filter(p => piezaVisible(p, estado));
}

// «Quitar capa»: pasa a la siguiente capa que deja algo visible con los
// sistemas encendidos (no se queda en una capa vacía). «Poner capa»: al revés.
export function quitarCapa(modelo, estado) {
  for (let c = estado.capa + 1; c <= 7; c++) {
    if (modelo.piezas.some(p => p.capa === c && estado.sistemas.has(p.sistema))) return c;
  }
  return estado.capa;
}
// Una capa tiene algo propio que enseñar con los sistemas encendidos (el menú de capas apaga las que no).
export function capaConPiezas(modelo, estado, n) {
  return modelo.piezas.some(p => p.capa === n && estado.sistemas.has(p.sistema));
}
export function ponerCapa(modelo, estado) {
  for (let c = estado.capa - 1; c >= 1; c--) {
    if (modelo.piezas.some(p => p.capa === c && estado.sistemas.has(p.sistema))) return c;
  }
  return estado.capa;
}

// Lista accesible de estructuras: las visibles, agrupadas por sistema (en el orden de SISTEMAS_3D)
// y en orden alfabético dentro de cada grupo; con `busqueda`, solo las que la contienen (sin
// distinguir mayúsculas ni tildes). Los grupos vacíos no salen.
const normalizar = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export function gruposLista(modelo, estado, sistemas, busqueda = '') {
  const q = normalizar(busqueda.trim());
  const vis = piezasVisibles(modelo, estado).filter(p => !q || normalizar(p.nombre).includes(q));
  return sistemas.map(s => ({ id: s.id, nombre: s.nombre, piezas: vis.filter(p => p.sistema === s.id).sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')) }))
    .filter(g => g.piezas.length);
}

export const pieza = (modelo, id) => modelo.piezas.find(p => p.id === id) || null;

// Nombres de las mallas de un .glb, leyendo su bloque JSON (sin three.js).
export function mallasGLB(buffer) {
  const dv = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  if (dv.getUint32(0, true) !== 0x46546C67) throw new Error('no es un .glb');
  const largo = dv.getUint32(12, true);
  if (dv.getUint32(16, true) !== 0x4E4F534A) throw new Error('el primer bloque no es JSON');
  const json = JSON.parse(new TextDecoder().decode(buffer.subarray(20, 20 + largo)));
  return (json.nodes || []).filter(n => n.mesh !== undefined).map(n => n.name);
}
