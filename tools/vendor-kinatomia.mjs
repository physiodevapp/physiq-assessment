#!/usr/bin/env node
// Copia versionada del visor 3D: trae a vendor/kinatomia/ los archivos que Entrena usa de un commit
// concreto de physiodevapp/kinatomia. No la carga la app ni se despliega.
//
//   node tools/vendor-kinatomia.mjs /ruta/al/clon/de/kinatomia <commit>
//
// Lee los archivos del propio commit (git show), no de la carpeta de trabajo del clon, y escribe
// vendor/kinatomia/VERSION.json: repositorio, commit y SHA-256 de cada archivo. Un test unitario
// (tests/unit/vendor-kinatomia.mjs) falla si algo de la copia no coincide: no se edita a mano, se
// cambia en kinatomia y se vuelve a traer. Solo la rodilla: los modelos del hombro no se copian
// (lib/visor3d.js decide qué regiones abre Entrena).
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const RUTAS = ['LICENSE', 'entrena-3d.js', 'entrena-3d.css', 'lib/modelo3d.js', 'lib/movimiento3d.js', 'lib/vendor/three',
  'data/modelo3d.js', 'data/movimientos3d.js', 'modelos/LICENCIA.txt', 'modelos/rodilla.glb', 'modelos/rodilla-puntos.json',
  'modelos/rodilla-inserciones.json', 'modelos/rodilla-pliegue.json', 'modelos/rodilla-cruzados.json',
  'modelos/rodilla-colateral.json', 'modelos/rodilla-meniscos.json'];

const [clon, ref] = process.argv.slice(2);
if (!clon || !ref) { console.error('Uso: node tools/vendor-kinatomia.mjs /ruta/a/kinatomia <commit>'); process.exit(2); }
const git = (...a) => execFileSync('git', ['-C', clon, ...a], { maxBuffer: 64 * 1024 * 1024 });
const commit = git('rev-parse', '--verify', `${ref}^{commit}`).toString().trim();
const DESTINO = join(dirname(fileURLToPath(import.meta.url)), '..', 'vendor', 'kinatomia');

// Se lee todo antes de tocar la copia: si falta una ruta en ese commit, la anterior se queda como estaba.
const archivos = RUTAS.flatMap(r => {
  const lista = git('ls-tree', '-r', '--name-only', commit, '--', r).toString().split('\n').filter(Boolean);
  if (!lista.length) throw new Error(`${r} no existe en kinatomia@${commit}`);
  return lista;
}).sort().map(f => ({ f, datos: git('show', `${commit}:${f}`) }));

rmSync(DESTINO, { recursive: true, force: true });
for (const { f, datos } of archivos) { mkdirSync(dirname(join(DESTINO, f)), { recursive: true }); writeFileSync(join(DESTINO, f), datos); }
writeFileSync(join(DESTINO, 'VERSION.json'), JSON.stringify({ repositorio: 'physiodevapp/kinatomia', commit,
  archivos: Object.fromEntries(archivos.map(({ f, datos }) => [f, createHash('sha256').update(datos).digest('hex')])) }, null, 1) + '\n');
console.log(`${archivos.length} archivos de kinatomia@${commit.slice(0, 7)} en vendor/kinatomia/`);
