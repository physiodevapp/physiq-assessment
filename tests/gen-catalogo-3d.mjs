// Escribe docs/catalogo-3d-rodilla.md (lógica en tests/catalogo-3d.mjs). Uso: node tests/gen-catalogo-3d.mjs
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { catalogo3d, catalogoMarkdown, RUTA_CATALOGO } from './catalogo-3d.mjs';

const c = catalogo3d();
if (c.errores.length) { console.error('El catálogo no se puede generar:\n- ' + c.errores.join('\n- ')); process.exit(1); }
writeFileSync(fileURLToPath(new URL('../' + RUTA_CATALOGO, import.meta.url)), catalogoMarkdown(c) + '\n');
console.log(`${RUTA_CATALOGO}: ${c.escenas.length} escenas.`);
