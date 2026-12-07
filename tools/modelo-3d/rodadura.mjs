// ============================================================
// PhysiQ-Assessment · TOOLS/MODELO-3D/RODADURA.MJS
// Experimento de rodadura (2026-12-07, pendiente de revisión del usuario). Calcula la tabla `trasladar` de la
// flexión de data/movimientos3d.js: la traslación de la tibia acoplada a la flexión del modelo de OpenSim de
// Rajagopal 2016 (walker_knee_r, translation1 y translation2 cada 10°; licencia MIT), recortada donde nuestros
// huesos chocan. No la carga la app ni se despliega. Sin navegador.
//   node tools/modelo-3d/rodadura.mjs              imprime la tabla (se pega a mano en los datos)
//   RODADURA=1 node tools/modelo-3d/rodadura.mjs --comprobar   holgura fémur–tibia de la flexión con los datos actuales
//
// Rajagopal da la traslación del origen de la tibia en el sistema del fémur (su tibia gira alrededor de ese
// origen, que en extensión está en el centro de la rodilla): aquí se supone que ese centro es el punto medio de
// nuestro eje transepicondíleo. translation1 va por el eje y de su articulación y translation2 por el z, que en
// el sistema del fémur (X anterior, Y arriba) son (−0,1243, 0,9898) y (0,9922, 0,1240): salen de la orientación
// del marco de la articulación (−1,64157, 1,44618, 1,5708 rad, secuencia x-y-z).
// Recorte: la componente anteroposterior (en el sistema de la tibia) se deja entera; la proximal es la menor entre
// la de Rajagopal y la mayor que deja entre fémur y tibia la holgura de la bisagra en ese ángulo (como poco
// HOLGURA_MM). Si la anteroposterior sola ya mete un hueso en otro, la proximal sale negativa (la tibia se
// aparta): eso es del modelo, no de la fuente.
// ============================================================
import { preparar, HOLGURA_MM } from './separar-tests.mjs';

export const RAJAGOPAL = {   // metros, cada 10° de 0 a 120°
  t1: [0, 0.000479, 0.000835, 0.001086, 0.001251, 0.001346, 0.001391, 0.001403, 0.0014, 0.0014, 0.001421, 0.001481, 0.001599],
  t2: [0, 0.000988, 0.001899, 0.002734, 0.003492, 0.004173, 0.004777, 0.005305, 0.005756, 0.00613, 0.006427, 0.006648, 0.006792],
  ejeY: [-0.1243, 0.9898], ejeZ: [0.9922, 0.1240],   // (anterior, arriba) en el sistema del fémur
};
// Traslación de Rajagopal en un nudo, en el sistema de la tibia girada (anterior, proximal), mm
export function rajagopalEnTibia(i) {
  const ant = (RAJAGOPAL.t1[i] * RAJAGOPAL.ejeY[0] + RAJAGOPAL.t2[i] * RAJAGOPAL.ejeZ[0]) * 1000, sup = (RAJAGOPAL.t1[i] * RAJAGOPAL.ejeY[1] + RAJAGOPAL.t2[i] * RAJAGOPAL.ejeZ[1]) * 1000;
  const t = i * 10 * Math.PI / 180, c = Math.cos(t), s = Math.sin(t);
  // flexión: el eje proximal de la tibia va hacia delante del fémur y el anterior, hacia abajo
  return { femur: [ant, sup], tibia: [ant * c - sup * s, ant * s + sup * c] };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { todos, holguraGiros, puntos, poseHuesos } = await preparar(), flex = todos.find(m => m.id === 'flexion');
  const sinTr = { ...flex, acoplamientos: flex.acoplamientos.filter(a => !a.trasladar) };
  const con = (a, ant, prox) => holguraGiros('tibia', poseHuesos({ ...sinTr, acoplamientos: [...sinTr.acoplamientos, { trasladar: [[0, 0, 0], [Math.max(a, 1), ant, prox]], mueve: ['tibia', 'perone'], fuente: 'x' }] }, Math.max(a, 1) === a ? a : 0, puntos, todos).tibia);
  if (process.argv.includes('--comprobar')) {
    let peor = Infinity, en = 0; for (let a = 0; a <= 140; a += 2) { const h = holguraGiros('tibia', poseHuesos(flex, a, puntos, todos).tibia || []); if (h < peor) { peor = h; en = a; } }
    console.log(`flexión: holgura mínima fémur–tibia ${peor.toFixed(2)} mm (a ${en}°)`); process.exit(0);
  }
  const tabla = [[0, 0, 0]];
  console.log('ángulo | Rajagopal en el fémur (ant, sup) | en la tibia (ant, prox) | holgura bisagra | con AP sola | proximal recortada | holgura final');
  for (let i = 1; i <= 12; i++) { const a = i * 10, r = rajagopalEnTibia(i), [ant, prox] = r.tibia;
    const h0 = holguraGiros('tibia', poseHuesos(sinTr, a, puntos, todos).tibia), ref = Math.max(HOLGURA_MM, Math.min(h0, 5.9)), hAP = con(a, ant, 0);
    // proximal: de la de Rajagopal hacia abajo, en pasos de 0,1 mm, hasta que la holgura sea la de referencia
    let p = prox, h = con(a, ant, p); while (h < ref - 0.005 && p > -8) { p = +(p - Math.max(0.1, Math.min(1, ref - h))).toFixed(2); h = con(a, ant, p); }
    p = Math.floor(p * 10) / 10; h = con(a, ant, p);
    tabla.push([a, +ant.toFixed(1), p]);
    console.log(`${a} | ${r.femur.map(x => x.toFixed(1)).join(', ')} | ${ant.toFixed(1)}, ${prox.toFixed(1)} | ${h0.toFixed(2)} | ${hAP.toFixed(2)} | ${p} | ${h.toFixed(2)}`); }
  console.log(`\n        { trasladar: ${JSON.stringify(tabla).replace(/,/g, ', ')},`);
}
