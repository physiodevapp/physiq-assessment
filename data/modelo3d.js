// ============================================================
// PhysiQ-Assessment · DATA/MODELO3D.JS
// Modelo 3D del modo «Anatomía 3D» de Entrena (docs/entrena-3d.md).
// Datos técnicos, no clínicos: qué pieza del .glb es cada estructura, con
// su nombre en español, su capa y su sistema, las vistas de cámara y los
// puntos de referencia. El dónde de cada hipótesis (dato clínico) irá en
// cada hipótesis de data/<región>.js, cuando el usuario haya revisado el
// modelo (paso 3 del documento).
//
// El .glb lo genera tools/modelo-3d/exportar.py desde Z-Anatomy
// (CC BY-SA 4.0, derivado de BodyParts3D, CC BY-SA 2.1 Japón); su licencia
// y lo que se cambió, en modelos/LICENCIA.txt. Cada `id` es el nombre de una
// malla del .glb (test unitario).
//
// Pieza: { id, nombre, tipo, capa, sistema, anatomia? }
//   tipo     — de qué color se pinta (TIPOS_PIEZA).
//   capa     — 1 (la piel) a 8 (huesos): «Quitar capa» quita la de
//              fuera de las que quedan. Orden revisado en la revisión
//              anatómica (docs/entrena-3d.md, 2026-11). La piel (capa 1,
//              dibujada por PhysiQ, 2026-12) está apagada al entrar: el
//              visor empieza en `capaEntrada` (la 2) y Capas llega a la 1.
//   sistema  — uno de SISTEMAS_3D: interruptores que se combinan con la capa.
//   anatomia — clave de ESTRUCTURAS (data/anatomia.js) para el enlace a
//              Kenhub, cuando la hay.
// ============================================================

// `fijo`: no se apaga en Tejidos; la piel se ve o no solo con su capa (la 1), y la entrada es la 2.
export const SISTEMAS_3D = [
  { id: 'hueso', nombre: 'Huesos' },
  { id: 'articular', nombre: 'Ligamentos y cápsula' },
  { id: 'musculo', nombre: 'Músculos y tendones' },
  { id: 'neurovascular', nombre: 'Nervios y vasos' },
  { id: 'piel', nombre: 'Piel', fijo: true },
];

export const CAPAS_3D = [
  { n: 1, nombre: 'Piel (esquemática)' },
  { n: 2, nombre: 'Fascia, cintilla iliotibial, retináculos, bursas subcutáneas y venas y nervio superficiales' },
  { n: 3, nombre: 'Músculos' },
  { n: 4, nombre: 'Ligamento rotuliano y bursas bajo los tendones' },
  { n: 5, nombre: 'Nervios y vasos' },
  { n: 6, nombre: 'Cápsula, colaterales, ligamentos posteriores y bursas profundas' },
  { n: 7, nombre: 'Interior de la articulación: cruzados, meniscos y grasa de Hoffa' },
  { n: 8, nombre: 'Huesos' },
];

// Opacidad de los tejidos translúcidos en el visor (los demás, opacos): se ve a través de ellos y
// un toque los atraviesa hasta la primera pieza opaca (entrena-3d.js y el test de alcance).
export const OPACIDAD_3D = { capsula: 0.55, fascia: 0.5, bursa: 0.85 };
// Colores de los lugares en «Recorre el árbol» (uno por hipótesis del paso, en su orden): ninguno es el
// de un tejido (ni el rojo de las arterias, ni el azul de las venas, ni el amarillo de los nervios).
export const COLORES_LUGARES = ['#ff2bd6', '#22c55e', '#f59e0b', '#06b6d4', '#8b5cf6', '#a3e635', '#c2410c'];
export const TIPOS_PIEZA = ['piel', 'hueso', 'ligamento', 'menisco', 'capsula', 'sinovial', 'grasa', 'bursa', 'fascia', 'musculo', 'tendon', 'nervio', 'arteria', 'vena'];

// corto: nombre breve de los ligamentos que el movimiento enseña como tubos (los chips de su leyenda).
const CORTO = { lca: 'LCA', lcp: 'LCP', lcm_superficial: 'LCM', lle: 'LLE' };
const P = (id, nombre, tipo, capa, sistema, anatomia) => ({ id, nombre, tipo, capa, sistema, ...(anatomia ? { anatomia } : {}), ...(CORTO[id] ? { corto: CORTO[id] } : {}) });

const PIEZAS_RODILLA = [
  // Piel: no está en Z-Anatomy; la dibuja PhysiQ sobre la capa de fuera (tools/modelo-3d/exportar.py, 5e;
  // decisión del usuario, 2026-12-03), esquemática. Su nombre lo dice.
  P('piel', 'Piel (esquemática, dibujada por PhysiQ)', 'piel', 1, 'piel'),
  // Huesos
  P('femur', 'Fémur', 'hueso', 8, 'hueso', 'femur'),
  P('tibia', 'Tibia', 'hueso', 8, 'hueso', 'tibia'),
  P('perone', 'Peroné', 'hueso', 8, 'hueso', 'perone'),
  P('rotula', 'Rótula', 'hueso', 8, 'hueso', 'rotula'),
  // Interior de la articulación
  P('lca', 'Ligamento cruzado anterior', 'ligamento', 7, 'articular', 'lca'),
  P('lcp', 'Ligamento cruzado posterior', 'ligamento', 7, 'articular', 'lcp'),
  P('menisco_medial', 'Menisco medial', 'menisco', 7, 'articular', 'menisco_medial'),
  P('menisco_lateral', 'Menisco lateral', 'menisco', 7, 'articular', 'menisco_lateral'),
  P('lig_transverso', 'Ligamento transverso de la rodilla', 'ligamento', 7, 'articular'),
  P('meniscotibial_ant_med', 'Ligamento meniscotibial anterior (menisco medial)', 'ligamento', 7, 'articular'),
  P('meniscotibial_ant_lat', 'Ligamento meniscotibial anterior (menisco lateral)', 'ligamento', 7, 'articular'),
  P('meniscotibial_post_med', 'Ligamento meniscotibial posterior (menisco medial)', 'ligamento', 7, 'articular'),
  P('meniscotibial_post_lat', 'Ligamento meniscotibial posterior (menisco lateral)', 'ligamento', 7, 'articular'),
  P('meniscopatelar', 'Ligamento meniscorrotuliano', 'ligamento', 7, 'articular'),
  P('grasa_hoffa', 'Grasa de Hoffa (cuerpo adiposo infrarrotuliano)', 'grasa', 7, 'articular', 'grasa_hoffa'),
  // Cápsula, colaterales, ligamentos posteriores y bursas profundas
  P('capsula', 'Cápsula articular de la rodilla', 'capsula', 6, 'articular', 'art_rodilla'),
  P('lcm_superficial', 'Ligamento colateral medial (porción superficial)', 'ligamento', 6, 'articular', 'lcm'),
  P('lcm_profundo', 'Ligamento colateral medial (porción profunda)', 'ligamento', 6, 'articular', 'lcm'),
  P('lle', 'Ligamento colateral lateral', 'ligamento', 6, 'articular', 'lle'),
  P('popliteo_oblicuo', 'Ligamento poplíteo oblicuo', 'ligamento', 6, 'articular'),
  P('popliteo_arqueado', 'Ligamento poplíteo arqueado', 'ligamento', 6, 'articular'),
  P('popliteofibular', 'Ligamento popliteoperoneo', 'ligamento', 6, 'articular'),
  P('capsula_tibioperonea', 'Cápsula de la articulación tibioperonea proximal', 'capsula', 6, 'articular', 'art_tibioperonea'),
  P('lig_cabeza_perone_ant', 'Ligamento anterior de la cabeza del peroné', 'ligamento', 6, 'articular', 'art_tibioperonea'),
  P('lig_cabeza_perone_post', 'Ligamento posterior de la cabeza del peroné', 'ligamento', 6, 'articular', 'art_tibioperonea'),
  P('bursa_suprarrotuliana', 'Bursa suprarrotuliana', 'bursa', 6, 'articular'),
  // La única pieza que no viene de Z-Anatomy: dibujada por PhysiQ, esquemática (tools/modelo-3d/exportar.py, 5d;
  // decisión del usuario, 2026-11). Su nombre lo dice, para no confundirla con anatomía de la fuente.
  P('plica_medial', 'Plica medial (esquemática, tipo B de Sakakibara, dibujada por PhysiQ)', 'sinovial', 6, 'articular'),
  P('bursa_infrarrotuliana_profunda', 'Bursa infrarrotuliana profunda', 'bursa', 6, 'articular'),
  P('bursa_semimembranoso', 'Bursa del semimembranoso', 'bursa', 6, 'articular'),
  P('bursa_gemelo_medial', 'Bursa subtendinosa medial del gastrocnemio', 'bursa', 6, 'articular'),
  P('bursa_gemelo_lateral', 'Bursa subtendinosa lateral del gastrocnemio', 'bursa', 6, 'articular'),
  P('bursa_biceps', 'Bursa subtendinosa inferior del bíceps femoral', 'bursa', 6, 'articular'),
  // Nervios y vasos
  P('nervio_ciatico', 'Nervio ciático', 'nervio', 5, 'neurovascular'),
  P('nervio_tibial', 'Nervio tibial', 'nervio', 5, 'neurovascular'),
  P('nervio_peroneo_comun', 'Nervio peroneo común', 'nervio', 5, 'neurovascular', 'nervio_peroneo_comun'),
  P('nervio_safeno', 'Nervio safeno', 'nervio', 5, 'neurovascular'),
  P('nervio_peroneo_superficial', 'Nervio peroneo superficial', 'nervio', 5, 'neurovascular'),
  P('nervio_peroneo_profundo', 'Nervio peroneo profundo', 'nervio', 5, 'neurovascular'),
  P('arteria_femoral', 'Arteria femoral', 'arteria', 5, 'neurovascular', 'arteria_femoral'),
  P('arteria_poplitea', 'Arteria poplítea', 'arteria', 5, 'neurovascular', 'arteria_poplitea'),
  P('vena_femoral', 'Vena femoral', 'vena', 5, 'neurovascular', 'venas_miembro_inferior'),
  P('vena_poplitea', 'Vena poplítea', 'vena', 5, 'neurovascular', 'vena_poplitea'),
  P('arteria_tibial_anterior', 'Arteria tibial anterior', 'arteria', 5, 'neurovascular'),
  P('arteria_tibial_posterior', 'Arteria tibial posterior', 'arteria', 5, 'neurovascular', 'arteria_tibial_posterior'),
  P('arteria_peronea', 'Arteria peronea', 'arteria', 5, 'neurovascular'),
  P('geniculada_sup_med', 'Arteria geniculada superior medial', 'arteria', 5, 'neurovascular'),
  P('geniculada_sup_lat', 'Arteria geniculada superior lateral', 'arteria', 5, 'neurovascular'),
  P('geniculada_inf_med', 'Arteria geniculada inferior medial', 'arteria', 5, 'neurovascular'),
  P('geniculada_inf_lat', 'Arteria geniculada inferior lateral', 'arteria', 5, 'neurovascular'),
  P('geniculada_media', 'Arteria geniculada media', 'arteria', 5, 'neurovascular'),
  // Ligamento rotuliano y bursas bajo los tendones
  P('ligamento_rotuliano', 'Ligamento (tendón) rotuliano', 'tendon', 4, 'musculo', 'tendon_rotuliano'),
  P('bursa_anserina', 'Bursa anserina', 'bursa', 4, 'articular', 'pata_ganso'),
  P('bursa_sartorio', 'Bursa subtendinosa del sartorio', 'bursa', 4, 'articular'),
  P('bursa_prerrotuliana_subfascial', 'Bursa prerrotuliana subfascial', 'bursa', 4, 'articular', 'bursa_prerrotuliana'),
  P('bursa_prerrotuliana_subtendinosa', 'Bursa prerrotuliana subtendinosa', 'bursa', 4, 'articular', 'bursa_prerrotuliana'),
  // Músculos
  P('recto_femoral', 'Recto femoral', 'musculo', 3, 'musculo', 'cuadriceps'),
  P('vasto_lateral', 'Vasto lateral', 'musculo', 3, 'musculo', 'cuadriceps'),
  P('vasto_medial', 'Vasto medial', 'musculo', 3, 'musculo', 'cuadriceps'),
  P('vasto_intermedio', 'Vasto intermedio', 'musculo', 3, 'musculo', 'cuadriceps'),
  // Tendón del cuádriceps: Z-Anatomy lo dibuja como el final de las cuatro cabezas; lo separa tools/modelo-3d/ajustes.mjs (paso 7a)
  P('tendon_cuadricipital', 'Tendón del cuádriceps', 'tendon', 3, 'musculo', 'cuadriceps'),
  P('sartorio', 'Sartorio', 'musculo', 3, 'musculo'),
  P('gracil', 'Grácil', 'musculo', 3, 'musculo'),
  P('semitendinoso', 'Semitendinoso', 'musculo', 3, 'musculo'),
  P('semimembranoso', 'Semimembranoso', 'musculo', 3, 'musculo', 'semimembranoso'),
  P('biceps_largo', 'Bíceps femoral (cabeza larga)', 'musculo', 3, 'musculo', 'biceps_femoral'),
  P('biceps_corto', 'Bíceps femoral (cabeza corta)', 'musculo', 3, 'musculo', 'biceps_femoral'),
  P('gemelo_medial', 'Gastrocnemio (cabeza medial)', 'musculo', 3, 'musculo', 'gastrocnemio'),
  P('gemelo_lateral', 'Gastrocnemio (cabeza lateral)', 'musculo', 3, 'musculo', 'gastrocnemio'),
  P('plantar', 'Plantar', 'musculo', 3, 'musculo'),
  P('popliteo', 'Poplíteo', 'musculo', 3, 'musculo', 'popliteo'),
  P('soleo', 'Sóleo', 'musculo', 3, 'musculo'),
  P('tibial_anterior', 'Tibial anterior', 'musculo', 3, 'musculo'),
  P('peroneo_largo', 'Peroneo largo', 'musculo', 3, 'musculo'),
  P('extensor_largo_dedos', 'Extensor largo de los dedos', 'musculo', 3, 'musculo'),
  P('aductor_mayor', 'Aductor mayor', 'musculo', 3, 'musculo', 'aductores_cadera'),
  // Fascia, cintilla, retináculos y bursas subcutáneas
  P('fascia_lata', 'Fascia lata', 'fascia', 2, 'musculo'),
  P('fascia_crural', 'Fascia crural', 'fascia', 2, 'musculo'),
  P('fascia_poplitea', 'Fascia poplítea', 'fascia', 2, 'musculo'),
  P('cintilla_iliotibial', 'Cintilla iliotibial', 'fascia', 2, 'musculo', 'banda_iliotibial'),
  P('retinaculo_medial', 'Retináculo rotuliano medial', 'fascia', 2, 'articular'),
  P('retinaculo_lateral', 'Retináculo rotuliano lateral', 'fascia', 2, 'articular'),
  P('bursa_prerrotuliana_subcutanea', 'Bursa prerrotuliana subcutánea', 'bursa', 2, 'articular', 'bursa_prerrotuliana'),
  P('bursa_infrarrotuliana_subcutanea', 'Bursa infrarrotuliana subcutánea', 'bursa', 2, 'articular'),
  P('bursa_tuberosidad', 'Bursa subcutánea de la tuberosidad tibial', 'bursa', 2, 'articular'),
  // Venas y nervio subcutáneos: se quitan con la capa de fuera (revisión anatómica, 2026-11)
  P('vena_safena_mayor', 'Vena safena mayor', 'vena', 2, 'neurovascular', 'venas_miembro_inferior'),
  P('vena_safena_menor', 'Vena safena menor', 'vena', 2, 'neurovascular', 'venas_miembro_inferior'),
  P('rama_infrarrotuliana', 'Rama infrarrotuliana del nervio safeno', 'nervio', 2, 'neurovascular'),
];

// Puntos de referencia: posición en modelos/rodilla-puntos.json (la escribe
// el script, de las etiquetas de Z-Anatomy). Para lo que no es una pieza
// entera («tuberosidad tibial»). `hueso`: la pieza en cuya superficie está
// (índice por estructura, bloque 0.1: tocar la tibia enseña lo que tiene su
// sitio en la meseta o la tuberosidad).
const ZONAS_RODILLA = [
  { id: 'tuberosidad_tibial', nombre: 'Tuberosidad tibial', hueso: 'tibia' },
  { id: 'polo_inferior_rotula', nombre: 'Polo inferior de la rótula', hueso: 'rotula' },
  { id: 'epicondilo_femoral_lateral', nombre: 'Epicóndilo femoral lateral', hueso: 'femur' },
  { id: 'epicondilo_femoral_medial', nombre: 'Epicóndilo femoral medial', hueso: 'femur' },
  { id: 'condilo_femoral_lateral', nombre: 'Cóndilo femoral lateral', hueso: 'femur' },
  { id: 'condilo_femoral_medial', nombre: 'Cóndilo femoral medial', hueso: 'femur' },
  { id: 'condilo_tibial_lateral', nombre: 'Cóndilo tibial lateral', hueso: 'tibia' },
  { id: 'condilo_tibial_medial', nombre: 'Cóndilo tibial medial', hueso: 'tibia' },
  { id: 'meseta_tibial', nombre: 'Meseta tibial', hueso: 'tibia' },
  { id: 'cabeza_perone', nombre: 'Cabeza del peroné', hueso: 'perone' },
  { id: 'cuello_perone', nombre: 'Cuello del peroné', hueso: 'perone' },
  { id: 'tuberculo_iliotibial', nombre: 'Tubérculo de Gerdy', hueso: 'tibia' },
  { id: 'tuberculo_aductor', nombre: 'Tubérculo del aductor', hueso: 'femur' },
  { id: 'fosa_intercondilea', nombre: 'Fosa intercondílea', hueso: 'femur' },
  { id: 'superficie_rotuliana_femur', nombre: 'Tróclea femoral', hueso: 'femur' },
];

// Claves de anatomía (data/anatomia.js) que usan los tests y el cribado de la región sin una pieza
// con esa misma clave: o se enseñan en otra pieza (`piezas`) o no están en el modelo, con su motivo.
// Un test unitario exige que toda clave de la región tenga pieza o esté aquí (bloque 0.1).
const CLAVES_RODILLA = {
  art_patelofemoral: { piezas: ['rotula'], motivo: 'Es la articulación entre la rótula y la tróclea del fémur, sin pieza propia: se enseña al tocar la rótula.' },
  fosa_poplitea: { piezas: ['fascia_poplitea'], motivo: 'Es un espacio, no una pieza: se enseña al tocar la fascia poplítea, su techo.' },
  tensor_fascia_lata: { motivo: 'Está en la cadera, fuera del recorte del modelo.' },
  gluteo_medio: { motivo: 'Está en la cadera, fuera del recorte del modelo.' },
  art_cadera: { motivo: 'Está fuera del recorte del modelo.' },
  nervio_obturador: { motivo: 'Su recorrido está por encima del recorte del modelo.' },
};

// Vistas: dirección desde la que mira la cámara, en el sistema del .glb
// (Y arriba, Z hacia delante; rodilla derecha, así que medial es +X).
const VISTAS_RODILLA = [
  { id: 'anterior', nombre: 'Anterior', dir: [0, 0, 1] },
  { id: 'medial', nombre: 'Medial', dir: [1, 0, 0] },
  { id: 'lateral', nombre: 'Lateral', dir: [-1, 0, 0] },
  { id: 'posterior', nombre: 'Posterior', dir: [0, 0, -1] },
];

export const MODELOS_3D = {
  rodilla: {
    lado: 'derecha',
    archivo: 'modelos/rodilla.glb',
    capaEntrada: 2, // la piel (capa 1) apagada al entrar
    puntos: 'modelos/rodilla-puntos.json',
    inserciones: 'modelos/rodilla-inserciones.json', // motor de movimiento (lib/movimiento3d.js)
    // Tendones con formas intermedias en la flexión (tools/modelo-3d/envolventes.mjs; docs/entrena-3d.md,
    // «Tendones que se doblan»): su tramo libre, en mm de altura respecto al eje de flexión, entre el final del
    // vientre (con el fémur) y su apoyo en la tibia, elegido por músculo midiendo (docs/entrena-3d.md). Solo los
    // que no dejan asomar nada nuevo a través de la fascia hasta 70°, el tramo con formas (los demás músculos
    // probados: el grácil, el sartorio y los gemelos asomaban por debajo de sus vecinos; la cabeza larga del
    // bíceps no mejoraba a ningún ángulo).
    envolventes: {
      semimembranoso: { desde: 20, hasta: -50 },
      semitendinoso: { desde: 20, hasta: -50 },
      biceps_corto: { desde: 100, hasta: -50 },
      // Solo con el músculo aislado (soloAislado: sin juego «flexion», con todo a la vista siguen con la piel lineal;
      // formas cada 20°, vacías desde el primer ángulo en que empeoran; docs/entrena-3d.md).
      gracil: { desde: 60, hasta: -90, soloAislado: true },
      sartorio: { desde: 60, hasta: -90, soloAislado: true },
      gemelo_medial: { desde: 30, hasta: -160, soloAislado: true },
      gemelo_lateral: { desde: 30, hasta: -160, soloAislado: true },
      biceps_largo: { desde: 100, hasta: -50, soloAislado: true },
    },
    piezas: PIEZAS_RODILLA,
    zonas: ZONAS_RODILLA,
    vistas: VISTAS_RODILLA,
    claves: CLAVES_RODILLA,
    credito: 'Modelo: Z-Anatomy (CC BY-SA 4.0), derivado de BodyParts3D © The Database Center for Life Science (CC BY-SA 2.1 Japón); recortado y simplificado por PhysiQ, que dibujó la plica medial (esquemática, tipo B de Sakakibara) y la piel (esquemática). Visor: three.js (MIT).',
  },
};
