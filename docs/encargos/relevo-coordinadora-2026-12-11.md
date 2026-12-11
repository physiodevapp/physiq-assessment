# Relevo de la sesión coordinadora (2026-12-11)

Sesión anterior: `session_01XHaL5GFrLrxX12sCGGiNre` («Revisión flexión rodilla 3D»), archivada al escribir esto. Sin
sesiones hijas abiertas: todas archivadas. Edu (usuario) prefiere español, mensajes cortos, y que se le avise al
terminar cada paso.

## Hecho y en `main`

- **PR #659:** rodilla 3D cerrada:
  - medición de la flexión;
  - cartílago y meniscos;
  - LCM;
  - ficha completa en el movimiento;
  - botón Movimiento como interruptor;
  - doble toque medido con la hora del toque;
  - pruebas de humo de Entrena sin esperas fijas.
- **PR #660:** enlaces fijos a 10 escenas de rodilla (`entrena.html#rodilla/3d/<id>[?angulo=N]`) y
  `docs/catalogo-3d-rodilla.md`, generado por `node tests/gen-catalogo-3d.mjs` y guardado por `node tests/unit.js`.
  Se marcaron como revisadas por Edu cuatro cosas: la racha en dos líneas, Movimiento como interruptor, «toca fuera»
  y el LCM en el epicóndilo.
- **PR #661:** pendiente del test del dial sin la esquina posterolateral, en `docs/entrena-3d.md`. Ver «Pendientes de
  la rodilla».

## Decisiones vigentes

- **Kinatomia (repo aparte) aplazado.** Por recomendación del proyecto de claude.ai «Pruebas Ortopédicas»:
  - el repo se separa solo cuando empiece de verdad una segunda articulación;
  - sin sincronización automática al principio;
  - sin conector MCP por ahora.

  El plan y la respuesta del proyecto están en la conversación de la sesión anterior. Resumen:
  - kinatomia = anatomía y mecánica;
  - PhysiQ = lo clínico;
  - contrato de ids;
  - Z-Anatomy como esqueleto único para unir articulaciones más adelante: cervical–hombro, cadera–rodilla,
    rodilla–tobillo, hombro–codo.
- **Hombro en 3D solo si se cumple el criterio del proyecto.** Al cerrar la rodilla en su guía, se mira:
  - si Edu usó las escenas;
  - si los puntos de mecánica con apoyo visual se superaron antes en los repasos.

  Si es que sí: hombro por planos con escenas fijas (ABER con Bankart y Hill-Sachs, O'Brien, belly press, ERLS,
  inserciones, retracción escapular). Sin movimiento libre al principio. Si es que no: hombro con esquemas y Kenhub.
- **Rodadura aparcada.** Rama `claude/rodadura-rodilla`, commit 448c52d. Se hará con el motor de articulaciones no
  bisagra del hombro.
- **Proyecto «Pruebas Ortopédicas» (claude.ai).** Edu sube allí `catalogo-3d-rodilla.md`, `kenhub-anatomia.md` y sus
  instrucciones, en la carpeta «claude» del proyecto. Las instrucciones de Edu han evolucionado: tienen D1, plazos y
  Kenhub con búsqueda. Pide siempre su versión actual antes de proponerle cambios.

## Pendientes de la rodilla

Fuente: `docs/entrena-3d.md`, «Pendientes» y «Patología en 3D».

1. **Varo a 0°:** no existe. Necesita una fuente leída para la apertura a 0°.
2. **Valgo a 0°:** resaltar los cruzados, releyendo Briese 2025. La cápsula posterior, no, porque no hay fuente.
3. **Test del dial:** resaltar el poplíteo, el ligamento popliteoperoneo y el arqueado. Necesita una fuente de su
   tensión en rotación externa a 30° y 90°.
4. **Patología en 3D por niveles:**
   - 1: estructura marcada como rota, sin cifras;
   - 2: más desplazamiento, con cifra con fuente;
   - 3: geometría nueva, caro.

   Recomendado: nivel 1 para LCA, LCP, LCM y LLE, solo si Edu usa las escenas en el proyecto.
5. **Catálogo, para revisar por Edu:**
   - filtros propuestos;
   - campos ⚠ (postura del paciente y manos);
   - `alias` en inglés.
6. **Rótula:** el límite articular sin fuente. Sería Grelsamer 1994, doi 10.1177/036354659402200111, si Edu aporta
   el PDF.
7. **Límites aceptados** (no son tareas): meniscos sin retroceso, poplíteos dentro de la tibia, LLE recto, gemelos y
   bíceps a 120–140°.

**Al cambiar una escena o un test de rodilla:** regenerar el catálogo y avisar a Edu para que lo suba al proyecto.

## Uso

- Plan Max. Límite semanal reiniciado el jueves 2026-12-10.
- Edu tiene 2 «Restablecimientos de Fable» gratis, que caducan el 9 de marzo de 2027. Guárdalos para la geometría del
  hombro.
- Regla: Opus salvo para la geometría (Fable); de una sesión en una sesión cuando el uso vaya justo.

## Archivos de trabajo

- `docs/encargos/` en la rama `ccr-6f05e0a2-i1hynl`: encargos anteriores y este relevo.
- Las ramas `claude/medicion-flexion-1796558884`, `claude/escenas-rodilla` y `claude/pendiente-dial` ya están
  fusionadas.
