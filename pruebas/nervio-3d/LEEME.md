# Prueba: nervio peroneo común dibujado por código (2026-12-06)

Experimento pedido por el usuario. No forma parte de la app ni se publica en el hub (`deploy-to-hub.yml` no copia `pruebas/`). No fusionar en `main` sin decidirlo.

Pregunta: ¿se puede dibujar por código, sin datos de una persona real, el nervio peroneo común con la precisión del modelo de Z-Anatomy?

- `trazar.py`: coloca el recorrido solo a partir de huesos, bíceps femoral y los puntos óseos de `modelos/rodilla-puntos.json` (no lee ninguna pieza `nervio_*`). Escribe `dibujado.json`.
- `medir.py`, `perfil.py`: comparan con la línea media del nervio real (y de sus ramas superficial y profunda). Umbrales fijados antes de medir: cabeza y cuello del peroné, máximo < 5 mm; resto, máximo < 10 mm.
- `index.html`: visor para comparar (Real / Dibujado / Ambos, color por distancia).

Uso: `python3 -I trazar.py ../../modelos/rodilla.glb ../../modelos/rodilla-puntos.json` y después `python3 -I perfil.py` con los mismos argumentos.

Aviso: antes de colocar los puntos se vio por error la altura total del nervio real (el recuadro que lo contiene). La división del ciático se colocó igualmente por conocimiento anatómico (7 cm sobre la interlínea), no con ese dato.

Resultado: cabeza y cuello del peroné, media 2,8 mm, máx 7,1 mm (no pasa); resto, media 12,9 mm, máx 18,1 mm (no pasa). División del ciático 4,5 cm más baja que en el modelo.
