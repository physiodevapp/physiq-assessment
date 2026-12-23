// ============================================================
// Catálogo de las escenas 3D de la rodilla (docs/catalogo-3d-rodilla.md)
// Lógica compartida por tests/gen-catalogo-3d.mjs (que escribe el archivo) y tests/unit/entrena-3d.mjs
// (que falla si no está al día). Todo sale de data/: vendor/kinatomia/data/movimientos3d.js (la escena), vendor/kinatomia/data/modelo3d.js
// (los nombres de las piezas), data/anatomia3d.js y data/anatomia.js (el nombre en inglés de cada estructura, de su artículo de
// Kenhub) y los tests de la fase 4b con `mov3d` (data/rodilla.js).
// «Filtro», «Qué mirar» y «Posición» no se redactan: son frases LITERALES del criterio o el razonamiento de
// sus tests, o de la nota de la escena; `catalogo3d()` falla si una ya no está en esos textos. Lo que no está
// se deja vacío y marcado «⚠ Sin dato en PhysiQ: revisar». El filtro es una propuesta que Edu revisa.
// ============================================================
import { MOVIMIENTOS_3D } from '../lib/visor3d.js';
import { MODELOS_3D } from '../lib/visor3d.js';
import { ESTRUCTURAS } from '../data/anatomia.js';
import { ANATOMIA_3D } from '../data/anatomia3d.js';
import { HYPOTHESES } from '../data.js';
import { enlaceEscena3d, valorPorDefecto, unidadTxt } from '../lib/entrena.js';
import { piezasLesion } from '../vendor/kinatomia/lib/movimiento3d.js';

export const RUTA_CATALOGO = 'docs/catalogo-3d-rodilla.md';
export const FILTROS = ['1 ¿Es mío?', '2 ¿Está roto?', '3 ¿Se sale?', '4 ¿Qué lo cambia?'];
const SIN_DATO = '⚠ Sin dato en PhysiQ: revisar.';
const NO_TEST = '— (es un movimiento, no un test: no aplican; ⚠ revisar si el proyecto quiere alguno).';

// Orden pedido por el proyecto de tests ortopédicos (encargo, punto 3). Cada escena, con lo que se cita
// literal. `apoyo`: la frase que justifica el filtro propuesto; `mirar`, `posicion`: frases literales;
// `falta`: lo que falta en PhysiQ para completar la posición.
export const ESCENAS = [
  { id: 'lachman', filtro: '2 ¿Está roto?', apoyo: 'si queda la duda, el ligamento está roto',
    mirar: ['Positivo: traslación anterior aumentada o sin punto firme', 'vista de lado, se borra la pendiente del tendón rotuliano'],
    posicion: ['Rodilla a unos 20° (15° en Tanaka 2022): una mano fija el fémur y la otra lleva la tibia hacia delante'], falta: 'la postura del paciente' },
  { id: 'valgo_0', filtro: '2 ¿Está roto?', apoyo: 'Una apertura grande a 0° hace pensar en una lesión de varios ligamentos',
    mirar: ['Compara siempre con el lado sano'], posicion: [], falta: 'la postura del paciente y dónde van las manos' },
  { id: 'valgo_30', filtro: '2 ¿Está roto?', apoyo: 'dolor Y laxitud en el test',
    mirar: ['si abre aquí y poco a 0°, se piensa en un LCM superficial aislado', 'Combinar el mecanismo de la entrevista'],
    posicion: ['Valgo forzado a 30° de flexión'], falta: 'la postura del paciente y dónde van las manos' },
  { id: 'varo_30', filtro: '2 ¿Está roto?', apoyo: 'Laxitud y pérdida del tope firme',
    mirar: ['con un dedo en la interlínea externa para notar la apertura; se gradúa por la apertura, no por el dolor', 'repetir a 0° para valorar el LCA'],
    posicion: ['Varo a 30° y a 0°, frente al lado sano'], falta: 'la postura del paciente («Ninguna fuente leída describe dónde van las manos»)' },
  { id: 'varo_0', filtro: '2 ¿Está roto?', apoyo: 'Laxitud y pérdida del tope firme',
    mirar: ['con un dedo en la interlínea externa para notar la apertura; se gradúa por la apertura, no por el dolor', 'Si abre también en extensión, se piensa en la esquina posterolateral y uno o más cruzados'],
    posicion: ['Varo a 30° y a 0°, frente al lado sano'], falta: 'la postura del paciente («Ninguna fuente leída describe dónde van las manos»)' },
  { id: 'cajon_posterior', filtro: '2 ¿Está roto?', apoyo: 'con el LCP roto, la tibia se ve hundida hacia atrás',
    mirar: ['antes de empujar se mira el escalón normal del platillo tibial medial por delante del cóndilo femoral, comparado con el otro lado', 'Carga tibial posterior comparando con la rodilla sana'],
    posicion: ['Paciente boca arriba, cadera a 45° y rodilla a 80–90°'], falta: 'dónde se coloca el examinador («Ninguna fuente leída da […] el ángulo de la cadera ni cómo fijar el pie»; la nota de la escena sí da 45°)' },
  { id: 'cajon_anterior', filtro: '2 ¿Está roto?', apoyo: 'positivo si se desplaza más que en la rodilla sana',
    mirar: ['Antes, buscar el punto cero: en neutro, la meseta medial queda 0,5–1 cm por delante del cóndilo', 'si la tibia parte hundida hacia atrás (LCP), llevarla al neutro imita un cajón anterior'],
    posicion: ['En supino, sentado sobre el pie del paciente, sujetar la tibia proximal por detrás con los pulgares en la meseta tibial y los índices en los tendones de los isquiotibiales'] },
  { id: 'flexion', filtro: '', apoyo: '', mirar: [], posicion: [] },
  { id: 'rotacion_90', filtro: '2 ¿Está roto?', apoyo: 'indica lesión de la esquina posterolateral',
    mirar: ['comparar la rotación externa de las dos rodillas'], posicion: ['Prono'], falta: 'dónde se coloca el examinador; el criterio del test del dial da el corte a 30°, no a 90°' },
  { id: 'rotacion_30', filtro: '2 ¿Está roto?', apoyo: 'indica lesión de la esquina posterolateral',
    mirar: ['comparar la rotación externa de las dos rodillas: más de 10° de diferencia con la rodilla a 30° de flexión'], posicion: ['Prono'], falta: 'dónde se coloca el examinador' },
  { id: 'glide_rotula', filtro: '3 ¿Se sale?', apoyo: 'el borde medial de la rótula llega al borde lateral del surco troclear',
    mirar: ['más de 2 cuadrantes de la anchura de la rótula sugiere que el complejo patelofemoral medial no frena', 'Compara siempre con el lado sano'],
    posicion: ['Se empuja la rótula hacia fuera'], falta: 'la postura del paciente y dónde van las manos' },
];

const HUESO = { tibia: 'la tibia', perone: 'el peroné', rotula: 'la rótula' };
const DIR = { anterior: 'hacia delante', posterior: 'hacia atrás', lateral: 'hacia fuera', medial: 'hacia dentro' };
const LADO = { medial: 'el lado medial (interno)', lateral: 'el lado lateral (externo)' };
const lista = xs => xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} y ${xs.at(-1)}`;
const num = v => String(v).replace('.', ',');

// Tests de la 4b que enseñan la escena (su `mov3d`), con su hipótesis.
export function testsDeEscena(id, hipotesis = HYPOTHESES) {
  const r = [];
  for (const h of Object.values(hipotesis)) if (h.region === 'rodilla') h.tests.forEach((t, i) => { if ((t.mov3d || []).includes(id)) r.push({ h, t, i }); });
  return r;
}
const textosDe = (mov, tests) => [mov.nota || '', ...tests.flatMap(({ t }) => [t.criterio || '', t.razonamiento?.porque || '', t.razonamiento?.detalle || ''])].join('\n');

// Una frase, generada de los datos de la escena (nada que no esté en vendor/kinatomia/data/movimientos3d.js) y de lo que el
// visor pinta en ella (vendor/kinatomia/entrena-3d.js, escena()): solo huesos, los ligamentos con curva de la flexión como tubos,
// en magenta lo que el test carga o estira y el resto en gris, y una flecha donde empuja la mano.
export function queSeVe(mov, { M = MODELOS_3D.rodilla, movimientos = MOVIMIENTOS_3D.rodilla } = {}) {
  const nombre = id => { const n = M.piezas.find(p => p.id === id)?.nombre || id; return n.charAt(0).toLowerCase() + n.slice(1); };
  const u = unidadTxt(mov), rango = `${num(mov.rango[0])}–${num(mov.rango[1])}${u}`;
  const mueve = lista(mov.mueve.map(h => HUESO[h] || h)), plural = mov.mueve.length > 1;
  const curva = Object.keys((mov.tipo ? movimientos.find(m => m.id === mov.base.movimiento) : mov)?.ligamentos || {});
  if (!mov.tipo) return `De lado, solo los huesos (translúcidos, con su cartílago): ${mueve} giran de ${num(mov.rango[0])}° a ${num(mov.rango[1])}° de flexión alrededor del eje transepicondíleo y la rótula bascula y se mete en la escotadura; ${lista(curva.map(x => 'el ' + nombre(x)))}, como tubos, cambian de color según cuánto se acortan o alargan (azul, más corto; rojo, más largo; gris, igual).`;
  const sec = mov.secundaria?.piezas || [];
  const carga = (mov.carga || []).map(nombre), res = (mov.resaltar || []).map(nombre), gris = curva.filter(id => !(mov.carga || []).includes(id) && !sec.includes(id)).map(nombre);
  const mag = [carga.length ? `${lista(carga.map(x => 'el ' + x))} en magenta (lo que carga)` : '', res.length ? `${lista(res.map(x => 'el ' + x))} en magenta (se estira)` : '', sec.length ? `${lista(sec.map(nombre).map(x => 'el ' + x))} en violeta (freno secundario)` : ''].filter(Boolean).join(' y ');
  const tubos = `${mag}${gris.length ? `${mag ? '; ' : ''}en gris, ${lista(gris.map(x => 'el ' + x))}` : ''}`;
  const freno = mov.freno ? `; el freno, ${mov.freno.charAt(0).toLowerCase() + mov.freno.slice(1)}, no se dibuja` : '';
  const donde = mov.flechaEn === 'polo_inferior_rotula' ? 'el polo inferior de la rótula' : 'la tuberosidad tibial';
  const base = `con la rodilla a ${mov.base.angulo}° de flexión`;
  const vista = ['anterior', 'posterior'].includes(mov.direccion) ? 'De lado' : 'De frente';
  if (mov.tipo === 'traslacion') return `${vista}, solo los huesos (translúcidos, con su cartílago): ${mueve} se ${plural ? 'desplazan' : 'desplaza'} ${DIR[mov.direccion]} ${rango} ${base}, con una flecha magenta en ${donde} ${DIR[mov.direccion]}; ${tubos}${freno}.`;
  if (mov.tipo === 'apertura') return `${vista}, solo los huesos (translúcidos, con su cartílago): ${mueve} ${plural ? 'basculan' : 'bascula'} ${mov.unidad === '°' ? `en ${mov.lado === 'lateral' ? 'varo' : 'valgo'} ${rango}, abriendo ${LADO[mov.lado]},` : `hasta abrir ${LADO[mov.lado]} ${rango}`} ${base}, con una flecha magenta en ${donde} ${DIR[mov.direccion]}; ${tubos}.`;
  return `${vista}, solo los huesos (translúcidos, con su cartílago): ${mueve} giran sobre la vertical del modelo de ${num(-mov.rango[0])}° de rotación interna a ${num(mov.rango[1])}° de externa ${base}, con una flecha magenta en ${donde} hacia el lado al que gira; ${tubos}.`;
}

const region = M => Object.keys(MODELOS_3D).find(r => MODELOS_3D[r] === M);
// Nombre en inglés de una pieza: el de su artículo propio de Kenhub (sin `nota`, que es «sin artículo propio»).
function inglesPieza(id, M) {
  const k = M.piezas.some(p => p.id === id) && ANATOMIA_3D[region(M)]?.piezas?.[id], e = k && ESTRUCTURAS[k];
  return e && !e.nota && e.kenhub ? e.kenhub.replace(/-/g, ' ') : '';
}

export function catalogo3d({ movimientos = MOVIMIENTOS_3D.rodilla, hipotesis = HYPOTHESES, M = MODELOS_3D.rodilla } = {}) {
  const errores = [];
  const ids = movimientos.map(m => m.id), orden = ESCENAS.map(e => e.id);
  for (const id of ids) if (!orden.includes(id)) errores.push(`escena sin sitio en el orden del catálogo: ${id}`);
  for (const id of orden) if (!ids.includes(id)) errores.push(`escena del catálogo que ya no existe: ${id}`);
  const nombre = id => M.piezas.find(p => p.id === id)?.nombre || id;
  const escenas = ESCENAS.filter(e => ids.includes(e.id)).map(e => {
    const mov = movimientos.find(m => m.id === e.id), tests = testsDeEscena(e.id, hipotesis), texto = textosDe(mov, tests);
    for (const f of [e.apoyo, ...e.mirar, ...e.posicion].filter(Boolean)) if (!texto.includes(f)) errores.push(`${e.id}: «${f}» ya no está en el criterio, el razonamiento ni la nota`);
    if (e.filtro && !FILTROS.includes(e.filtro)) errores.push(`${e.id}: filtro desconocido «${e.filtro}»`);
    const piezas = [...(mov.carga || []), ...(mov.resaltar || []), ...(mov.tipo ? [] : Object.keys(mov.ligamentos || {}))];
    const hipsTest = [...new Set(tests.map(x => x.h.id))];
    const hipsSitio = Object.values(hipotesis).filter(h => h.region === 'rodilla' && !hipsTest.includes(h.id) && (h.lugar?.piezas || []).some(p => piezas.includes(p))).map(h => h.id);
    const estructuras = [...(mov.carga || []).map(id => `${nombre(id)} (carga)`), ...(mov.secundaria?.piezas || []).map(id => `${nombre(id)} (freno secundario)`), ...(mov.resaltar || []).map(id => `${nombre(id)} (se estira)`),
      ...(mov.tipo ? [] : Object.keys(mov.ligamentos || {}).map(id => `${nombre(id)} (su color según cuánto se alarga)`)),
      ...(mov.freno ? [`${mov.freno} (freno, sin pieza)`] : [])];
    const clavesEs = [mov.nombre, ...tests.map(x => x.t.name), ...piezas.map(nombre)];
    const clavesEn = [...(mov.alias || []), ...piezas.map(id => inglesPieza(id, M)).filter(Boolean)];
    return {
      id: e.id, nombre: mov.nombre, region: 'Rodilla',
      muestra: [`Movimiento: ${mov.nombre}, de ${num(mov.rango[0])} a ${num(mov.rango[1])}${unidadTxt(mov)}${mov.base ? ` desde ${mov.base.angulo}° de flexión` : ''}`, ...tests.map(x => `Test de PhysiQ: ${x.t.name} (hipótesis ${x.h.id})`)],
      estructuras,
      hipotesis: [...hipsTest.map(id => `${id} · ${hipotesis[id].name}`), ...hipsSitio.map(id => `${id} · ${hipotesis[id].name} (por el sitio de la estructura)`)],
      claves: { es: [...new Set(clavesEs)], en: [...new Set(clavesEn)] },
      queSeVe: queSeVe(mov, { M, movimientos }),
      fuente: [mov.fuenteTexto, ...tests.map(x => `${x.t.name}: ${x.t.fuente || '—'}`)],
      enlace: enlaceEscena3d('rodilla', e.id), valor: `${num(valorPorDefecto(mov))}${unidadTxt(mov)}`, unidad: unidadTxt(mov).trim(), rango: mov.rango,
      filtro: e.filtro, apoyo: e.apoyo, mirar: e.mirar, posicion: e.posicion, falta: e.falta || '',
      noTest: !mov.tipo,
      lesion: mov.lesion ? `«${mov.lesion.corto}» (pendiente de revisión): ${lista(piezasLesion(mov.lesion).map(id => 'el ' + nombre(id).replace(/^Ligamento /, 'ligamento ').replace(/^Poplíteo$/, 'poplíteo')))}, discontinuo${piezasLesion(mov.lesion).length > 1 ? 's' : ''} y en gris oscuro en vez de en magenta; ${mov.lesion.texto ? `el deslizador acaba en ${mov.lesion.texto}` : `el deslizador no cambia: ${mov.lesion.sinCifra[0].toLowerCase()}${mov.lesion.sinCifra.slice(1)}`} · ${enlaceEscena3d('rodilla', e.id, null, { lesion: true })}` : '',
      estado: mov.separa ? 'con fuente (la separación de los huesos para que no se crucen es del modelo, sin fuente)' : 'con fuente',
    };
  });
  return { errores, escenas };
}

const cita = f => `«${f}»`;
export function catalogoMarkdown(c = catalogo3d()) {
  const L = ['# Catálogo de escenas 3D · Rodilla', '',
    '<!-- Generado por `node tests/gen-catalogo-3d.mjs` desde vendor/kinatomia/data/movimientos3d.js, vendor/kinatomia/data/modelo3d.js, data/anatomia3d.js, data/anatomia.js y los tests de la fase 4b (data/rodilla.js). No editar a mano: `node tests/unit.js` falla si no está al día. -->', '',
    'Escenas del visor 3D de Entrena (Explorar en 3D) con enlace fijo, para el proyecto de práctica de tests ortopédicos. Quien lea esto no ve la escena: «Qué se ve» sale tal cual de los datos de la escena.', '',
    '- **Enlace**: `entrena.html#rodilla/3d/<id>` abre la escena con solo huesos y ligamentos. Añade `?angulo=N` para el valor del deslizador (grados en la flexión y las rotaciones, mm en los demás), dentro de su rango (en las rotaciones, negativo = interna y positivo = externa); sin él, la flexión a 0° y cada test al final de su recorrido. Un `id` desconocido abre el visor sin movimiento y lo avisa. Atrás vuelve al inicio de Entrena.',
    '- **Lesión** (Patología en 3D, niveles 1 y 2): en los tests que la tienen, «Rodilla sana / <lesión>» junto al deslizador (p. ej., «LCP roto» o «Esquina posterolateral rota»), o `?lesion=1` en el enlace (con `angulo`, dentro del rango de la rodilla lesionada). Lo roto va discontinuo (tramos alternos transparentes) y en gris oscuro, sin geometría nueva; la cifra a la que llega el deslizador es siempre una de las marcas del test, con su fuente. Sin cifra leída, solo lo discontinuo.',
    '- **Filtro, Qué mirar y Posición** son frases literales de PhysiQ (criterio o razonamiento del test, o nota de la escena) entre «comillas». El filtro es una propuesta pendiente de revisión, con la frase que lo apoya. Lo que falta va marcado con ⚠.',
    '- Sin diagnóstico diferencial: está en la guía de PhysiQ.', ''];
  c.escenas.forEach((e, k) => {
    L.push(`## ${k + 1}. ${e.nombre}`, '',
      `- **Región**: ${e.region}`,
      `- **Enlace**: ${e.enlace} (sin ángulo: ${e.valor}; con ángulo: \`?angulo=N\`, de ${num(e.rango[0])} a ${num(e.rango[1])}${e.unidad === '°' ? '°' : ` ${e.unidad}`})`,
      `- **Muestra**: ${e.muestra.join(' · ')}`,
      `- **Estructuras**: ${e.estructuras.join(' · ') || '—'}`,
      `- **Hipótesis relacionadas**: ${e.hipotesis.join(' · ') || '—'}`,
      `- **Palabras clave**: ${e.claves.es.join(', ')} · en inglés: ${e.claves.en.join(', ') || '—'}`,
      `- **Qué se ve**: ${e.queSeVe}`,
      ...(e.lesion ? [`- **Lesión**: ${e.lesion}`] : []),
      ...(e.noTest ? [`- **Filtro, Qué mirar y Posición**: ${NO_TEST}`] : [
        `- **Filtro**: ${e.filtro ? `${e.filtro} (propuesta, revisar; apoyo: ${cita(e.apoyo)})` : SIN_DATO}`,
        `- **Qué mirar**: ${e.mirar.length ? e.mirar.map(cita).join(' · ') : SIN_DATO}`,
        `- **Posición**: ${e.posicion.length ? e.posicion.map(cita).join(' · ') : ''}${e.falta ? `${e.posicion.length ? ' · ' : ''}⚠ Falta en PhysiQ: ${e.falta}.` : ''}`]),
      `- **Fuente**: ${e.fuente.join(' · ')}`,
      `- **Estado**: ${e.estado}`, '');
  });
  return L.join('\n');
}
