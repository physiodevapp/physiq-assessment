# Encargo: enlaces fijos a las escenas 3D de rodilla y su catálogo (Entrena 3D)

Acordado con Edu el 2026-12-07, tras la respuesta del proyecto «Pruebas Ortopédicas» al plan de kinatomia.

**Estado: pendiente.** Se lanza el jueves 10 de diciembre de 2026, tras el reinicio semanal del uso, salvo que Edu gaste
antes un «Restablecer gratis». Modelo: **Opus** (no toca la geometría).

## Contexto

- El repositorio aparte (kinatomia) se aplaza hasta que empiece de verdad una segunda articulación.
- Ahora se aprovecha la rodilla, que ya está hecha, desde el proyecto de claude.ai donde Edu practica tests ortopédicos
  en conversación.
- Ese proyecto tendrá un `catalogo.md` como conocimiento y, cuando trate un test, ofrecerá el enlace a su escena.
- Hoy Entrena no tiene enlaces fijos a una escena: el hash solo lleva la región o `#reto-AAAA`.

## Qué hacer

1. **Enlaces fijos.**
   - Formato: `entrena.html#rodilla/3d/<id>` (por ejemplo `#rodilla/3d/lachman`, `#rodilla/3d/flexion?angulo=90`),
     con los `id` de `data/movimientos3d.js`.
   - Abre el visor de Explorar en esa escena, con el ángulo si se da, dentro de los límites del movimiento.
   - Un `id` desconocido abre el visor normal y lo dice con un aviso.
   - Atrás vuelve al inicio, como hoy.
   - Pruebas unitarias y de humo para ello.
2. **`docs/catalogo-3d-rodilla.md`.**
   - Generado por un guion (`node tests/gen-catalogo-3d.mjs`) desde `data/movimientos3d.js`, `data/rodilla.js` y los
     tests 4b.
   - `node tests/unit.js` falla si el catálogo no está al día, como `docs/referencias.md`.
   - Campos por escena:
     - región y nombre;
     - tests y movimientos que muestra;
     - estructuras que carga o resalta;
     - hipótesis relacionadas (con los nombres de PhysiQ);
     - palabras clave (en español y los alias en inglés);
     - qué se ve, en una frase;
     - fuente;
     - enlace;
     - **filtro**: uno de `1 ¿Es mío?`, `2 ¿Está roto?`, `3 ¿Se sale?`, `4 ¿Qué lo cambia?`;
     - **qué mirar**: 1–2 detalles de técnica;
     - **posición** del paciente y del examinador, en una frase;
     - **estado**: `con fuente` o `dibujado por kinatomia`.
   - Sin diagnóstico diferencial: es clínico y se queda en la guía.
   - El campo filtro, «qué mirar» y «posición» salen del `criterio` y del `razonamiento` de los tests de la app. Lo que
     no esté ahí se deja vacío y marcado para que Edu lo revise; nunca se inventa.
   - Las URL apuntan a producción, `https://physiodevapp.github.io/physiq/assessment/entrena.html#…`.
3. Orden de las escenas, el que pidió el proyecto:
   1. Lachman con el LCA resaltado.
   2. Valgo a 0° y a 30°.
   3. Varo.
   4. Cajón posterior.
   5. Cajón anterior.
   6. Flexión 0–140°.
   7. Rotaciones tibiales.
   8. Deslizamiento lateral de la rótula.

## Pendientes apuntados (no hacer en esta sesión sin fuente y revisión de Edu)

- **Varo a 0°:** no existe (solo `varo_30`). Es un movimiento nuevo de tipo `apertura`, que necesita una fuente leída
  para la apertura y las estructuras que frenan a 0°, y la revisión de Edu, como los demás.
- **Valgo a 0°:** el proyecto quiere que se vea que a 0° sujetan también los cruzados y la cápsula posterior, y a 30°
  casi solo el LCM.
  - Comprobar qué resalta hoy `valgo_0` y con qué fuente (Briese 2025, Figueroa 2021, Henningsen 2023).
  - Si la fuente no lo dice, no se añade: queda como pendiente con su motivo.

## Reglas

- Formato de commit de `CLAUDE.md`, en una rama nueva.
- Antes de PR: `node tests/unit.js` y `node tests/smoke.mjs --solo` con las secciones `entrena*` afectadas.
- Los toques y las esperas de las pruebas, como dejó `15107c0`: doble toque con hora fija, esperas por condición.
- Avisar a la sesión coordinadora (`session_01XHaL5GFrLrxX12sCGGiNre`) al terminar o al pedir relevo.
- Vamos justos de uso semanal: una sola sesión, sin paralelo.
