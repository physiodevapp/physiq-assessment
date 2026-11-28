// ============================================================
// PhysiQ-Assessment · DATA/MOVIMIENTOS3D.JS
// Movimientos del modo 3D de Entrena (bloque 0.3 de docs/entrena-3d.md, Fase R). El motor es
// lib/movimiento3d.js; aquí solo van los datos, por región:
//   { id, nombre, articulacion,
//     mueve: ['tibia', 'perone'],           // huesos del modelo que giran (el resto queda quieto)
//     eje: ['<punto>', '<punto>'],           // dos puntos de modelos/<región>-puntos.json: el eje pasa
//                                            // por su punto medio y va del primero al segundo
//     rango: [min, max], referencia,         // grados; en la referencia todo alargamiento es 0
//     fuente: '<clave de data/referencias.js>',
//     acoplamientos?: [{ eje, mueve?, tramo: [desde, hasta], factor, fuente }] }
// Cada movimiento, su rango, su eje y cada «se tensa en…» salen de una fuente leída y pasan por la
// revisión del usuario (decisiones 2 y 3 del plan). Vacío hasta el 0.4 (flexión-extensión de rodilla).
// ============================================================

export const MOVIMIENTOS_3D = {
  rodilla: [],
};
