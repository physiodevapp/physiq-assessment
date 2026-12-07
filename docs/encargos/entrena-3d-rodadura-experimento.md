# Encargo: experimento de rodadura del fémur en la flexión de rodilla (Entrena 3D)

Acordado con Edu el 2026-12-07, tras cerrar la rodilla con el plan de `entrena-3d-cierre-rodilla.md`.

## Qué es y por qué

Hoy la tibia gira como una bisagra alrededor del eje transepicondíleo. En una rodilla real el fémur además rueda y se
desliza hacia atrás sobre la meseta (más el cóndilo lateral), con rotación interna de la tibia acoplada, y los meniscos
retroceden con él. Edu quiere probarlo **como experimento con punto de decisión**, no como arreglo comprometido. Motivo
extra: el hombro (siguiente articulación, en un repositorio aparte) tampoco es una bisagra (traslación de la cabeza
humeral, ritmo escapulohumeral), así que que el sistema sepa mover una articulación no bisagra es una lección para él.

Estimación previa (coordinadora, no medida): versión simple ~70–80 % de cumplir el criterio de cierre sin problemas
nuevos a la vista, 1–2 sesiones; versión completa ~40–50 %, 3–5 sesiones. Riesgo mayor: los tejidos blandos están
ajustados a la bisagra (pesos, pliegue poplíteo, isquiotibiales, bíceps) y desplazar la tibia puede devolver problemas
del hueco poplíteo.

## Rama

Rama nueva **`claude/rodadura-rodilla`** creada desde la punta de `claude/medicion-flexion-1796558884` (con el ajuste
de la rótula ya hecho). No toques `claude/medicion-flexion-1796558884`: es la rodilla cerrada y aprobada, el plan B.
Sin PR. Formato de commit de `CLAUDE.md`. La vista previa de Cloudflare de la rama nueva será
`https://claude-rodadura-rodilla-physiq-assessment.edu-gamboa-rodriguez.workers.dev/entrena`.

## Fase 1 (esta sesión): versión simple y medición, sin arreglar tejidos

1. Lee entero `docs/entrena-3d.md` («Criterio de cierre de la rodilla», «Límites conocidos de la rodilla»,
   «Lecciones…») y el «Relevo» y la «Regla de relevo» de `docs/entrena-3d-medicion-flexion.md`.
2. **Fuente:** la traslación de la tibia acoplada a la flexión del modelo de Rajagopal 2016 (OpenSim, licencia MIT, ya
   aceptada y anotada en `modelos/LICENCIA.txt` para el acoplamiento `acercar` de la rótula). Lee el archivo del modelo
   y di qué funciones trae (traslaciones en x/y por ángulo; si trae rotación axial, dilo). Si no es accesible o no trae
   traslación, para y avisa antes de inventar nada.
3. Añádela como acoplamiento de la flexión en `data/movimientos3d.js`/`lib/movimiento3d.js` (como `acercar`), recortada
   donde nuestros huesos choquen (cartílago con cartílago, sin hueso dentro de hueso), detrás de una opción para poder
   comparar con y sin ella.
4. Regenera todo lo que depende de la pose de la tibia (tope del pliegue, cruzados, colateral, meniscos, `separa` de los
   tests; el relevo dice el orden) y pasa `medir-flexion.mjs --criterio`.
5. **Mide sin arreglar los tejidos:** qué empeora respecto a la rodilla cerrada (asoma por la fascia, piel, hueco
   poplíteo, bíceps, isquiotibiales, «Pegado al hueso», triángulos vueltos), y si los meniscos ahora pueden retroceder
   en vez de amoldarse.
6. **Punto de decisión:** en el aviso, di claramente: (a) el criterio aguanta o casi → propones fase 2 (arreglar lo poco
   que se rompa; después quizá la versión completa por cóndilo con fuentes de resonancia en rodillas vivas, que pueden
   requerir PDFs de Edu); o (b) se rompe mucho → recomiendas descartar y la rodilla queda como está. Con cifras.

Sube lo que tengas (aunque sea experimental) a `claude/rodadura-rodilla` con las pruebas en verde o con lo que falla
dicho claramente. Escribe un «Relevo» en `docs/entrena-3d-medicion-flexion.md` de esa rama.

## Reglas

- Edu revisa al final de la fase 1 (decide sí o no a la fase 2). No esperes revisión antes.
- Lo anatómico nuevo (la rodadura) con fuente leída y «pendiente de revisión del usuario».
- Regla de relevo: pasado ~50 % de contexto, punto estable, relevo, commit, push y aviso a la coordinadora.
- Avisa a la sesión coordinadora (`session_01XHaL5GFrLrxX12sCGGiNre`, send_message) al terminar o al pedir relevo,
  con: commit, qué cambió, antes → después, qué debe mirar Edu en el móvil y la recomendación del punto de decisión.
- Vas cerca del límite de uso semanal: si te cortan, deja el relevo al día lo antes posible.
