# Encargo: medir qué estructuras se superponen mal al flexionar la rodilla en Entrena 3D (sin corregir nada)

**Objetivo.** Hacer un inventario medido y reproducible de los fallos visuales del modelo `modelos/rodilla.glb` durante la flexión: piezas que se atraviesan, superficies que se dan la vuelta y lo que se ve desde fuera y no debería verse. Debe acabar en una tabla priorizada con una propuesta de arreglo para cada caso. **En esta sesión no se cambia el modelo, el exportador ni el visor.** Los arreglos irán después, de uno en uno, con mi revisión en el móvil entre cada uno.

## De qué rama partir

El trabajo 3D más reciente está en la rama `entrena-3d-meshopt` (66 commits por delante de `main` el 2026-12-06). Si ya está fusionada en `main`, parte de `main`. Si no, **parte de `entrena-3d-meshopt`** y haz tu commit en tu rama de sesión, sin tocar esa. Antes de medir, comprueba con `git log` que tienes sus últimos commits («los cruzados ya no se meten el uno en el otro a 45–60°» o posteriores).

La rama `ccr-da1f5715-xcv24m` (nervio peroneo dibujado por código, `pruebas/nervio-3d/`) es una prueba descartada. No la uses.

## Lee antes de empezar, entero (en la rama de partida)

- `docs/entrena-3d.md`. Lee sobre todo estas secciones:
  - «Pliegue del hueco poplíteo» y «Piel».
  - «Tendones que se doblan: trayectoria con envolventes».
  - «Cuádriceps cortado en la rótula» y «Músculos fuera del hueso».
  - «Gemelo y menisco» y «Nada atraviesa la tibia».
  - «Espacio entre la piel y las capas de debajo» (grasa subcutánea) y «Grasa del hueco poplíteo».
  - «Cruzados con su forma anatómica en el movimiento» y «Cruzados que se superponían».
  - «Cierre de rodilla» y los «Estado al cerrar…».

  Ahí está lo que ya se midió, se arregló o se probó y se descartó. No lo vuelvas a proponer sin decir por qué ahora sería distinto.
- `tools/modelo-3d/exportar.py` (pasos 5c, 5e, 5f, 6c, 6d y 7), `tools/modelo-3d/ajustes.mjs` (pasos 1–4e) y `tools/modelo-3d/envolventes.mjs` (formas intermedias `flexion_<ángulo>` y `aislado_<ángulo>`).
- `lib/movimiento3d.js` y `data/movimientos3d.js` (las poses).
- `entrena-3d.js`: `PLIEGUE`/`ponerPliegue()`, `fraccionTibia()`, las formas (`ponerFormas`), `formaCruzado()`, `separarCruzados()`, la forma de los colaterales, `cajaModelo` y los ganchos de prueba `caja.*` (`vertice`, `formaDentro`, `formaEnForma`, `distanciaFormas`, `formas`, `preparar`, `estado`).
- `tests/unit/entrena-3d.mjs` y las secciones `entrena-3d*` de `tests/smoke.mjs`: varias comprobaciones de «nada dentro del hueso» ya existen; reutilízalas.
- La tabla de la Fase R en `MIGRATION_PLAN.md`.

## Estado de partida: lo que dejó la sesión de Entrena 3D (hasta el 2026-12-06)

**Lo que ya se arregló y se midió** (está pendiente de mi revisión en el móvil, salvo donde se indica). Tu tarea con esto es comprobar que no ha vuelto a aparecer; no lo presentes como hallazgo nuevo:

- **Pliegue poplíteo** (shader `PLIEGUE`): muslo y pierna se aplastan contra el plano bisector en vez de atravesarse.
- **Ventana posterolateral a 120–140°**: cerrada con `peso_angular()` (paso 6c).
- **Piel** (capa 1) y **grasa subcutánea** (capa 2 de 9, pegada a la fascia).
- **Envolventes**:
  - el semimembranoso tiene formas con todo a la vista; está revisado por mí;
  - el semitendinoso y el bíceps corto tienen formas hasta 70°;
  - el grácil, el sartorio, los gemelos y el bíceps largo solo tienen el juego `aislado_*`.
- **Cuádriceps cortado en la rótula**, con el tendón del cuádriceps como pieza nueva, y ligamento rotuliano hasta la rótula.
- **Gemelos fuera del menisco** (opción B), y **fémur fuera del plantar y del origen del gemelo lateral** (paso 4c).
- **Nada atraviesa la tibia** (paso 4e): a 90–140°, como mucho 2 vértices nuevos dentro de la tibia por pieza con piel, salvo las excepciones de abajo.
- **Bursas prerrotulianas** que ya no asoman a 127–138°.
- **Vasos y nervios a 122°.**
- **Cruzados con su forma anatómica en el movimiento**: ninguno se mete en el otro de 0 a 140°.
- **Grasa del hueco poplíteo** (pieza dibujada por PhysiQ, capa 5).

**Restos que esa sesión ya conocía.** Mídelos primero:

1. **Rendija medial de la piel** en el pliegue a 120–140° (asoman la fascia crural y algo de la safena mayor).
2. **Línea fina en el pliegue poplíteo** a 90–140°: el pliegue aplasta piel y grasa contra el mismo plano.
3. **Vetas rojas junto al bíceps** a 120–140°, con la piel quitada, vistas a través de la fascia translúcida.
4. **Nervio peroneo común dentro del gemelo lateral**: 194 vértices a 120° (25 antes de la opción B). También entran más el bíceps corto y el plantar. Quedó pendiente de que yo dijera qué pieza veo; identifícala tú por medida.
5. **Semimembranoso con más codo a 60°** (39 triángulos vueltos; el tope del test se subió de 35 a 40).
6. **Plantar rozando el cóndilo a 140°**: hasta 8 vértices; el tope se subió de 5 a 8.
7. **Grasa subcutánea**: la tibia roza su cara interna a 120–140°, siempre bajo la piel opaca.
8. **Nervio safeno**: Z-Anatomy ya lo trae metido en el cóndilo tibial en reposo (115 vértices) y suma 10 más desde 60°.
9. **«Con todo a la vista, la piel lineal mete el semimembranoso y el semitendinoso en la tibia a 130–140° y los gemelos desde unos 100°»**: anotado por la mañana del 2026-12-05, antes del paso 4e. Comprueba si sigue.
10. **Músculos con solo el juego `aislado_*`**: grácil, sartorio, gemelos y bíceps largo. Con todo a la vista siguen con la piel lineal. Mide sus triángulos vueltos y si asoman por la fascia.

**Herramientas que ya existen.** Esa sesión dejó apuntado:
- Cómo reexportar: `Z-Anatomy.zip` con git y bpy 5.2.5 en un venv, unos 2,5 min. Con el código sin cambios reproduce el `.glb` byte a byte.
- Que `ajustes.mjs` y `envolventes.mjs` se pueden probar sobre `rodilla-sin-comprimir.glb` en unos 11 s.
- Que usó una página de prueba que posa el `.glb` en la CPU con las matrices, las formas y el pliegue del visor, y la captura con Playwright y `--use-angle=swiftshader`. **Esa página no está en el repo.** Rehazla dentro de tu herramienta.

**Revisiones mías en el móvil que siguen pendientes** (no las des por buenas): la lista de «Estado al cerrar rodilla (2026-12-05, noche)» de `docs/entrena-3d.md`.

## Mis observaciones en el móvil

(Rellénalas antes de enviar el encargo; si está vacío, dilo y sigue.)

*[ángulo · vista · capas o piel puesta/quitada · qué asoma o se cruza · nombre de la pieza en su ficha, si lo sé]*

## Qué hay que construir

Una herramienta reproducible, `tools/modelo-3d/medir-flexion.mjs`. No la carga la app y no se despliega.

1. **Que mida exactamente lo que pinta el visor.** El modelo está comprimido con meshopt, y el visor añade a la piel lineal las formas intermedias, el pliegue del shader, los huesos intermedios y las formas de los ligamentos calculadas en JS. Hay dos caminos:
   - **(a) Medir dentro del visor real.** Usa Chromium con swiftshader, abre Entrena y lee la geometría posada con los ganchos `caja.*`, añadiendo los que falten solo en tu herramienta o en un fichero de prueba, nunca en `entrena-3d.js`.
   - **(b) Reproducirlo fuera.** Carga el `.glb` con el decodificador de meshopt y reimplementa la pose.

   Recomiendo (a), porque no puede desviarse del visor. Ojo: el pliegue está en el shader, así que `getVertexPosition` no lo incluye; aplícalo tú con las mismas constantes y dilo. Elijas el que elijas, antes de medir nada demuestra que coincide con el visor: compara tu geometría con capturas del visor a 46°, 92° y 140°.
2. **Medir a 0, 30, 46, 60, 92, 120 y 140°**:
   - **Interpenetración por pares de piezas:** qué pares se cruzan, profundidad máxima y percentil 95 en mm, número de vértices y área aproximada. **Réstale lo que ya está en reposo**: Z-Anatomy trae inserciones metidas en el hueso, y el safeno metido en el cóndilo. Separa los contactos normales (dentro de la cápsula, cruzados entre sí, tendón sobre hueso) de los que no lo son.
   - **Triángulos dados la vuelta**, por pieza. Usa el mismo criterio que `docs/entrena-3d.md`: la normal posada contra la de reposo girada lo que gira ese sitio. Así las cifras se pueden comparar; por ejemplo, el semimembranoso tiene 39 a 60°. Si tus números de partida no coinciden con los del documento, investiga por qué antes de seguir.
   - **Lo visible desde fuera:** rayos paralelos cada 1,5 mm desde las siete vistas que ya se usaron. Hazlo en tres configuraciones: (i) con la piel puesta; (ii) sin piel ni grasa subcutánea, desde la capa de la fascia; (iii) con cada uno de los músculos de la lista del punto 10 aislado. Para cada vista, cuenta qué pieza «no debería verse» aparece y en qué zona, sin contar lo que se ve por los extremos abiertos del recorte.
   - El informe «Pegado al hueso» (mediana, p10, % por debajo de 0,8), como control.
3. **Sacar capturas** (Playwright, `deviceScaleFactor: 1`) de cada hallazgo importante. Guárdalas fuera del repo, en el scratchpad, con un nombre que diga ángulo, vista y capa (por ejemplo `140-oblicua-sin-piel.png`), y nómbralas así en la tabla de hallazgos.

## Qué tienes que entregar

- `docs/entrena-3d-medicion-flexion.md` (ruta del repo), con:
  - el método;
  - la comprobación de que tus poses son las del visor;
  - una tabla de hallazgos ordenada por lo que se ve en el móvil (lo que se ve con la piel puesta va primero, lo que solo aparece por dentro va al final), con zona, ángulos, cifras y si ya estaba en la lista de «Restos que esa sesión ya conocía» (con su número) o es nuevo;
  - las regresiones: cualquier cosa de «Lo que ya se arregló» que haya vuelto;
  - para cada hallazgo, la causa probable y una o dos propuestas de arreglo con su coste y su riesgo de romper otra zona;
  - el orden en que recomiendas abordarlos.
- Cruza mis observaciones del móvil con lo medido: cuáles se explican y cuáles no.
- Las capturas, enviadas como adjunto al terminar (no van al repo y la carpeta temporal se borra al cerrar la sesión). Si son muchas, agrúpalas en un `.zip`.
- Una nota en la Fase R de `MIGRATION_PLAN.md` y una línea en `docs/entrena-3d.md` («Cierre de rodilla») que enlacen el documento.
- Commit y push a la rama de la sesión. No abras PR. Sigue el formato de commit de `CLAUDE.md`.

## Reglas

- No toques `modelos/`, `exportar.py`, `ajustes.mjs`, `envolventes.mjs`, `entrena-3d.js` ni `data/`. Si para medir hace falta reexportar con Blender, hazlo en el scratchpad, nunca sobre el `.glb` del repo.
- No la hagas a la vez que otra sesión que esté cambiando el modelo 3D: si ves commits nuevos en `entrena-3d-meshopt` mientras mides, dilo.
- `node tests/unit.js` tiene que seguir pasando.
- Sé honesto con los límites: si una cifra es aproximada o una vista no se puede medir, dilo.
- Al terminar, resúmeme en el chat los 3–5 hallazgos más visibles y el primer arreglo que propones.
