// Entrena usa el visor 3D de kinatomia copiado en vendor/kinatomia/ y fijado a un commit
// (tools/vendor-kinatomia.mjs; docs/entrena-3d.md, «Entrena usa kinatomia»). Se ejecuta desde tests/unit.js.
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { assert, leer, test, RAIZ, readFileSync, readdirSync, join } from './comun.mjs';
const { REGIONES_3D, MODELOS_3D, MOVIMIENTOS_3D } = await import('../../lib/visor3d.js');

const DIR = join(RAIZ, 'vendor', 'kinatomia');
const V = JSON.parse(readFileSync(join(DIR, 'VERSION.json'), 'utf8'));
const archivosEn = (dir, pre = '') => readdirSync(dir, { withFileTypes: true })
  .flatMap(e => e.isDirectory() ? archivosEn(join(dir, e.name), pre + e.name + '/') : [pre + e.name]);

console.log('\nEntrena 3D: copia fijada de kinatomia');

test('vendor/kinatomia: cada archivo es el del commit fijado, sin cambios a mano ni archivos de más', () => {
  assert.equal(V.repositorio, 'physiodevapp/kinatomia');
  assert.match(V.commit, /^[0-9a-f]{40}$/);
  assert.deepEqual(archivosEn(DIR).filter(f => f !== 'VERSION.json').sort(), Object.keys(V.archivos).sort());
  for (const [f, sha] of Object.entries(V.archivos))
    assert.equal(createHash('sha256').update(readFileSync(join(DIR, f))).digest('hex'), sha,
      `${f} no es el de kinatomia@${V.commit.slice(0, 7)}: cámbialo en kinatomia y tráelo con tools/vendor-kinatomia.mjs`);
});

test('vendor/kinatomia: las licencias del visor, de three.js y del modelo van con la copia', () => {
  assert.match(leer('vendor', 'kinatomia', 'LICENSE'), /^MIT License/);
  assert.match(leer('vendor', 'kinatomia', 'lib', 'vendor', 'three', 'LICENSE'), /The MIT License/);
  const lic = leer('vendor', 'kinatomia', 'modelos', 'LICENCIA.txt');
  for (const t of ['CC BY-SA 4.0', 'Z-Anatomy', 'BodyParts3D', 'Stanford University']) assert.ok(lic.includes(t), t);
});

test('Entrena abre en 3D solo la rodilla, y sus archivos están en la copia', () => {
  assert.deepEqual(REGIONES_3D, ['rodilla']);
  assert.deepEqual(Object.keys(MODELOS_3D), REGIONES_3D);
  assert.deepEqual(Object.keys(MOVIMIENTOS_3D), REGIONES_3D);
  for (const r of REGIONES_3D) for (const f of [MODELOS_3D[r].archivo, MODELOS_3D[r].puntos, MODELOS_3D[r].inserciones]) assert.ok(V.archivos[f], f);
});

test('Entrena llega al visor solo por lib/visor3d.js, nunca directamente a vendor/', () => {
  const vistos = new Set(), pila = ['entrena.js'];
  while (pila.length) {
    const f = pila.pop(); if (vistos.has(f)) continue; vistos.add(f);
    if (f.startsWith('vendor/')) continue;
    for (const m of leer(f).matchAll(/(?:from|import)\s*\(?\s*['"](\.[^'"]+)['"]/g)) {
      const r = new URL(m[1], 'file:///' + f).pathname.slice(1);
      assert.ok(!r.startsWith('vendor/') || f === 'lib/visor3d.js', `${f} importa ${r}`);
      pila.push(r);
    }
  }
  assert.ok(vistos.has('vendor/kinatomia/entrena-3d.js'));
});

test('un solo visor: la copia anterior no está en el repositorio ni en el despliegue, y vendor/kinatomia va entera', () => {
  const retirado = ['entrena-3d.js', 'entrena-3d.css', 'lib/modelo3d.js', 'lib/movimiento3d.js', 'lib/vendor', 'data/modelo3d.js',
    'data/movimientos3d.js', 'modelos', 'tools/modelo-3d'];
  const deploy = leer('.github', 'workflows', 'deploy-to-hub.yml').replace(/^\s*#.*$/gm, '');
  for (const f of retirado) assert.ok(!existsSync(join(RAIZ, f)), `${f}: el visor se cambia en kinatomia y se trae con tools/vendor-kinatomia.mjs`);
  assert.ok(!/entrena-3d|modelo3d|movimientos?3d|modelos\/|lib\/vendor/.test(deploy), 'el despliegue aún nombra la copia anterior');
  assert.ok(deploy.includes('cp -r vendor/kinatomia physiq-hub/assessment/vendor/'));
  // Se vacía la carpeta del hub antes de copiar, así que lo retirado desaparece también de allí
  assert.ok(deploy.indexOf('rm -rf physiq-hub/assessment') < deploy.indexOf('cp index.html') && deploy.includes('git add -A assessment/'));
});
