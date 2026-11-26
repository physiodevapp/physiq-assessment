# Entrena 3D: piloto de rodilla

**Estado: propuesta, pendiente de revisión del usuario. No hay nada implementado.** Las decisiones
están numeradas al final para aceptarlas o cambiarlas una a una. Nace de la conversación de 2026-11
sobre cómo ubicar en un modelo anatómico las hipótesis del árbol de la fase 4.

## Qué es y qué no es

- Un **modo nuevo de Entrena** (`entrena.html`) para memorizar *dónde* está cada hipótesis del árbol
  de la rodilla: se toca la estructura en un modelo 3D que se puede girar, quitar capas y aislar.
- Sigue las reglas de Entrena (`docs/entrena.md`): lee los mismos datos que la app (`CIF_TREES`,
  `HYPOTHESES`), no pide ni guarda datos del paciente, no carga `app.js`, `state.js` ni `phase4*.js`.
- **No es un atlas** ni sustituye a Kenhub: el modelo enseña lo justo para ubicar las hipótesis, y cada
  estructura sigue enlazando a su artículo de Kenhub como en la 4b.
- **No escribe texto clínico nuevo.** El único dato clínico nuevo es *dónde* va cada hipótesis
  (`lugar`, abajo) y el orden de las capas, y los dos los revisa el usuario antes de `main`.
- Solo en Entrena. La app de valoración no carga nada de esto.

## Elecciones

| | Elección | Por qué |
|---|---|---|
| Librería | **three.js** (MIT) | Ligera en el móvil, la más usada. Elegir una estructura tocándola, resaltarla, hacer transparente lo de encima, quitar capas y cortar con un plano son ejemplos estándar. Babylon.js hace lo mismo con más peso; VTK.js solo compensa con estudios de imagen reales; `<model-viewer>` pone puntos pero cuesta aislar estructuras. |
| Modelo | **Z-Anatomy** (CC BY-SA 4.0), derivado de **BodyParts3D** (CC BY-SA 2.1 Japón) | El único libre con todo el cuerpo separado por estructuras y capas (huesos, cápsulas y ligamentos, músculos y tendones, bursas, nervios, vasos), con nombre, y del mismo sujeto, así que las capas encajan. |
| Región piloto | **Rodilla** | Es la parte que Z-Anatomy más rehízo respecto a BodyParts3D (cápsula con los ligamentos poplíteos, cruzados, sinovial) y la única con un atlas libre de resonancia (SPL Knee Atlas, Harvard) para comparar al revisarla. Sus 20 hipótesis son casi todas de una estructura concreta. |

Descartados como modelo: los atlas de resonancia o TAC (más fieles, pero un paciente distinto por
región, pocas regiones y licencia por comprobar; el de rodilla solo se usa para comparar, no se
distribuye) y BioDigital, Complete Anatomy o Zygote (de pago, sin permiso para redistribuir).

## Lo que aún no sé (se comprueba en el paso 1)

- **Qué estructuras de la rodilla trae Z-Anatomy de verdad.** No lo he descargado todavía. Dudo de la
  grasa de Hoffa, la plica sinovial medial, el ligamento patelofemoral medial, las bursas
  prerrotuliana, infrarrotuliana, anserina y del semimembranoso, y el cartílago articular separado
  del hueso. Lo que no esté se marca como zona sobre otra estructura o queda fuera (decisión 6).
- **El texto exacto de su licencia** y la lista de piezas con licencia no comercial (su README cita el
  oído interno y un riñón; ninguna hace falta aquí).
- **Cuánto pesa la rodilla exportada** y si va fluida en un móvil modesto.
- **Dónde se ejecuta Blender** para exportar: en el contenedor de la sesión (instalarlo es pesado,
  pero posible) o en tu ordenador con el script del repositorio.

## El modelo

### Preparación (una vez, fuera de la app)

1. Descargar Z-Anatomy (formato Blender) y leer su `LICENSE`.
2. Un script de Blender en el repositorio, `tools/modelo-3d/exportar.py` (no lo carga la app;
   `blender -b Z-Anatomy.blend -P tools/modelo-3d/exportar.py -- rodilla`), que:
   - toma **solo** las estructuras de una lista cerrada (la de abajo), nunca por patrón, para que no
     entre nada no pedido ni ninguna pieza con licencia no comercial;
   - recorta lo que sobra (el fémur desde el tercio medio, la tibia y el peroné hasta el tercio
     medio, los músculos del muslo y la pierna en ese tramo), reduce triángulos y exporta un único
     `modelos/rodilla.glb` con cada estructura como malla con nombre propio;
   - **rodilla derecha** (decisión 4), en extensión, en la orientación anatómica.
3. El `.glb` se guarda en el repositorio. Si una revisión pide corregir una pieza, se corrige en el
   script (o en Blender, dejando escrito qué se cambió) y se vuelve a exportar.

### Estructuras (lista cerrada, por comprobar en el paso 1)

Salen de las claves `anatomia` que ya usan los tests de rodilla (`data/anatomia.js`), más lo que hace
falta para que las capas tengan sentido:

- **Huesos:** fémur distal, tibia proximal, peroné proximal, rótula.
- **Articular:** cartílago tibiofemoral y patelofemoral (si viene separado), menisco medial y lateral,
  cápsula, sinovial, grasa de Hoffa.
- **Ligamentos:** cruzado anterior y posterior, colateral medial y lateral, poplíteo oblicuo y
  arqueado, patelofemoral medial (si existe), articulación tibioperonea proximal.
- **Tendones y fascia:** tendón cuadricipital, tendón rotuliano, retináculos, cintilla iliotibial
  (tramo distal), pata de ganso (sartorio, grácil, semitendinoso).
- **Músculos (tramo de la rodilla):** vastos, recto femoral, bíceps femoral, semimembranoso,
  semitendinoso, gastrocnemio (dos cabezas), poplíteo, sóleo (origen).
- **Bursas:** prerrotuliana, infrarrotuliana, anserina, del semimembranoso-gastrocnemio.
- **Nervios y vasos:** nervio peroneo común, nervio tibial, arteria y vena poplíteas.

El tensor de la fascia lata, el glúteo medio y la cadera aparecen en los tests (fuerza de cadera,
descartar cadera) pero no son lugar de ninguna hipótesis de rodilla: no entran.

### Datos

- `modelos/rodilla.glb` + `modelos/LICENCIA.md` (atribución, licencia, qué se modificó).
- `data/modelo3d.js`: **datos técnicos, no clínicos.** Por región: archivo, qué malla del `.glb` es
  cada clave de `ESTRUCTURAS` (una clave puede ser varias mallas: «cuádriceps» = cuatro vastos y recto),
  a qué capa y a qué sistema pertenece cada malla, las vistas fijas (cámara anterior, medial, lateral,
  posterior) y las **zonas** con coordenadas: un punto con nombre sobre una estructura, para lo que no
  es una pieza entera («tuberosidad tibial», «polo inferior de la rótula», «epicóndilo femoral
  lateral»). Las coordenadas se marcan con una herramienta de desarrollo, `tools/modelo-3d/marcar.html`
  (tocas el modelo y copia el punto), nunca a ojo.
- `lugar` en cada hipótesis de `data/rodilla.js`: **dato clínico**, junto al resto del contenido de la
  región, para que se revise con ella.

```js
ro5: { …, lugar: { estructuras: ['tendon_rotuliano'], zonas: ['polo_inferior_rotula'] } },
ro17: { …, lugar: { zonas: ['plica_medial'] } },        // si el modelo no trae la plica
pq1: no lleva (no está en HYPOTHESES)
```

Una hipótesis sin un sitio en el cuerpo llevaría `lugar: null` con su motivo en un comentario; en la
rodilla no hay ninguna (las de cadera o columna que remite el árbol, pasos 2b y 2c, son de otra
región).

## Capas (dato clínico, lo revisa el usuario)

Propuesta de orden, de fuera a dentro; «Quitar capa» quita la de arriba y «Poner capa» la devuelve:

1. Fascia, cintilla iliotibial, retináculos y bursas superficiales (prerrotuliana, anserina).
2. Músculos.
3. Tendones (cuadricipital, rotuliano, pata de ganso) e inserciones.
4. Nervios y vasos (no son una capa en sentido estricto: también se ponen y quitan aparte).
5. Cápsula, colaterales, ligamentos posteriores, bursa del semimembranoso.
6. Interior de la articulación: cruzados, meniscos, grasa de Hoffa, sinovial, cartílago.
7. Huesos.

Además, cuatro interruptores por sistema (huesos · ligamentos y cápsula · músculos y tendones ·
nervios y vasos), para combinaciones que el orden no da («solo huesos y ligamentos»).

## Interacción

- **Girar** con un dedo, **acercar** pellizcando, **mover** con dos dedos (`OrbitControls`, MIT,
  copiado con three.js). Doble toque: centra en lo tocado. «Restablecer vista».
- **Vistas fijas**: Anterior · Medial · Lateral · Posterior, las mismas palabras que las zonas del
  dolor de la fase 3 (`zonas` de `data/rodilla.js`), para relacionar el modelo con los pasos 3 a 7.
- **Tocar** una estructura (sin arrastrar: un toque que se mueve menos de 8 px): se resalta, el resto
  se vuelve translúcido y abajo aparece su nombre con «Anatomía (Kenhub) ↗» (`enlacesAnatomia()`, como
  en la 4b) y «Aislar» (solo ella) / «Mostrar todo».
- **Accesible sin 3D**: debajo del lienzo, la lista de estructuras visibles como botones, que hacen lo
  mismo que tocarlas. Sirve con teclado y lector de pantalla y es lo que usan las pruebas.
- Sin WebGL, el modo dice que el dispositivo no lo admite y no aparece en el inicio.
- Sin giro automático; con «reducir movimiento», las transiciones de cámara son inmediatas.
- **El gesto de volver desde el borde izquierdo de Entrena no se activa sobre el lienzo** (chocaría con
  girar). Atrás del sistema funciona como en el resto de Entrena.
- Colores de resaltado de los tokens del tema (`getComputedStyle` al pintar), en claro y oscuro.

## Modos (piloto)

1. **Explorar** (sin puntos): capas, aislar, vistas y Kenhub. Es también donde el usuario revisa el
   modelo (paso 3).
2. **¿Dónde está?**: el nombre de una hipótesis; hay que tocar su lugar. Acierta si el toque cae en una
   malla de sus `estructuras` o a menos de un radio de una de sus `zonas`. Con un fallo, se resalta el
   lugar correcto y se dice qué se tocó. Las de derivación (`ro11`, fracturas) llevan «🚑» como en las
   hojas.
3. **¿Qué sale aquí?**: se resalta un lugar; se elige la hipótesis entre las del mismo paso del árbol
   (las vecinas, como «¿De quién es este test?»), con el número del paso de la hoja.
4. **Del árbol al cuerpo**: un paso (p. ej. «Paso 5 — Dolor medial persistente»); hay que ubicar todas
   sus hipótesis.

Puntos, tiempo por pregunta, récords y Atrás, como los demás modos de Entrena. Lo que se deduce leyendo
no se pregunta: nunca «¿dónde está la lesión del LCA?» con el LCA ya resaltado.

## Propuesta de `lugar` para las 20 hipótesis (lo revisa el usuario)

Punto de partida: las claves `anatomia` de sus tests. Donde una clave del test no es el lugar (fuerza,
complicaciones, descartar otra región) se dice.

| Hipótesis | Lugar propuesto | Nota |
|---|---|---|
| ro1 Artrosis | cartílago tibiofemoral (o zonas en cóndilos y meseta) | El test cita el cuádriceps (fuerza): no es lugar |
| ro2 Lesión meniscal | menisco medial, menisco lateral | |
| ro3 Dolor patelofemoral | articulación patelofemoral (cara posterior de la rótula, tróclea) | |
| ro4 LCA | ligamento cruzado anterior | |
| ro5 Tendinopatía rotuliana | tendón rotuliano, zona polo inferior de la rótula | |
| ro6 Banda iliotibial | cintilla iliotibial, zona epicóndilo femoral lateral | TFL, glúteo medio y fémur salen de los tests: no son lugar |
| ro7 Bursitis de la pata de ganso | pata de ganso, bursa anserina | |
| ro8 LCM | ligamento colateral medial | |
| ro9 LCP | ligamento cruzado posterior | El cuádriceps sale del test: no es lugar |
| ro10 LLE y esquina posterolateral | ligamento colateral lateral, poplíteo, poplíteo arqueado | |
| ro11 Fracturas (rótula o meseta) 🚑 | rótula, zona meseta tibial | Arteria poplítea y nervio peroneo son complicaciones del test: no son lugar |
| ro12 Inestabilidad rotuliana | rótula, articulación patelofemoral, ligamento patelofemoral medial si existe | |
| ro13 Grasa de Hoffa | grasa de Hoffa (o zona infrarrotuliana profunda) | Por comprobar en el modelo |
| ro14 Bursitis pre e infrarrotuliana | bursas prerrotuliana e infrarrotuliana | Por comprobar en el modelo |
| ro15 Apofisitis (Osgood-Schlatter, Sinding-Larsen-Johansson) | zonas tuberosidad tibial y polo inferior de la rótula | La cadera sale del test que la descarta: no es lugar |
| ro16 Lesión osteocondral | zonas en los cóndilos femorales | Qué cóndilo o cóndilos, lo decides tú |
| ro17 Plica sinovial medial | plica (o zona en la sinovial medial) | Por comprobar en el modelo |
| ro18 Tibioperonea proximal | articulación tibioperonea proximal | El bíceps femoral sale del test: no es lugar |
| ro19 Nervio peroneo común | nervio peroneo común, zona cuello del peroné | |
| ro20 Quiste poplíteo (Baker) | bursa del semimembranoso-gastrocnemio (o zona entre semimembranoso y gemelo medial) | El menisco medial sale del test: no es lugar |

## Peso y rendimiento

- **Se carga solo al entrar en un modo 3D** (`import()` de three.js y `fetch` del `.glb`); el resto de
  Entrena no cambia de peso.
- three.js y `OrbitControls` **copiados en `lib/vendor/three/`** con una versión exacta y su `LICENSE`
  (nada de CDN: Entrena tiene que funcionar sin conexión, y una CDN rompe el «sin dependencias»).
- Presupuesto de partida: `.glb` de **3 MB o menos** y **unos 150 000 triángulos o menos**, sin
  compresión que necesite un decodificador aparte (Draco); si no cabe, compresión meshopt (decodificador
  en JS, pequeño). Densidad de píxeles limitada a 2. Se mide en un móvil modesto antes de los modos.
- `sw.js` guarda el modelo **al usarlo**, no al instalar (que no pese a quien no usa el modo).
- `deploy-to-hub.yml` copia `modelos/` y `lib/vendor/three/`; un test unitario lo comprueba, como con
  el resto de archivos.

## Licencias

- **three.js** (MIT): su aviso en `lib/vendor/three/LICENSE`.
- **Modelo**: `modelos/rodilla.glb` es una obra derivada de Z-Anatomy y BodyParts3D, así que **se
  publica bajo CC BY-SA 4.0**, con `modelos/LICENCIA.md` (atribución a Z-Anatomy y a BodyParts3D ©
  The Database Center for Life Science, enlace a la licencia y qué se cambió). El crédito se ve en el
  modo, como el de la silueta de la fase 2.
- El «compartir igual» afecta **solo al archivo del modelo**: no al código de la app ni a las hojas
  (CC BY-NC-ND 4.0). Se comprueba con el `LICENSE` de Z-Anatomy en el paso 1, antes de exportar nada.
- No se usa ninguna pieza de Z-Anatomy con licencia no comercial (la lista cerrada del script lo
  garantiza; test unitario sobre los nombres del `.glb`).

## Revisión anatómica

Antes de cualquier modo con puntos, el usuario revisa el modelo en «Explorar» contra un atlas (Kenhub;
el SPL Knee Atlas para comparar formas e inserciones), estructura por estructura, con una lista en este
documento: correcta · corregir · quitar. Lo que no se pueda corregir bien se quita del modelo y su
hipótesis pasa a una zona sobre otra estructura. Después, la tabla de `lugar` y el orden de capas.

## Pruebas

- **Unitarias** (`tests/unit/entrena-3d.mjs`): cada clave de `data/modelo3d.js` existe en `ESTRUCTURAS`
  y en el `.glb` (se lee su bloque JSON en Node, sin dependencias); toda hipótesis de rodilla tiene
  `lugar` y cada estructura o zona existe; el `.glb` solo tiene mallas de la lista cerrada; los módulos
  3D no importan nada de la sesión; licencias presentes; despliegue.
- **Smoke** (sección `entrena-3d`): WebGL en Chromium sin pantalla (software), carga sin errores, la
  lista accesible selecciona y aísla, tocar el punto proyectado de una estructura la elige, un modo con
  acierto y fallo, Atrás cierra, el borde izquierdo no vuelve sobre el lienzo, 320 px con letra grande,
  sin WebGL el modo no aparece.

## Pasos

0. **El usuario acepta este documento** (decisiones de abajo).
1. Descargar Z-Anatomy, leer la licencia, hacer el inventario de estructuras de la rodilla y apuntarlo
   aquí (lo que existe, lo que falta, cómo de bien).
2. Script de exportación, `rodilla.glb`, `data/modelo3d.js` y el modo **Explorar** (sin puntos). Medir
   peso y fluidez.
3. **Revisión anatómica del usuario** en Explorar.
4. `lugar` de las 20 hipótesis y orden de capas: propuesta → **revisión del usuario**.
5. Modos ¿Dónde está?, ¿Qué sale aquí? y Del árbol al cuerpo.
6. Pruebas, despliegue y `docs/entrena.md` al día.
7. Con el piloto usado, decidir si se extiende a otra región (una por sesión, como las fases D–K).

## Decisiones para aceptar

1. three.js (MIT), copiado en `lib/vendor/three/`, cargado solo en los modos 3D.
2. Z-Anatomy como único modelo; el atlas SPL solo para comparar al revisar.
3. Piloto en rodilla.
4. Solo la rodilla derecha (es anatomía, no el lado del paciente); el lado no se pregunta.
5. `lugar` en cada hipótesis de `data/rodilla.js` (dato clínico) y lo técnico en `data/modelo3d.js`.
6. Lo que el modelo no traiga se ubica como zona sobre otra estructura o se deja fuera; nunca se
   modela a mano una estructura que no esté en Z-Anatomy.
7. Orden de capas y cuatro interruptores por sistema, como arriba.
8. Modos del piloto: Explorar, ¿Dónde está?, ¿Qué sale aquí? y Del árbol al cuerpo.
9. Presupuesto de 3 MB y unos 150 000 triángulos; se guarda al usarlo, no al instalar.
10. El modelo exportado se publica bajo CC BY-SA 4.0 con su crédito visible; el resto no cambia de
    licencia.
11. Ningún modo con puntos antes de la revisión anatómica del usuario (paso 3).
