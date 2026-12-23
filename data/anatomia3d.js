// ============================================================
// PhysiQ-Assessment · DATA/ANATOMIA3D.JS
// Lado Entrena del modelo 3D (docs/entrena-3d.md, «Visor preparado para
// kinatomia»): lo que une las piezas del modelo con el contenido de PhysiQ y
// que, por eso, no se irá con el visor al repositorio aparte (kinatomia).
//
//   piezas — pieza del modelo (id de vendor/kinatomia/data/modelo3d.js) → clave de ESTRUCTURAS
//            (data/anatomia.js): el enlace a Kenhub de su ficha
//            (enlacesPieza, entrena.js) y «Relacionado» (lib/indice3d.js).
//   claves — claves de ESTRUCTURAS que usan los tests y el cribado de la región
//            sin una pieza con esa misma clave: o se enseñan en otra pieza
//            (`piezas`) o no están en el modelo, con su motivo. Un test unitario
//            exige que toda clave de la región tenga pieza o esté aquí (bloque 0.1).
//
// Hasta 2026-12-11 la clave iba en cada pieza (`anatomia`) y los alias en
// MODELOS_3D.rodilla.claves; se separaron sin cambiar nada de lo que se ve.
// ============================================================

export const ANATOMIA_3D = {
  rodilla: {
    piezas: {
      femur: 'femur',
      tibia: 'tibia',
      perone: 'perone',
      rotula: 'rotula',
      lca: 'lca',
      lcp: 'lcp',
      menisco_medial: 'menisco_medial',
      menisco_lateral: 'menisco_lateral',
      grasa_hoffa: 'grasa_hoffa',
      capsula: 'art_rodilla',
      lcm_superficial: 'lcm',
      lcm_profundo: 'lcm',
      lle: 'lle',
      capsula_tibioperonea: 'art_tibioperonea',
      lig_cabeza_perone_ant: 'art_tibioperonea',
      lig_cabeza_perone_post: 'art_tibioperonea',
      nervio_peroneo_comun: 'nervio_peroneo_comun',
      arteria_femoral: 'arteria_femoral',
      arteria_poplitea: 'arteria_poplitea',
      vena_femoral: 'venas_miembro_inferior',
      vena_poplitea: 'vena_poplitea',
      arteria_tibial_posterior: 'arteria_tibial_posterior',
      ligamento_rotuliano: 'tendon_rotuliano',
      bursa_anserina: 'pata_ganso',
      bursa_prerrotuliana_subfascial: 'bursa_prerrotuliana',
      bursa_prerrotuliana_subtendinosa: 'bursa_prerrotuliana',
      recto_femoral: 'cuadriceps',
      vasto_lateral: 'cuadriceps',
      vasto_medial: 'cuadriceps',
      vasto_intermedio: 'cuadriceps',
      tendon_cuadricipital: 'cuadriceps',
      semimembranoso: 'semimembranoso',
      biceps_largo: 'biceps_femoral',
      biceps_corto: 'biceps_femoral',
      gemelo_medial: 'gastrocnemio',
      gemelo_lateral: 'gastrocnemio',
      popliteo: 'popliteo',
      aductor_mayor: 'aductores_cadera',
      cintilla_iliotibial: 'banda_iliotibial',
      bursa_prerrotuliana_subcutanea: 'bursa_prerrotuliana',
      vena_safena_mayor: 'venas_miembro_inferior',
      vena_safena_menor: 'venas_miembro_inferior',
    },
    claves: {
      art_patelofemoral: { piezas: ['rotula'], motivo: 'Es la articulación entre la rótula y la tróclea del fémur, sin pieza propia: se enseña al tocar la rótula.' },
      fosa_poplitea: { piezas: ['fascia_poplitea', 'grasa_poplitea'], motivo: 'Es un espacio, no una pieza: se enseña con su techo, la fascia poplítea, y la grasa que lo llena (dibujada por PhysiQ).' },
      tensor_fascia_lata: { motivo: 'Está en la cadera, fuera del recorte del modelo.' },
      gluteo_medio: { motivo: 'Está en la cadera, fuera del recorte del modelo.' },
      art_cadera: { motivo: 'Está fuera del recorte del modelo.' },
      nervio_obturador: { motivo: 'Su recorrido está por encima del recorte del modelo.' },
    },
  },
};

// Colores de los lugares en «Recorre el árbol» y «Relacionado» (uno por hipótesis del paso, en su orden): ninguno es
// el de un tejido (ni el rojo de las arterias, ni el azul de las venas, ni el amarillo de los nervios).
export const COLORES_LUGARES = ['#ff2bd6', '#22c55e', '#f59e0b', '#06b6d4', '#8b5cf6', '#a3e635', '#c2410c'];
