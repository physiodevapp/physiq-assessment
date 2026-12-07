# Encargo: «Relacionado» y «Anatomía en Kenhub» también en la ficha del movimiento (Entrena 3D)

Pedido por Edu el 2026-12-07. Rama: `claude/medicion-flexion-1796558884` (después del arreglo de la inserción femoral
del LCM; antes de push, `git fetch` + `git merge --no-edit FETCH_HEAD` de esa rama). Sin PR. Modelo: Opus (cambio de
interfaz acotado). No toques `claude/rodadura-rodilla`.

## Qué pasa hoy

Fuera del movimiento, la ficha de una pieza trae nombre, «Toca fuera para verla en su color», «Relacionado (N) ›»,
«Anatomía en Kenhub ↗», Aislar y Ocultar (captura 6). En el movimiento la ficha sale reducida (nombre, Aislar,
Ocultar, ✕; captura 5) para dejar sitio al panel del movimiento, y se pierden Relacionado y Kenhub.
Capturas en la rama `ccr-6f05e0a2-i1hynl`, `docs/encargos/capturas-cierre-rodilla/5-…` y `6-…`.

## Qué se decidió (opción 1)

- La ficha reducida del movimiento lleva un «Más ▾» (o el nombre tocable con indicador): al tocarlo se despliega la
  ficha completa (Relacionado, Kenhub, Aislar, Ocultar) y el panel del movimiento se encoge a una línea con solo el
  deslizador (y su valor). Al cerrarla («Menos ▴», ✕ o tocar fuera) vuelve todo como estaba. El deslizador sigue
  funcionando mientras está desplegada.
- «Relacionado» se abre igual que fuera del movimiento. Lo que cambia la vista («Ver en el modelo» de una hipótesis,
  test o paso) **sale del movimiento** y Atrás (botón del sistema, ‹ de «Viendo») vuelve **al movimiento en el mismo
  ángulo** (mismo movimiento, valor, capas y tejidos), con la ficha de la pieza abierta. Una sola vuelta, como la que
  ya existe de «Viendo» a la pieza.
- «Anatomía en Kenhub ↗» igual que fuera (nueva pestaña, «EN» si no hay artículo en español).
- Teclado y lector de pantalla: el «Más» es un botón con `aria-expanded`; el foco va al primer enlace al desplegar y
  vuelve al «Más» al plegar.

## Comprobar

- 320, 360 y 390 px, en vertical y en horizontal, con letra normal y grande (`conLetraGrande`): nada cortado ni
  montado, el deslizador visible y usable con la ficha desplegada.
- Escritorio (panel lateral del movimiento, `v3-mov-panel`).
- Smoke: nueva comprobación en la sección del movimiento (desplegar, abrir Relacionado, «Ver en el modelo», Atrás
  vuelve al movimiento en el mismo ángulo; Kenhub con su href). `node tests/unit.js` y `--solo entrena-3d*` en verde.
- Documenta en `docs/entrena-3d.md` y en la fila de `entrena-3d.js` de `CLAUDE.md` si cambia lo que describe.
- Al terminar, avisa a la sesión coordinadora (`session_01XHaL5GFrLrxX12sCGGiNre`, send_message) con el commit y qué
  debe mirar Edu en el móvil.

## Añadido (Edu, 2026-12-07): el botón Movimiento como interruptor

Capturas en `docs/encargos/capturas-cierre-rodilla/` de la rama `ccr-6f05e0a2-i1hynl`: `2-actual-primer-toque.png` y
`3-actual-segundo-toque-menu.png` (cómo es ahora) y `4-propuesta-activo.png` y `5-propuesta-lista-desde-panel.png`
(maqueta aprobada por Edu, hecha solo con CSS/DOM en la página).

Hoy (`abrirMenu('movimiento')` en `entrena-3d.js`): el primer toque entra en la flexión sin menú; los siguientes abren
y cierran el menú (lista agrupada de movimientos y tests + explicación: escala «esquema», ligamentos, piel virtual,
fuentes); solo la ✕ del panel sale. Cambia a:

1. **El botón Movimiento enciende y apaga**: un toque entra, otro sale (como la ✕). Activo se ve marcado (relleno con
   el color de acento, en los dos temas), con `aria-pressed` y la etiqueta del ángulo que ya lleva. Deja de abrir menú.
2. **La lista se elige desde el panel**: el nombre del movimiento del panel pasa a ser un selector visible
   («Flexión de rodilla ▾», que se note tocable a 320 px con letra grande) que abre la misma lista agrupada y, plegada
   al final, la explicación que hoy lleva el menú (no se pierde nada de su contenido ni sus fuentes). Se abre con la
   misma animación desde el selector y se cierra igual que los demás menús (fuera, Escape, Atrás).
3. **Recordar**: al volver a entrar en la misma visita al visor, vuelve el último movimiento y su valor.
4. La ✕ del panel se queda y hace lo mismo que apagar el botón. El icono de la leyenda (▤) del panel se queda.

Ojo con lo que hoy depende del menú del botón: el modo del inicio en 3D, «Recorre el árbol»/«¿Qué test es?»
(`quetest3d` usa el movimiento sin menú) y las pruebas de humo que tocan el botón dos veces (`entrena-3d-movimiento`,
`entrena-3d-tests`, `entrena-3d-inicio`): actualízalas al comportamiento nuevo, sin quitar lo que comprueban
(grupos de la lista, explicación con Kono 2020 y Nha 2008, el pie atenuado y sin toques con la lista abierta, etc.).
Documenta el cambio en `docs/entrena-3d.md` (decisión del usuario, 2026-12-07).
