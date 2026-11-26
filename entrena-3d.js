// Entrena · «Anatomía 3D» (docs/entrena-3d.md): visor del modelo de una región
// con three.js (lib/vendor/three, MIT). Entrena lo carga con import() solo al
// entrar en el modo. Paso 2 del documento: «Explorar» (girar, vistas, quitar
// capas, sistemas, tocar para elegir, aislar, Kenhub), sin puntos. Nunca pide
// ni guarda datos del paciente.
import * as THREE from './lib/vendor/three/three.module.js';
import { OrbitControls } from './lib/vendor/three/addons/controls/OrbitControls.js';
import { GLTFLoader } from './lib/vendor/three/addons/loaders/GLTFLoader.js';
import { MODELOS_3D, CAPAS_3D, SISTEMAS_3D } from './data/modelo3d.js';
import { estadoInicial3d, piezaVisible, piezasVisibles, quitarCapa, ponerCapa, pieza } from './lib/modelo3d.js';
import { enlacesAnatomia } from './lib/tests-4b.js';

// Colores fijos por tipo de tejido (iguales en los dos temas: el fondo es el de la página).
const COLOR = {
  hueso: 0xe6d9bd, ligamento: 0xc8d3dc, menisco: 0xb9d2e6, capsula: 0xb3c1cc, grasa: 0xeecb6a,
  bursa: 0x7fb0e6, fascia: 0xd6cdc2, musculo: 0xb4544b, tendon: 0xebe6da, nervio: 0xf0c53f,
  arteria: 0xd44444, vena: 0x4b6fd4,
};
const OPACIDAD = { capsula: 0.55, fascia: 0.5, bursa: 0.85 };
const TOQUE_PX = 8;                  // un toque que se mueve más es un giro, no una elección

const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const cssColor = v => { const c = getComputedStyle(document.documentElement).getPropertyValue(v).trim(); try { return new THREE.Color(c || '#2c66d6'); } catch (e) { return new THREE.Color('#2c66d6'); } };

export function soporta3d() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; }
}

// Pinta el visor en `raiz` (vacía). Devuelve { destruir }.
export async function montarVisor(raiz, region) {
  const M = MODELOS_3D[region];
  if (!M) throw new Error('sin modelo 3D para ' + region);
  const E = estadoInicial3d(M);
  raiz.innerHTML = `
    <div class="visor-3d" data-listo="0">
      <canvas aria-label="Modelo 3D de la ${esc(region)} ${esc(M.lado)}. Arrastra para girar, pellizca para acercar y toca una estructura para elegirla. Debajo está la misma lista de estructuras como botones."></canvas>
      <p class="visor-cargando" role="status">Cargando el modelo…</p>
      <button class="v3-restablecer" data-v3="restablecer" aria-label="Restablecer la vista" title="Restablecer la vista">↺</button>
    </div>
    <div class="v3-barra" role="group" aria-label="Vistas">
      ${M.vistas.map(v => `<button class="btn btn-mini" data-v3-vista="${v.id}">${esc(v.nombre)}</button>`).join('')}
    </div>
    <div class="v3-elegida" id="v3Elegida" aria-live="polite"></div>
    <section class="tarjeta v3-capas" aria-label="Capas">
      <div class="v3-capa-fila"><button class="btn btn-mini" data-v3="poner" aria-label="Poner capa">＋</button>
        <p class="v3-capa-txt" id="v3Capa"></p>
        <button class="btn btn-mini" data-v3="quitar" aria-label="Quitar capa">−</button></div>
      <div class="v3-sistemas" role="group" aria-label="Sistemas">${SISTEMAS_3D.map(s => `<button class="chip-btn" data-v3-sis="${s.id}" aria-pressed="true">${esc(s.nombre)}</button>`).join('')}</div>
    </section>
    <details class="tarjeta v3-lista"><summary id="v3ListaTit"></summary><div class="v3-lista-btns" id="v3Lista"></div></details>
    <p class="v3-credito">${esc(M.credito)} <a class="enlace-ext" href="modelos/LICENCIA.txt" target="_blank" rel="noopener noreferrer">Licencia</a></p>`;

  const caja = raiz.querySelector('.visor-3d'), canvas = caja.querySelector('canvas');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  const escena = new THREE.Scene();
  const camara = new THREE.PerspectiveCamera(35, 1, 0.005, 5);
  escena.add(new THREE.HemisphereLight(0xffffff, 0x8a7f74, 1.6));
  const luz = new THREE.DirectionalLight(0xffffff, 1.6); luz.position.set(0.3, 0.6, 1); camara.add(luz); escena.add(camara);
  const controles = new OrbitControls(camara, canvas);
  controles.enableDamping = false; controles.rotateSpeed = 0.8;

  const gltf = await new GLTFLoader().loadAsync(M.archivo);
  const mallas = {};
  gltf.scene.traverse(o => {
    if (!o.isMesh) return;
    const p = pieza(M, o.name); if (!p) return;
    const op = OPACIDAD[p.tipo];
    o.material = new THREE.MeshStandardMaterial({ color: COLOR[p.tipo], roughness: 0.75, metalness: 0, side: THREE.DoubleSide, transparent: !!op, opacity: op || 1, depthWrite: !op });
    o.userData.base = { color: COLOR[p.tipo], opacidad: op || 1 };
    mallas[p.id] = o;
  });
  escena.add(gltf.scene);
  const centro = new THREE.Box3().setFromObject(gltf.scene).getCenter(new THREE.Vector3());
  const radio = new THREE.Box3().setFromObject(gltf.scene).getBoundingSphere(new THREE.Sphere()).radius;

  let pedido = false;
  const render = () => { if (pedido) return; pedido = true; requestAnimationFrame(() => { pedido = false; renderer.render(escena, camara); }); };
  controles.addEventListener('change', render);
  const ajustar = () => {
    const w = caja.clientWidth, h = caja.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); camara.aspect = w / h; camara.updateProjectionMatrix(); render();
  };
  const ro = new ResizeObserver(ajustar); ro.observe(caja);
  const ponerVista = id => {
    const v = M.vistas.find(x => x.id === id) || M.vistas[0];
    const dist = radio / Math.sin(THREE.MathUtils.degToRad(camara.fov / 2)) * 0.95;
    camara.position.copy(centro).add(new THREE.Vector3(...v.dir).multiplyScalar(dist));
    controles.target.copy(centro); camara.up.set(0, 1, 0); controles.update(); render();
  };

  // Visibilidad, resaltado y paneles: todo sale de E.
  function pintar() {
    const resalte = cssColor('--q');
    for (const p of M.piezas) {
      const m = mallas[p.id], b = m.userData.base;
      m.visible = piezaVisible(p, E);
      const elegida = E.elegida === p.id, apagada = E.elegida && !elegida && !E.aislada;
      m.material.color.set(elegida ? resalte : b.color);
      m.material.emissive.set(elegida ? resalte : 0x000000); m.material.emissiveIntensity = elegida ? 0.35 : 0;
      const op = apagada ? Math.min(b.opacidad, 0.18) : b.opacidad;
      m.material.opacity = op; m.material.transparent = op < 1; m.material.depthWrite = op >= 1;
    }
    const capa = CAPAS_3D.find(c => c.n === E.capa);
    raiz.querySelector('#v3Capa').innerHTML = E.aislada ? '<b>Pieza aislada</b>' : `<b>Capa ${E.capa} de 7</b> · ${esc(capa.nombre)}`;
    raiz.querySelector('[data-v3="quitar"]').disabled = !!E.aislada || quitarCapa(M, E) === E.capa;
    raiz.querySelector('[data-v3="poner"]').disabled = !!E.aislada || ponerCapa(M, E) === E.capa;
    raiz.querySelectorAll('[data-v3-sis]').forEach(b => { b.setAttribute('aria-pressed', String(E.sistemas.has(b.dataset.v3Sis))); b.disabled = !!E.aislada; });
    const vis = piezasVisibles(M, E);
    raiz.querySelector('#v3ListaTit').textContent = `Estructuras a la vista (${vis.length})`;
    raiz.querySelector('#v3Lista').innerHTML = vis.slice().sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))
      .map(p => `<button class="chip-btn" data-v3-pieza="${p.id}" aria-pressed="${E.elegida === p.id}">${esc(p.nombre)}</button>`).join('');
    const el = raiz.querySelector('#v3Elegida'), pz = E.elegida && pieza(M, E.elegida);
    if (!pz) el.innerHTML = '<p class="v3-pista">Toca una estructura para ver qué es.</p>';
    else {
      const an = pz.anatomia ? enlacesAnatomia({ anatomia: [pz.anatomia] }) : [];
      el.innerHTML = `<div class="tarjeta v3-ficha"><p class="v3-nombre">${esc(pz.nombre)}</p>
        ${an.map(e => `<p class="anat"><span class="anat-etq">Anatomía</span> <a href="${esc(e.url)}" target="_blank" rel="noopener noreferrer" title="Abrir en Kenhub${e.ingles ? ' (sin versión en español)' : ''}${e.nota ? ' · ' + esc(e.nota) : ''}">${esc(e.nombre)}${e.ingles ? ' <span class="anat-en">EN</span>' : ''} ↗</a></p>`).join('')}
        <div class="fila-btn">${E.aislada ? '<button class="btn" data-v3="todo">Mostrar todo</button>' : '<button class="btn" data-v3="aislar">Aislar</button>'}<button class="btn" data-v3="soltar">Quitar selección</button></div></div>`;
    }
    render();
  }

  // Girar alrededor de lo aislado (o del centro de la rodilla), sin cambiar la distancia.
  const enfocar = punto => { const d = punto.clone().sub(controles.target); camara.position.add(d); controles.target.copy(punto); controles.update(); render(); };
  const elegir = id => { E.elegida = id; if (E.aislada && id !== E.aislada) E.aislada = null; pintar(); };
  const alClic = e => {
    const b = e.target.closest('button'); if (!b) return;
    const d = b.dataset;
    if (d.v3Vista) return ponerVista(d.v3Vista);
    if (d.v3Sis) { E.sistemas.has(d.v3Sis) ? E.sistemas.delete(d.v3Sis) : E.sistemas.add(d.v3Sis); if (E.elegida && !piezaVisible(pieza(M, E.elegida), E)) E.elegida = null; return pintar(); }
    if (d.v3Pieza) return elegir(E.elegida === d.v3Pieza ? null : d.v3Pieza);
    const a = d.v3; if (!a) return;
    if (a === 'restablecer') return ponerVista('anterior');
    if (a === 'quitar') { E.capa = quitarCapa(M, E); if (E.elegida && !piezaVisible(pieza(M, E.elegida), E)) E.elegida = null; return pintar(); }
    if (a === 'poner') { E.capa = ponerCapa(M, E); return pintar(); }
    if (a === 'aislar') { E.aislada = E.elegida; enfocar(new THREE.Box3().setFromObject(mallas[E.aislada]).getCenter(new THREE.Vector3())); return pintar(); }
    if (a === 'todo') { E.aislada = null; enfocar(centro); return pintar(); }
    if (a === 'soltar') { if (E.aislada) enfocar(centro); E.elegida = null; E.aislada = null; return pintar(); }
  };
  raiz.addEventListener('click', alClic);

  // Tocar sin arrastrar = elegir lo primero que hay bajo el dedo.
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
  let ini = null;
  const abajo = e => { ini = { x: e.clientX, y: e.clientY }; };
  const arriba = e => {
    if (!ini) return; const mov = Math.hypot(e.clientX - ini.x, e.clientY - ini.y); ini = null;
    if (mov > TOQUE_PX) return;
    const r = canvas.getBoundingClientRect();
    ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ptr, camara);
    const vis = Object.values(mallas).filter(m => m.visible && (!E.elegida || m.name === E.elegida || m.material.opacity > 0.2));
    const hit = ray.intersectObjects(vis, false)[0];
    elegir(hit ? (hit.object.name === E.elegida ? null : hit.object.name) : null);
  };
  canvas.addEventListener('pointerdown', abajo);
  canvas.addEventListener('pointerup', arriba);

  // Para las pruebas: dónde cae en pantalla el centro de una pieza visible.
  caja.proyectar = id => {
    const m = mallas[id]; if (!m || !m.visible) return null;
    const c = new THREE.Box3().setFromObject(m).getCenter(new THREE.Vector3()).project(camara), r = canvas.getBoundingClientRect();
    return { x: r.left + (c.x + 1) / 2 * r.width, y: r.top + (1 - c.y) / 2 * r.height };
  };
  caja.estado = () => ({ capa: E.capa, elegida: E.elegida, aislada: E.aislada, sistemas: [...E.sistemas], visibles: Object.values(mallas).filter(m => m.visible).length });

  ajustar(); ponerVista('anterior'); pintar();
  caja.querySelector('.visor-cargando').remove();
  caja.dataset.listo = '1';

  return {
    destruir() {
      ro.disconnect(); controles.dispose(); raiz.removeEventListener('click', alClic);
      canvas.removeEventListener('pointerdown', abajo); canvas.removeEventListener('pointerup', arriba);
      gltf.scene.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } });
      renderer.dispose();
    },
  };
}
