// ============================================================
// PhysiQ-Assessment · DATA/MOVIMIENTOS3D.JS
// Movimientos del modo 3D de Entrena (bloques 0.3 y 0.4 de docs/entrena-3d.md, Fase R). El motor es
// lib/movimiento3d.js; aquí solo van los datos, por región. Dos tipos:
//   Giro: { id, nombre, articulacion,
//     mueve: ['tibia', 'perone'],           // huesos del modelo que giran (el resto queda quieto)
//     eje: ['<punto>', '<punto>'],           // dos puntos de modelos/<región>-puntos.json: el eje pasa
//                                            // por su punto medio y va del primero al segundo
//     rango: [min, max], referencia,         // grados
//     ligamentos?: { <pieza>: { puntos: [[ángulo, (L − L₀)/L₀], …], fuente, nota? } },
//                                            // cuánto se alarga cada uno, medido en la fuente (el color)
//     ocultar?: [<pieza>], notaOcultar?,     // lo que el movimiento no dibuja
//     acoplamientos?: [{ eje, mueve?, tramo: [desde, hasta], factor, fuente }],
//     fuente: '<clave de data/referencias.js>', fuenteTexto, nota? }
//   Test (traslación): { id, nombre, tipo: 'traslacion', articulacion, mueve, direccion: 'anterior',
//     unidad: 'mm', rango, referencia, base: { movimiento, angulo }, carga: [<ligamento que carga>],
//     marcas?: [{ valor, texto }], fuente, fuenteTexto, nota }
// Cada movimiento, su rango, su eje y cada «se tensa en…» salen de una fuente leída y pasan por la
// revisión del usuario (decisiones 2, 3 y 7 del plan).
// ============================================================

export const MOVIMIENTOS_3D = {
  rodilla: [
    {
      id: 'flexion', nombre: 'Flexión de rodilla', articulacion: 'rodilla',
      mueve: ['tibia', 'perone'],
      // Eje transepicondíleo: una aproximación. Kono 2018 lo da por más cercano al de flexión; Hancock
      // 2013 (cadáver) prefiere el cilíndrico, del que el transepicondíleo se separa una media de 5°.
      eje: ['epicondilo_femoral_lateral', 'epicondilo_femoral_medial'],
      rango: [0, 140], referencia: 0,
      fuente: 'Kono 2018',
      fuenteTexto: 'Kono 2018 (rango, en carga) · Kono 2020 (cambio de longitud de los ligamentos) · eje: Hancock 2013 · rótula: Nha 2008',
      nota: 'Bisagra alrededor del eje transepicondíleo, una aproximación (Hancock 2013); sin la rotación automática de la tibia, en la que las fuentes no coinciden. La rótula bascula alrededor del mismo eje lo que mide Nha 2008, sin su desplazamiento lateral ni su inclinación, y se queda quieta pasados los 135°.',
      // La rótula (bloque 0.4b): flexión respecto al fémur alrededor del eje transepicondíleo, Nha 2008
      // (in vivo, en carga): 8,1° a 0°, 21,7° a 30°, 66,1° a 90° y 94,8° a 135°. Se cuenta desde la posición
      // del modelo a 0° (los 8,1° de partida ya son su sitio), por tramos en línea recta.
      acoplamientos: [
        { eje: ['epicondilo_femoral_lateral', 'epicondilo_femoral_medial'], mueve: ['rotula'], tramo: [0, 30], factor: 0.4533, fuente: 'Nha 2008' },
        { eje: ['epicondilo_femoral_lateral', 'epicondilo_femoral_medial'], mueve: ['rotula'], tramo: [30, 90], factor: 0.74, fuente: 'Nha 2008' },
        { eje: ['epicondilo_femoral_lateral', 'epicondilo_femoral_medial'], mueve: ['rotula'], tramo: [90, 135], factor: 0.6378, fuente: 'Nha 2008' },
      ],
      ligamentos: {
        // Kono 2020, en cuclillas: −30,15 % de 0° a 120° y −12,85 % a 150°.
        lca: { puntos: [[0, 0], [120, -0.3015], [150, -0.1285]], fuente: 'Kono 2020' },
        // Kono 2020: se alarga hasta un 37,6 % en cuclillas (que llegan a 145,5°, Kono 2018).
        lcp: { puntos: [[0, 0], [145, 0.376]], fuente: 'Kono 2020' },
        lcm_superficial: { puntos: [[0, 0], [140, 0]], fuente: 'Kono 2020', nota: 'Solo su porción anterior se alarga (un 10 % hasta 100°); la media y la posterior, sin cambios significativos.' },
        lle: { puntos: [[0, 0], [140, 0]], fuente: 'Kono 2020', nota: 'Solo su porción anterior se alarga; la media y la posterior, sin cambios significativos.' },
      },
    },
    {
      id: 'lachman', nombre: 'Test de Lachman', tipo: 'traslacion', articulacion: 'rodilla',
      mueve: ['tibia', 'perone'], direccion: 'anterior', unidad: 'mm',
      rango: [0, 13], referencia: 0,
      base: { movimiento: 'flexion', angulo: 20 },
      carga: ['lca'],
      marcas: [{ valor: 5.8, texto: 'media en rodillas sanas' }, { valor: 13, texto: 'media sin LCA' }],
      fuente: 'Tanaka 2022',
      fuenteTexto: 'Tanaka 2022 (técnica) · Rohman 2016 (unos 20° y mm, KT-1000)',
      nota: 'Rodilla a unos 20° (15° en Tanaka 2022): una mano fija el fémur y la otra lleva la tibia hacia delante. Positivo: se desplaza más que en el lado sano; una diferencia de 2–3 mm según el aparato (Rohman 2016).',
    },
    // Estrés en valgo y en varo (bloque 0.4b, paso 3; pendientes de revisión del usuario). Tipo 'apertura': la
    // tibia bascula sobre el cóndilo del otro lado hasta que el lado que se abre se separa los mm del
    // deslizador. Las marcas son lo que se abre DE MÁS que la rodilla intacta, medido en cadáver con un par de
    // 10 Nm (Briese 2025, tabla 1) o con una carga que rompe la esquina posterolateral (Henningsen 2023): no son
    // las cifras de un test hecho a mano.
    {
      id: 'valgo_0', nombre: 'Estrés en valgo a 0°', tipo: 'apertura', articulacion: 'rodilla',
      mueve: ['tibia', 'perone'], lado: 'medial', direccion: 'lateral', unidad: 'mm',
      rango: [0, 13], referencia: 0,
      base: { movimiento: 'flexion', angulo: 0 },
      carga: ['lcm_superficial'],
      marcas: [{ valor: 3.2, texto: 'LCM superficial cortado' }, { valor: 6.4, texto: 'y el ligamento oblicuo posterior' }, { valor: 12, texto: 'y el LCA' }],
      fuente: 'Briese 2025',
      fuenteTexto: 'Briese 2025 (cadáver, 10 Nm; apertura medial de más que la rodilla intacta, tabla 1)',
      nota: 'En extensión el LCM superficial no frena solo el valgo: también el ligamento oblicuo posterior y los cruzados, que no van como tubo. Una apertura grande a 0° hace pensar en una lesión de varios ligamentos; la del LCM profundo aislado no abre la rodilla (Briese 2025). Compara siempre con el lado sano.',
    },
    {
      id: 'valgo_30', nombre: 'Estrés en valgo a 30°', tipo: 'apertura', articulacion: 'rodilla',
      mueve: ['tibia', 'perone'], lado: 'medial', direccion: 'lateral', unidad: 'mm',
      rango: [0, 20], referencia: 0,
      base: { movimiento: 'flexion', angulo: 30 },
      carga: ['lcm_superficial'],
      marcas: [{ valor: 6, texto: 'LCM superficial cortado' }, { valor: 10.7, texto: 'y el ligamento oblicuo posterior' }, { valor: 19.6, texto: 'y el LCA' }],
      fuente: 'Briese 2025',
      fuenteTexto: 'Briese 2025 (cadáver, 10 Nm; apertura medial de más que la rodilla intacta, tabla 1)',
      nota: 'Hacia 20–30° el LCM superficial es el que frena el valgo: si abre aquí y poco a 0°, se piensa en un LCM superficial aislado (Briese 2025). Hughston gradúa por milímetros de apertura: menos de 5, 5–10 y más de 10 (citado en Briese 2025, que avisa de que la rodilla intacta ya llega a sus grados I–II). Compara siempre con el lado sano.',
    },
    {
      id: 'varo_30', nombre: 'Estrés en varo a 30°', tipo: 'apertura', articulacion: 'rodilla',
      mueve: ['tibia', 'perone'], lado: 'lateral', direccion: 'medial', unidad: 'mm',
      rango: [0, 12], referencia: 0,
      base: { movimiento: 'flexion', angulo: 30 },
      carga: ['lle'],
      marcas: [{ valor: 4, texto: 'esquina posterolateral de grado III (radiografía a 20°)' }, { valor: 5.4, texto: 'mediana tras romper la esquina posterolateral' }],
      fuente: 'Figueroa 2021',
      fuenteTexto: 'Figueroa 2021 (técnica y lectura; los 4 mm, de LaPrade a 20°) · Henningsen 2023 (cadáver, mediana de lo que se abre de más)',
      nota: 'A 30° el ligamento colateral lateral es el freno principal del varo; si abre también en extensión, se piensa en la esquina posterolateral y uno o más cruzados (Figueroa 2021). El tendón poplíteo y el ligamento popliteoperoneo, que también frenan el varo, no van como tubo. En cadáver, romper solo la cápsula lateral ya abrió 5,9 mm (Henningsen 2023). Compara siempre con el lado sano.',
    },
    // Rotación de la tibia (bloque 0.4b, paso 3; pendiente de revisión del usuario). Tipo 'rotacion': alrededor
    // del eje largo de la tibia (aproximado como la vertical del modelo por el centro de sus cóndilos), en la
    // pose de la flexión base. Positivo = externa. Rango y marcas de Moewis 2016: in vivo, con fluoroscopia, par
    // de 2,5 Nm; las rodillas sanas son las contralaterales de 9 pacientes sin LCA.
    {
      id: 'rotacion_90', nombre: 'Rotación de la tibia a 90°', tipo: 'rotacion', articulacion: 'rodilla',
      mueve: ['tibia', 'perone'], unidad: '°',
      rango: [-10, 17], referencia: 0,
      base: { movimiento: 'flexion', angulo: 90 },
      carga: ['lcm_superficial', 'lca'],
      marcas: [{ valor: -9.3, texto: 'interna sin LCA' }, { valor: -4, texto: 'interna, rodilla sana' }, { valor: 10, texto: 'externa, rodilla sana' }, { valor: 16.8, texto: 'externa sin LCA' }],
      fuente: 'Moewis 2016',
      fuenteTexto: 'Moewis 2016 (in vivo, 2,5 Nm; media de cada rotación) · Willinger 2020 (qué fibras del LCM se alargan)',
      nota: 'A 90° la tibia gira más que a 30°, hacia fuera más que hacia dentro (Moewis 2016). Sin LCA gira más en los dos sentidos. La rotación externa alarga las fibras anteriores del LCM superficial y del profundo; la interna, sus fibras posteriores (Willinger 2020, cadáver con 5 Nm). Eje: la vertical del modelo por el centro de los cóndilos tibiales, una aproximación (el recorte no trae la tibia distal).',
    },
    {
      id: 'rotacion_30', nombre: 'Rotación de la tibia a 30°', tipo: 'rotacion', articulacion: 'rodilla',
      mueve: ['tibia', 'perone'], unidad: '°',
      rango: [-10, 13], referencia: 0,
      base: { movimiento: 'flexion', angulo: 30 },
      carga: ['lcm_superficial', 'lca'],
      marcas: [{ valor: -8.7, texto: 'interna sin LCA' }, { valor: -3.7, texto: 'interna, rodilla sana' }, { valor: 7.6, texto: 'externa, rodilla sana' }, { valor: 11.6, texto: 'externa sin LCA' }],
      fuente: 'Moewis 2016',
      fuenteTexto: 'Moewis 2016 (in vivo, 2,5 Nm; media de cada rotación) · Willinger 2020 (qué fibras del LCM se alargan)',
      nota: 'A 30° la tibia gira menos que a 90° (Moewis 2016); en extensión casi no gira, por el bloqueo de la rodilla, y por eso no se mide a 0°. La rotación externa alarga las fibras anteriores del LCM superficial y del profundo; la interna, sus fibras posteriores (Willinger 2020, cadáver con 5 Nm). Mismo eje aproximado que a 90°.',
    },
  ],
};
