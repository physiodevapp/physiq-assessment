# Catálogo de escenas 3D · Rodilla

<!-- Generado por `node tests/gen-catalogo-3d.mjs` desde vendor/kinatomia/data/movimientos3d.js, vendor/kinatomia/data/modelo3d.js, data/anatomia3d.js, data/anatomia.js y los tests de la fase 4b (data/rodilla.js). No editar a mano: `node tests/unit.js` falla si no está al día. -->

Escenas del visor 3D de Entrena (Explorar en 3D) con enlace fijo, para el proyecto de práctica de tests ortopédicos. Quien lea esto no ve la escena: «Qué se ve» sale tal cual de los datos de la escena.

- **Enlace**: `entrena.html#rodilla/3d/<id>` abre la escena con solo huesos y ligamentos. Añade `?angulo=N` para el valor del deslizador (grados en la flexión y las rotaciones, mm en los demás), dentro de su rango (en las rotaciones, negativo = interna y positivo = externa); sin él, la flexión a 0° y cada test al final de su recorrido. Un `id` desconocido abre el visor sin movimiento y lo avisa. Atrás vuelve al inicio de Entrena.
- **Lesión** (Patología en 3D, niveles 1 y 2): en los tests que la tienen, «Rodilla sana / <lesión>» junto al deslizador (p. ej., «LCP roto» o «Esquina posterolateral rota»), o `?lesion=1` en el enlace (con `angulo`, dentro del rango de la rodilla lesionada). Lo roto va discontinuo (tramos alternos transparentes) y en gris oscuro, sin geometría nueva; la cifra a la que llega el deslizador es siempre una de las marcas del test, con su fuente. Sin cifra leída, solo lo discontinuo.
- **Filtro, Qué mirar y Posición** son frases literales de PhysiQ (criterio o razonamiento del test, o nota de la escena) entre «comillas». El filtro es una propuesta pendiente de revisión, con la frase que lo apoya. Lo que falta va marcado con ⚠.
- Sin diagnóstico diferencial: está en la guía de PhysiQ.

## 1. Test de Lachman

- **Región**: Rodilla
- **Enlace**: https://physiodevapp.github.io/physiq/assessment/entrena.html#rodilla/3d/lachman (sin ángulo: 13 mm; con ángulo: `?angulo=N`, de 0 a 13 mm)
- **Muestra**: Movimiento: Test de Lachman, de 0 a 13 mm desde 20° de flexión · Test de PhysiQ: Test de Lachman (hipótesis ro4)
- **Estructuras**: Ligamento cruzado anterior (carga)
- **Hipótesis relacionadas**: ro4 · Lesión del Ligamento Cruzado Anterior (LCA)
- **Palabras clave**: Test de Lachman, Ligamento cruzado anterior · en inglés: Lachman test, anterior cruciate ligament
- **Qué se ve**: De lado, solo los huesos (translúcidos, con su cartílago): la tibia y el peroné se desplazan hacia delante 0–13 mm con la rodilla a 20° de flexión, con una flecha magenta en la tuberosidad tibial hacia delante; el ligamento cruzado anterior en magenta (lo que carga); en gris, el ligamento cruzado posterior, el ligamento colateral medial (porción superficial) y el ligamento colateral lateral.
- **Lesión**: «LCA roto» (pendiente de revisión): el ligamento cruzado anterior, discontinuo y en gris oscuro en vez de en magenta; el deslizador acaba en 13 mm: media sin LCA con el KT-1000 (Daniel, citado en Rohman 2016) · https://physiodevapp.github.io/physiq/assessment/entrena.html#rodilla/3d/lachman?lesion=1
- **Filtro**: 2 ¿Está roto? (propuesta, revisar; apoyo: «si queda la duda, el ligamento está roto»)
- **Qué mirar**: «Positivo: traslación anterior aumentada o sin punto firme» · «vista de lado, se borra la pendiente del tendón rotuliano»
- **Posición**: «Rodilla a unos 20° (15° en Tanaka 2022): una mano fija el fémur y la otra lleva la tibia hacia delante» · ⚠ Falta en PhysiQ: la postura del paciente.
- **Fuente**: Tanaka 2022 (técnica) · Rohman 2016 (unos 20° y mm, KT-1000) · Test de Lachman: Sokal 2022 (Knee Surg Sports Traumatol Arthrosc 30:3287–303; revisión sistemática con metaanálisis bivariante, tabla 4: 12 estudios con S y E; LCA sin otras lesiones ligamentosas; referencia: artroscopia o RM)
- **Estado**: con fuente

## 2. Estrés en valgo a 0°

- **Región**: Rodilla
- **Enlace**: https://physiodevapp.github.io/physiq/assessment/entrena.html#rodilla/3d/valgo_0 (sin ángulo: 13 mm; con ángulo: `?angulo=N`, de 0 a 13 mm)
- **Muestra**: Movimiento: Estrés en valgo a 0°, de 0 a 13 mm desde 0° de flexión
- **Estructuras**: Ligamento colateral medial (porción superficial) (carga) · Ligamento cruzado anterior (freno secundario)
- **Hipótesis relacionadas**: ro8 · Lesión del Ligamento Colateral Medial (LCM) (por el sitio de la estructura)
- **Palabras clave**: Estrés en valgo a 0°, Ligamento colateral medial (porción superficial) · en inglés: valgus stress test at 0°, MCL stress test
- **Qué se ve**: De frente, solo los huesos (translúcidos, con su cartílago): la tibia y el peroné basculan hasta abrir el lado medial (interno) 0–13 mm con la rodilla a 0° de flexión, con una flecha magenta en la tuberosidad tibial hacia fuera; el ligamento colateral medial (porción superficial) en magenta (lo que carga) y el ligamento cruzado anterior en violeta (freno secundario); en gris, el ligamento cruzado posterior y el ligamento colateral lateral.
- **Lesión**: «LCM roto» (pendiente de revisión): el ligamento colateral medial (porción superficial), discontinuo y en gris oscuro en vez de en magenta; el deslizador acaba en 3,2 mm de más que la rodilla intacta: LCM profundo y superficial cortados en cadáver, 10 Nm (Briese 2025, valgo, tabla 1) · https://physiodevapp.github.io/physiq/assessment/entrena.html#rodilla/3d/valgo_0?lesion=1
- **Filtro**: 2 ¿Está roto? (propuesta, revisar; apoyo: «Una apertura grande a 0° hace pensar en una lesión de varios ligamentos»)
- **Qué mirar**: «Compara siempre con el lado sano»
- **Posición**: ⚠ Falta en PhysiQ: la postura del paciente y dónde van las manos.
- **Fuente**: Briese 2025, valgo (cadáver, 10 Nm; apertura medial de más que la rodilla intacta, tabla 1)
- **Estado**: con fuente

## 3. Estrés en valgo a 30°

- **Región**: Rodilla
- **Enlace**: https://physiodevapp.github.io/physiq/assessment/entrena.html#rodilla/3d/valgo_30 (sin ángulo: 20 mm; con ángulo: `?angulo=N`, de 0 a 20 mm)
- **Muestra**: Movimiento: Estrés en valgo a 30°, de 0 a 20 mm desde 30° de flexión · Test de PhysiQ: Valgo forzado a 30° de flexión + mecanismo de la entrevista (hipótesis ro8)
- **Estructuras**: Ligamento colateral medial (porción superficial) (carga)
- **Hipótesis relacionadas**: ro8 · Lesión del Ligamento Colateral Medial (LCM)
- **Palabras clave**: Estrés en valgo a 30°, Valgo forzado a 30° de flexión + mecanismo de la entrevista, Ligamento colateral medial (porción superficial) · en inglés: valgus stress test at 30°, MCL stress test
- **Qué se ve**: De frente, solo los huesos (translúcidos, con su cartílago): la tibia y el peroné basculan hasta abrir el lado medial (interno) 0–20 mm con la rodilla a 30° de flexión, con una flecha magenta en la tuberosidad tibial hacia fuera; el ligamento colateral medial (porción superficial) en magenta (lo que carga); en gris, el ligamento cruzado anterior, el ligamento cruzado posterior y el ligamento colateral lateral.
- **Lesión**: «LCM roto» (pendiente de revisión): el ligamento colateral medial (porción superficial), discontinuo y en gris oscuro en vez de en magenta; el deslizador acaba en 6 mm de más que la rodilla intacta: LCM profundo y superficial cortados en cadáver, 10 Nm (Briese 2025, valgo, tabla 1) · https://physiodevapp.github.io/physiq/assessment/entrena.html#rodilla/3d/valgo_30?lesion=1
- **Filtro**: 2 ¿Está roto? (propuesta, revisar; apoyo: «dolor Y laxitud en el test»)
- **Qué mirar**: «si abre aquí y poco a 0°, se piensa en un LCM superficial aislado» · «Combinar el mecanismo de la entrevista»
- **Posición**: «Valgo forzado a 30° de flexión» · ⚠ Falta en PhysiQ: la postura del paciente y dónde van las manos.
- **Fuente**: Briese 2025, valgo (cadáver, 10 Nm; apertura medial de más que la rodilla intacta, tabla 1) · Valgo forzado a 30° de flexión + mecanismo de la entrevista: Kastelein 2008 (Am J Med; n = 134, 35 con lesión del LCM; referencia: RM)
- **Estado**: con fuente

## 4. Estrés en varo a 30°

- **Región**: Rodilla
- **Enlace**: https://physiodevapp.github.io/physiq/assessment/entrena.html#rodilla/3d/varo_30 (sin ángulo: 8°; con ángulo: `?angulo=N`, de 0 a 8°)
- **Muestra**: Movimiento: Estrés en varo a 30°, de 0 a 8° desde 30° de flexión · Test de PhysiQ: Varo forzado a unos 30° de flexión (hipótesis ro10)
- **Estructuras**: Ligamento colateral lateral (carga) · Ligamento popliteoperoneo (se estira) · Poplíteo (se estira)
- **Hipótesis relacionadas**: ro10 · Lesión del Ligamento Lateral Externo y Esquina Posterolateral (LLE y EPL)
- **Palabras clave**: Estrés en varo a 30°, Varo forzado a unos 30° de flexión, Ligamento colateral lateral, Ligamento popliteoperoneo, Poplíteo · en inglés: varus stress test at 30°, LCL stress test, popliteus muscle
- **Qué se ve**: De frente, solo los huesos (translúcidos, con su cartílago): la tibia y el peroné basculan en varo 0–8°, abriendo el lado lateral (externo), con la rodilla a 30° de flexión, con una flecha magenta en la tuberosidad tibial hacia dentro; el ligamento colateral lateral en magenta (lo que carga) y el ligamento popliteoperoneo y el poplíteo en magenta (se estira); en gris, el ligamento cruzado anterior, el ligamento cruzado posterior y el ligamento colateral medial (porción superficial).
- **Lesión**: «Esquina posterolateral rota» (pendiente de revisión): el ligamento colateral lateral, el ligamento popliteoperoneo y el poplíteo, discontinuos y en gris oscuro en vez de en magenta; el deslizador acaba en 6,12° de varo: poplíteo, ligamento popliteoperoneo y LLE seccionados en cadáver, 5 N·m a 30° (Nau 2005, fig. 7) · https://physiodevapp.github.io/physiq/assessment/entrena.html#rodilla/3d/varo_30?lesion=1
- **Filtro**: 2 ¿Está roto? (propuesta, revisar; apoyo: «Laxitud y pérdida del tope firme»)
- **Qué mirar**: «con un dedo en la interlínea externa para notar la apertura; se gradúa por la apertura, no por el dolor» · «repetir a 0° para valorar el LCA»
- **Posición**: «Varo a 30° y a 0°, frente al lado sano» · ⚠ Falta en PhysiQ: la postura del paciente («Ninguna fuente leída describe dónde van las manos»).
- **Fuente**: Nau 2005 (cadáver, 5 N·m; grados de varo, intacta y con la esquina posterolateral seccionada en bloque) · Figueroa 2021 (técnica y lectura; los 4 mm, de LaPrade a 20°) · Henningsen 2023 (cadáver, mediana de lo que se abre de más) · Varo forzado a unos 30° de flexión: Lluch 2020, cap. 4.2 (Courtney, Grindstaff, Hensley y Jayaseelan), p. 216 · Rossi 2011 · Figueroa 2021
- **Estado**: con fuente

## 5. Estrés en varo a 0°

- **Región**: Rodilla
- **Enlace**: https://physiodevapp.github.io/physiq/assessment/entrena.html#rodilla/3d/varo_0 (sin ángulo: 8°; con ángulo: `?angulo=N`, de 0 a 8°)
- **Muestra**: Movimiento: Estrés en varo a 0°, de 0 a 8° desde 0° de flexión · Test de PhysiQ: Varo forzado a unos 30° de flexión (hipótesis ro10)
- **Estructuras**: Ligamento colateral lateral (carga) · Ligamento popliteoperoneo (se estira) · Poplíteo (se estira)
- **Hipótesis relacionadas**: ro10 · Lesión del Ligamento Lateral Externo y Esquina Posterolateral (LLE y EPL)
- **Palabras clave**: Estrés en varo a 0°, Varo forzado a unos 30° de flexión, Ligamento colateral lateral, Ligamento popliteoperoneo, Poplíteo · en inglés: varus stress test at 0°, LCL stress test, popliteus muscle
- **Qué se ve**: De frente, solo los huesos (translúcidos, con su cartílago): la tibia y el peroné basculan en varo 0–8°, abriendo el lado lateral (externo), con la rodilla a 0° de flexión, con una flecha magenta en la tuberosidad tibial hacia dentro; el ligamento colateral lateral en magenta (lo que carga) y el ligamento popliteoperoneo y el poplíteo en magenta (se estira); en gris, el ligamento cruzado anterior, el ligamento cruzado posterior y el ligamento colateral medial (porción superficial).
- **Lesión**: «Esquina posterolateral rota» (pendiente de revisión): el ligamento colateral lateral, el ligamento popliteoperoneo y el poplíteo, discontinuos y en gris oscuro en vez de en magenta; el deslizador acaba en 5,18° de varo: poplíteo, ligamento popliteoperoneo y LLE seccionados en cadáver, 5 N·m a 0° (Nau 2005, fig. 6) · https://physiodevapp.github.io/physiq/assessment/entrena.html#rodilla/3d/varo_0?lesion=1
- **Filtro**: 2 ¿Está roto? (propuesta, revisar; apoyo: «Laxitud y pérdida del tope firme»)
- **Qué mirar**: «con un dedo en la interlínea externa para notar la apertura; se gradúa por la apertura, no por el dolor» · «Si abre también en extensión, se piensa en la esquina posterolateral y uno o más cruzados»
- **Posición**: «Varo a 30° y a 0°, frente al lado sano» · ⚠ Falta en PhysiQ: la postura del paciente («Ninguna fuente leída describe dónde van las manos»).
- **Fuente**: Nau 2005 (cadáver, 5 N·m; grados de varo, intacta y con la esquina posterolateral seccionada en bloque) · Figueroa 2021 (lectura) · Varo forzado a unos 30° de flexión: Lluch 2020, cap. 4.2 (Courtney, Grindstaff, Hensley y Jayaseelan), p. 216 · Rossi 2011 · Figueroa 2021
- **Estado**: con fuente

## 6. Cajón posterior a 90°

- **Región**: Rodilla
- **Enlace**: https://physiodevapp.github.io/physiq/assessment/entrena.html#rodilla/3d/cajon_posterior (sin ángulo: 16 mm; con ángulo: `?angulo=N`, de 0 a 16 mm)
- **Muestra**: Movimiento: Cajón posterior a 90°, de 0 a 16 mm desde 90° de flexión · Test de PhysiQ: Cajón posterior a 90° de flexión (hipótesis ro9)
- **Estructuras**: Ligamento cruzado posterior (carga)
- **Hipótesis relacionadas**: ro9 · Lesión del Ligamento Cruzado Posterior (LCP)
- **Palabras clave**: Cajón posterior a 90°, Cajón posterior a 90° de flexión, Ligamento cruzado posterior · en inglés: posterior drawer test, posterior cruciate ligament
- **Qué se ve**: De lado, solo los huesos (translúcidos, con su cartílago): la tibia y el peroné se desplazan hacia atrás 0–16 mm con la rodilla a 90° de flexión, con una flecha magenta en la tuberosidad tibial hacia atrás; el ligamento cruzado posterior en magenta (lo que carga); en gris, el ligamento cruzado anterior, el ligamento colateral medial (porción superficial) y el ligamento colateral lateral.
- **Lesión**: «LCP roto» (pendiente de revisión): el ligamento cruzado posterior, discontinuo y en gris oscuro en vez de en magenta; el deslizador acaba en 9,8 mm de más que la rodilla intacta: LCP cortado en cadáver, Telos a 147 N (Briese 2025, LCP, tabla 1) · https://physiodevapp.github.io/physiq/assessment/entrena.html#rodilla/3d/cajon_posterior?lesion=1
- **Filtro**: 2 ¿Está roto? (propuesta, revisar; apoyo: «con el LCP roto, la tibia se ve hundida hacia atrás»)
- **Qué mirar**: «antes de empujar se mira el escalón normal del platillo tibial medial por delante del cóndilo femoral, comparado con el otro lado» · «Carga tibial posterior comparando con la rodilla sana»
- **Posición**: «Paciente boca arriba, cadera a 45° y rodilla a 80–90°» · ⚠ Falta en PhysiQ: dónde se coloca el examinador («Ninguna fuente leída da […] el ángulo de la cadera ni cómo fijar el pie»; la nota de la escena sí da 45°).
- **Fuente**: Briese 2025, LCP (cadáver, Telos a 147 N; de más que la rodilla intacta, tabla 1) · Wilebski 2026 (técnica, grados y umbrales) · Cajón posterior a 90° de flexión: Lluch 2020, cap. 4.2 (Courtney, Grindstaff, Hensley y Jayaseelan), p. 222 · Rossi 2011 · Lee y Nam 2011 · Savarese 2011
- **Estado**: con fuente (la separación de los huesos para que no se crucen es del modelo, sin fuente)

## 7. Cajón anterior a 90°

- **Región**: Rodilla
- **Enlace**: https://physiodevapp.github.io/physiq/assessment/entrena.html#rodilla/3d/cajon_anterior (sin ángulo: 16 mm; con ángulo: `?angulo=N`, de 0 a 16 mm)
- **Muestra**: Movimiento: Cajón anterior a 90°, de 0 a 16 mm desde 90° de flexión · Test de PhysiQ: Test de Cajón Anterior (hipótesis ro4)
- **Estructuras**: Ligamento cruzado anterior (carga)
- **Hipótesis relacionadas**: ro4 · Lesión del Ligamento Cruzado Anterior (LCA)
- **Palabras clave**: Cajón anterior a 90°, Test de Cajón Anterior, Ligamento cruzado anterior · en inglés: anterior drawer test, anterior cruciate ligament
- **Qué se ve**: De lado, solo los huesos (translúcidos, con su cartílago): la tibia y el peroné se desplazan hacia delante 0–16 mm con la rodilla a 90° de flexión, con una flecha magenta en la tuberosidad tibial hacia delante; el ligamento cruzado anterior en magenta (lo que carga); en gris, el ligamento cruzado posterior, el ligamento colateral medial (porción superficial) y el ligamento colateral lateral.
- **Lesión**: «LCA roto» (pendiente de revisión): el ligamento cruzado anterior, discontinuo y en gris oscuro en vez de en magenta; el deslizador acaba en 16 mm: sin LCA en cadáver, 134 N a 90° (Nhan 2021, tabla 1) · https://physiodevapp.github.io/physiq/assessment/entrena.html#rodilla/3d/cajon_anterior?lesion=1
- **Filtro**: 2 ¿Está roto? (propuesta, revisar; apoyo: «positivo si se desplaza más que en la rodilla sana»)
- **Qué mirar**: «Antes, buscar el punto cero: en neutro, la meseta medial queda 0,5–1 cm por delante del cóndilo» · «si la tibia parte hundida hacia atrás (LCP), llevarla al neutro imita un cajón anterior»
- **Posición**: «En supino, sentado sobre el pie del paciente, sujetar la tibia proximal por detrás con los pulgares en la meseta tibial y los índices en los tendones de los isquiotibiales»
- **Fuente**: Nhan 2021 (cadáver, 134 N, tabla 1) · Lorenz 2015 (rodillas sanas in vivo, Rolimeter) · Seon 2009 (menisco medial) · Test de Cajón Anterior: Sokal 2022 (Knee Surg Sports Traumatol Arthrosc 30:3287–303; revisión sistemática con metaanálisis bivariante, tabla 4: 12 estudios con S y E; LCA sin otras lesiones ligamentosas; referencia: artroscopia o RM) · Tanaka 2022 · Rossi 2011
- **Estado**: con fuente

## 8. Flexión de rodilla

- **Región**: Rodilla
- **Enlace**: https://physiodevapp.github.io/physiq/assessment/entrena.html#rodilla/3d/flexion (sin ángulo: 0°; con ángulo: `?angulo=N`, de 0 a 140°)
- **Muestra**: Movimiento: Flexión de rodilla, de 0 a 140°
- **Estructuras**: Ligamento cruzado anterior (su color según cuánto se alarga) · Ligamento cruzado posterior (su color según cuánto se alarga) · Ligamento colateral medial (porción superficial) (su color según cuánto se alarga) · Ligamento colateral lateral (su color según cuánto se alarga)
- **Hipótesis relacionadas**: ro4 · Lesión del Ligamento Cruzado Anterior (LCA) (por el sitio de la estructura) · ro8 · Lesión del Ligamento Colateral Medial (LCM) (por el sitio de la estructura) · ro9 · Lesión del Ligamento Cruzado Posterior (LCP) (por el sitio de la estructura) · ro10 · Lesión del Ligamento Lateral Externo y Esquina Posterolateral (LLE y EPL) (por el sitio de la estructura)
- **Palabras clave**: Flexión de rodilla, Ligamento cruzado anterior, Ligamento cruzado posterior, Ligamento colateral medial (porción superficial), Ligamento colateral lateral · en inglés: knee flexion, anterior cruciate ligament, posterior cruciate ligament
- **Qué se ve**: De lado, solo los huesos (translúcidos, con su cartílago): la tibia y el peroné giran de 0° a 140° de flexión alrededor del eje transepicondíleo y la rótula bascula y se mete en la escotadura; el ligamento cruzado anterior, el ligamento cruzado posterior, el ligamento colateral medial (porción superficial) y el ligamento colateral lateral, como tubos, cambian de color según cuánto se acortan o alargan (azul, más corto; rojo, más largo; gris, igual).
- **Filtro, Qué mirar y Posición**: — (es un movimiento, no un test: no aplican; ⚠ revisar si el proyecto quiere alguno).
- **Fuente**: Kono 2018 (rango, en carga) · Kono 2020 (cambio de longitud de los ligamentos) · eje: Hancock 2013 · rótula: Nha 2008 (basculación) y Rajagopal 2016 (se mete en la escotadura)
- **Estado**: con fuente

## 9. Rotación de la tibia a 90°

- **Región**: Rodilla
- **Enlace**: https://physiodevapp.github.io/physiq/assessment/entrena.html#rodilla/3d/rotacion_90 (sin ángulo: 22°; con ángulo: `?angulo=N`, de -10 a 22°)
- **Muestra**: Movimiento: Rotación de la tibia a 90°, de -10 a 22° desde 90° de flexión · Test de PhysiQ: Test del dial (esquina posterolateral) (hipótesis ro10)
- **Estructuras**: Ligamento colateral medial (porción superficial) (carga) · Ligamento cruzado anterior (carga) · Ligamento colateral lateral (carga) · Ligamento popliteoperoneo (se estira) · Poplíteo (se estira)
- **Hipótesis relacionadas**: ro10 · Lesión del Ligamento Lateral Externo y Esquina Posterolateral (LLE y EPL) · ro4 · Lesión del Ligamento Cruzado Anterior (LCA) (por el sitio de la estructura) · ro8 · Lesión del Ligamento Colateral Medial (LCM) (por el sitio de la estructura)
- **Palabras clave**: Rotación de la tibia a 90°, Test del dial (esquina posterolateral), Ligamento colateral medial (porción superficial), Ligamento cruzado anterior, Ligamento colateral lateral, Ligamento popliteoperoneo, Poplíteo · en inglés: tibial rotation at 90°, dial test, anterior cruciate ligament, popliteus muscle
- **Qué se ve**: De frente, solo los huesos (translúcidos, con su cartílago): la tibia y el peroné giran sobre la vertical del modelo de 10° de rotación interna a 22° de externa con la rodilla a 90° de flexión, con una flecha magenta en la tuberosidad tibial hacia el lado al que gira; el ligamento colateral medial (porción superficial), el ligamento cruzado anterior y el ligamento colateral lateral en magenta (lo que carga) y el ligamento popliteoperoneo y el poplíteo en magenta (se estira); en gris, el ligamento cruzado posterior.
- **Lesión**: «Esquina posterolateral rota» (pendiente de revisión): el ligamento colateral lateral, el ligamento popliteoperoneo y el poplíteo, discontinuos y en gris oscuro en vez de en magenta; el deslizador acaba en 21,87° de rotación externa: poplíteo, ligamento popliteoperoneo y LLE seccionados en cadáver, 5 N·m a 90°, con el LCP intacto (Nau 2005, fig. 5) · https://physiodevapp.github.io/physiq/assessment/entrena.html#rodilla/3d/rotacion_90?lesion=1
- **Filtro**: 2 ¿Está roto? (propuesta, revisar; apoyo: «indica lesión de la esquina posterolateral»)
- **Qué mirar**: «comparar la rotación externa de las dos rodillas»
- **Posición**: «Prono» · ⚠ Falta en PhysiQ: dónde se coloca el examinador; el criterio del test del dial da el corte a 30°, no a 90°.
- **Fuente**: Moewis 2016 (in vivo, 2,5 Nm; media de cada rotación) · Willinger 2020 (qué fibras del LCM se alargan) · Nau 2005 (cadáver, 5 N·m; esquina posterolateral, rotación externa) · Test del dial (esquina posterolateral): Lluch 2020, cap. 4.2 (Courtney, Grindstaff, Hensley y Jayaseelan), p. 219
- **Estado**: con fuente (la separación de los huesos para que no se crucen es del modelo, sin fuente)

## 10. Rotación de la tibia a 30°

- **Región**: Rodilla
- **Enlace**: https://physiodevapp.github.io/physiq/assessment/entrena.html#rodilla/3d/rotacion_30 (sin ángulo: 23°; con ángulo: `?angulo=N`, de -10 a 23°)
- **Muestra**: Movimiento: Rotación de la tibia a 30°, de -10 a 23° desde 30° de flexión · Test de PhysiQ: Test del dial (esquina posterolateral) (hipótesis ro10)
- **Estructuras**: Ligamento colateral medial (porción superficial) (carga) · Ligamento cruzado anterior (carga) · Ligamento colateral lateral (carga) · Ligamento popliteoperoneo (se estira) · Poplíteo (se estira)
- **Hipótesis relacionadas**: ro10 · Lesión del Ligamento Lateral Externo y Esquina Posterolateral (LLE y EPL) · ro4 · Lesión del Ligamento Cruzado Anterior (LCA) (por el sitio de la estructura) · ro8 · Lesión del Ligamento Colateral Medial (LCM) (por el sitio de la estructura)
- **Palabras clave**: Rotación de la tibia a 30°, Test del dial (esquina posterolateral), Ligamento colateral medial (porción superficial), Ligamento cruzado anterior, Ligamento colateral lateral, Ligamento popliteoperoneo, Poplíteo · en inglés: tibial rotation at 30°, dial test, anterior cruciate ligament, popliteus muscle
- **Qué se ve**: De frente, solo los huesos (translúcidos, con su cartílago): la tibia y el peroné giran sobre la vertical del modelo de 10° de rotación interna a 23° de externa con la rodilla a 30° de flexión, con una flecha magenta en la tuberosidad tibial hacia el lado al que gira; el ligamento colateral medial (porción superficial), el ligamento cruzado anterior y el ligamento colateral lateral en magenta (lo que carga) y el ligamento popliteoperoneo y el poplíteo en magenta (se estira); en gris, el ligamento cruzado posterior.
- **Lesión**: «Esquina posterolateral rota» (pendiente de revisión): el ligamento colateral lateral, el ligamento popliteoperoneo y el poplíteo, discontinuos y en gris oscuro en vez de en magenta; el deslizador acaba en 22,63° de rotación externa: poplíteo, ligamento popliteoperoneo y LLE seccionados en cadáver, 5 N·m a 30°, con el LCP intacto (Nau 2005, fig. 4) · https://physiodevapp.github.io/physiq/assessment/entrena.html#rodilla/3d/rotacion_30?lesion=1
- **Filtro**: 2 ¿Está roto? (propuesta, revisar; apoyo: «indica lesión de la esquina posterolateral»)
- **Qué mirar**: «comparar la rotación externa de las dos rodillas: más de 10° de diferencia con la rodilla a 30° de flexión»
- **Posición**: «Prono» · ⚠ Falta en PhysiQ: dónde se coloca el examinador.
- **Fuente**: Moewis 2016 (in vivo, 2,5 Nm; media de cada rotación) · Willinger 2020 (qué fibras del LCM se alargan) · Nau 2005 (cadáver, 5 N·m; esquina posterolateral, rotación externa) · Test del dial (esquina posterolateral): Lluch 2020, cap. 4.2 (Courtney, Grindstaff, Hensley y Jayaseelan), p. 219
- **Estado**: con fuente

## 11. Deslizamiento lateral de la rótula a 30°

- **Región**: Rodilla
- **Enlace**: https://physiodevapp.github.io/physiq/assessment/entrena.html#rodilla/3d/glide_rotula (sin ángulo: 15 mm; con ángulo: `?angulo=N`, de 0 a 15 mm)
- **Muestra**: Movimiento: Deslizamiento lateral de la rótula a 30°, de 0 a 15 mm desde 30° de flexión · Test de PhysiQ: Movilidad rotuliana excesiva (hipótesis ro12)
- **Estructuras**: Retináculo rotuliano medial (se estira) · Ligamento patelofemoral medial (no está en el modelo) (freno, sin pieza)
- **Hipótesis relacionadas**: ro12 · Inestabilidad Rotuliana
- **Palabras clave**: Deslizamiento lateral de la rótula a 30°, Movilidad rotuliana excesiva, Retináculo rotuliano medial · en inglés: lateral patellar glide test, patellar glide
- **Qué se ve**: De frente, solo los huesos (translúcidos, con su cartílago): la rótula se desplaza hacia fuera 0–15 mm con la rodilla a 30° de flexión, con una flecha magenta en el polo inferior de la rótula hacia fuera; el retináculo rotuliano medial en magenta (se estira); en gris, el ligamento cruzado anterior, el ligamento cruzado posterior, el ligamento colateral medial (porción superficial) y el ligamento colateral lateral; el freno, ligamento patelofemoral medial (no está en el modelo), no se dibuja.
- **Filtro**: 3 ¿Se sale? (propuesta, revisar; apoyo: «el borde medial de la rótula llega al borde lateral del surco troclear»)
- **Qué mirar**: «más de 2 cuadrantes de la anchura de la rótula sugiere que el complejo patelofemoral medial no frena» · «Compara siempre con el lado sano»
- **Posición**: «Se empuja la rótula hacia fuera» · ⚠ Falta en PhysiQ: la postura del paciente y dónde van las manos.
- **Fuente**: Hautamaa, citado en Bhimani 2022 (cadáver, 22 N a 30°) · Bhimani 2022 (cuadrantes) · Zheng 2008 (in vivo en extensión) · Movilidad rotuliana excesiva: Lluch 2020, cap. 4.2 (Courtney, Grindstaff, Hensley y Jayaseelan), pp. 195–196
- **Estado**: con fuente (la separación de los huesos para que no se crucen es del modelo, sin fuente)

