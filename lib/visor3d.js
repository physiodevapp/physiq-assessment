// ============================================================
// PhysiQ-Assessment · LIB/VISOR3D.JS
// Única puerta de Entrena al visor 3D, que vive en physiodevapp/kinatomia y se copia, fijado a un
// commit, en vendor/kinatomia/ (tools/vendor-kinatomia.mjs; docs/entrena-3d.md, «Entrena usa kinatomia»).
//
// REGIONES_3D dice qué regiones abre Entrena: el visor puede traer más (el hombro está en desarrollo allí,
// y su modelo no se copia), y sin este filtro Entrena las ofrecería solo por estar en sus datos.
// Módulo puro: three.js y el modelo solo se descargan con cargarVisor3d().
// ============================================================
import { MODELOS_3D as MODELOS } from '../vendor/kinatomia/data/modelo3d.js';
import { MOVIMIENTOS_3D as MOVIMIENTOS } from '../vendor/kinatomia/data/movimientos3d.js';
export { aciertaToque, zonaDetras, mismoLugar, lugarTexto, pieza } from '../vendor/kinatomia/lib/modelo3d.js';

export const REGIONES_3D = ['rodilla'];
const soloEntrena = datos => Object.fromEntries(REGIONES_3D.map(r => [r, datos[r]]));
export const MODELOS_3D = soloEntrena(MODELOS);
export const MOVIMIENTOS_3D = soloEntrena(MOVIMIENTOS);
export const cargarVisor3d = () => import('../vendor/kinatomia/entrena-3d.js');
