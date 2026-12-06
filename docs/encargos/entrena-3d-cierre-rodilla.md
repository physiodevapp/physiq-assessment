# Encargo: cierre de la flexión de rodilla en Entrena 3D (plan acordado con Edu, 2026-12-06)

Rama de trabajo: `claude/medicion-flexion-1796558884` (commit y push ahí; sin PR; formato de commit de `CLAUDE.md`).
Sesión coordinadora: `session_01XHaL5GFrLrxX12sCGGiNre` (avísala con send_message al terminar cada paso o al pedir relevo).

## Por qué este plan

Tras el paso 3 (isquiotibiales con su fascia), Edu preguntó si se está llegando al límite de lo que se puede corregir.
Respuesta acordada: el modelo son mallas estáticas de Z-Anatomy movidas con pesos por distancia, un pliegue en el
sombreador y una bisagra; cada arreglo de pesos tiende a pasar el problema a otra pieza. Quedan unos pocos arreglos con
causa concreta, y después se cierra la rodilla con un criterio explícito de «suficientemente bueno» y sus límites
documentados. Objetivo de Edu después: sacar Entrena 3D a un repositorio aparte y construir las demás articulaciones
(empezando por hombro) con lo aprendido, así que **lo aprendido debe quedar escrito para reutilizarlo**.

## Criterio de «suficientemente bueno» (fíjalo en `docs/entrena-3d.md` en el paso 5, con cifras)

- **Tiene que estar bien:** en la vista de entrada del visor (con piel o desde la fascia, capas de entrada), de 0 a
  120° y en las vistas habituales (anterior, posterior, medial, lateral, oblicuas), no se ve nada que confunda a un
  alumno: ninguna pieza honda asomando por una superficial, ningún hueso dentro de otro, ningún ligamento atravesando
  hueso, ningún salto de forma al mover el deslizador. Lo mismo en los tests (Lachman, cajones, valgo/varo, rotaciones,
  deslizamiento de la rótula) a su ángulo.
- **Se acepta y se documenta como límite:** a 130–140°, aplastamiento sin conservar volumen (gemelos), cruce interno
  entre músculos que no se ve desde fuera, capas casi coplanares en el pliegue con la piel puesta, detalles de piezas
  aisladas en ángulos extremos, bordes de malla de origen de Z-Anatomy.
- Traducirlo a umbrales medibles con `tools/modelo-3d/medir-flexion.mjs` (p. ej. mm² visibles de piezas «que no
  deberían verse» por vista y ángulo en 0–120°) y, donde sea razonable, a pruebas unitarias o de humo que fallen si
  vuelve a pasar.

## Pasos (uno por sesión salvo que quepan; en orden, porque todos tocan el `.glb` o la pose)

1. **H5 — bíceps femoral por la fascia lata y la cintilla** (Edu lo ve tras el paso 3: captura
   `docs/encargos/capturas-cierre-rodilla/1-biceps-por-fascia-tras-paso3.png` en la rama `ccr-6f05e0a2-i1hynl`, vista
   posterolateral en flexión). Hipótesis del paso 3: misma causa (el paso 4e de `ajustes.mjs` lo trataba aparte de su
   fascia); probar `CAMPO_4E_TAMBIEN`/`SIGUE_FASCIA` como en el paso 3. Modelo: **Fable**.
2. **Colateral medial** (capturas 2 y 3 de esa carpeta):
   - la porción profunda pasa de repente por delante de la superficial a partir de cierto ángulo (captura 2, ~51°);
     anatómicamente la profunda va siempre por debajo de la superficial, pegada a la cápsula y al menisco medial;
   - el LCM atraviesa la tibia en ciertos ángulos (captura 3, 129°, LCM seleccionado) — ya medido como «LCM
     superficial: su forma es una banda recta y entra en el epicóndilo (hasta 43 vértices, 3,2 mm)»;
   - Edu pregunta si es normal la porción profunda en flexión en una «zona púrpura» de su captura; si al mirar la
     captura no se identifica esa zona, dilo en el aviso para preguntarle.
   Propuesta: calcular las dos porciones juntas fuera del visor y por ángulo, como los cruzados (`cruzados.mjs`), con
   la profunda siempre bajo la superficial y ninguna dentro del hueso; incluir los tests valgo/varo. Modelo: **Fable**.
3. **Cartílago articular** (Edu, 2026-12-06): añadir el cartílago de fémur (cóndilos y tróclea), meseta tibial y cara
   posterior de la rótula. Primero mirar si Z-Anatomy lo trae (preferible, con su licencia); si no, dibujarlo PhysiQ
   como capa de grosor anatómico sobre el hueso (con fuente leída para el grosor) y nombrarlo como dibujado por PhysiQ,
   igual que la plica y la piel. Pieza rígida con su hueso, en su capa y sistema, con ficha y clave de anatomía si
   procede. Reexportar, regenerar `rodilla-pliegue.json` y `rodilla-cruzados.json`, y medir: el hueco fémur-tibia
   pasa a ser cartílago contra cartílago; comprobar que no se interpenetran en 0–140° y en los tests. Modelo: **Fable**.
4. **H15 opción (c) — meniscos que se deslizan hacia atrás** lo justo para no entrar en el cóndilo (ahora con
   cartílago), calculado por ángulo fuera del visor como los cruzados, contrastado con el desplazamiento publicado
   (p. ej. Vedi 1999, resonancia dinámica; leerlo antes de usar cifras). Medir cápsula, ligamentos meniscotibiales y
   poplíteo después. Modelo: **Fable**.
5. **Cierre**: medición completa final; fijar el criterio de arriba con cifras en `docs/entrena-3d.md`; sección
   «Límites conocidos de la rodilla» (qué no se arregla con esta técnica y qué haría falta: rodadura con fuente,
   formas por ángulo de todos los tejidos simuladas en Blender, conservación de volumen en el pliegue); y sección
   **«Lecciones para las siguientes articulaciones»** pensada para el repositorio aparte y el hombro (qué hacer desde
   el principio: cartílago desde el inicio, campos de pesos compartidos músculo-fascia, ligamentos por ángulo fuera
   del visor, herramienta de medición desde el primer movimiento, criterio de «suficientemente bueno» antes de
   empezar, qué se descartó y por qué). Actualizar la Fase R de `MIGRATION_PLAN.md`. Modelo: **Opus** si solo es
   documentación y medición con herramientas existentes; Fable si hace falta tocar geometría.

Fuera de este plan (Opus, otra sesión, puede ir en paralelo porque no toca el modelo): la cabecera de Entrena en
pantalla ancha («Créditos» sobre la racha). No la hagas aquí.

## Reglas

- Antes de empezar, lee entero el «Relevo» y la «Regla de relevo» de `docs/entrena-3d-medicion-flexion.md`.
- Un arreglo por paso; medir antes y después con la medición completa; no subir topes de pruebas existentes para que
  pasen; `node tests/unit.js` y humo `entrena-3d*` con `--solo` en verde.
- Edu ha delegado la secuencia y revisará en el móvil **al final del plan**, no entre pasos: no te pares a esperar su
  revisión; si un paso sale peor que lo que arregla, revierte y dilo en tu aviso. Lo anatómico nuevo (cartílago,
  deslizamiento de meniscos) necesita fuente leída y queda marcado «pendiente de revisión del usuario».
- Regla de relevo: pasado ~50 % de contexto, punto estable, «Relevo» actualizado, commit, push y aviso a la
  coordinadora. Al terminar cada paso, aviso con: commit, qué cambió, antes → después, precio, y qué debe mirar Edu
  en el móvil (se acumula para la revisión final).
