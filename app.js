// ============================================================
// PhysiQ-Assessment · APP.js
// Lógica principal de la aplicación
// ============================================================
import { THEME_UI, getThemePref, aplicarTema, guardarTema, seguirSistema, aplicarLetra, cambiarLetra } from './lib/apariencia.js';
import { state } from './state.js';
import { SYSTEMIC_SCREENING, HYPOTHESES, DOSIS_DERIVAR, TIEMPOS_TEJIDO, ZONAS_SINTOMA, CUESTIONARIOS, GRUPOS_CUESTIONARIO, PHASE_DEFS, PHASE_NAV_IDS, NRS_LABELS, NRS_CLASSES, QUICK_PHRASES } from './data.js';
import { initCIFTree, getDerivacionesArbol } from './phase4.js';
import { buildHypothesisCards, teardownHypObserver, restoreHypObserver, esTratada, marcarTratada, casillaTratadaHTML, hipotesis, hipotesisActivas, sincronizarTratadas, etiquetaHipHTML, anatomiaLineaHTML, anatomiaPanelHTML } from './phase4b.js';
import { registroReferencias, citasHTML, citasEnTexto } from './lib/citas.js';
import { alternarFicha, actualizarFicha, cerrarFicha, fichaAbierta } from './ficha.js';
import { observarFilas } from './filas.js';
import { writeSession, readSession, clearSession, updateSession } from './lib/session.js';
import {
  COMPLICACIONES, cirugiaVacia, esPosquirurgico, semanasCirugia, semanasTexto, conProtocolo, cirugiaPayload,
  cqConProtocolo, fechaSemanasTexto, TEXTO_SIN_PROTOCOLO, TEXTO_PAUTA_COMPATIBLE, TEXTO_NOTA_TRAUMA, ETIQUETA_TRATADA,
  ETIQUETA_HIP_POSQ, pautaHipPosq,
} from './lib/posquirurgico.js';
import { VERSION_SHA, textoVersion, esVersionNueva } from './lib/version.js';
import { nombreRegion, regionConLado, dolorInespecifico } from './lib/region.js';
import { SILUETAS } from './data/siluetas.js';
import { figuraSilueta, estadoZona, ladoAlTocar, textoElegida, notaSexo, siluetaHTML } from './lib/silueta.js';
import { TEXTO_VALORACION_BREVE, textoNotas, textoInformePaciente } from './lib/resumenes.js';
import { ramaPauta } from './lib/pauta.js';
import { HM, ESTADOS_HM, SUBTIPOS_HM, hipermovilidadVacia, normalizarHipermovilidad, hmActiva, elementoHMVisible,
  cuestionarioVisible, beightonVisible, casillasBeighton, resultadoHAG, siCuestionario, respondidasCuestionario,
  reglaVascular, hmPayload, lineasRecomendacionHM } from './lib/hipermovilidad.js';
import { DS, TIPOS_DS, FILAS_PRUEBA, disautonomiaVacia, normalizarDisautonomia, pruebaVacia, dsActiva, sospechaVisible,
  siSospecha, respondidasSospecha, otraCausa, resultadoPrueba, dsPayload, textoPrueba, lineasRecomendacionDs,
  estadoReloj, textoTiempo, tomaFueraDeTiempo } from './lib/disautonomia.js';
import { LES, ESTADOS_LES, FILAS_LES, CASILLAS_LES, lupusVacio, normalizarLupus, lesActivo, lesDiagnosticado,
  rasgosVisibles, elementoLESVisible, siRasgos, respondidosRasgos, farmacoNuevo, pendientesLES, lePayload,
  datosLES, lineasRecomendacionLES } from './lib/lupus.js';
import { MA, FILAS_MA, DESENCADENANTES_MA, mastocitosVacio, normalizarMastocitos, maActivo,
  pendientesMA, maPayload, datosMA, lineasRecomendacionMA } from './lib/mastocitos.js';
import { OP, ESTADOS_OP, FILAS_OP, CASILLAS_OP, CASILLAS_CAIDAS, osteoporosisVacio, normalizarOsteoporosis, opActivo,
  opDiagnosticada, factoresVisibles, fracturaVertebral, elementoOPVisible, siFactores, respondidosFactores,
  resultadoSospecha, resultadoCaidas, resultadoCaidasDe, derivacionCorticoides, derivacionesOP, pendientesOP, opPayload, datosOP,
  lineasRecomendacionOP } from './lib/osteoporosis.js';
import { EM, ESTADOS_EM, CASILLAS_EM, SEMANAS_POSPARTO_MAX, embarazoVacio, normalizarEmbarazo, emActivo, emEmbarazada,
  emPosparto, semanasPosparto, elementoEMVisible, reglaTA, urgenciasEM, derivacionesEM, animoPositivo, animoRespondido,
  sueloRespondido, sueloSintomas, riesgoSuelo, lineaSupino, pendientesEM, emPayload, datosEM,
  lineasRecomendacionEM } from './lib/embarazo.js';
import { AC, anticoaguladoVacio, normalizarAnticoagulado, acActivo, elementoACVisible, migrarCasillaLupus,
  pendientesAC, acPayload, datosAC, lineasRecomendacionAC } from './lib/anticoagulado.js';
import { PK, FILAS_PK, FILAS_TENSION, parkinsonVacio, normalizarParkinson, tensionVacia, pkActivo, pkDiagnosticado,
  faseVisible, estimuladorAviso, elementoPKVisible, resultadoTension, resultadoCaidasPK, pendientesPK, pkPayload,
  datosPK, lineaEstimulador, lineasRecomendacionPK } from './lib/parkinson.js';
import { IE, implantesVacio, normalizarImplantes, ieActivo, alternarTipo, clavesLineas, sincronizarEstimulador,
  estimuladorEnImplantes, pendientesIE, iePayload, lineaLleva, lineasRecomendacionIE, lineasPautaIE } from './lib/implantes.js';
import { ON, LISTAS_ON, oncologicoVacio, normalizarOncologico, onActivo, revisionVisible, conSecuela, conHormonal,
  alternarChip, elementoONVisible, lineasTarjetaON, pendientesON, onPayload, datosON, lineasRecomendacionON } from './lib/oncologico.js';
import { nivelMatriz, matrizVacia, NOMBRE_NIVEL, bandaIrritabilidad, gruposMatriz, avisoReposo, detalleMovimiento, textoMovimiento } from './lib/irritabilidad.js';
import { ITEMS_IRRITABILIDAD, ITEM_IMPACTO, TEXTOS_IRRITABILIDAD, DETALLE_MOVIMIENTO } from './data/irritabilidad.js';
import { BANDERAS_FASE1, TEXTOS_FASE1, PREGUNTAS_PSICO } from './data/fase1.js';
import { sintomaVacio, normalizarSintomas, payloadSintomas, lineaP1, lineaSecundario } from './lib/sintomas.js';
import { pintarSintomas } from './sintomas.js';
import { condicionesHTML, avisoCambioRegion } from './lib/condiciones.js';
import { nombreAuto, aplicarTecla } from './lib/modo-guia.js';
import { VERBALES, TEXTOS_GUIA } from './data/guia.js';
import { farmacosHTML, FILTRO_PACIENTE_FARM, textoCima } from './lib/farmacos.js';
import { TEXTOS_FARMACOS } from './data/farmacos.js';
import { ejercicioHTML, nivelFichaHTML, enlaceCondicionEjercicioHTML } from './lib/ejercicio.js';
import { familiasMarcables, familiasPendientesNombres, normalizarFarmacos, farmacosVacio, derivadasDeTarjetas,
  familiasPaciente, textoFamiliaPaciente, fmPayload, FAMILIA_AC } from './lib/farmacos-paciente.js';
import { TEXTOS_FARMACOS_PACIENTE } from './data/farmacos-paciente.js';
import { CONDICIONES } from './data/condiciones.js';
import { tiemposTejidoHTML, infoBarraHTML, fuentesTejidoHTML, filasPaciente, FILTRO_PACIENTE } from './lib/tejidos.js';
import { listaCuestionariosHTML, formularioCuestionarioHTML, resultadoCuestionarioHTML, itemCuestionarioHTML, resumenCuestionarios, cuestionariosEnTexto, enlacesCalcularHTML } from './lib/cuestionarios.js';
import { initAmpliarIA, iaParrafoHTML, ctxCribado, ctxPauta, ctxPronostico, ctxCondicion, ctxIrritabilidad, atributosIA, attrIA, DESTINOS_IA, NOTA_CUENTAS, destinoIA, guardarDestinoIA, promptPregunta, TIPOS_PREGUNTA, TIPO_PREGUNTA_DEFECTO, urlIA } from './ampliar-ia.js';
import { initRazonPlegable } from './razon-plegable.js';

// ─── SCROLL LOCK (dialogs / bottom sheets) ───────────────────
// Reference-counted: several overlays (confirm-banner, session panel,
// phase sheet) can be stacked or opened in sequence. Each must release
// its own lock without unlocking scroll while another overlay is still open.
let _scrollLockCount = 0;
function lockBodyScroll() {
  _scrollLockCount++;
  document.documentElement.style.overflow = 'hidden';
  document.body.style.overflow = 'hidden';
}
function unlockBodyScroll() {
  _scrollLockCount = Math.max(0, _scrollLockCount - 1);
  if (_scrollLockCount === 0) {
    document.documentElement.style.overflow = '';
    document.body.style.overflow = '';
  }
}

// ─── HISTORY / BACK-BUTTON NAVIGATION ────────────────────────
let _handlingPopState = false;
let _historyDepth = 0;       // número de pushState realizados sobre el replaceState inicial
let _pendingBackNav = null;  // { phase, idx } mientras history.go() asíncrono está en vuelo
let _sessionGen     = 0;    // incremented on clear; stale writeSession .then() calls detect mismatch
let _sessionCleared = false; // true after a clear; blocks new writes until new session data appears

const _sessionCh = new BroadcastChannel('physiq-session');
_sessionCh.onmessage = ({ data }) => {
  if (data.type === 'SESSION_CLEAR') {
    _sessionGen++; _sessionCleared = true;
    state.patient = '';
    const _patEl = document.getElementById('patientName');
    if (_patEl) _patEl.value = '';
    updateSessionChip(null);
    clearSession(); _softResetApp(); goToPhase(1);
    return;
  }
  if (data.type === 'SESSION_RESET') {
    if (data._relay) _softResetApp();
    return;
  }
  if (data.type === 'SESSION_ASSESSMENT_STATE') {
    if (data._relay && data.assessmentState) _applyRemoteAssessmentState(data.assessmentState);
    return;
  }
  if (data.type !== 'SESSION_PATIENT') return;
  const el = document.getElementById('patientName');
  if (!el || document.activeElement === el) return;
  el.value = data.patient || '';
  state.patient = data.patient || '';
  if (!data.patient) return;
  updateSession({ patient: data.patient }).then(session => {
    if (session) updateSessionChip(session);
  });
};

// Orden de las fases, de PHASE_DEFS (una sola fuente): 1 2 3 4 4b 5 6. La 6
// («Plan de tratamiento») es opcional: la valoración termina en la 5.
const _FASES = PHASE_DEFS.map(d => d.n);
const _NAV_IDS = _FASES.map(n => PHASE_NAV_IDS[n]);
const _idxFase = n => _FASES.findIndex(f => String(f) === String(n));
// Lo que se anuncia a physiq-report como fase alcanzada: como mucho la 5, que
// es donde termina la valoración (la 6 es un plan, no parte de ella).
const _faseAnunciada = () => _FASES[Math.min(state.maxVisitedIdx, _idxFase(5))];

window.addEventListener('popstate', e => {
  // Sheets del razonamiento (fase 2) y de compartir (fase 5), en móvil: el
  // atrás los cierra sin cambiar de fase, y nuestro propio history.back() al
  // cerrarlos de otra forma no navega.
  if (_popIgnorar) {
    _popIgnorar = false;
    // Lo que esperaba a que se fuera la entrada de una hoja (irACondicion)
    const f = _trasPop; _trasPop = null; f?.();
    return;
  }
  // Ventana sin entrada propia (diálogo, panel de sesión, hoja de fases,
  // teclado): el atrás ya quitó su entrada; se cierra como al cancelar
  if (_modal) { const m = _modal; _modal = null; m.cerrar(); return; }
  if (_razonHistorial) { cerrarRazonamiento({ desdeHistorial: true }); return; }
  if (_compartirHistorial) { cerrarMenuCompartir({ desdeHistorial: true }); return; }
  if (_herrHistorial) { cerrarHerramientas({ desdeHistorial: true }); return; }
  // Hojas de herramienta: abiertas desde el menú «Herramientas» (móvil), el
  // atrás vuelve a él, cuya entrada es ahora la actual
  if (_preguntaHistorial || _condHistorial || _farmHistorial || _ejercicioHistorial || _tejidosHistorial || _cuestHistorial) {
    const alMenu = _herrOrigen;
    _marcarOrigenHerr(false);
    if (_preguntaHistorial) cerrarPreguntaIA({ desdeHistorial: true });
    else if (_condHistorial) cerrarCondiciones({ desdeHistorial: true });
    else if (_farmHistorial) cerrarFarmacos({ desdeHistorial: true });
    else if (_ejercicioHistorial) cerrarEjercicio({ desdeHistorial: true });
    else if (_tejidosHistorial) cerrarTiemposTejido({ desdeHistorial: true });
    else cerrarCuestionarios({ desdeHistorial: true });
    if (alMenu) abrirHerramientas({ enHistorial: true });
    return;
  }
  if (_pendingBackNav) {
    // history.go() de limpieza de stack aterrizó; reemplazar y actualizar profundidad
    const { phase: p, idx: i } = _pendingBackNav;
    _pendingBackNav = null;
    history.replaceState({ phase: p }, '');
    _historyDepth = i;
    return;
  }
  // Guarda de salida (fase 1, sin nada abierto): preguntar antes de salir. Si
  // se llega a ella desde otra fase (tras «Salir» sin poder salir, la guarda
  // hacía de fase 1), es volver a la fase 1
  if (e.state?.guarda) {
    if (_salidaElegida && String(state.currentPhase) === '1') { history.back(); return; }
    if (String(state.currentPhase) !== '1') {
      _historyDepth = 0;
      _handlingPopState = true; goToPhase(1); _handlingPopState = false;
      return;
    }
    _avisarSalida();
    return;
  }
  if (!e.state || e.state.phase === undefined) return;
  // Swipe-back nativo: sincronizar _historyDepth con la posición real del stack
  const naturalIdx = _idxFase(e.state.phase);
  if (naturalIdx >= 0) _historyDepth = naturalIdx;
  _handlingPopState = true;
  goToPhase(e.state.phase);
  _handlingPopState = false;
});


// ─── NAVIGATION ──────────────────────────────────────────────
function navStepClick(n) {
  const idx = _idxFase(n);
  const navEl = document.getElementById(_NAV_IDS[idx]);
  if (!navEl) return;
  // Bloqueado si no fue visitado
  if (!navEl.classList.contains('completed') && !navEl.classList.contains('active')) return;
  // Bloqueado si está invalidado
  if (navEl.classList.contains('invalidated')) {
    // Mostrar tooltip informativo breve
    showNavTooltip(navEl, state.regionChanged && idx >= 3
      ? 'Región modificada — complete el Árbol de decisión primero'
      : 'Árbol modificado — complete la Confirmación de Hipótesis primero');
    return;
  }
  // No navegar si ya estamos en esa fase
  if (navEl.classList.contains('active')) return;
  goToPhase(n);
}

function showNavTooltip(el, msg) {
  const existing = document.getElementById('navTooltip');
  if (existing) existing.remove();
  const tip = document.createElement('div');
  tip.id = 'navTooltip';
  tip.style.cssText = `
    position:fixed; z-index:500;
    background:var(--surface3); border:1px solid var(--orange);
    color:var(--orange); font-size:0.72rem; font-family:'Outfit',sans-serif;
    padding:6px 12px; border-radius:6px;
    white-space:normal; max-width:min(280px, calc(100vw - 24px));
    word-break:break-word; line-height:1.4;
    box-shadow:0 4px 12px rgba(0,0,0,0.4);
    pointer-events:none;
  `;
  tip.textContent = msg;
  document.body.appendChild(tip);
  const rect = el.getBoundingClientRect();
  const tipW = tip.offsetWidth;
  const left = Math.max(12, Math.min(rect.left, window.innerWidth - tipW - 12));
  tip.style.top = (rect.bottom + 6) + 'px';
  tip.style.left = left + 'px';
  setTimeout(() => tip.remove(), 2800);
}

function goToPhase(n) {
  const phases = _FASES.map(f => `phase${f}`);
  // Navegar es seguir en la app: el atrás de la fase 1 vuelve a preguntar
  _salidaElegida = false;

  // El panel del razonamiento es de la fase en la que se abrió (2 o 4b)
  if (String(n) !== String(state.currentPhase)) cerrarRazonamiento({ sinHistorial: true });
  // Y la ficha de una cita (ficha.js), siempre
  cerrarFicha({ sinFoco: true });

  // Save current state before leaving
  if (state.currentPhase === 1) collectPhase1();
  if (state.currentPhase === 3) collectPhase3();

  const idx = _idxFase(n);
  const prevIdx = Math.max(0, _idxFase(state.currentPhase));

  // Actualizar índice máximo visitado
  if (idx > state.maxVisitedIdx) state.maxVisitedIdx = idx;

  // Resetear flags de invalidación al avanzar por botones normales
  // (si llegamos a fase 4 el árbol ya se restaura — regionChanged resuelto)
  if (n === 4 || n === '4b' || n === 5) state.regionChanged = false;
  const _4bNeedsRebuild = (n === '4b') && state.treeModified;
  if (n === '4b' || n === 5) state.treeModified = false;

  phases.forEach(p => document.getElementById(p).classList.remove('active'));
  paintNav(idx);

  document.getElementById(phases[idx]).classList.add('active');
  if (document.getElementById('versionAviso')) _colocarAvisoVersion();
  state.currentPhase = n;
  if (n === 3) { _pintarEstadioCronologia(); pintarSintomas(); }
  updateMobilePhaseBar(n);
  // Clean up observers when leaving phases
  if (typeof teardownHypObserver === 'function') teardownHypObserver();
  if (typeof teardownSisObserver === 'function') teardownSisObserver();
  // Restore observers when entering phases with open accordions
  if (n === 2 && typeof restoreSisObserver === 'function') setTimeout(restoreSisObserver, 50);
  if (n === '4b' && typeof restoreHypObserver === 'function') setTimeout(restoreHypObserver, 50);
  _programarBandas();

  // Update progress
  const pct = [0, 20, 40, 60, 80, 100, 100];
  document.getElementById('progressBar').style.width = pct[idx] + '%';
  document.getElementById('phaseIndicator').textContent = n === 6 ? 'FASE 6 · OPCIONAL' : `FASE ${n === '4b' ? '4b' : n} / 5`;

  // Phase-specific init
  if (n === 1) renderBrevePendientes();
  if (n === 4) initCIFTree();
  if (n === '4b') {
    const hypContainer = document.getElementById('hypothesisCards');
    if (!hypContainer || hypContainer.children.length === 0 || _4bNeedsRebuild) {
      if (hypContainer) hypContainer.innerHTML = '';
      buildHypothesisCards();
    }
    // Observer is restored via restoreHypObserver called above
  }
  if (n === 6) _montarPlan();

  window.scrollTo({ top: 0, behavior: 'smooth' });

  if (!_handlingPopState) {
    if (idx > prevIdx) {
      // Push one entry per skipped phase so swipe-back steps through each one
      for (let i = prevIdx + 1; i <= idx; i++) {
        history.pushState({ phase: _FASES[i] }, '');
      }
      _historyDepth += (idx - prevIdx);
    } else if (idx < prevIdx) {
      // Retroceder el puntero del stack para que swipe-back llegue al hub,
      // no a entradas intermedias que quedaron de la navegación forward anterior
      const stepsBack = _historyDepth - idx;
      if (stepsBack > 0) {
        _pendingBackNav = { phase: n, idx };
        history.go(-stepsBack);
      } else {
        history.replaceState({ phase: n }, '');
        _historyDepth = idx;
      }
    }
  }
  _sessionCh.postMessage({ type: 'SESSION_ASSESSMENT_PARTIAL', phase: _faseAnunciada(), region: state.region || null });
  saveSession();
}

// Pinta el estado de cada paso del nav según maxVisitedIdx y flags de invalidación
function paintNav(activeIdx) {
  // Índices que quedan invalidados según los flags activos
  // regionChanged → invalida 4(idx3), 4b(idx4), 5(idx5) y 6(idx6)
  // treeModified  → invalida 4b(idx4), 5(idx5) y 6(idx6)
  const invalidated = new Set();
  if (state.regionChanged) { invalidated.add(3); invalidated.add(4); invalidated.add(5); invalidated.add(6); }
  if (state.treeModified)  { invalidated.add(4); invalidated.add(5); invalidated.add(6); }

  _NAV_IDS.forEach((navId, i) => {
    const el = document.getElementById(navId);
    el.classList.remove('active', 'completed', 'invalidated');

    if (i === activeIdx) {
      el.classList.add('active');
    } else if (i <= state.maxVisitedIdx) {
      if (invalidated.has(i)) {
        el.classList.add('completed', 'invalidated'); // visitado pero datos desactualizados
      } else {
        el.classList.add('completed');
      }
    }
    // Si i > maxVisitedIdx: no visitado — sin clase extra
  });
}

function _softResetApp() {
  closePhaseSheet();
  state.currentPhase = 1;
  state.maxVisitedIdx = 0;
  state.regionChanged = false;
  state.treeModified = false;
  state.motivoConsulta = '';
  state.edadPaciente = null;
  state.sexo = '';
  state.signosVitales = { fc: null, fr: null, spo2: null, tas: null, tad: null };
  state.antropometria = { talla: null, peso: null };
  state.mecanismo = '';
  state.cirugia = cirugiaVacia();
  state.hipermovilidad = hipermovilidadVacia();
  state.disautonomia = disautonomiaVacia();
  _dsRelojParar();
  state.lupus = lupusVacio();
  state.mastocitos = mastocitosVacio();
  state.osteoporosis = osteoporosisVacio();
  state.embarazo = embarazoVacio();
  state.anticoagulado = anticoaguladoVacio();
  state.parkinson = parkinsonVacio();
  _pkRelojParar();
  state.implantes = implantesVacio();
  state.oncologico = oncologicoVacio();
  state.farmacos = farmacosVacio();
  state.cronologia = '';
  state.banderasRojas = banderasRojasIniciales();
  state.riesgoPsico = '';
  state.psico_miedo = '';
  state.psico_autoef = '';
  state.psico_emocional = '';
  state.region = '';
  state.lado = '';
  state.sistemicoAnswers = {};
  state.sistemicoBreve = {};
  state.sistemicoAlerta = false;
  state.activeHypotheses = [];
  state.treeAnswers = {};
  state.currentStep = null;
  state.stepsCompleted = [];
  state.testResults = {};
  state.hypothesisScores = {};
  state.derivacionResuelta = {};
  state.resultsBuilt = false;
  state.planNotes = { variableControl: '', ventanaRecuperacion: '', anclajeHabito: '' };
  state.planTratamiento = null;
  state.formularioPrevio = { comun: {}, regiones: {} };
  state.cuestionarios = {};
  _cuestActivo = null;
  precargarFormularioPrevio();   // refresca contadores y desplegables abiertos
  // Informe narrativo: cancela una generación en curso. El audio de la sesión
  // NO se toca aquí — _softResetApp() también corre por un reinicio llegado de
  // otra pestaña, y eso no puede cortar una grabación de este dispositivo; lo
  // descarta _descartarAudioSesion() en los dos reinicios confirmados aquí.
  state.informeIA = null;
  if (_iaMod) _iaMod.resetInformeIA();

  // Phase 1 DOM
  const mConsulta = document.getElementById('motivoConsulta');
  if (mConsulta) mConsulta.value = '';
  const edadEl = document.getElementById('edadPaciente');
  if (edadEl) edadEl.value = '';
  document.querySelectorAll('#sexo .option-btn').forEach(b => b.classList.remove('selected'));
  ['vitalFc', 'vitalFr', 'vitalSpo2', 'vitalTas', 'vitalTad', 'vitalTalla', 'vitalPeso'].forEach(id => {
    const el = document.getElementById(id);
    if (el) { el.value = ''; el.classList.remove('vital-green', 'vital-orange', 'vital-red'); }
  });
  ['flagFc', 'flagFr', 'flagSpo2', 'flagTas', 'flagTad'].forEach(id => {
    const el = document.getElementById(id);
    if (el) { el.textContent = ''; el.classList.remove('vital-orange', 'vital-red'); }
  });
  updateImcDisplay();
  updateImcColor(); // updateImcDisplay only sets the value now (color/flag deferred to blur — see updateVitalColor), so reset needs both
  document.querySelectorAll('#phase1 .option-btn').forEach(b => b.classList.remove('selected'));
  _pintarBanderasRojas();
  ['banderaAlert', 'psicoToolSuggest', 'psicoAltoQuestions', 'psicoRecomendacion'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.style.display = 'none';
  });

  // Phase 2 DOM
  document.querySelectorAll('.region-card').forEach(c => c.classList.remove('selected'));
  _pintarLado();
  ['sistemaTabs', 'sistemaPanels', 'urgenciaRegion'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.innerHTML = '';
  });
  const sistemicoAlert = document.getElementById('sistemicoAlert');
  if (sistemicoAlert) { sistemicoAlert.style.display = 'none'; sistemicoAlert.innerHTML = ''; }
  const btnSinss = document.getElementById('btnContinuarSinss');
  if (btnSinss) btnSinss.disabled = true;

  // Phase 3 DOM (resetPhase3UI handles both state and DOM)
  resetPhase3UI();

  // Phase 4 DOM
  ['treeContainer', 'treeAlert'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.innerHTML = '';
  });

  // Phase 4b DOM
  const hypCards = document.getElementById('hypothesisCards');
  if (hypCards) hypCards.innerHTML = '';

  // Phase 5 DOM
  const resultsContent = document.getElementById('resultsContent');
  if (resultsContent) resultsContent.innerHTML = '';

  // Navigate to phase 1
  document.querySelectorAll('.phase-container').forEach(p => p.classList.remove('active'));
  document.getElementById('phase1').classList.add('active');
  paintNav(0);
  document.getElementById('progressBar').style.width = '0%';
  document.getElementById('phaseIndicator').textContent = 'FASE 1 / 5';
  updateMobilePhaseBar(1);
  window.scrollTo({ top: 0, behavior: 'smooth' });
  // Collapse history stack so swipe-back exits the app instead of re-entering a cleared phase
  if (_historyDepth > 0) {
    _pendingBackNav = { phase: 1, idx: 0 };
    history.go(-_historyDepth);
    _historyDepth = 0;
  } else {
    history.replaceState({ phase: 1 }, '');
  }
  _pintarModoUI();   // el modo se conserva, pero el bucle de .option-btn de arriba quitó su selección
  state.preguntado = {};
  _pintarRegistroUI();   // ídem el registro
  _pintarCirugiaUI();
  _pintarHMUI();
  _pintarDsUI();
  _pintarLESUI();
  _pintarMAUI();
  _pintarOPUI();
  _pintarEMUI();
  _pintarACUI();
  _pintarPKUI();
  _pintarIEUI();
  _pintarONUI();
  _pintarFarmacosUI();
}

// «Reiniciar valoración» vive en el panel de sesión (antes, en la cabecera):
// como «Borrar sesión», cierra el panel mientras pregunta y lo reabre si se cancela.
function resetApp() {
  const panelAbierto = document.getElementById('sessionPanelOverlay')?.classList.contains('open');
  closeSessionPanel();
  showConfirmBanner(
    '↺ Reiniciar valoración completa',
    'Se perderán los datos clínicos de la valoración. El nombre del paciente se conservará.' + _avisoAudioSesion(),
    'Reiniciar',
    () => {
      _descartarAudioSesion();
      _softResetApp(); goToPhase(1);
      _sessionCh.postMessage({ type: 'SESSION_RESET', patient: state.patient || '' });
    },
    { onCancel: () => { if (panelAbierto) toggleSessionPanel(); } }
  );
}

// ─── FORMULARIO PREVIO (formulario.js, carga dinámica) ───────
// import() dinámico: si formulario.js o un formularios/<region>.js no llegan
// a cargar, el resto de la app sigue funcionando. `_fpMod` queda disponible
// para las lecturas síncronas (payload, notas, pistas del árbol).
let _fpMod = null;
function _cargarFormularioMod() {
  return import('./formulario.js').then(m => { _fpMod = m; return m; });
}
function precargarFormularioPrevio() {
  return _cargarFormularioMod().then(m => m.precargarFormulario())
    .then(() => renderBrevePendientes())   // «formulario sin rellenar» depende del módulo cargado
    .catch(() => {});
}
function abrirFormularioPrevio(slot) {
  _cargarFormularioMod()
    .then(m => m.abrirFormularioPrevio(slot))
    .catch(() => showToast('No se pudo cargar el formulario del paciente.', 'warning'));
}
function resumenFormularioPrevio() {
  return _fpMod ? _fpMod.resumenFormularioPrevio() : [];
}
// Lo mismo agrupado y sin «No sé», para el informe con IA (informe-ia.js)
function resumenFormularioIA() {
  return _fpMod ? _fpMod.resumenFormularioIA() : [];
}
// Modo guía: las preguntas hechas de palabra con su caja vacía (las de las fases
// 1 y 3, data/guia.js, y las del formulario previo), con su grupo del informe y
// si se marcaron «Preguntado». [] fuera del modo guía. → [{ g, q, preguntado? }]
const _VALOR_VERBAL = {
  motivoConsulta: () => state.motivoConsulta,
  signoComparable: () => state.signoComparable,
  cirIntervencion: () => state.cirugia?.intervencion,
  cirRestricciones: () => state.cirugia?.restricciones,
};
function preguntasVerbales() {
  if (!esGuia()) return [];
  const fase = Object.entries(VERBALES)
    .filter(([id, v]) => (!v.soloPosq || esPosquirurgico(state.mecanismo)) && !String(_VALOR_VERBAL[id]?.() || '').trim())
    .map(([id, v]) => ({ id, g: v.ia, q: v.iaTexto || v.frase }));
  const form = _fpMod ? _fpMod.preguntasVerbalesFormulario() : [];
  return [...fase, ...form].map(({ id, g, q }) => ({ g, q, ...(state.preguntado?.[id] ? { preguntado: true } : {}) }));
}

// ─── INFORME NARRATIVO CON IA (informe-ia.js, solo standalone) ───
// Fuera del hub no hay physiq-report al lado, así que la fase 5 ofrece generar
// el informe narrativo aquí mismo. Dentro del hub el módulo ni se descarga:
// el informe narrativo es cosa de physiq-report. import() dinámico, como el
// formulario previo: si no carga, el resto de la fase 5 sigue funcionando.
let _iaMod = null;
const _enHub = () => document.body.classList.contains('in-hub');
function _cargarInformeIA() {
  return import('./informe-ia.js').then(m => { _iaMod = m; return m; });
}
// Grabación de la sesión desde la cabecera (grabadora.js, solo standalone):
// se carga al arrancar porque la consulta ocurre en las fases 1–4b.
let _grabMod = null;
function _iniciarGrabadora() {
  if (_enHub()) return;
  import('./grabadora.js')
    .then(m => { _grabMod = m; m.iniciarGrabadora(); })
    .catch(() => {});
}
// Para los textos de confirmación de reiniciar/borrar sesión.
function _avisoAudioSesion() {
  if (!_grabMod?.hayAudio()) return '';
  return _grabMod.grabando()
    ? ' También se detendrá y descartará la grabación en curso.'
    : ' También se descartará el audio grabado de la sesión.';
}
function _descartarAudioSesion() {
  _grabMod?.descartarTodo();
}
function _montarInformeIA() {
  if (_enHub()) return;
  _cargarInformeIA()
    .then(m => m.montarInformeIA(document.getElementById('informeIA')))
    .catch(() => {});
}
// Fase 6 «Plan de tratamiento» (plan.js): se carga al entrar en la fase. Si no
// carga, la valoración (fases 1–5) sigue funcionando.
let _planMod = null;
function _cargarPlan() {
  return import('./plan.js').then(m => { _planMod = m; return m; });
}
function _montarPlan() {
  _cargarPlan()
    .then(m => m.montarPlan(document.getElementById('planContenido')))
    .catch(() => {
      const c = document.getElementById('planContenido');
      if (c) c.innerHTML = '<div class="alert alert-warning"><span class="alert-icon">⚠️</span><div>No se ha podido cargar el plan de tratamiento. Recarga la página.</div></div>';
    });
}
function informeFormularioPrevio() {
  return _fpMod ? _fpMod.informeFormularioPrevio() : { historia: [], antecedentes: [] };
}

// ─── QUICK INPUT (chips de frases + dictado por voz) ──────────
function isSpeechSupported() {
  return typeof window !== 'undefined' && !!(window.SpeechRecognition || window.webkitSpeechRecognition);
}

function _escapeAttr(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function _renderChipRow(fieldId, phrases) {
  const chips = phrases.map(p => {
    const esc = _escapeAttr(p);
    return `<button type="button" class="chip-btn" data-field="${fieldId}" data-phrase="${esc}" onclick="appendQuickPhrase(this)">${esc}</button>`;
  }).join('');
  return chips ? `<div class="chip-row">${chips}</div>` : '';
}

function _renderMicButton(fieldId) {
  return isSpeechSupported()
    ? `<button type="button" class="mic-btn" data-field="${fieldId}" onclick="toggleDictation(this)" title="Dictar por voz" aria-label="Dictar por voz">🎤</button>`
    : '';
}

// `phrases` overrides QUICK_PHRASES[fieldId] — used by dynamically rendered
// fields (formulario previo) that carry their own chips in their schema.
// Kept as a single bar (chips + mic together, after the field) for fields
// built as an HTML string (phase 5 plan notes) where there's no `<label
// for>` to hang the mic button off of.
function renderQuickInputBar(fieldId, phrases = (typeof QUICK_PHRASES !== 'undefined' && QUICK_PHRASES[fieldId]) || []) {
  const chips = _renderChipRow(fieldId, phrases);
  const mic = _renderMicButton(fieldId);
  if (!chips && !mic) return '';
  return `<div class="quick-input-bar">${chips}${mic}</div>`;
}

// Mic goes next to the field's question (inside its `<label for="fieldId">`,
// right-aligned) rather than in the bar below — that bar only exists for
// chips, so a field with a mic but no chips (most `texto` items in the
// formulario previo) never renders an orphan circular button on its own row.
// Falls back to the old combined bar when no matching `<label for>` is found.
function injectQuickInputBar(fieldId, phrases) {
  const field = document.getElementById(fieldId);
  if (!field || field.dataset.quickBarInjected) return;
  const finalPhrases = phrases || (typeof QUICK_PHRASES !== 'undefined' && QUICK_PHRASES[fieldId]) || [];
  const chipsHtml = _renderChipRow(fieldId, finalPhrases);
  const micHtml = _renderMicButton(fieldId);
  if (!chipsHtml && !micHtml) return;

  const label = document.querySelector(`label[for="${fieldId}"]`);
  if (micHtml && label) {
    label.classList.add('label-with-mic');
    label.insertAdjacentHTML('beforeend', micHtml);
    if (chipsHtml) field.insertAdjacentHTML('afterend', `<div class="quick-input-bar">${chipsHtml}</div>`);
  } else {
    // No label to attach the mic to — keep the old combined bar so the
    // button doesn't get lost.
    field.insertAdjacentHTML('afterend', `<div class="quick-input-bar">${chipsHtml}${micHtml}</div>`);
  }
  field.dataset.quickBarInjected = '1';
  wireQuickInputBar(fieldId);
}

function initQuickInputBars() {
  ['motivoConsulta', 'signoComparable', 'cirIntervencion', 'cirRestricciones'].forEach(id => injectQuickInputBar(id));
}

// A chip's phrase already sitting in the field is spent: dim it and block
// re-adding it, until the phrase is edited/deleted out of the field again.
function syncQuickPhraseChips(fieldId) {
  const field = document.getElementById(fieldId);
  const bar = field && field.nextElementSibling;
  if (!bar || !bar.classList.contains('quick-input-bar')) return;
  const value = field.value.toLowerCase();
  bar.querySelectorAll('.chip-btn').forEach(chip => {
    const used = value.includes(chip.dataset.phrase.toLowerCase());
    chip.classList.toggle('used', used);
    chip.disabled = used;
  });
}

function wireQuickInputBar(fieldId) {
  const field = document.getElementById(fieldId);
  if (!field) return;
  syncQuickPhraseChips(fieldId);
  field.addEventListener('input', () => syncQuickPhraseChips(fieldId));
  const fila = field.nextElementSibling?.classList.contains('quick-input-bar')
    ? field.nextElementSibling.querySelector('.chip-row') : null;
  if (fila) _vigilarBordesScroll(fila);
}

// Degradado en el lado por el que quedan chips fuera de la vista. El
// ResizeObserver lo recalcula también cuando la fila pasa de oculta (fase no
// activa, <details> cerrado: ancho 0) a visible, y al girar la pantalla.
function _vigilarBordesScroll(fila) {
  _bordesScroll(fila);
  fila.addEventListener('scroll', () => _bordesScroll(fila), { passive: true });
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(() => _bordesScroll(fila)).observe(fila);
}

function appendQuickPhrase(btn) {
  if (btn.disabled) return;
  const field = document.getElementById(btn.dataset.field);
  if (!field) return;
  const sep = field.value && !/\s$/.test(field.value) ? ' ' : '';
  const phrase = btn.dataset.phrase;
  const suffix = /[.!?]$/.test(phrase) ? '' : '.';
  field.value = field.value + sep + phrase + suffix;
  field.dispatchEvent(new Event('input', { bubbles: true }));
  field.focus();
}

function toggleDictation(btn) {
  const field = document.getElementById(btn.dataset.field);
  if (!field || btn.disabled) return;
  const SpeechRecognitionCtor = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognitionCtor) return;

  if (btn._recognition) {
    btn._recognition.stop();
    return;
  }

  const recognition = new SpeechRecognitionCtor();
  recognition.lang = 'es-ES';
  recognition.interimResults = true;
  recognition.continuous = true;

  const baseValue = field.value;
  const baseSep = baseValue && !/\s$/.test(baseValue) ? ' ' : '';
  let committed = '';
  let current = '';

  function wordsOf(s) { return s.trim().split(/\s+/).filter(Boolean); }

  // Does `words` begin with every word in `prefixWords` (word-for-word)?
  // Word-level, not character-level: a raw substring check would wrongly treat
  // an unrelated short word like "es" as "already contained" in "esto".
  function extendsPrefix(words, prefixWords) {
    if (prefixWords.length > words.length) return false;
    for (let i = 0; i < prefixWords.length; i++) {
      if (words[i].toLowerCase() !== prefixWords[i].toLowerCase()) return false;
    }
    return true;
  }

  recognition.onresult = (e) => {
    if (!e.results.length) return;
    // Only the newest entry (last index) is used as the live utterance text.
    // Some engines (seen on Android Chrome) treat every array entry as an
    // independent segment even when it's really a growing restatement of the
    // same phrase ("esto", "esto es", "esto es una", ...) — summing entries,
    // whether by resultIndex or by re-walking the whole list, duplicates that
    // growth. Comparing only the newest entry against what's already shown,
    // and "committing" it as done only once a genuinely different (non
    // -extending) segment shows up, handles both that quirk and normal
    // multi-sentence continuous dictation.
    const text = e.results[e.results.length - 1][0].transcript.trim();
    if (current && !extendsPrefix(wordsOf(text), wordsOf(current))) {
      committed = committed ? committed + ' ' + current : current;
    }
    current = text;

    const combined = committed ? (current ? committed + ' ' + current : committed) : current;
    const valor = baseValue + baseSep + combined;
    // `maxlength` solo frena lo que se teclea, no lo que se escribe por código
    field.value = field.maxLength > 0 ? valor.slice(0, field.maxLength) : valor;
    field.dispatchEvent(new Event('input', { bubbles: true }));
  };

  const DICTATION_ERROR_MESSAGES = {
    'not-allowed': 'Permiso de micrófono denegado. Actívalo en los ajustes del navegador.',
    'service-not-allowed': 'Permiso de micrófono denegado. Actívalo en los ajustes del navegador.',
    'audio-capture': 'No se ha detectado ningún micrófono.',
    'network': 'Error de red durante el dictado. Inténtalo de nuevo.'
  };

  recognition.onerror = (e) => {
    btn.classList.remove('listening');
    btn._recognition = null;
    const msg = DICTATION_ERROR_MESSAGES[e.error];
    if (msg) showToast(msg, 'warning');
  };

  recognition.onend = () => {
    btn.classList.remove('listening');
    btn._recognition = null;
  };

  btn._recognition = recognition;
  try {
    recognition.start();
    btn.classList.add('listening');
  } catch (err) {
    btn._recognition = null;
    showToast('No se pudo iniciar el dictado por voz.', 'warning');
  }
}

// ─── PHASE 1 HELPERS ─────────────────────────────────────────
function selectOption(groupId, btn, value) {
  const group = document.getElementById(groupId);
  const alreadySelected = btn.classList.contains('selected');
  if (group) {
    group.querySelectorAll('.option-btn').forEach(b => b.classList.remove('selected'));
  }
  if (alreadySelected) {
    // Clicking the selected option again un-answers this field instead of
    // re-selecting it — the only way to undo it otherwise is a full reset.
    state[groupId] = '';
  } else {
    btn.classList.add('selected');
    state[groupId] = value;
  }
  if (groupId === 'psico_miedo' || groupId === 'psico_autoef' || groupId === 'psico_emocional') {
    updatePsicoRecomendacion();
  }
  // La silueta marca el lado y el sexo (el mismo dato que en la fase 1), y su
  // figura sigue al sexo
  if (groupId === 'lado' || groupId === 'sexo') _pintarSilueta();
  if (groupId === 'sexo') _pintarEMUI();   // con «Hombre», la tarjeta del embarazo se pliega
  if (groupId === 'mecanismo') {
    _pintarCirugiaUI();
    // `pq1` y la casilla «Tratada con la cirugía» dependen del mecanismo
    sincronizarTratadas();
    _invalidar4b();
    // El sistema posquirúrgico aparece o desaparece del cribado ya pintado
    if (state.region && document.getElementById('sistemaPanels')?.children.length) _repintarCribado();
  }
  saveSession();
}

function selectSQ(btn, id, value) {
  const parent = btn.closest('.sq-btns');
  parent.querySelectorAll('.sq-btn').forEach(b => b.classList.remove('selected'));
  btn.classList.add('selected');
  state.banderasRojas[id] = value;
  checkBanderasRojas();
  saveSession();
}

function checkBanderasRojas() {
  const hasRed = Object.values(state.banderasRojas).includes('SI');
  document.getElementById('banderaAlert').style.display = hasRed ? 'block' : 'none';
}

// ─── REGISTRO EN MODO GUÍA (docs/modo-guia.md, decisión 3) ──────────
// Con grabadora externa, el fisio pregunta de palabra y toca solo lo que mueve
// la lógica: una pregunta sin tocar es «no preguntada», nunca «NO». Por eso en
// modo guía el cribado y las banderas rojas empiezan sin respuesta ('' o sin
// clave). Todo lo que cuenta positivos ya lee solo 'SI', así que una pregunta
// sin respuesta nunca salta como positiva ni se toma por negativa: el cierre
// la lista (getNoPreguntadas) y los resúmenes no dicen «Negativo» sin más.
function esGuia() {
  return state.registro === 'guia';
}

function banderasRojasIniciales() {
  const v = esGuia() ? '' : 'NO';
  return { br1: v, br2: v, br3: v, br4: v };
}

// Marca en la fase 1 lo que dice state.banderasRojas ('' = ninguno marcado).
// También tras «Reiniciar», que antes dejaba marcado el botón de la sesión anterior.
function _pintarBanderasRojas() {
  document.querySelectorAll('#banderasRojas .sq-btn').forEach(btn => {
    const m = (btn.getAttribute('onclick') || '').match(/'(br\d)','(SI|NO)'\)/);
    if (m) btn.classList.toggle('selected', state.banderasRojas[m[1]] === m[2]);
  });
  checkBanderasRojas();
}

// Lo que quedó sin preguntar: banderas rojas de la fase 1 y preguntas del
// cribado que se ven ahora sin respuesta. En modo teclado no hay ninguna (todo
// empieza en NO), salvo en sesiones que cambiaron de registro. En breve, las
// preguntas no urgentes de un sistema sin embudo en SÍ ya salen en sus
// pendientes («solo por embudo», «sin cribar»): aquí no se repiten. Las de
// urgencia se listan siempre. → { urgentes: [texto], banderas: [texto],
// sistemas: [{ nombre, n }] }. Las `privada` (ánimo y psicosis del embarazo)
// nunca dan su texto, igual que en `sq`.
function getNoPreguntadas() {
  const banderas = Object.entries(state.banderasRojas || {})
    .filter(([, v]) => v !== 'SI' && v !== 'NO')
    .map(([k]) => BR_LABELS[k]).filter(Boolean);
  const urgentes = [];
  const sistemas = [];
  if (state.region && SYSTEMIC_SCREENING[state.region]) {
    const breve = state.modo === 'breve';
    sistemasActivos().forEach(sis => {
      const conEmbudo = !(sis.soloHipermovilidad || sis.soloDisautonomia || sis.soloLupus || sis.soloMastocitos || sis.soloOsteoporosis || sis.soloEmbarazo || sis.soloAnticoagulado || sis.soloParkinson || sis.soloOncologico);
      const cubiertoPorBreve = breve && conEmbudo && state.sistemicoBreve?.[sis.id] !== 'SI';
      let n = 0;
      sis.preguntas.forEach(q => {
        const v = state.sistemicoAnswers[q.id];
        if (v === 'SI' || v === 'NO') return;
        if (q.urgencia) urgentes.push(q.privada ? `una pregunta de urgencia de «${sis.nombre}»` : q.text);
        else if (!cubiertoPorBreve) n++;
      });
      if (n) sistemas.push({ nombre: sis.nombre, n });
    });
  }
  return { urgentes, banderas, sistemas };
}

// Preguntas de urgencia que se ven ahora, con su respuesta ('SI' | 'NO' | '' sin
// responder): para contrastarlas con la transcripción en la revisión del informe
// (decisión 6 de docs/modo-guia.md). Nunca va al payload ni al prompt.
function respuestasUrgentes() {
  if (!state.region || !SYSTEMIC_SCREENING[state.region]) return [];
  return sistemasActivos().flatMap(sis => sis.preguntas).filter(q => q.urgencia)
    .map(q => ({ id: q.id, respuesta: ['SI', 'NO'].includes(state.sistemicoAnswers[q.id]) ? state.sistemicoAnswers[q.id] : '' }));
}

// Las mismas, como líneas de texto: payload `np`, 📋 Notas y prompt del informe.
function lineasNoPreguntadas(np = getNoPreguntadas()) {
  return [
    ...np.urgentes.map(t => `Urgencia sin preguntar: ${t}`),
    ...np.banderas.map(t => `Bandera roja sin preguntar: ${t}`),
    ...np.sistemas.map(s => `${s.nombre}: ${s.n} pregunta${s.n > 1 ? 's' : ''} sin hacer`)
  ];
}

// Fase 5: lo no preguntado, lo primero. Las urgencias y banderas rojas en rojo
// y nunca plegadas; el resto de sistemas, en el recuadro de pendientes.
function _noPreguntadasHTML() {
  const np = getNoPreguntadas();
  const graves = [...np.urgentes, ...np.banderas];
  const lista = l => `<ul>${l.map(t => `<li>${_escapeAttr(t)}</li>`).join('')}</ul>`;
  return (graves.length ? `<div class="alert alert-danger no-preguntadas-urg" style="margin-bottom:1rem;">
      <span class="alert-icon">❔</span>
      <div><strong>Sin preguntar: ${graves.length} pregunta${graves.length > 1 ? 's' : ''} de urgencia o bandera roja.</strong>
        Sin respuesta no cuentan como «No».${lista(graves)}</div>
    </div>` : '')
    + (np.sistemas.length ? `<div class="breve-pendientes no-preguntadas">
      <div class="breve-pendientes-title">❔ Cribado sin completar</div>
      ${lista(np.sistemas.map(s => `${s.nombre}: ${s.n} pregunta${s.n > 1 ? 's' : ''} sin hacer`))}
    </div>` : '');
}

// ─── Selector «Cómo se registra» (docs/modo-guia.md) ───────────
// Solo fuera del hub. Pasar a «Guía» deja sin responder lo que estaba en NO por
// defecto (no se sabe si se preguntó) y conserva los SÍ; volver a «Teclado»
// devuelve el NO por defecto a lo que quedó sin responder.
function selectRegistro(r) {
  if (_enHub() || (r !== 'guia' && r !== 'teclado') || r === state.registro) return;
  const hayNO = Object.values(state.banderasRojas).includes('NO') || Object.values(state.sistemicoAnswers).includes('NO');
  const haySinResp = r === 'teclado' && getNoPreguntadas().urgentes.length + getNoPreguntadas().banderas.length + getNoPreguntadas().sistemas.length > 0;
  if (state.maxVisitedIdx >= 1 && ((r === 'guia' && hayNO) || haySinResp)) {
    showConfirmBanner(
      r === 'guia' ? 'Registrar con la app como guía' : 'Registrar con el teclado',
      r === 'guia' ? TEXTOS_GUIA.cambioAGuia : TEXTOS_GUIA.cambioATeclado,
      'Cambiar',
      () => _aplicarRegistro(r),
      { borra: false }
    );
    return;
  }
  _aplicarRegistro(r);
}

function _aplicarRegistro(r) {
  state.registro = r;
  if (r === 'guia') {
    Object.keys(state.banderasRojas).forEach(k => { if (state.banderasRojas[k] !== 'SI') state.banderasRojas[k] = ''; });
    Object.keys(state.sistemicoAnswers).forEach(k => { if (state.sistemicoAnswers[k] !== 'SI') delete state.sistemicoAnswers[k]; });
    if (!state.patient) _ponerNombreAuto();
    showToast(TEXTOS_GUIA.consentimiento);
  } else {
    Object.keys(state.banderasRojas).forEach(k => { if (state.banderasRojas[k] !== 'SI') state.banderasRojas[k] = 'NO'; });
    // las preguntas del cribado sin responder vuelven a NO al repintarlo (buildSistemicoQuestions)
  }
  _pintarRegistroUI();
  _pintarBanderasRojas();
  _invalidar4b();   // las tarjetas de tests llevan (o no) las frases ancla
  if (state.region) _repintarCribado();
  if (document.getElementById('resultsContent')?.children.length) buildResults();
  saveSession();
}

// Nombre automático cuando no hay ninguno, para que la sesión se guarde (al elegir el
// modo guía, decisión 1; y pasada la fase 1 en los dos modos)
function _ponerNombreAuto() {
  state.patient = nombreAuto();
  const el = document.getElementById('patientName');
  if (el) el.value = state.patient;
}

// Refleja state.registro en el DOM: clase del body, selector, textos para decir
// en voz alta y teclado numérico. Al cambiar de registro y al restaurar sesión.
function _pintarRegistroUI() {
  const guia = esGuia();
  document.body.classList.toggle('modo-guia', guia);
  document.querySelectorAll('#registroConsulta .option-btn').forEach(b => {
    const m = (b.getAttribute('onclick') || '').match(/selectRegistro\('(\w+)'\)/);
    b.classList.toggle('selected', !!(m && m[1] === state.registro));
  });
  // El teclado del sistema no se abre en los números de la fase 1 (lo hace el propio)
  document.querySelectorAll('#phase1 input[type="number"]').forEach(el => {
    if (guia) el.setAttribute('inputmode', 'none'); else el.removeAttribute('inputmode');
  });
  if (!guia) cerrarTecladoNumerico({ sinHistorial: true });
  _pintarVerbales();
  precargarFormularioPrevio();   // los `texto` del formulario cambian de caja a frase
}

// Campos de texto de las fases 1 y 3: en modo guía, si están vacíos, la caja se
// sustituye por la frase para decir en voz alta (decisión 4). Con texto ya
// escrito la caja se queda (nunca se esconde un dato).
function _pintarVerbales() {
  const guia = esGuia();
  Object.entries(VERBALES).forEach(([id, v]) => {
    const campo = document.getElementById(id);
    const grupo = campo?.closest('.form-group');
    if (!grupo) return;
    let bloque = document.querySelector(`[data-verbal="${id}"]`);
    if (!bloque) {
      bloque = document.createElement('div');
      bloque.className = 'verbal';
      bloque.dataset.verbal = id;
      grupo.before(bloque);
    }
    const verbal = guia && campo.value.trim() === '';
    grupo.classList.toggle('guia-oculto', verbal);
    bloque.classList.toggle('guia-oculto', !verbal);
    if (verbal) bloque.innerHTML = verbalHTML(id, v.frase, { ancla: v.ancla, check: v.check });
  });
}

// Bloque «para decir en voz alta»: la frase, una ayuda opcional y el check
// «Preguntado» (no da la respuesta; solo ayuda a no olvidarla). También lo usa
// formulario.js para sus preguntas de texto.
export function verbalHTML(id, frase, { ancla = '', check = '' } = {}) {
  const marcado = !!state.preguntado?.[id];
  const idAttr = String(id).replace(/'/g, '');
  return `<div class="verbal-frase">🎙 ${_escapeAttr(frase)}</div>
    ${ancla ? `<div class="verbal-ancla">${_escapeAttr(ancla)}</div>` : ''}
    <button type="button" class="option-btn verbal-check${marcado ? ' selected' : ''}" aria-pressed="${marcado}" onclick="togglePreguntado('${idAttr}', this)">✓ ${_escapeAttr(check || TEXTOS_GUIA.preguntado)}</button>`;
}

function togglePreguntado(id, btn) {
  if (!state.preguntado) state.preguntado = {};
  if (state.preguntado[id]) delete state.preguntado[id]; else state.preguntado[id] = true;
  const marcado = !!state.preguntado[id];
  btn?.classList.toggle('selected', marcado);
  btn?.setAttribute('aria-pressed', String(marcado));
  saveSession();
}

// ─── Teclado numérico propio (modo guía, decisión 2) ───────────
// Edad, constantes y semanas de la fase 1 son toques, no escritura. Escribe en
// el <input> y dispara `input`/`blur` para que corran sus manejadores de
// siempre (updateEdadPaciente, updateVital…).
let _tecladoEl = null;
function abrirTecladoNumerico(input) {
  const overlay = document.getElementById('tecladoOverlay');
  if (!overlay || !input || !esGuia()) return;
  _tecladoEl = input;
  const etiqueta = (document.querySelector(`label[for="${input.id}"]`) || input.closest('.form-group')?.querySelector('.form-label'))?.textContent.trim() || 'Número';
  document.getElementById('tecladoTitulo').textContent = etiqueta;
  const decimal = input.step && Number(input.step) % 1 !== 0;
  document.getElementById('tecladoTeclas').innerHTML = ['1', '2', '3', '4', '5', '6', '7', '8', '9', decimal ? '.' : '', '0', 'borrar']
    .map(t => t === '' ? '<span></span>'
      : `<button type="button" class="teclado-tecla" data-tecla="${t}" aria-label="${t === 'borrar' ? 'Quitar la última cifra' : t === '.' ? 'Punto decimal' : t}">${t === 'borrar' ? '⌫' : t === '.' ? ',' : t}</button>`).join('');
  _pintarTecladoValor();
  overlay.classList.add('open');
  lockBodyScroll();
  _modalTeclado = _modalAbrir(() => cerrarTecladoNumerico());
  document.getElementById('tecladoPanel').focus({ preventScroll: true });
}
let _modalTeclado = null;

function _pintarTecladoValor() {
  const v = _tecladoEl?.value ?? '';
  document.getElementById('tecladoValor').textContent = v === '' ? '—' : v.replace('.', ',');
}

function _teclaNumerica(tecla) {
  if (!_tecladoEl) return;
  const max = _tecladoEl.max !== '' ? Number(_tecladoEl.max) : null;
  const decimal = !!_tecladoEl.step && Number(_tecladoEl.step) % 1 !== 0;
  const nuevo = aplicarTecla(_tecladoEl.value, tecla, { decimal, max });
  if (nuevo === _tecladoEl.value) return;
  _tecladoEl.value = nuevo;
  _tecladoEl.dispatchEvent(new Event('input', { bubbles: true }));
  _pintarTecladoValor();
}

function cerrarTecladoNumerico() {
  const overlay = document.getElementById('tecladoOverlay');
  if (!overlay?.classList.contains('open')) return;
  overlay.classList.remove('open');
  unlockBodyScroll();
  const m = _modalTeclado; _modalTeclado = null;
  _modalSoltar(m);
  const el = _tecladoEl;
  _tecladoEl = null;
  el?.dispatchEvent(new Event('change', { bubbles: true }));
  el?.dispatchEvent(new Event('blur'));   // updateVitalColor y compañía
}

function _initTecladoNumerico() {
  // Al tocar un número de la fase 1 en modo guía: el teclado propio, no el del sistema
  document.addEventListener('click', e => {
    if (!esGuia()) return;
    const el = e.target.closest?.('#phase1 input[type="number"]');
    if (!el) return;
    e.preventDefault();
    el.blur();
    abrirTecladoNumerico(el);
  }, true);
  // en el panel, no en el velo: el panel corta la propagación para que tocarlo no cierre
  document.getElementById('tecladoPanel')?.addEventListener('click', e => {
    const b = e.target.closest?.('[data-tecla]');
    if (b) _teclaNumerica(b.dataset.tecla);
  });
  document.addEventListener('keydown', e => {
    if (!_tecladoEl) return;
    if (e.key === 'Escape' || e.key === 'Enter') { e.preventDefault(); e.stopImmediatePropagation(); cerrarTecladoNumerico(); }
    else if (/^[0-9.,]$/.test(e.key)) { e.preventDefault(); _teclaNumerica(e.key === ',' ? '.' : e.key); }
    else if (e.key === 'Backspace') { e.preventDefault(); _teclaNumerica('borrar'); }
  }, true);
}

function selectPsico(btn, value) {
  const alreadySelected = btn.classList.contains('selected');
  document.querySelectorAll('#riesgoPsico .option-btn').forEach(b => b.classList.remove('selected'));

  const suggest = document.getElementById('psicoToolSuggest');
  const altoQ = document.getElementById('psicoAltoQuestions');

  if (alreadySelected) {
    state.riesgoPsico = '';
    suggest.style.display = 'none';
    altoQ.style.display = 'none';
    saveSession();
    return;
  }

  btn.classList.add('selected');
  state.riesgoPsico = value;

  // Will update after region is known — show generic for now
  suggest.style.display = 'block';
  suggest.innerHTML = _herramientaPsicoHTML();

  altoQ.style.display = value === 'Alto' ? 'block' : 'none';
  saveSession();
}

// Riesgo psicosocial (fase 1): solo herramientas validadas en castellano de
// España (decisión del usuario, 2026-10). STarT Back salió de la
// recomendación lumbar: su versión de España (Gusi 2011) es solo una
// traducción. El Örebro de 21 ítems sí (Cuesta-Vargas 2014); su forma corta
// de 10 ítems no tiene versión española. Ver docs/cuestionarios.md.
const TEXTO_HERRAMIENTA_PSICO = TEXTOS_FASE1.herramienta;   // data/fase1.js
const _herramientaPsicoHTML = () => TEXTO_HERRAMIENTA_PSICO + enlacesCalcular(TEXTO_HERRAMIENTA_PSICO);

function updatePsicoRecomendacion() {
  const rec = document.getElementById('psicoRecomendacion');
  const { psico_miedo, psico_autoef, psico_emocional } = state;
  const resp = { psico_miedo, psico_autoef, psico_emocional };
  const tools = PREGUNTAS_PSICO.filter(p => resp[p.id] === 'Sí' || resp[p.id] === 'Dudoso').map(p => p.cuestionarios);

  if (tools.length > 0) {
    rec.style.display = 'block';
    rec.innerHTML = `<strong>${TEXTOS_FASE1.sugeridos}</strong>${tools.map(t => `<div class="psico-herr">${t}${enlacesCalcular(t)}</div>`).join('')}`;
  } else {
    rec.style.display = 'none';
  }
}

function collectPhase1() {
  state.motivoConsulta = document.getElementById('motivoConsulta').value;
}

// ─── PACIENTE POSQUIRÚRGICO (docs/posquirurgico.md) ──────────
// Con mecanismo Post-quirúrgico aparece la tarjeta «Cirugía» y el resto de
// la app supedita el plan al protocolo del cirujano. Lo visual cuelga de
// body.posquirurgico (CSS .solo-posq); los datos de la tarjeta se conservan
// si se cambia el mecanismo, pero ningún resumen los usa mientras no sea
// Post-quirúrgico.
function _pintarCirugiaUI() {
  document.body.classList.toggle('posquirurgico', esPosquirurgico(state.mecanismo));
  const cir = state.cirugia;
  const set = (id, v) => { const el = document.getElementById(id); if (el && el.value !== String(v ?? '')) el.value = v ?? ''; };
  set('cirIntervencion', cir.intervencion);
  set('cirFecha', cir.fecha);
  set('cirSemanas', cir.semanasAprox);
  set('cirRestricciones', cir.restricciones);
  set('cirCompOtra', cir.complicacionOtra);
  document.querySelectorAll('#cirProtocolo .option-btn').forEach(b => {
    b.classList.toggle('selected', b.textContent.trim() === cir.protocolo);
  });
  const comp = document.getElementById('cirComplicaciones');
  if (comp) {
    comp.innerHTML = COMPLICACIONES.map(c =>
      `<button type="button" class="option-btn${cir.complicaciones.includes(c.id) ? ' selected' : ''}" onclick="toggleCirComplicacion('${c.id}')">${c.label}</button>`
    ).join('');
  }
  _pintarCirugiaDerivados();
}

// Lo que depende de varios campos: semanas calculadas y aviso sin protocolo.
function _pintarCirugiaDerivados() {
  const sem = document.getElementById('cirSemanasTxt');
  if (sem) {
    const n = semanasCirugia(state.cirugia);
    sem.textContent = n == null ? '' : `${semanasTexto(n)} desde la cirugía${state.cirugia.fecha ? '' : ' (aprox.)'}`;
  }
  const aviso = document.getElementById('cirSinProtocolo');
  if (aviso) {
    aviso.innerHTML = state.cirugia.protocolo === 'No hay'
      ? `<div class="alert alert-warning" style="margin-top:10px;"><span class="alert-icon">⚠️</span><div>${TEXTO_SIN_PROTOCOLO} antes de progresar carga o rango.</div></div>`
      : '';
  }
}

// La tarjeta de `pq1` en la 4b lleva la intervención, el protocolo y las
// restricciones: se vacía para que se reconstruya al volver a la 4b.
function _invalidar4b() {
  const cards = document.getElementById('hypothesisCards');
  if (cards) cards.innerHTML = '';
}

function updateCirugia(campo, valor) {
  if (campo === 'semanasAprox') valor = valor === '' ? null : Number(valor);
  state.cirugia[campo] = valor;
  if (campo === 'intervencion' || campo === 'restricciones') _invalidar4b();
  if (campo === 'fecha' || campo === 'semanasAprox') _pintarCirugiaDerivados();
  saveSession();
}

function selectCirProtocolo(btn, valor) {
  state.cirugia.protocolo = state.cirugia.protocolo === valor ? '' : valor;
  _invalidar4b();
  document.querySelectorAll('#cirProtocolo .option-btn').forEach(b => {
    b.classList.toggle('selected', b.textContent.trim() === state.cirugia.protocolo);
  });
  _pintarCirugiaDerivados();
  saveSession();
}

// «Ninguna» excluye a las demás, y marcar cualquier otra quita «Ninguna».
function toggleCirComplicacion(id) {
  const actual = state.cirugia.complicaciones;
  let nuevas;
  if (actual.includes(id)) nuevas = actual.filter(x => x !== id);
  else if (id === 'ninguna') nuevas = ['ninguna'];
  else nuevas = [...actual.filter(x => x !== 'ninguna'), id];
  state.cirugia.complicaciones = nuevas;
  _pintarCirugiaUI();
  saveSession();
}

// Payload `cq` (null fuera del posquirúrgico).
function getCirugiaPayload() {
  return cirugiaPayload(state.mecanismo, state.cirugia);
}

// ─── HIPERMOVILIDAD / EHLERS-DANLOS (Fase P, docs/hipermovilidad.md) ─────
// Tarjeta de la fase 1: No consta (nada marcado) · Diagnosticada · Sospecha,
// con subtipo si está diagnosticada. Activa el sistema de la fase 2, el aviso
// de los tests de laxitud de la 4b y el recuadro de la fase 5.
function _pintarHMUI() {
  const hm = state.hipermovilidad;
  document.body.classList.toggle('hipermovilidad', hmActiva(hm));
  document.querySelectorAll('#hmEstado .option-btn').forEach(b => b.classList.toggle('selected', b.dataset.valor === hm.estado));
  document.querySelectorAll('#hmSubtipo .option-btn').forEach(b => b.classList.toggle('selected', b.dataset.valor === hm.subtipo));
  const sub = document.getElementById('hmSubtipoWrap');
  if (sub) sub.style.display = hm.estado === 'diagnosticada' ? '' : 'none';
}

// Cambiar el estado o el subtipo cambia qué se pregunta en la fase 2 (se
// repinta conservando las respuestas) y los avisos de la 4b.
function _hmCambio() {
  _pintarHMUI();
  _invalidar4b();
  if (state.region && document.getElementById('sistemaPanels')?.children.length) _repintarCribado();
  saveSession();
}

function selectHMEstado(valor) {
  state.hipermovilidad.estado = state.hipermovilidad.estado === valor ? '' : valor;
  _hmCambio();
}

function selectHMSubtipo(valor) {
  state.hipermovilidad.subtipo = state.hipermovilidad.subtipo === valor ? '' : valor;
  _hmCambio();
}

// Cuestionario de 5 preguntas: un segundo toque sobre la respuesta marcada la quita.
function selectHMCuest(id, valor) {
  const c = state.hipermovilidad.cuestionario;
  if (c[id] === valor) delete c[id]; else c[id] = valor;
  _pintarHMBloques();
  saveSession();
}

function hmBeightonHacer() {
  state.hipermovilidad.beighton = {};
  _pintarHMBloques();
  saveSession();
}

function hmBeightonQuitar() {
  state.hipermovilidad.beighton = null;
  _pintarHMBloques();
  saveSession();
}

function toggleHMBeighton(k) {
  const b = state.hipermovilidad.beighton;
  if (!b) return;
  if (b[k]) delete b[k]; else b[k] = true;
  _pintarHMBloques();
  saveSession();
}

// Payload `hm` (null sin la condición activa).
function getHMPayload() {
  return hmPayload(state.hipermovilidad, state.edadPaciente, state.sistemicoAnswers);
}

// Bloque del sistema de la fase 2 (va dos veces: panel de escritorio y acordeón).
function _hmBloqueHTML() {
  const hm = state.hipermovilidad;
  const partes = [];
  if (cuestionarioVisible(hm)) {
    const n = respondidasCuestionario(hm), si = siCuestionario(hm);
    partes.push(`<div class="screening-section-title">📝 Cuestionario de 5 preguntas</div>
      ${HM.cuestionario.map((q, i) => `<div class="sq2 hm-cq">
        <div class="sq2-badge">${i + 1}</div>
        <div class="sq2-text">${q.texto}</div>
        <div class="sq-btns">
          <button type="button" class="sq-btn si${hm.cuestionario[q.id] === 'SI' ? ' selected' : ''}" onclick="selectHMCuest('${q.id}','SI')">SÍ</button>
          <button type="button" class="sq-btn no${hm.cuestionario[q.id] === 'NO' ? ' selected' : ''}" onclick="selectHMCuest('${q.id}','NO')">NO</button>
        </div>
      </div>`).join('')}
      <div class="hm-resultado">${n ? `${si} de ${n} con «sí»${si >= 2 ? ': cuestionario positivo' : ''}` : 'Sin contestar'}</div>
      <div class="hm-fuente">${citasEnTexto(HM.cuestionarioFuente)}</div>
      <div class="hm-fuente">💉 ${citasEnTexto(MA.textos.asociacion)}</div>`);
  }
  if (beightonVisible(hm)) {
    const b = hm.beighton;
    let cuerpo;
    if (!b) {
      cuerpo = `<button type="button" class="btn btn-secondary hm-btn" onclick="hmBeightonHacer()">Hacer la escala de Beighton</button>`;
    } else {
      const r = resultadoHAG(hm, state.edadPaciente);
      // Chips de selección múltiple, como el resto de listas de opciones (un segundo toque desmarca)
      const fila = (k, txt) => `<button type="button" class="option-btn${b[k] ? ' selected' : ''}" data-beighton="${k}" aria-pressed="${!!b[k]}" onclick="toggleHMBeighton('${k}')">${txt}</button>`;
      cuerpo = `${HM.beighton.map(m => `<div class="hm-maniobra">
          <div class="hm-maniobra-txt">${m.texto}</div>
          <div class="option-group hm-lados">${m.lados ? fila(`${m.id}_d`, 'Derecho') + fila(`${m.id}_i`, 'Izquierdo') : fila(m.id, 'Positivo')}</div>
        </div>`).join('')}
        <div class="hm-resultado">Beighton ${r.puntos}/9${r.corte != null ? ` · corte ${r.corte} (${r.grupo})` : ''}</div>
        ${r.estado === 'sin-edad' ? `<div class="criterio-compuesto-hint">Indique la edad del paciente en la Fase 1 para aplicar el corte por edad.</div>` : ''}
        ${r.estado === 'hag' ? `<div class="alert alert-warning"><span class="alert-icon">⚠️</span><div>${citasEnTexto(HM.textos.derivarHAG)}${r.porCuestionario ? '<div class="hm-nota">Un punto por debajo del corte, con el cuestionario positivo.</div>' : ''}</div></div>` : ''}
        ${r.estado === 'no-hag' ? `<div class="hm-nota">${HM.textos.sinHAG}</div>` : ''}
        <div class="hm-fuente">${citasEnTexto(HM.beightonFuente)} ${citasEnTexto(HM.cortesFuente)}</div>
        <div class="hm-fuente">${citasEnTexto(HM.notaLimitacion)}</div>
        ${lesActivo(state.lupus) ? `<div class="hm-fuente">🦋 ${citasEnTexto(LES.textos.hipermovilidad)}</div>` : ''}
        <button type="button" class="hm-quitar" onclick="hmBeightonQuitar()">Quitar la escala</button>`;
    }
    partes.push(`<div class="screening-section-title">🤸 Escala de Beighton${hm.estado === 'diagnosticada' ? ' (opcional)' : ''}</div>${cuerpo}`);
  }
  return partes.join('');
}

function _pintarHMVascular() {
  const r = reglaVascular(state.hipermovilidad, state.sistemicoAnswers);
  const html = !r || !r.total ? ''
    : r.derivar
      ? `<div class="alert alert-warning"><span class="alert-icon">⚠️</span><div>${citasEnTexto(HM.textos.derivarVascular)}</div></div>`
      : `<div class="criterio-compuesto-hint">${citasEnTexto(HM.textos.hallazgoVascular)}</div>`;
  document.querySelectorAll('[data-hm-vascular]').forEach(el => { el.innerHTML = html; });
}

function _pintarHMBloques() {
  const html = _hmBloqueHTML();
  document.querySelectorAll('[data-hm-bloque]').forEach(el => { el.innerHTML = html; });
  _pintarHMVascular();
}

// Recuadro de la fase 5 (docs/hipermovilidad.md): nunca se pliega.
// Líneas de recomendación de un recuadro de condición especial de la fase 5,
// cada una con su «✨ IA» (ampliar-ia.js). Son texto de data/; la cabecera
// del recuadro, con los datos de este paciente, queda fuera del contenedor.
function _lineasCondicionHTML(lineas, condicion, clase = () => '') {
  return `<div ${atributosIA(ctxCondicion(state.region, condicion))}>${lineas.map(t =>
    `<div data-ia-parrafo${clase(t) ? ` class="${clase(t)}"` : ''}>${citasEnTexto(t)}${iaParrafoHTML()}</div>`).join('')}</div>`;
}
const _sospechaDe = (d, nombre) => `${d.es === 'sospecha' ? 'sospecha de ' : ''}${nombre}`;

function _hipermovilidadResultadosHTML(d) {
  const estado = d.es === 'diagnosticada'
    ? `Diagnosticada${d.st && d.st !== 'ns' ? ` · subtipo ${SUBTIPOS_HM[d.st].toLowerCase()}` : ''}`
    : 'Sospecha';
  const datos = [d.bt != null ? `Beighton ${d.bt}/9${d.co != null ? ` (corte ${d.co})` : ''}` : '',
    d.cu != null ? `cuestionario ${d.cu}/5` : ''].filter(Boolean).join(' · ');
  return `
    <div class="alert alert-info hm-fase5" style="margin-bottom:1rem;">
      <span class="alert-icon">🧬</span>
      <div><strong>Hipermovilidad.</strong> ${estado}${datos ? ` · ${datos}` : ''}
        ${_lineasCondicionHTML(lineasRecomendacionHM(d), _sospechaDe(d, 'hipermovilidad articular'))}
        ${enlaceCondicionEjercicioHTML('hipermovilidad', { estado: d.es, subtipo: d.st, vs: d.vs })}
      </div>
    </div>`;
}

// ─── DISAUTONOMÍA / POTS (Fase P, docs/pots.md) ───────────────────────────
// Tarjeta de la fase 1: No consta (nada marcado) · Diagnosticada · Sospecha,
// con «cuál» si está diagnosticada. Activa el sistema de la fase 2 (síncope de
// alto riesgo, patrón de sospecha y prueba de bipedestación activa), las notas
// de las fases 3, 4 y 4b, el recuadro de la fase 5 y el aviso de la fase 6.
function _pintarDsUI() {
  const ds = state.disautonomia;
  document.body.classList.toggle('disautonomia', dsActiva(ds));
  document.querySelectorAll('#dsEstado .option-btn').forEach(b => b.classList.toggle('selected', b.dataset.valor === ds.estado));
  document.querySelectorAll('#dsTipo .option-btn').forEach(b => b.classList.toggle('selected', b.dataset.valor === ds.tipo));
  const tipo = document.getElementById('dsTipoWrap');
  if (tipo) tipo.style.display = ds.estado === 'diagnosticada' ? '' : 'none';
  const nota = document.getElementById('dsNotaTolerancia');
  if (nota && !nota.innerHTML) nota.innerHTML = `🫀 ${citasEnTexto(DS.textos.tolerancia)}`;
}

function _dsCambio() {
  _pintarDsUI();
  _invalidar4b();
  if (state.region && document.getElementById('sistemaPanels')?.children.length) _repintarCribado();
  saveSession();
}

function selectDsEstado(valor) {
  state.disautonomia.estado = state.disautonomia.estado === valor ? '' : valor;
  _dsCambio();
}

function selectDsTipo(valor) {
  state.disautonomia.tipo = state.disautonomia.tipo === valor ? '' : valor;
  _dsCambio();
}

// Patrón de sospecha: un segundo toque sobre la respuesta marcada la quita.
function selectDsSospecha(id, valor) {
  const s = state.disautonomia.sospecha;
  if (s[id] === valor) delete s[id]; else s[id] = valor;
  _pintarDsBloques();
  saveSession();
}

function dsPruebaHacer() {
  state.disautonomia.bipedestacion = pruebaVacia();
  _pintarDsBloques();
  saveSession();
}

function dsPruebaQuitar() {
  state.disautonomia.bipedestacion = null;
  _dsRelojParar();
  _pintarDsBloques();
  saveSession();
}

function toggleDsPrep(k) {
  const b = state.disautonomia.bipedestacion;
  if (!b) return;
  b.prep = b.prep || {};
  if (b.prep[k]) delete b.prep[k]; else b.prep[k] = true;
  _pintarDsBloques();
  saveSession();
}

// Una cifra de la prueba. No repinta el bloque (se perdería el foco): copia
// el valor a la otra copia del sistema (panel o acordeón) y repinta solo el
// resultado.
function updateDsPrueba(fila, campo, el) {
  const b = state.disautonomia.bipedestacion;
  if (!b) return;
  b[fila] = b[fila] || {};
  if (campo === 'sintomas') {
    if (el.checked) b[fila].sintomas = true; else delete b[fila].sintomas;
  } else {
    const n = el.value === '' ? null : Number(el.value);
    if (n === null || isNaN(n)) delete b[fila][campo]; else b[fila][campo] = n;
    // Reloj en marcha: a qué segundo de pie se escribió la primera FC de la fila
    const e = estadoReloj(b.reloj, Date.now());
    if (campo === 'fc' && n != null && e?.fase === 'pie' && !e.caducado && fila !== 'tumbado' && b.reloj.tomas?.[fila] == null) {
      b.reloj.tomas = { ...(b.reloj.tomas || {}), [fila]: Math.round(e.s) };
      _pintarDsTomas();
    }
  }
  document.querySelectorAll(`[data-ds-fila="${fila}"][data-ds-campo="${campo}"]`).forEach(x => {
    if (x === el) return;
    if (campo === 'sintomas') x.checked = !!b[fila].sintomas; else x.value = b[fila][campo] ?? '';
  });
  _pintarDsResultado();
  saveSession();
}

// Payload `ds` (null sin la condición activa).
function getDsPayload() {
  return dsPayload(state.disautonomia, state.edadPaciente);
}

const _ETIQ_FILA_DS = f => (f === 'tumbado' ? 'Tumbado' : `${f.slice(1)} min`);

function _dsResultadoHTML() {
  const r = resultadoPrueba(state.disautonomia.bipedestacion, state.edadPaciente);
  const t = DS.textos;
  const caja = (tono, icono, texto) => `<div class="alert alert-${tono}"><span class="alert-icon">${icono}</span><div>${citasEnTexto(texto)}</div></div>`;
  const notas = [];
  if (r.reposoAlta) notas.push(caja('warning', '⚠️', t.reposoAlta));
  if (r.tasBaja) notas.push(caja('warning', '⚠️', t.tasBaja));
  const ref = r.referencia != null ? `Referencia ${r.referencia} lpm${r.corte != null ? ` · corte +${r.corte} (${r.grupo})` : ''}` : '';
  const aumentos = (r.filas || []).filter(f => f.aumento != null).map(f => `${f.min}′ ${f.aumento >= 0 ? '+' : ''}${f.aumento}`).join(' · ');
  let principal = '';
  if (r.estado === 'menor12') principal = `<div class="hm-nota">${citasEnTexto(t.menor12)}</div>`;
  else if (r.estado === 'sin-edad') principal = `<div class="criterio-compuesto-hint">Indique la edad del paciente en la Fase 1 para aplicar el corte (30 lpm en adultos, 40 de 12 a 19 años).</div>`;
  else if (r.estado === 'ho') principal = caja('warning', '⚠️', t.ho);
  else if (r.estado === 'compatible') principal = caja('warning', '⚠️', `Aumento de la FC de ${r.dfc} lpm mantenido, sin hipotensión ortostática. ${t.compatible}`) + (r.sintomas ? '' : `<div class="hm-nota">${citasEnTexto(t.sinSintomas)}</div>`);
  else if (r.estado === 'repetir') principal = `<div class="criterio-compuesto-hint">${citasEnTexto(t.ultima)}</div>`;
  else if (r.estado === 'no-corte') principal = `<div class="hm-nota">${citasEnTexto(t.noCorte)}</div>`;
  else if (r.estado === 'incompleta') principal = `<div class="hm-nota">Faltan la FC tumbado o al menos 2 medidas de pie después del primer minuto.</div>`;
  return `${ref ? `<div class="hm-resultado">${ref}${aumentos ? `<br>${aumentos}` : ''}</div>` : ''}${principal}${notas.join('')}`;
}

function _pintarDsResultado() {
  const html = _dsResultadoHTML();
  document.querySelectorAll('[data-ds-resultado]').forEach(el => { el.innerHTML = html; });
}

// Bloque del sistema de la fase 2 (va dos veces: panel de escritorio y acordeón).
function _dsBloqueHTML() {
  const ds = state.disautonomia;
  const partes = [];
  if (sospechaVisible(ds)) {
    const n = respondidasSospecha(ds), si = siSospecha(ds);
    partes.push(`<div class="screening-section-title">📝 Patrón de intolerancia ortostática</div>
      ${DS.sospecha.map((q, i) => `<div class="sq2 ds-io">
        <div class="sq2-badge">${i + 1}</div>
        <div class="sq2-text">${q.texto}</div>
        <div class="sq-btns">
          <button type="button" class="sq-btn si${ds.sospecha[q.id] === 'SI' ? ' selected' : ''}" onclick="selectDsSospecha('${q.id}','SI')">SÍ</button>
          <button type="button" class="sq-btn no${ds.sospecha[q.id] === 'NO' ? ' selected' : ''}" onclick="selectDsSospecha('${q.id}','NO')">NO</button>
        </div>
      </div>`).join('')}
      <div class="hm-resultado">${n ? `${si} de 2 con «sí»${otraCausa(ds) ? ' · posible otra causa de taquicardia' : ''}` : 'Sin contestar'}</div>
      <div class="hm-fuente">${citasEnTexto(DS.sospechaFuente)}</div>
      <div class="hm-fuente">${citasEnTexto(DS.diferencialFuente)}</div>
      <div class="hm-fuente">${citasEnTexto(DS.hipermovilidad)}</div>
      <div class="hm-fuente">💉 ${citasEnTexto(MA.textos.asociacion)}</div>`);
  }
  const b = ds.bipedestacion;
  let cuerpo;
  if (!b) {
    cuerpo = `<button type="button" class="btn btn-secondary hm-btn" onclick="dsPruebaHacer()">Hacer la prueba de bipedestación</button>`;
  } else {
    const num = (f, c) => `<input type="number" inputmode="numeric" class="form-input" min="20" max="260" aria-label="${_ETIQ_FILA_DS(f)}: ${c.toUpperCase()}" data-ds-fila="${f}" data-ds-campo="${c}" value="${b[f]?.[c] ?? ''}" oninput="updateDsPrueba('${f}','${c}',this)">`;
    cuerpo = `<div class="ds-prep">${DS.prueba.preparacion.map(p => `<label class="hm-casilla"><input type="checkbox"${b.prep?.[p.id] ? ' checked' : ''} onchange="toggleDsPrep('${p.id}')"> ${p.texto}</label>`).join('')}</div>
      <div class="ds-nota">${DS.prueba.seguridad}</div>
      <div class="ds-reloj" data-ds-reloj>${_dsRelojHTML()}</div>
      <div class="ds-tabla">
        <div class="ds-tabla-cab"></div><div class="ds-tabla-cab">FC</div><div class="ds-tabla-cab">TAS</div><div class="ds-tabla-cab">TAD</div><div class="ds-tabla-cab">Sínt.</div>
        ${FILAS_PRUEBA.map(f => `<div class="ds-fila-et" data-ds-et="${f}">${_ETIQ_FILA_DS(f)}${_dsTomaHTML(f)}</div>${num(f, 'fc')}${num(f, 'tas')}${num(f, 'tad')}
          <div class="ds-sint">${f === 'tumbado' ? '' : `<input type="checkbox" aria-label="${_ETIQ_FILA_DS(f)}: síntomas" data-ds-fila="${f}" data-ds-campo="sintomas"${b[f]?.sintomas ? ' checked' : ''} onchange="updateDsPrueba('${f}','sintomas',this)">`}</div>`).join('')}
      </div>
      <div data-ds-resultado>${_dsResultadoHTML()}</div>
      <div class="hm-fuente">${citasEnTexto(DS.prueba.fuente)}</div>
      <div class="hm-fuente">${citasEnTexto(DS.prueba.pesa)}</div>
      <button type="button" class="hm-quitar" onclick="dsPruebaQuitar()">Quitar la prueba</button>`;
  }
  partes.push(`<div class="screening-section-title">🧍 Prueba de bipedestación activa${ds.estado === 'diagnosticada' ? ' (opcional)' : ''}</div>${cuerpo}`);
  return partes.join('');
}

function _pintarDsBloques() {
  const html = _dsBloqueHTML();
  document.querySelectorAll('[data-ds-bloque]').forEach(el => { el.innerHTML = html; });
  _dsMarcarFila();
  _dsRelojArrancar();
}

// ── Reloj de la prueba de bipedestación (docs/pots.md, «Reloj») ──
// Un solo reloj para las dos copias del bloque. El tiempo sale de
// `reloj.inicio` (lib/disautonomia.js, estadoReloj), así que el intervalo solo
// repinta; avisa una vez por marca (fin del reposo, cada minuto de medida)
// con un pitido, vibración donde la haya y la fila resaltada.
let _dsTick = null, _dsMarcasAvisadas = 0, _dsAudio = null, _dsWakeLock = null;

const _dsReloj = () => state.disautonomia?.bipedestacion?.reloj || null;

// Qué muestra el reloj: la parte fija (botones) solo cambia con el `modo`;
// cada segundo se cambian solo los textos, para no sustituir un botón bajo el
// dedo (un toque en «Parar» no se pierde).
function _dsRelojVista(e, minutos = DS.prueba.minutos) {
  if (!e || e.caducado) return { modo: 'sin' };
  if (e.fase === 'reposo') {
    return e.cumplido
      ? { modo: 'reposo-ok', fase: 'Reposo', tiempo: textoTiempo(e.s), toca: 'Reposo cumplido: toma la medida tumbado.', sig: '' }
      : { modo: 'reposo', fase: 'Reposo', tiempo: textoTiempo(e.s), toca: '', sig: `Tumbado: quedan ${textoTiempo(Math.ceil(e.restante))}` };
  }
  if (e.terminado) return { modo: 'fin', fase: 'De pie', tiempo: textoTiempo(e.s), toca: '', sig: `Prueba terminada: ${minutos[minutos.length - 1]} min de pie.` };
  return { modo: 'pie', fase: 'De pie', tiempo: textoTiempo(e.s),
    toca: e.fila ? `Ahora: medida de ${_ETIQ_FILA_DS(e.fila)}` : '',
    sig: e.proxima ? `Siguiente: ${_ETIQ_FILA_DS(e.proxima.fila)} en ${textoTiempo(Math.ceil(e.proxima.en))}` : '' };
}

function _dsRelojHTML(v = _dsRelojVista(estadoReloj(_dsReloj(), Date.now())), pre = 'ds') {
  const btn = (fn, texto, clase = 'btn-secondary') => `<button type="button" class="btn ${clase} ds-reloj-btn" onclick="${fn}">${texto}</button>`;
  if (v.modo === 'sin') {
    return `<div class="ds-reloj-botones" data-modo="sin">${btn(`${pre}RelojEmpezar('reposo')`, 'Empezar reposo tumbado (5 min)')}${btn(`${pre}RelojEmpezar('pie')`, 'Se pone de pie')}</div>`;
  }
  const botones = v.modo === 'fin' ? btn(`${pre}RelojParar()`, 'Cerrar el reloj')
    : v.modo === 'pie' ? btn(`${pre}RelojParar()`, 'Parar')
      : btn(`${pre}RelojEmpezar('pie')`, 'Se pone de pie', 'btn-primary') + btn(`${pre}RelojParar()`, 'Parar');
  return `<div class="ds-reloj-cab" data-modo="${v.modo}"><span class="ds-reloj-fase">${v.fase}</span><span class="ds-reloj-tiempo" role="timer" data-r="tiempo">${v.tiempo}</span></div>
    <div class="ds-reloj-toca" data-r="toca">${v.toca}</div><div class="ds-reloj-sig" data-r="sig">${v.sig}</div>
    <div class="ds-reloj-botones">${botones}</div>`;
}

function _pintarDsReloj() {
  const v = _dsRelojVista(estadoReloj(_dsReloj(), Date.now()));
  document.querySelectorAll('[data-ds-reloj]').forEach(el => {
    if (el.querySelector('[data-modo]')?.dataset.modo !== v.modo) { el.innerHTML = _dsRelojHTML(v); return; }
    el.querySelectorAll('[data-r]').forEach(x => { const t = v[x.dataset.r]; if (x.textContent !== t) x.textContent = t; });
  });
}

// «toma a las 3:40» junto a la fila cuando la FC se escribió lejos de su minuto
function _dsTomaHTML(f) {
  const t = tomaFueraDeTiempo(f, _dsReloj()?.tomas?.[f]);
  return t == null ? '' : `<span class="ds-toma">toma a las ${textoTiempo(t)}</span>`;
}

function _pintarDsTomas() {
  FILAS_PRUEBA.forEach(f => document.querySelectorAll(`[data-ds-et="${f}"]`).forEach(el => {
    el.innerHTML = `${_ETIQ_FILA_DS(f)}${_dsTomaHTML(f)}`;
  }));
}

// Resalta la fila que toca (etiqueta y casillas) en las dos copias
function _dsMarcarFila() {
  const e = estadoReloj(_dsReloj(), Date.now());
  const fila = e && !e.caducado ? e.fila : null;
  document.querySelectorAll('[data-ds-et], .ds-tabla [data-ds-fila]').forEach(el => {
    const f = el.dataset.dsEt || el.dataset.dsFila;
    el.classList.toggle('ds-fila-toca', f === fila);
  });
  return fila;
}

function _dsPitido() {
  try {
    navigator.vibrate?.(200);
    if (!_dsAudio) return;
    if (_dsAudio.state === 'suspended') _dsAudio.resume();
    const o = _dsAudio.createOscillator(), g = _dsAudio.createGain();
    o.frequency.value = 880;
    g.gain.setValueAtTime(0.0001, _dsAudio.currentTime);
    g.gain.exponentialRampToValueAtTime(0.3, _dsAudio.currentTime + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, _dsAudio.currentTime + 0.35);
    o.connect(g).connect(_dsAudio.destination);
    o.start(); o.stop(_dsAudio.currentTime + 0.4);
  } catch { /* sin sonido: queda el aviso en pantalla */ }
}

function _dsPantallaEncendida(si) {
  if (si) {
    if (_dsWakeLock || document.visibilityState !== 'visible') return;
    navigator.wakeLock?.request('screen').then(l => {
      if (_dsTick) _dsWakeLock = l; else l.release().catch(() => {});
    }).catch(() => {});
  } else {
    _dsWakeLock?.release?.().catch(() => {});
    _dsWakeLock = null;
  }
}

function _dsRelojTick() {
  const reloj = _dsReloj();
  const e = dsActiva(state.disautonomia) ? estadoReloj(reloj, Date.now()) : null;
  if (!e || e.caducado || e.terminado || (e.fase === 'reposo' && e.cumplido && e.marcas <= _dsMarcasAvisadas)) {
    // Nada que contar: último repintado y fuera el intervalo
    clearInterval(_dsTick); _dsTick = null;
    _dsPantallaEncendida(false);
  }
  _pintarDsReloj();
  const fila = _dsMarcarFila();
  if (e && !e.caducado && e.marcas > _dsMarcasAvisadas) {
    _dsMarcasAvisadas = e.marcas;
    _dsPitido();
    // La fila que toca, a la vista (la copia visible: panel o acordeón)
    const et = [...document.querySelectorAll(`[data-ds-et="${fila}"]`)].find(x => x.offsetParent !== null);
    if (et) {
      const r = et.getBoundingClientRect();
      if (r.top < 80 || r.bottom > window.innerHeight - 80) et.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }
  }
}

// Arranca el intervalo si hay un reloj en marcha (al pintar el bloque o al
// restaurar la sesión). Las marcas ya pasadas no vuelven a pitar.
function _dsRelojArrancar() {
  if (_dsTick) return;
  const e = estadoReloj(_dsReloj(), Date.now());
  if (!e || e.caducado || e.terminado || (e.fase === 'reposo' && e.cumplido)) return;
  _dsMarcasAvisadas = e.marcas;
  _dsTick = setInterval(_dsRelojTick, 250);
  _dsPantallaEncendida(true);
}

function _dsRelojParar() {
  clearInterval(_dsTick); _dsTick = null;
  _dsPantallaEncendida(false);
}

function dsRelojEmpezar(fase) {
  const b = state.disautonomia.bipedestacion;
  if (!b) return;
  // El toque en el botón permite el sonido después (los navegadores lo exigen)
  try { _dsAudio = _dsAudio || new (window.AudioContext || window.webkitAudioContext)(); _dsAudio.resume?.(); } catch { _dsAudio = null; }
  b.reloj = { fase, inicio: Date.now(), tomas: {} };
  _dsRelojParar();
  _pintarDsBloques();
  saveSession();
}

function dsRelojParar() {
  const b = state.disautonomia.bipedestacion;
  if (b) b.reloj = null;
  _dsRelojParar();
  _pintarDsBloques();
  saveSession();
}

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && _dsTick) { _dsPantallaEncendida(true); _dsRelojTick(); }
});

// Recuadro de la fase 5 (docs/pots.md): nunca se pliega.
function _disautonomiaResultadosHTML(d) {
  const estado = d.es === 'diagnosticada' ? `Diagnosticada${d.ti && d.ti !== 'otra' ? ` · ${TIPOS_DS[d.ti]}` : ''}` : 'Sospecha';
  const prueba = textoPrueba(d);
  return `
    <div class="alert alert-info ds-fase5" style="margin-bottom:1rem;">
      <span class="alert-icon">🫀</span>
      <div><strong>Disautonomía.</strong> ${estado}${prueba ? ` · ${prueba.replace(/^\S/, c => c.toUpperCase())}` : ''}
        ${_lineasCondicionHTML(lineasRecomendacionDs(d), _sospechaDe(d, 'disautonomía (POTS o hipotensión ortostática)'))}
        ${enlaceCondicionEjercicioHTML('disautonomia', { estado: d.es })}
      </div>
    </div>`;
}

// ─── LUPUS (Fase P, docs/lupus.md) ─────────────────────────────────────────
// Tarjeta de la fase 1: No consta (nada marcado) · Diagnosticado · Sospecha.
// Con «Diagnosticado», cinco filas de botones (corticoides, dosis altas,
// inmunosupresores, antifosfolípidos, actividad) y tres casillas; activa las
// urgencias y derivaciones del sistema de la fase 2, las notas de las fases 3
// y 4b, el recuadro de la fase 5 y los avisos y la red de la fase 6. Con
// «Sospecha», el sistema solo muestra los rasgos (data-les-bloque).
function _pintarLESUI() {
  const les = state.lupus;
  document.body.classList.toggle('lupus', lesActivo(les));
  document.querySelectorAll('#lesEstado .option-btn').forEach(b => b.classList.toggle('selected', b.dataset.valor === les.estado));
  const wrap = document.getElementById('lesDiagWrap');
  if (wrap) wrap.style.display = lesDiagnosticado(les) ? '' : 'none';
  Object.keys(FILAS_LES).forEach(k => document.querySelectorAll(`[data-les-fila="${k}"] .option-btn`)
    .forEach(b => b.classList.toggle('selected', b.dataset.valor === les[k])));
  document.querySelectorAll('#lesCasillas [data-les-casilla]').forEach(b => {
    const on = !!les[b.dataset.lesCasilla];
    b.classList.toggle('selected', on);
    b.setAttribute('aria-pressed', on);
  });
  const notaAC = document.getElementById('lesNotaAC');
  if (notaAC && !notaAC.innerHTML) notaAC.textContent = AC.textos.lupus;
  const nat = document.getElementById('lesNotaNaturaleza');
  if (nat && !nat.innerHTML) nat.innerHTML = `🦋 ${citasEnTexto(LES.textos.naturaleza)}`;
  const brote = document.getElementById('lesNotaBrote');
  if (brote) {
    if (!brote.innerHTML) brote.innerHTML = `🦋 ${citasEnTexto(LES.textos.brote3)}`;
    brote.style.display = lesDiagnosticado(les) && ['brote', 'peor'].includes(les.actividad) ? '' : 'none';
  }
}

function _lesCambio() {
  _pintarLESUI();
  _pintarFarmacosUI();   // corticoides del lupus → chip (docs/farmacos-paciente.md, decisión 4)
  _invalidar4b();
  if (state.region && document.getElementById('sistemaPanels')?.children.length) _repintarCribado();
  saveSession();
}

function selectLESEstado(valor) {
  state.lupus.estado = state.lupus.estado === valor ? '' : valor;
  _lesCambio();
}

// Filas de la tarjeta: un segundo toque sobre la opción marcada la quita.
function selectLESFila(fila, valor) {
  if (!FILAS_LES[fila]) return;
  state.lupus[fila] = state.lupus[fila] === valor ? '' : valor;
  _lesCambio();
}

function toggleLESCasilla(k) {
  if (!CASILLAS_LES.includes(k)) return;
  state.lupus[k] = !state.lupus[k];
  _lesCambio();
}

// Rasgos de la sospecha: un segundo toque sobre la respuesta marcada la quita.
function selectLESRasgo(id, valor) {
  const r = state.lupus.rasgos;
  if (r[id] === valor) delete r[id]; else r[id] = valor;
  _pintarLESBloques();
  saveSession();
}

function getLePayload() {
  return lePayload(state.lupus, state.anticoagulado);   // `at` sale de la tarjeta del anticoagulado (docs/anticoagulado.md, decisión 3)
}

// Bloque del sistema de la fase 2 (va dos veces: panel de escritorio y acordeón).
function _lesBloqueHTML() {
  const les = state.lupus;
  if (!rasgosVisibles(les)) return '';
  const n = respondidosRasgos(les), si = siRasgos(les);
  const resultado = !n ? '<div class="hm-resultado">Sin contestar</div>'
    : `<div class="hm-resultado">${si} de 5 con «sí»</div>${si
      ? `<div class="alert alert-warning"><span class="alert-icon">⚠️</span><div>${citasEnTexto(LES.textos.derivar)}</div></div>`
      : `<div class="hm-nota">${LES.textos.sinRasgos}</div>`}${farmacoNuevo(les) ? `<div class="hm-nota">${citasEnTexto(LES.textos.farmaco)}</div>` : ''}`;
  return `<div class="screening-section-title">📝 Rasgos que justifican una valoración médica</div>
    ${LES.rasgos.map((q, i) => `<div class="sq2 les-rasgo">
      <div class="sq2-badge">${i + 1}</div>
      <div class="sq2-text">${q.texto}</div>
      <div class="sq-btns">
        <button type="button" class="sq-btn si${les.rasgos[q.id] === 'SI' ? ' selected' : ''}" onclick="selectLESRasgo('${q.id}','SI')">SÍ</button>
        <button type="button" class="sq-btn no${les.rasgos[q.id] === 'NO' ? ' selected' : ''}" onclick="selectLESRasgo('${q.id}','NO')">NO</button>
      </div>
    </div>`).join('')}
    ${resultado}
    <div class="hm-fuente">${citasEnTexto(LES.rasgosFuente)}</div>
    <div class="hm-fuente">${citasEnTexto(LES.diferencialFuente)}</div>`;
}

function _pintarLESBloques() {
  const html = _lesBloqueHTML();
  document.querySelectorAll('[data-les-bloque]').forEach(el => { el.innerHTML = html; });
}

// Recuadro de la fase 5 (docs/lupus.md): nunca se pliega.
function _lupusResultadosHTML(d) {
  const datos = datosLES(d);
  return `
    <div class="alert alert-info les-fase5" style="margin-bottom:1rem;">
      <span class="alert-icon">🦋</span>
      <div><strong>Lupus.</strong> ${ESTADOS_LES[d.es]}${datos.length ? ` · ${datos.join(' · ')}` : ''}
        ${_lineasCondicionHTML([...lineasRecomendacionLES(d), ...(_recordatorioOPLupus(d) ? [OP.textos.lupus] : [])], _sospechaDe(d, 'lupus eritematoso sistémico'))}
        ${enlaceCondicionEjercicioHTML('lupus', { estado: d.es })}
      </div>
    </div>`;
}

// Recordatorio de la osteoporosis en el recuadro del lupus (docs/osteoporosis.md,
// decisión 9): solo texto, sin marcar nada, con corticoides de más de 5 mg/día
// o dosis altas previas y la tarjeta de la osteoporosis sin marcar. No va en
// bloqueLESIA(), cuyo texto copia physiq-report.
function _recordatorioOPLupus(d) {
  return d.es === 'diagnosticado' && (d.gc === 'm' || d.gc === 'a' || d.ga === 'si') && !opActivo(state.osteoporosis);
}

// ─── TRASTORNO MASTOCITARIO O ANAFILAXIA (Fase P, docs/mastocitaria.md) ────
// Tarjeta de la fase 1: No consta (nada marcado) · Diagnosticado (sin
// «Sospecha», decisión 2). Con «Diagnosticado», tres filas de botones (qué le
// han diagnosticado, anafilaxia previa, autoinyector) y las casillas de lo que
// le ha provocado episodios; activa la derivación del sistema de la fase 2, la
// línea de la 4b, el recuadro de la fase 5 y el aviso y la red de la fase 6.
function _pintarMAUI() {
  const ma = state.mastocitos;
  document.body.classList.toggle('mastocitos', maActivo(ma));
  const nota = document.getElementById('maNota');
  if (nota && !nota.innerHTML) nota.innerHTML = `Sin marcar = no consta. ${citasEnTexto(MA.textos.nota)}`;
  document.querySelectorAll('#maEstado .option-btn').forEach(b => b.classList.toggle('selected', b.dataset.valor === ma.estado));
  const wrap = document.getElementById('maDiagWrap');
  if (wrap) wrap.style.display = maActivo(ma) ? '' : 'none';
  Object.keys(FILAS_MA).forEach(k => document.querySelectorAll(`[data-ma-fila="${k}"] .option-btn`)
    .forEach(b => b.classList.toggle('selected', b.dataset.valor === ma[k])));
  // «Ninguno: solo ha tenido anafilaxia» ya responde la pregunta de la anafilaxia
  const an = document.getElementById('maAnafilaxiaWrap');
  if (an) an.style.display = ma.tipo === 'soloAnafilaxia' ? 'none' : '';
  const cont = document.getElementById('maDesencadenantes');
  if (cont) {
    if (!cont.children.length) {
      cont.innerHTML = MA.desencadenantes.map(d =>
        `<button type="button" class="option-btn" data-ma-desenc="${d.id}" aria-pressed="false" onclick="toggleMADesencadenante('${d.id}')">${d.texto}</button>`).join('');
    }
    cont.querySelectorAll('[data-ma-desenc]').forEach(b => {
      const on = !!ma.desencadenantes[b.dataset.maDesenc];
      b.classList.toggle('selected', on);
      b.setAttribute('aria-pressed', on);
    });
  }
  const otro = document.getElementById('maOtro');
  if (otro && document.activeElement !== otro) otro.value = ma.otro || '';
}

function _maCambio() {
  _pintarMAUI();
  _invalidar4b();
  if (state.region && document.getElementById('sistemaPanels')?.children.length) _repintarCribado();
  saveSession();
}

function selectMAEstado(valor) {
  state.mastocitos.estado = state.mastocitos.estado === valor ? '' : valor;
  _maCambio();
}

// Filas de la tarjeta: un segundo toque sobre la opción marcada la quita.
function selectMAFila(fila, valor) {
  if (!FILAS_MA[fila]) return;
  state.mastocitos[fila] = state.mastocitos[fila] === valor ? '' : valor;
  _maCambio();
}

function toggleMADesencadenante(k) {
  if (!DESENCADENANTES_MA.includes(k)) return;
  const d = state.mastocitos.desencadenantes;
  if (d[k]) delete d[k]; else d[k] = true;
  _maCambio();
}

// Texto libre: no repinta el cribado ni vacía la 4b (solo cambia el recuadro y los resúmenes)
function updateMAOtro(valor) {
  state.mastocitos.otro = String(valor || '').slice(0, 120);
  saveSession();
}

function getMaPayload() {
  return maPayload(state.mastocitos);
}

// Recuadro de la fase 5 (docs/mastocitaria.md): nunca se pliega.
function _mastocitosResultadosHTML(d) {
  return `
    <div class="alert alert-info ma-fase5" style="margin-bottom:1rem;">
      <span class="alert-icon">💉</span>
      <div><strong>Trastorno mastocitario o anafilaxia.</strong> ${datosMA(d).join(' · ')}
        ${_lineasCondicionHTML(lineasRecomendacionMA(d), 'trastorno mastocitario o antecedente de anafilaxia', t => t === MA.textos.queHacer ? 'ma-que-hacer' : '')}
      </div>
    </div>`;
}

// ─── PACIENTE ANTICOAGULADO O ANTIAGREGADO (Fase P, docs/anticoagulado.md) ──
// Tarjeta de la fase 1: No consta (nada marcado) · Toma (un solo estado,
// decisión 2). Con «Toma», chips multiselección de lo que toma; activa el
// sistema de la fase 2 (urgencias de sangrado y la del golpe en la cabeza según
// el fármaco), la línea de la 4b, el recuadro de la fase 5 y los avisos, el
// tope «sin thrust» (solo con anticoagulante) y la red de la fase 6.
function _pintarACUI() {
  const ac = state.anticoagulado;
  document.body.classList.toggle('anticoagulado', acActivo(ac));
  const nota = document.getElementById('acNota');
  if (nota && !nota.innerHTML) nota.textContent = `Sin marcar = no consta. ${AC.textos.nota}`;
  document.querySelectorAll('#acEstado .option-btn').forEach(b => b.classList.toggle('selected', b.dataset.valor === ac.estado));
  const wrap = document.getElementById('acTomaWrap');
  if (wrap) wrap.style.display = acActivo(ac) ? '' : 'none';
  const cont = document.getElementById('acToma');
  if (cont) {
    if (!cont.children.length) {
      cont.innerHTML = AC.tipos.map(t =>
        `<button type="button" class="option-btn" data-ac-toma="${t.id}" aria-pressed="false" onclick="toggleACToma('${t.id}')">${t.texto}</button>`).join('');
    }
    cont.querySelectorAll('[data-ac-toma]').forEach(b => {
      const on = ac.toma.includes(b.dataset.acToma);
      b.classList.toggle('selected', on);
      b.setAttribute('aria-pressed', on);
    });
  }
}

function _acCambio() {
  _pintarACUI();
  _pintarFarmacosUI();
  _invalidar4b();
  if (state.region && document.getElementById('sistemaPanels')?.children.length) _repintarCribado();
  saveSession();
}

function selectACEstado(valor) {
  state.anticoagulado.estado = state.anticoagulado.estado === valor ? '' : valor;
  _acCambio();
}

// Chips de lo que toma. «No lo sabe» excluye a los demás y al revés.
function toggleACToma(k) {
  if (!AC.tipos.some(t => t.id === k)) return;
  const t = state.anticoagulado.toma;
  if (t.includes(k)) state.anticoagulado.toma = t.filter(x => x !== k);
  else state.anticoagulado.toma = k === 'ns' ? ['ns'] : [...t.filter(x => x !== 'ns'), k];
  state.anticoagulado = normalizarAnticoagulado(state.anticoagulado);   // orden de la tarjeta
  _acCambio();
}

// «Ir a la tarjeta →» desde el lupus.
function irATarjetaAC() {
  const card = document.getElementById('cardAnticoagulado');
  if (!card) return;
  card.scrollIntoView({ behavior: 'smooth', block: 'center' });
  card.classList.remove('flash-destacar');
  void card.offsetWidth;
  card.classList.add('flash-destacar');
}

function getAcPayload() {
  return acPayload(state.anticoagulado);
}

// Recuadro de la fase 5 (docs/anticoagulado.md): nunca se pliega.
function _anticoaguladoResultadosHTML(d) {
  return `
    <div class="alert alert-info ac-fase5" style="margin-bottom:1rem;">
      <span class="alert-icon">🩸</span>
      <div><strong>Anticoagulado o antiagregado.</strong> ${datosAC(d).join(' · ')}
        ${_lineasCondicionHTML(lineasRecomendacionAC(d), 'tratamiento anticoagulante o antiagregante')}
      </div>
    </div>`;
}

// ─── PARKINSON (Fase P, docs/parkinson.md) ─────────────────────────────────
// Tarjeta de la fase 1: No consta (nada marcado) · Diagnosticado · Sospecha.
// Con «Diagnosticado», cinco filas de botones (estadio, fluctuaciones, fase
// ahora —solo con fluctuaciones—, congelación, estimulador); con el
// estimulador en «Sí» o «No lo sabe», la línea de las técnicas en rojo y
// nunca plegada. Con «Sospecha», solo la nota de derivar. Activa el sistema de
// la fase 2 (preguntas, tensión tumbado y de pie, caídas), las notas de las
// fases 3 y 4b, el recuadro de la fase 5 y los avisos y la red de la fase 6.
function _pintarPKUI() {
  const pk = state.parkinson;
  document.body.classList.toggle('parkinson', pkActivo(pk));
  const nota = document.getElementById('pkNota');
  if (nota && !nota.innerHTML) nota.textContent = `Sin marcar = no consta. ${PK.textos.nota}`;
  document.querySelectorAll('#pkEstado .option-btn').forEach(b => b.classList.toggle('selected', b.dataset.valor === pk.estado));
  const diag = document.getElementById('pkDiagWrap');
  if (diag) diag.style.display = pkDiagnosticado(pk) ? '' : 'none';
  const sosp = document.getElementById('pkSospechaWrap');
  if (sosp) sosp.style.display = pk.estado === 'sospecha' ? '' : 'none';
  const sospTxt = document.getElementById('pkSospecha');
  if (sospTxt && !sospTxt.innerHTML) sospTxt.innerHTML = citasEnTexto(PK.textos.sospecha);
  Object.keys(FILAS_PK).forEach(k => document.querySelectorAll(`[data-pk-fila="${k}"] .option-btn`)
    .forEach(b => b.classList.toggle('selected', b.dataset.valor === pk[k])));
  const fase = document.getElementById('pkFaseWrap');
  if (fase) fase.style.display = faseVisible(pk) ? '' : 'none';
  const faseNota = document.getElementById('pkFaseNota');
  if (faseNota && !faseNota.innerHTML) faseNota.innerHTML = citasEnTexto(PK.textos.fase);
  const est = document.getElementById('pkEstimulador');
  if (est) {
    // Con el chip del estimulador en «Implantes con electrodos», la línea vive
    // allí una sola vez (docs/implantes-electrodos.md, decisión 11).
    est.innerHTML = !estimuladorAviso(pk) ? ''
      : estimuladorEnImplantes(state.implantes) && pk.estimulador === 'SI'
        ? `<div class="hm-nota">${_escHTML(IE.textos.verImplantes)} <button type="button" class="sint-recordatorio-ir" onclick="irATarjetaIE()">Ir a la tarjeta →</button></div>`
        : `<div class="alert alert-danger"><span class="alert-icon">⚡</span><div><strong>${citasEnTexto(lineaEstimulador(pk.estimulador))}</strong></div></div>`;
  }
  const dolor = document.getElementById('pkNotaDolor');
  if (dolor && !dolor.innerHTML) dolor.innerHTML = `🧠 ${citasEnTexto(PK.textos.dolor)}`;
}

function _pkCambio() {
  _sincronizarCaidas();
  _pintarPKUI();
  _invalidar4b();
  if (state.region && document.getElementById('sistemaPanels')?.children.length) _repintarCribado();
  saveSession();
}

function selectPKEstado(valor) {
  state.parkinson.estado = state.parkinson.estado === valor ? '' : valor;
  _sincronizarEstimulador('pkEstado');
  _pkCambio();
}

// Filas de la tarjeta: un segundo toque sobre la opción marcada la quita. Sin
// fluctuaciones, la fase on/off no cuenta y se limpia.
function selectPKFila(fila, valor) {
  if (!FILAS_PK[fila]) return;
  state.parkinson[fila] = state.parkinson[fila] === valor ? '' : valor;
  if (state.parkinson.fluctuaciones !== 'SI') state.parkinson.fase = '';
  if (fila === 'estimulador') _sincronizarEstimulador('pkFila');
  _pkCambio();
}

function getPkPayload() {
  return pkPayload(state.parkinson);
}

// Lo que el recuadro de la fase 5 lee además del payload: las caídas y los
// ataques de sueño (pk_d_sueno), que no van a `pk`.
function _datosRecuadroPK(d) {
  return { ...d, cd: resultadoCaidasPK(state.parkinson), sn: Object.fromEntries(_respuestasActivas()).pk_d_sueno === 'SI' };
}

// ── Tensión tumbado y de pie (decisión 10): bloque del sistema de la fase 2 ──
const _ETIQ_FILA_PK = f => (f === 'tumbado' ? 'Tumbado' : `${f.slice(1)} min`);

function pkTensionHacer() {
  state.parkinson.tension = tensionVacia();
  _pintarPKBloques();
  saveSession();
}

function pkTensionQuitar() {
  state.parkinson.tension = null;
  _pkRelojParar();
  _pintarPKBloques();
  saveSession();
}

// Una cifra de la medida. No repinta el bloque (se perdería el foco): copia el
// valor a la otra copia del sistema y repinta solo el resultado.
function updatePKTension(fila, campo, el) {
  const t = state.parkinson.tension;
  if (!t) return;
  t[fila] = t[fila] || {};
  const n = el.value === '' ? null : Number(el.value);
  if (n === null || isNaN(n)) delete t[fila][campo]; else t[fila][campo] = n;
  const e = estadoReloj(t.reloj, Date.now(), PK.tension.minutos);
  if (campo === 'tas' && n != null && e?.fase === 'pie' && !e.caducado && fila !== 'tumbado' && t.reloj.tomas?.[fila] == null) {
    t.reloj.tomas = { ...(t.reloj.tomas || {}), [fila]: Math.round(e.s) };
    _pintarPKTomas();
  }
  document.querySelectorAll(`[data-pk-fila-t="${fila}"][data-pk-campo="${campo}"]`).forEach(x => {
    if (x !== el) x.value = t[fila][campo] ?? '';
  });
  _pintarPKResultado();
  saveSession();
}

function _pkResultadoHTML() {
  const r = resultadoTension(state.parkinson.tension);
  const t = PK.textos;
  const caida = r.caida && (r.caida.tas != null || r.caida.tad != null)
    ? `<div class="hm-resultado">Caída máxima de pie: TAS ${r.caida.tas ?? '—'} · TAD ${r.caida.tad ?? '—'} mmHg</div>` : '';
  if (r.estado === 'ho') return `${caida}<div class="alert alert-warning"><span class="alert-icon">⚠️</span><div>${citasEnTexto(t.ho)}</div></div>`;
  if (r.estado === 'no-ho') return `${caida}<div class="hm-nota">${t.noHo}</div>`;
  if (r.estado === 'incompleta') return '<div class="hm-nota">Faltan la tensión tumbado y al menos una medida de pie.</div>';
  return '';
}

function _pintarPKResultado() {
  const html = _pkResultadoHTML();
  document.querySelectorAll('[data-pk-resultado]').forEach(el => { el.innerHTML = html; });
}

// Bloque del sistema de la fase 2 (va dos veces: panel de escritorio y acordeón).
function _pkBloqueHTML() {
  const pk = state.parkinson;
  if (!pkActivo(pk)) return '';
  const t = pk.tension;
  let cuerpo;
  if (!t) {
    cuerpo = `<button type="button" class="btn btn-secondary hm-btn" onclick="pkTensionHacer()">Hacer la medida</button>`;
  } else {
    const num = (f, c) => `<input type="number" inputmode="numeric" class="form-input" min="20" max="260" aria-label="${_ETIQ_FILA_PK(f)}: ${c.toUpperCase()}" data-pk-fila-t="${f}" data-pk-campo="${c}" value="${t[f]?.[c] ?? ''}" oninput="updatePKTension('${f}','${c}',this)">`;
    cuerpo = `<div class="ds-nota">${PK.tension.seguridad}</div>
      <div class="ds-reloj" data-pk-reloj>${_pkRelojHTML()}</div>
      <div class="ds-tabla pk-tabla">
        <div class="ds-tabla-cab"></div><div class="ds-tabla-cab">TAS</div><div class="ds-tabla-cab">TAD</div><div class="ds-tabla-cab">FC</div>
        ${FILAS_TENSION.map(f => `<div class="ds-fila-et" data-pk-et="${f}">${_ETIQ_FILA_PK(f)}${_pkTomaHTML(f)}</div>${num(f, 'tas')}${num(f, 'tad')}${num(f, 'fc')}`).join('')}
      </div>
      <div data-pk-resultado>${_pkResultadoHTML()}</div>
      <div class="hm-fuente">${citasEnTexto(PK.tension.fuente)}</div>
      <button type="button" class="hm-quitar" onclick="pkTensionQuitar()">Quitar la medida</button>`;
  }
  return `<div class="screening-section-title">🧍 Tensión tumbado y de pie</div>${cuerpo}${_caidasBloqueHTML(_caidasLeer(), 'pk')}`;
}

function _pintarPKBloques() {
  const html = _pkBloqueHTML();
  document.querySelectorAll('[data-pk-bloque]').forEach(el => { el.innerHTML = html; });
  _pkMarcarFila();
  _pkRelojArrancar();
}

// ── Reloj de la medida: el de la disautonomía, con los minutos 1 y 3 ──
let _pkTick = null, _pkMarcasAvisadas = 0, _pkWakeLock = null;
const _pkReloj = () => state.parkinson?.tension?.reloj || null;
const _pkEstadoReloj = () => estadoReloj(_pkReloj(), Date.now(), PK.tension.minutos);
const _pkRelojHTML = (v = _dsRelojVista(_pkEstadoReloj(), PK.tension.minutos)) => _dsRelojHTML(v, 'pk');

function _pintarPKReloj() {
  const v = _dsRelojVista(_pkEstadoReloj(), PK.tension.minutos);
  document.querySelectorAll('[data-pk-reloj]').forEach(el => {
    if (el.querySelector('[data-modo]')?.dataset.modo !== v.modo) { el.innerHTML = _pkRelojHTML(v); return; }
    el.querySelectorAll('[data-r]').forEach(x => { const t = v[x.dataset.r]; if (x.textContent !== t) x.textContent = t; });
  });
}

function _pkTomaHTML(f) {
  const t = tomaFueraDeTiempo(f, _pkReloj()?.tomas?.[f]);
  return t == null ? '' : `<span class="ds-toma">toma a las ${textoTiempo(t)}</span>`;
}

function _pintarPKTomas() {
  FILAS_TENSION.forEach(f => document.querySelectorAll(`[data-pk-et="${f}"]`).forEach(el => {
    el.innerHTML = `${_ETIQ_FILA_PK(f)}${_pkTomaHTML(f)}`;
  }));
}

function _pkMarcarFila() {
  const e = _pkEstadoReloj();
  const fila = e && !e.caducado ? e.fila : null;
  document.querySelectorAll('[data-pk-et], .pk-tabla [data-pk-fila-t]').forEach(el => {
    el.classList.toggle('ds-fila-toca', (el.dataset.pkEt || el.dataset.pkFilaT) === fila);
  });
  return fila;
}

function _pkPantallaEncendida(si) {
  if (si) {
    if (_pkWakeLock || document.visibilityState !== 'visible') return;
    navigator.wakeLock?.request('screen').then(l => {
      if (_pkTick) _pkWakeLock = l; else l.release().catch(() => {});
    }).catch(() => {});
  } else {
    _pkWakeLock?.release?.().catch(() => {});
    _pkWakeLock = null;
  }
}

function _pkRelojTick() {
  const e = pkActivo(state.parkinson) ? _pkEstadoReloj() : null;
  if (!e || e.caducado || e.terminado || (e.fase === 'reposo' && e.cumplido && e.marcas <= _pkMarcasAvisadas)) {
    clearInterval(_pkTick); _pkTick = null;
    _pkPantallaEncendida(false);
  }
  _pintarPKReloj();
  const fila = _pkMarcarFila();
  if (e && !e.caducado && e.marcas > _pkMarcasAvisadas) {
    _pkMarcasAvisadas = e.marcas;
    _dsPitido();
    const et = [...document.querySelectorAll(`[data-pk-et="${fila}"]`)].find(x => x.offsetParent !== null);
    if (et) {
      const r = et.getBoundingClientRect();
      if (r.top < 80 || r.bottom > window.innerHeight - 80) et.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }
  }
}

function _pkRelojArrancar() {
  if (_pkTick) return;
  const e = _pkEstadoReloj();
  if (!e || e.caducado || e.terminado || (e.fase === 'reposo' && e.cumplido)) return;
  _pkMarcasAvisadas = e.marcas;
  _pkTick = setInterval(_pkRelojTick, 250);
  _pkPantallaEncendida(true);
}

function _pkRelojParar() {
  clearInterval(_pkTick); _pkTick = null;
  _pkPantallaEncendida(false);
}

function pkRelojEmpezar(fase) {
  const t = state.parkinson.tension;
  if (!t) return;
  try { _dsAudio = _dsAudio || new (window.AudioContext || window.webkitAudioContext)(); _dsAudio.resume?.(); } catch { _dsAudio = null; }
  t.reloj = { fase, inicio: Date.now(), tomas: {} };
  _pkRelojParar();
  _pintarPKBloques();
  saveSession();
}

function pkRelojParar() {
  const t = state.parkinson.tension;
  if (t) t.reloj = null;
  _pkRelojParar();
  _pintarPKBloques();
  saveSession();
}

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && _pkTick) { _pkPantallaEncendida(true); _pkRelojTick(); }
});

// Recuadro de la fase 5 (docs/parkinson.md): nunca se pliega. La línea del
// estimulador, la primera y en rojo.
function _parkinsonResultadosHTML(d) {
  const datos = datosPK(d);
  const lineas = lineasRecomendacionPK(_datosRecuadroPK(d));
  const est = lineaEstimulador(d.ec);
  const enImplantes = d.ec === 'SI' && estimuladorEnImplantes(state.implantes);
  const estHTML = enImplantes ? `<div class="hm-nota">${_escHTML(IE.textos.verImplantes)}</div>`
    : est ? `<div class="alert alert-danger" style="margin:8px 0 0;"><span class="alert-icon">⚡</span><div><strong>${citasEnTexto(est)}</strong></div></div>` : '';
  return `
    <div class="alert alert-info pk-fase5" style="margin-bottom:1rem;">
      <span class="alert-icon">🧠</span>
      <div><strong>Parkinson.</strong> ${d.es === 'diagnosticado' ? 'Diagnosticado' : 'Sospecha'}${datos.length ? ` · ${datos.join(' · ')}` : ''}
        ${estHTML}
        ${_lineasCondicionHTML(lineas.filter(l => l !== est), _sospechaDe(d, 'enfermedad de Parkinson'))}
        ${enlaceCondicionEjercicioHTML('parkinson', { estado: d.es })}
        ${d.es === 'diagnosticado' ? `<div class="hm-nota"><button type="button" class="sint-recordatorio-ir" onclick="abrirFarmacos({ familia: 'antiparkinsonianos' })">Fármacos del Parkinson →</button></div>` : ''}
      </div>
    </div>`;
}

// ─── IMPLANTES CON ELECTRODOS (Fase P, docs/implantes-electrodos.md) ───────
// Tarjeta de la fase 1: No consta (nada marcado) · Lleva (un solo estado).
// Con «Lleva», chips de qué lleva y, debajo, sus líneas rojas, nunca plegadas
// (lib/implantes.js: `diatermia` siempre; las de cada chip una sola vez; sin
// chips, las de «No sabe cuál»). Sin sistema de la fase 2. El chip del
// estimulador cerebral profundo es el mismo dato que la fila del Parkinson.
function _pintarIEUI() {
  const ie = state.implantes;
  document.body.classList.toggle('implantes', ieActivo(ie));
  const nota = document.getElementById('ieNota');
  if (nota && !nota.innerHTML) nota.textContent = `Sin marcar = no consta. ${IE.textos.nota}`;
  document.querySelectorAll('#ieEstado .option-btn').forEach(b => b.classList.toggle('selected', b.dataset.valor === ie.estado));
  const wrap = document.getElementById('ieTiposWrap');
  if (wrap) wrap.style.display = ieActivo(ie) ? '' : 'none';
  const cont = document.getElementById('ieTipos');
  if (cont) {
    if (!cont.children.length) {
      cont.innerHTML = IE.tipos.map(t =>
        `<button type="button" class="option-btn" data-ie-tipo="${t.id}" aria-pressed="false" onclick="toggleIETipo('${t.id}')">${_escHTML(t.texto)}</button>`).join('');
    }
    cont.querySelectorAll('[data-ie-tipo]').forEach(b => {
      const on = ie.tipos.includes(b.dataset.ieTipo);
      b.classList.toggle('selected', on);
      b.setAttribute('aria-pressed', on);
    });
  }
  const lin = document.getElementById('ieLineas');
  if (lin) lin.innerHTML = ieActivo(ie) ? _lineasRojasIEHTML(ie.tipos) : '';
}

function _lineasRojasIEHTML(tipos) {
  return clavesLineas(tipos).map(k =>
    `<div class="alert alert-danger" data-ie-linea="${k}"><span class="alert-icon">⚡</span><div><strong>${citasEnTexto(IE.lineas[k])}</strong></div></div>`).join('');
}

// El estimulador cerebral profundo, un solo dato (decisión 11): tras un cambio
// en una de las dos tarjetas, la otra se pone a juego.
function _sincronizarEstimulador(evento) {
  const r = sincronizarEstimulador({ ie: state.implantes, pk: state.parkinson, evento });
  state.implantes = r.ie;
  state.parkinson.estimulador = r.pk.estimulador ?? '';
  _pintarIEUI();
}

function _ieCambio() {
  _sincronizarEstimulador('ie');
  _pintarIEUI();
  _pintarPKUI();
  saveSession();
}

function selectIEEstado(valor) {
  state.implantes.estado = state.implantes.estado === valor ? '' : valor;
  if (!state.implantes.estado) state.implantes.tipos = [];
  _ieCambio();
}

// Chips de qué lleva. «No sabe cuál» excluye a los demás y al revés.
function toggleIETipo(k) {
  state.implantes = alternarTipo(state.implantes, k);
  _ieCambio();
}

// «Ir a la tarjeta →» desde el Parkinson.
function irATarjetaIE() {
  const card = document.getElementById('cardImplantes');
  if (!card) return;
  card.scrollIntoView({ behavior: 'smooth', block: 'center' });
  card.classList.remove('flash-destacar');
  void card.offsetWidth;
  card.classList.add('flash-destacar');
}

function getIePayload() {
  return iePayload(state.implantes);
}

// Recuadro de la fase 5 (docs/implantes-electrodos.md): nunca se pliega. Las
// líneas rojas, la de los movimientos de columna con el medular, las de las
// pautas que proponen la técnica y la del calor y el frío.
function _implantesResultadosHTML(d) {
  const hips = hipotesisActivas().map(id => ({ id, name: hipotesis(id)?.name || id }));
  const rojas = lineasRecomendacionIE(d).map(l =>
    `<div class="alert alert-danger" style="margin:8px 0 0;"><span class="alert-icon">⚡</span><div><strong>${citasEnTexto(l)}</strong></div></div>`).join('');
  return `
    <div class="alert alert-info ie-fase5" style="margin-bottom:1rem;">
      <span class="alert-icon">⚡</span>
      <div><strong>Implantes con electrodos.</strong> ${_escHTML(lineaLleva(d))}
        ${rojas}
        ${_lineasCondicionHTML([...lineasPautaIE(hips), IE.textos.calorFrio], 'implantes con electrodos')}
      </div>
    </div>`;
}

// ─── ANTECEDENTE DE CÁNCER (Fase P, docs/antecedente-oncologico.md) ────────
// Tarjeta de la fase 1: No consta (nada marcado) · Tratamiento terminado · En
// tratamiento. Chips (cáncer, tratamientos, dónde las metástasis, secuelas y
// miembro del linfedema; «No lo sabe» excluye a los demás), filas de
// metástasis y de la revisión del corazón (esta solo con un tratamiento
// cardiotóxico o «No lo sabe»), y sus líneas rojas, nunca plegadas. Con
// «Osteoporosis», una línea a su tarjeta (no la marca); con terapia hormonal,
// la guía de fármacos en los del hueso. Activa el sistema de la fase 2, las
// notas de las fases 3 y 4b, el recuadro de la fase 5 y los avisos y la red de
// la fase 6.
function _pintarONUI() {
  const on = state.oncologico;
  const activo = onActivo(on);
  document.body.classList.toggle('oncologico', activo);
  const nota = document.getElementById('onNota');
  if (nota && !nota.innerHTML) nota.textContent = `Sin marcar = no consta. ${ON.textos.nota}`;
  const ayuda = document.getElementById('onAyuda');
  if (ayuda && !ayuda.innerHTML) ayuda.textContent = `«En tratamiento»: ${ON.textos.ayudaTratamiento}`;
  document.querySelectorAll('#onEstado .option-btn').forEach(b => b.classList.toggle('selected', b.dataset.valor === on.estado));
  const cuerpo = document.getElementById('onCuerpo');
  if (cuerpo) cuerpo.style.display = activo ? '' : 'none';
  document.querySelectorAll('[data-on-lista]').forEach(cont => {
    const lista = cont.dataset.onLista;
    if (!cont.children.length) {
      cont.innerHTML = LISTAS_ON[lista].map(x =>
        `<button type="button" class="option-btn" data-on-chip="${x.id}" aria-pressed="false" onclick="toggleONChip('${lista}','${x.id}')">${_escHTML(x.texto)}</button>`).join('');
    }
    cont.querySelectorAll('[data-on-chip]').forEach(b => {
      const sel = (on[lista] || []).includes(b.dataset.onChip);
      b.classList.toggle('selected', sel);
      b.setAttribute('aria-pressed', sel);
    });
  });
  document.querySelectorAll('[data-on-fila]').forEach(g => g.querySelectorAll('.option-btn')
    .forEach(b => b.classList.toggle('selected', b.dataset.valor === on[g.dataset.onFila])));
  const vis = (id, si) => { const el = document.getElementById(id); if (el) el.style.display = si ? '' : 'none'; };
  vis('onZonasWrap', activo && on.metastasis === 'si');
  vis('onRevisionWrap', revisionVisible(on));
  vis('onLinfedemaWrap', conSecuela(on, 'linfedema'));
  const lin = document.getElementById('onLineas');
  if (lin) lin.innerHTML = lineasTarjetaON(on).map(l =>
    `<div class="alert alert-danger" data-on-linea="${l.clave}"><span class="alert-icon">🎗</span><div><strong>${citasEnTexto(l.texto)}</strong></div></div>`).join('');
  const op = document.getElementById('onOsteoporosis');
  if (op) {
    op.style.display = conSecuela(on, 'osteoporosis') ? '' : 'none';
    if (!op.innerHTML) op.innerHTML = `${_escHTML(ON.textos.osteoporosis)} <button type="button" class="sint-recordatorio-ir" onclick="irATarjetaOP()">Ir a la tarjeta →</button>`;
  }
  const hor = document.getElementById('onHormonal');
  if (hor) {
    hor.style.display = conHormonal(on) ? '' : 'none';
    if (!hor.innerHTML) hor.innerHTML = `<button type="button" class="sint-recordatorio-ir" onclick="abrirFarmacos({ familia: 'hueso' })">${_escHTML(ON.textos.hormonal)}</button>`;
  }
  const fat = document.getElementById('onNotaFatiga');
  if (fat) {
    fat.style.display = conSecuela(on, 'fatiga') ? '' : 'none';
    if (!fat.innerHTML) fat.innerHTML = `🎗 ${citasEnTexto(ON.textos.fatiga)}`;
  }
}

function _onCambio() {
  state.oncologico = normalizarOncologico(state.oncologico);
  _pintarONUI();
  _invalidar4b();
  if (state.region && document.getElementById('sistemaPanels')?.children.length) _repintarCribado();
  saveSession();
}

function selectONEstado(valor) {
  const on = state.oncologico;
  if (on.estado === valor) state.oncologico = oncologicoVacio();
  else on.estado = valor;
  _onCambio();
}

// Filas de la tarjeta (metástasis, revisión del corazón): un segundo toque
// sobre la opción marcada la quita.
function selectONFila(fila, valor) {
  if (!['metastasis', 'revision'].includes(fila)) return;
  state.oncologico[fila] = state.oncologico[fila] === valor ? '' : valor;
  _onCambio();
}

function toggleONChip(lista, id) {
  state.oncologico = alternarChip(state.oncologico, lista, id);
  _onCambio();
}

// «Ir a la tarjeta →» de la osteoporosis (no la marca).
function irATarjetaOP() {
  const card = document.getElementById('cardOsteoporosis');
  if (!card) return;
  card.scrollIntoView({ behavior: 'smooth', block: 'center' });
  card.classList.remove('flash-destacar');
  void card.offsetWidth;
  card.classList.add('flash-destacar');
}

function getOnPayload() {
  return onPayload(state.oncologico);
}

// Recuadro de la fase 5 (docs/antecedente-oncologico.md): nunca se pliega.
function _oncologicoResultadosHTML(d) {
  const datos = datosON(d);
  const cn = d.cn?.length ? d.cn.join(', ') : 'cáncer sin precisar';
  const hormonal = d.tr?.includes('hormonal')
    ? `<div class="hm-nota"><button type="button" class="sint-recordatorio-ir" onclick="abrirFarmacos({ familia: 'hueso' })">${_escHTML(ON.textos.hormonal)}</button></div>` : '';
  return `
    <div class="alert alert-info on-fase5" style="margin-bottom:1rem;">
      <span class="alert-icon">🎗</span>
      <div><strong>Antecedente de cáncer.</strong> ${_escHTML(cn)} · ${d.es === 'tratamiento' ? 'En tratamiento' : 'Tratamiento terminado'}${datos.length ? ` · ${_escHTML(datos.join(' · '))}` : ''}
        ${_lineasCondicionHTML(lineasRecomendacionON(d), 'antecedente de cáncer')}
        ${hormonal}
        ${enlaceCondicionEjercicioHTML('oncologico', { estado: d.es })}
      </div>
    </div>`;
}

// ─── FÁRMACOS QUE TOMA (paso 3 de la farmacología, docs/farmacos-paciente.md) ──
// Chips de las familias con contenido de la guía (lib/farmacos-paciente.js, que
// las saca de data/farmacos.js: las que se escriben después entran solas), sin
// texto libre. Los antitrombóticos no tienen chip: una línea con su tarjeta.
// Los corticoides (y el hueso, cuando llegue) registrados en el lupus o la
// osteoporosis se ven marcados, sin duplicar el dato (decisión 4). No cambia
// el cribado ni la 4b: lleva a la guía («Este paciente»), a los avisos de la
// fase 6, a 📋 Notas y al informe con IA.
const _CORTO_TARJETA = { 'Lupus (LES)': 'Lupus', 'Osteoporosis o fragilidad ósea': 'Osteoporosis' };
function _pintarFarmacosUI() {
  const cont = document.getElementById('fmToma');
  if (!cont) return;
  state.farmacos = normalizarFarmacos(state.farmacos);
  const T = TEXTOS_FARMACOS_PACIENTE;
  const nota = document.getElementById('fmNota');
  if (nota && !nota.textContent) nota.textContent = `Sin marcar = no consta. ${T.nota}`;
  const fams = familiasMarcables();
  const clave = fams.map(f => f.id).join(',');
  if (cont.dataset.ids !== clave) {
    cont.innerHTML = fams.map(f =>
      `<button type="button" class="option-btn" data-fm="${f.id}" aria-pressed="false" title="${_escapeAttr(f.ejemplos)}" onclick="toggleFarmaco('${f.id}')">${_escHTML(f.corto)}<span class="fm-origen"></span></button>`).join('');
    cont.dataset.ids = clave;
  }
  const der = derivadasDeTarjetas(state);
  cont.querySelectorAll('[data-fm]').forEach(b => {
    const id = b.dataset.fm;
    const manual = state.farmacos.toma.includes(id);
    const on = manual || !!der[id];
    b.classList.toggle('selected', on);
    b.setAttribute('aria-pressed', on);
    b.querySelector('.fm-origen').textContent = der[id] && !manual ? ` · tarjeta ${der[id].map(o => _CORTO_TARJETA[o] || o).join(' y ')}` : '';
  });
  const ac = document.getElementById('fmNotaAC');
  if (ac) {
    const marcada = acActivo(state.anticoagulado);
    ac.innerHTML = `Anticoagulantes y antiagregantes: tarjeta «Paciente anticoagulado o antiagregado» (${marcada ? `marcada: ${_escHTML(datosAC(acPayload(state.anticoagulado)).join(' · '))}` : 'sin marcar'}). <button type="button" class="sint-recordatorio-ir" onclick="irATarjetaAC()">Ir a la tarjeta →</button>`;
  }
  const pend = document.getElementById('fmPendientes');
  if (pend) {
    const nombres = familiasPendientesNombres();
    pend.hidden = !nombres.length;
    pend.innerHTML = nombres.length
      ? `${_escHTML(T.pendientes)} ${_escHTML(nombres.join(' · '))}.<span class="farm-pendientes-nota"> ${_escHTML(T.pendientesIA)} <button type="button" class="sint-recordatorio-ir farm-preguntar" onclick="abrirPreguntaIA({ tipo: 'farmacos' })">Preguntar a la IA →</button></span>`
      : '';
  }
  const ver = document.getElementById('fmVerGuia');
  if (ver) {
    ver.hidden = !familiasPaciente(state).length;
    ver.querySelector('button').textContent = T.verGuia;
  }
}

function toggleFarmaco(id) {
  if (!familiasMarcables().some(f => f.id === id)) return;
  const toma = state.farmacos.toma;
  const der = derivadasDeTarjetas(state)[id];
  // Registrado en otra tarjeta: el dato vive allí (decisión 4)
  if (der && !toma.includes(id)) {
    showToast(`Registrado en la tarjeta «${der[0]}»: cámbialo allí`);
    return;
  }
  state.farmacos = normalizarFarmacos({ toma: toma.includes(id) ? toma.filter(x => x !== id) : [...toma, id] });
  _pintarFarmacosUI();
  saveSession();
}

function getFmPayload() {
  return fmPayload(state.farmacos);
}

// Familias del paciente para la guía («Este paciente»)
function _pacienteFarmacos() {
  return familiasPaciente(state).map(x => ({ id: x.id, texto: textoFamiliaPaciente(x) }));
}

// Recuadro de la fase 5 (decisión 15): la lista, la línea común y la guía; sin texto clínico.
function _farmacosResultadosHTML(fams) {
  const T = TEXTOS_FARMACOS_PACIENTE;
  return `
    <div class="alert alert-info fm-fase5" style="margin-bottom:1rem;">
      <span class="alert-icon">💊</span>
      <div><strong>Fármacos que toma.</strong> ${_escHTML(fams.map(textoFamiliaPaciente).join(' · '))}
        <div>${_escHTML(T.lineaComun)}</div>
        <div><button type="button" class="sint-recordatorio-ir" onclick="abrirFarmacos({ filtro: 'paciente' })">${_escHTML(T.verGuiaFase5)}</button></div>
      </div>
    </div>`;
}

// ─── OSTEOPOROSIS O FRAGILIDAD ÓSEA (Fase P, docs/osteoporosis.md) ─────────
// Tarjeta de la fase 1: No consta (nada marcado) · Diagnosticada · Sospecha.
// Con «Diagnosticada», cuatro filas de botones (causa, fracturas vertebrales,
// tratamiento para el hueso, corticoides) y dos casillas; con «Sospecha», nada
// más en la tarjeta: los factores van en el sistema de la fase 2
// (data-op-bloque), con las caídas de los dos estados. Activa la urgencia y las
// derivaciones del sistema, la línea de los tests que cargan el hueso en la 4b,
// el recuadro de la fase 5 y el aviso, la red y el tope sin thrust de la fase 6.
function _pintarOPUI() {
  const op = state.osteoporosis;
  document.body.classList.toggle('osteoporosis', opActivo(op));
  const nota = document.getElementById('opNota');
  if (nota && !nota.innerHTML) nota.innerHTML = `Sin marcar = no consta. ${citasEnTexto(OP.textos.nota)}`;
  document.querySelectorAll('#opEstado .option-btn').forEach(b => b.classList.toggle('selected', b.dataset.valor === op.estado));
  const wrap = document.getElementById('opDiagWrap');
  if (wrap) wrap.style.display = opDiagnosticada(op) ? '' : 'none';
  Object.keys(FILAS_OP).forEach(k => document.querySelectorAll(`[data-op-fila="${k}"] .option-btn`)
    .forEach(b => b.classList.toggle('selected', b.dataset.valor === op[k])));
  document.querySelectorAll('#cardOsteoporosis [data-op-casilla]').forEach(b => {
    const on = !!op[b.dataset.opCasilla];
    b.classList.toggle('selected', on);
    b.setAttribute('aria-pressed', on);
  });
  // «Alguna reciente o aún le duele» solo tiene sentido con alguna fractura vertebral
  const rec = document.getElementById('opRecienteWrap');
  if (rec) rec.style.display = fracturaVertebral(op) ? '' : 'none';
  const deriv = document.getElementById('opDerivCorticoides');
  if (deriv) {
    deriv.innerHTML = derivacionCorticoides(op)
      ? `<div class="alert alert-danger"><span class="alert-icon">🩺</span><div>${citasEnTexto(OP.textos.corticoides)}</div></div>` : '';
  }
}

function _opCambio() {
  _sincronizarCaidas();
  _pintarOPUI();
  _pintarFarmacosUI();   // corticoides y antirresortivo de la osteoporosis → chip (decisión 4)
  _invalidar4b();
  if (state.region && document.getElementById('sistemaPanels')?.children.length) _repintarCribado();
  saveSession();
}

function selectOPEstado(valor) {
  state.osteoporosis.estado = state.osteoporosis.estado === valor ? '' : valor;
  _opCambio();
}

// Filas de la tarjeta: un segundo toque sobre la opción marcada la quita.
function selectOPFila(fila, valor) {
  if (!FILAS_OP[fila]) return;
  state.osteoporosis[fila] = state.osteoporosis[fila] === valor ? '' : valor;
  _opCambio();
}

function toggleOPCasilla(k) {
  if (!CASILLAS_OP.includes(k)) return;
  state.osteoporosis[k] = !state.osteoporosis[k];
  _opCambio();
}

// Factores de la sospecha: un segundo toque sobre la respuesta marcada la quita.
function selectOPFactor(id, valor) {
  const f = state.osteoporosis.factores;
  if (f[id] === valor) delete f[id]; else f[id] = valor;
  _pintarOPBloques();
  saveSession();
}

// Caídas en el último año: un segundo toque quita la respuesta; sin caídas,
// las casillas no cuentan y se limpian.
// Con las tarjetas de la osteoporosis y del Parkinson marcadas, las dos tienen
// el mismo bloque y las mismas respuestas (docs/parkinson.md, decisión 8): se
// lee de la primera activa y se escribe en las dos.
function _caidasActivas() {
  return [opActivo(state.osteoporosis) && state.osteoporosis, pkActivo(state.parkinson) && state.parkinson].filter(Boolean);
}
function _caidasLeer() {
  return _caidasActivas()[0]?.caidas || state.osteoporosis.caidas;
}
// Al marcar una de las dos tarjetas con la otra ya marcada: la que no tiene
// respuestas toma las de la otra.
function _sincronizarCaidas() {
  if (!opActivo(state.osteoporosis) || !pkActivo(state.parkinson)) return;
  const op = state.osteoporosis.caidas, pk = state.parkinson.caidas;
  if (!pk.n && op.n) state.parkinson.caidas = { ...op };
  else state.osteoporosis.caidas = { ...pk };
}
function _pintarCaidasBloques() {
  _pintarOPBloques();
  _pintarPKBloques();
}

function selectOPCaidas(valor) {
  const n = _caidasLeer().n === valor ? '' : valor;
  for (const x of _caidasActivas()) {
    x.caidas.n = n;
    if (n === '0' || !n) CASILLAS_CAIDAS.forEach(k => { x.caidas[k] = false; });
  }
  _pintarCaidasBloques();
  saveSession();
}

function toggleOPCaidaCasilla(k) {
  if (!CASILLAS_CAIDAS.includes(k)) return;
  const v = !_caidasLeer()[k];
  for (const x of _caidasActivas()) x.caidas[k] = v;
  _pintarCaidasBloques();
  saveSession();
}

function getOpPayload() {
  return opPayload(state.osteoporosis, state.edadPaciente);
}

const _OP_RESULTADO_SOSPECHA = { derivar: 'sospechaDerivar', joven: 'sospechaJoven', sinFactores: 'sospechaSinFactores', sinEdad: 'sospechaSinEdad' };
const _OP_RESULTADO_CAIDAS = { alto: 'caidasAlto', una: 'caidasUna', no: 'caidasNo' };

// Bloque del sistema de la fase 2 (va dos veces: panel de escritorio y acordeón).
function _opBloqueHTML() {
  const op = state.osteoporosis;
  if (!opActivo(op)) return '';
  const t = OP.textos;
  const partes = [];
  if (factoresVisibles(op)) {
    const r = resultadoSospecha(op, state.edadPaciente);
    const n = respondidosFactores(op);
    const aviso = r === 'derivar' || r === 'joven'
      ? `<div class="alert alert-warning"><span class="alert-icon">⚠️</span><div>${citasEnTexto(t[_OP_RESULTADO_SOSPECHA[r]])}</div></div>`
      : r ? `<div class="hm-nota">${citasEnTexto(t[_OP_RESULTADO_SOSPECHA[r]])}</div>` : '';
    partes.push(`<div class="screening-section-title">📝 Factores de riesgo de fractura</div>
      ${OP.factores.map((q, i) => `<div class="sq2 op-factor">
        <div class="sq2-badge">${i + 1}</div>
        <div class="sq2-text">${q.texto}</div>
        <div class="sq-btns">
          <button type="button" class="sq-btn si${op.factores[q.id] === 'SI' ? ' selected' : ''}" onclick="selectOPFactor('${q.id}','SI')">SÍ</button>
          <button type="button" class="sq-btn no${op.factores[q.id] === 'NO' ? ' selected' : ''}" onclick="selectOPFactor('${q.id}','NO')">NO</button>
        </div>
      </div>`).join('')}
      <div class="hm-resultado">${n ? `${siFactores(op)} de ${OP.factores.length} con «sí»` : 'Sin contestar'}</div>
      ${aviso}
      <div class="hm-fuente">${citasEnTexto(OP.factoresFuente)}</div>`);
  }
  partes.push(_caidasBloqueHTML(_caidasLeer(), 'op'));
  return partes.join('');
}

// Bloque de caídas (NICE NG249, sin puntuar), el de la osteoporosis, también
// en el sistema del Parkinson (`pre`: 'op' | 'pk', solo cambia los atributos).
function _caidasBloqueHTML(c, pre) {
  const t = OP.textos;
  const rc = resultadoCaidasDe(c);
  const casillas = c.n === '1' || c.n === '2' ? `<div class="form-label">Además (marca lo que pasó)</div>
    <div class="option-group hm-subtipos">${OP.caidas.casillas.map(k =>
    `<button type="button" class="option-btn${c[k.id] ? ' selected' : ''}" data-${pre}-caida="${k.id}" aria-pressed="${!!c[k.id]}" onclick="toggleOPCaidaCasilla('${k.id}')">${k.texto}</button>`).join('')}</div>` : '';
  const resultado = !rc ? '' : `${rc === 'alto'
    ? `<div class="alert alert-warning"><span class="alert-icon">⚠️</span><div>${citasEnTexto(t.caidasAlto)}</div></div>`
    : `<div class="hm-nota">${citasEnTexto(t[_OP_RESULTADO_CAIDAS[rc]])}</div>`}${rc === 'no' ? '' : `<div class="hm-nota">${citasEnTexto(t.caidasDosis)}</div>`}`;
  const sincope = c.conciencia ? `<div class="hm-nota">${OP.caidas.sincope}
    <button type="button" class="sint-recordatorio-ir" onclick="irAPreguntaCribado('sx_sincope')">Ir a la pregunta →</button></div>` : '';
  return `<div class="screening-section-title">🚶 Caídas</div>
    <div class="form-label">¿Se ha caído en el último año?</div>
    <div class="option-group hm-subtipos" data-${pre}-caidas>
      ${Object.entries(OP.caidas.n).map(([v, txt]) => `<button type="button" class="option-btn${c.n === v ? ' selected' : ''}" onclick="selectOPCaidas('${v}')">${txt}</button>`).join('')}
    </div>
    ${casillas}${sincope}${resultado}
    <div class="hm-fuente">${citasEnTexto(OP.caidas.fuente)}</div>`;
}

function _pintarOPBloques() {
  const html = _opBloqueHTML();
  document.querySelectorAll('[data-op-bloque]').forEach(el => { el.innerHTML = html; });
}

// Recuadro de la fase 5 (docs/osteoporosis.md): nunca se pliega.
function _osteoporosisResultadosHTML(d) {
  const datos = datosOP(d);
  return `
    <div class="alert alert-info op-fase5" style="margin-bottom:1rem;">
      <span class="alert-icon">🦴</span>
      <div><strong>Osteoporosis o fragilidad ósea.</strong> ${ESTADOS_OP[d.es]}${datos.length ? ` · ${datos.join(' · ')}` : ''}
        ${_lineasCondicionHTML(lineasRecomendacionOP(d), _sospechaDe(d, 'osteoporosis o fragilidad ósea'))}
        ${enlaceCondicionEjercicioHTML('osteoporosis', { estado: d.es })}
      </div>
    </div>`;
}

// ─── EMBARAZO O POSPARTO (Fase P, docs/embarazo-posparto.md) ──────────────
// Tarjeta de la fase 1: No consta (nada marcado) · Embarazada · Posparto
// (hasta 12 meses). Con «Embarazada», las semanas y el familiar con
// disfunción del suelo pélvico; con «Posparto», la fecha del parto (o las
// semanas), el tipo de parto, dos casillas y la lactancia. Las semanas
// deciden qué preguntas del sistema de la fase 2 salen. Con sexo «Hombre» y
// nada marcado, se pliega en una línea (decisión 2). Activa el sistema de la
// fase 2 (urgencias, derivaciones, ánimo y suelo pélvico), la regla de la
// tensión, las líneas de la 4b, el recuadro de la fase 5 y los avisos y la red
// de la fase 6.
let _emVerHombre = false;
// Hipótesis de la sacroilíaca con la línea de Vleeming 2008 en la fase 5 (T8)
const SACROILIACAS_EM = ['lu8', 'ca10'];   // «Mostrar» con sexo «Hombre»: solo vista, no se guarda

function _pintarEMUI() {
  const em = state.embarazo;
  document.body.classList.toggle('embarazo', emActivo(em));
  const nota = document.getElementById('emNota');
  if (nota && !nota.innerHTML) nota.innerHTML = `Sin marcar = no consta. ${EM.textos.nota}`;
  const plegada = state.sexo === 'Hombre' && !emActivo(em) && !_emVerHombre;
  const hombre = document.getElementById('emHombre');
  if (hombre) hombre.style.display = plegada ? '' : 'none';
  const cuerpo = document.getElementById('emCuerpo');
  if (cuerpo) cuerpo.style.display = plegada ? 'none' : '';
  document.querySelectorAll('#emEstado .option-btn').forEach(b => b.classList.toggle('selected', b.dataset.valor === em.estado));
  const emb = document.getElementById('emEmbWrap');
  if (emb) emb.style.display = emEmbarazada(em) ? '' : 'none';
  const pp = document.getElementById('emPpWrap');
  if (pp) pp.style.display = emPosparto(em) ? '' : 'none';
  const set = (id, v) => { const el = document.getElementById(id); if (el && el.value !== String(v ?? '')) el.value = v ?? ''; };
  set('emSemanas', em.semanas);
  set('emFecha', em.fecha);
  set('emSemanasPp', em.semanasAprox);
  ['familiar', 'parto', 'lactancia'].forEach(k => document.querySelectorAll(`[data-em-fila="${k}"] .option-btn`)
    .forEach(b => b.classList.toggle('selected', b.dataset.valor === em[k])));
  document.querySelectorAll('#cardEmbarazo [data-em-casilla]').forEach(b => {
    const on = !!em[b.dataset.emCasilla];
    b.classList.toggle('selected', on);
    b.setAttribute('aria-pressed', on);
  });
  // Pista del formulario previo lumbar («¿Está embarazada, o ha dado a luz en
  // el último año?»): un recordatorio, nunca marca la tarjeta
  const pista = document.getElementById('emFormulario');
  if (pista) {
    const r = state.formularioPrevio?.regiones?.lumbar?.embarazo;
    pista.innerHTML = r === 'Sí' && !emActivo(em) ? `<div class="hm-nota">📝 ${EM.textos.formulario}</div>` : '';
  }
  _pintarEMSemanas();
  _pintarEMTA();
}

// Lo que depende de las semanas o la fecha: el texto calculado y el aviso.
function _pintarEMSemanas() {
  const em = state.embarazo;
  const txt = document.getElementById('emSemanasPpTxt');
  if (txt) {
    const n = semanasPosparto(em);
    txt.textContent = !emPosparto(em) || n == null ? ''
      : `${semanasTexto(n)} desde el parto${em.fecha ? '' : ' (aprox.)'}${n > SEMANAS_POSPARTO_MAX ? ' · más de 12 meses: la tarjeta ya no aplica' : ''}`;
  }
  const aviso = document.getElementById('emSinSemanas');
  if (aviso) {
    const falta = (emEmbarazada(em) && em.semanas == null) || (emPosparto(em) && semanasPosparto(em) == null);
    aviso.textContent = falta ? EM.textos.semanasSin : '';
  }
}

// Regla de la tensión (NICE NG201): urgencia o derivación en la tarjeta.
function _pintarEMTA() {
  const el = document.getElementById('emTA');
  if (!el) return;
  const r = reglaTA(state.embarazo, state.signosVitales);
  const t = EM.textos;
  el.innerHTML = r === 'grave'
    ? `<div class="alert alert-danger"><span class="alert-icon">🚨</span><div>${citasEnTexto(t.taGrave)}</div></div>`
    : r === 'alta' ? `<div class="alert alert-danger"><span class="alert-icon">🩺</span><div>${citasEnTexto(t.taAlta)}</div></div>`
    : r === 'cronica' ? `<div class="alert alert-warning"><span class="alert-icon">⚠️</span><div>${citasEnTexto(t.taCronica)}</div></div>`
    : r === 'sinSemanas' ? `<div class="alert alert-warning"><span class="alert-icon">⚠️</span><div>Tensión de 140/90 o más: anota las semanas. ${citasEnTexto(t.taAlta)}</div></div>`
    : '';
}

function _emCambio() {
  _pintarEMUI();
  _invalidar4b();
  if (state.region && document.getElementById('sistemaPanels')?.children.length) _repintarCribado();
  saveSession();
}

function selectEMEstado(valor) {
  state.embarazo.estado = state.embarazo.estado === valor ? '' : valor;
  _emCambio();
}

function emVerTarjeta() {
  _emVerHombre = true;
  _pintarEMUI();
}

// Semanas de gestación, fecha del parto o semanas aproximadas.
function updateEM(campo, valor) {
  if (campo === 'semanas' || campo === 'semanasAprox') {
    const n = valor === '' ? null : Number(valor);
    valor = n == null || !Number.isFinite(n) || n < 0 ? null : Math.floor(n);
  }
  if (!['semanas', 'fecha', 'semanasAprox'].includes(campo)) return;
  state.embarazo[campo] = valor;
  _pintarEMSemanas();
  _pintarEMTA();
  _invalidar4b();
  // Las semanas deciden qué preguntas salen: repintar sin perder el foco del campo
  if (state.region && document.getElementById('sistemaPanels')?.children.length) _repintarCribado();
  saveSession();
}

// Filas de la tarjeta: un segundo toque sobre la opción marcada la quita.
const _FILAS_EM = { familiar: EM.familiar, parto: EM.partos, lactancia: EM.lactancia };
function selectEMFila(fila, valor) {
  if (!_FILAS_EM[fila]) return;
  state.embarazo[fila] = state.embarazo[fila] === valor ? '' : valor;
  _pintarEMUI();
  _pintarEMBloques();
  saveSession();
}

function toggleEMCasilla(k) {
  if (!CASILLAS_EM.includes(k)) return;
  state.embarazo[k] = !state.embarazo[k];
  _pintarEMUI();
  _pintarEMBloques();
  saveSession();
}

// Ánimo y suelo pélvico (fase 2): un segundo toque sobre la respuesta la quita.
function selectEMBloque(bloque, id, valor) {
  if (bloque !== 'animo' && bloque !== 'suelo') return;
  const r = state.embarazo[bloque];
  if (r[id] === valor) delete r[id]; else r[id] = valor;
  _pintarEMBloques();
  saveSession();
}

function getEmPayload() {
  return emPayload(state.embarazo);
}

// Bloque del sistema de la fase 2 (va dos veces: panel de escritorio y acordeón).
function _emBloqueHTML() {
  const em = state.embarazo;
  if (!emActivo(em)) return '';
  const t = EM.textos;
  const filas = (bloque, lista) => lista.map((q, i) => `<div class="sq2 em-${bloque}">
      <div class="sq2-badge">${i + 1}</div>
      <div class="sq2-text">${q.texto}</div>
      <div class="sq-btns">
        <button type="button" class="sq-btn si${em[bloque][q.id] === 'SI' ? ' selected' : ''}" onclick="selectEMBloque('${bloque}','${q.id}','SI')">SÍ</button>
        <button type="button" class="sq-btn no${em[bloque][q.id] === 'NO' ? ' selected' : ''}" onclick="selectEMBloque('${bloque}','${q.id}','NO')">NO</button>
      </div>
    </div>`).join('');
  const animo = animoPositivo(em)
    ? `<div class="alert alert-warning"><span class="alert-icon">⚠️</span><div>${citasEnTexto(t.animoSi)}</div></div>`
    : animoRespondido(em) ? '<div class="hm-resultado">Sin «sí»</div>' : '<div class="hm-resultado">Sin contestar</div>';
  const sint = sueloSintomas(em);
  const suelo = [
    sint.length ? `<div class="alert alert-warning"><span class="alert-icon">⚠️</span><div>${citasEnTexto(t.sueloCon)}${sint.includes('sp2') ? ` ${citasEnTexto(t.sueloHeces)}` : ''}</div></div>`
      : sueloRespondido(em) ? '<div class="hm-resultado">Sin síntomas</div>' : '<div class="hm-resultado">Sin contestar</div>',
    !sint.length && riesgoSuelo(em) ? `<div class="hm-nota">${citasEnTexto(t.sueloRiesgo)}</div>` : '',
    `<div class="hm-nota">${citasEnTexto(t.sueloDiario)}</div>`,
  ].join('');
  return `<div class="screening-section-title">💬 Ánimo</div>
    ${filas('animo', EM.animo)}
    ${animo}
    <div class="hm-nota">${citasEnTexto(t.animoAnsiedad)}</div>
    ${enlacesCalcular('PHQ-9 · GAD-7')}
    <div class="hm-fuente">${citasEnTexto(t.animoFuente)}</div>
    <div class="screening-section-title">🌸 Suelo pélvico</div>
    ${filas('suelo', EM.suelo)}
    ${suelo}
    <div class="hm-nota">${citasEnTexto(t.sueloEvidencia)}</div>
    <div class="hm-fuente">${citasEnTexto(t.sueloFuente)}</div>`;
}

function _pintarEMBloques() {
  const html = _emBloqueHTML();
  document.querySelectorAll('[data-em-bloque]').forEach(el => { el.innerHTML = html; });
}

// Recuadro de la fase 5 (docs/embarazo-posparto.md): nunca se pliega.
function _embarazoResultadosHTML(d) {
  const datos = datosEM(d);
  return `
    <div class="alert alert-info em-fase5" style="margin-bottom:1rem;">
      <span class="alert-icon">${d.es === 'embarazada' ? '🤰' : '🤱'}</span>
      <div><strong>${d.es === 'embarazada' ? 'Embarazo' : 'Posparto'}.</strong>${datos.length ? ` ${datos.join(' · ')}` : ''}
        ${_lineasCondicionHTML(lineasRecomendacionEM(d), d.es === 'embarazada' ? 'embarazo' : 'posparto')}
        ${enlaceCondicionEjercicioHTML('embarazo', { estado: d.es })}
      </div>
    </div>`;
}

// «Ya diagnosticada y tratada» (casilla en la 4b y en la fase 5; decisión 5).
// No depende del mecanismo: también vale para una fractura con yeso o una
// gota ya en tratamiento.
function toggleDiagnosticoTratado(hId, valor) {
  marcarTratada(hId, valor);
  const cards = document.getElementById('hypothesisCards');
  if (cards && cards.children.length) {
    const abierta = document.getElementById(`hypcard_${hId}`)?.classList.contains('open');
    teardownHypObserver();
    buildHypothesisCards();
    if (abierta) window.toggleHypCard?.(hId);
  }
  const results = document.getElementById('resultsContent');
  if (results && results.children.length) buildResults();
  saveSession();
}

// ─── MODO BREVE (consulta de aseguradora, 10 min) ────────────
// docs/modo-breve.md. El modo solo cambia qué se muestra y cómo se resume:
// banderas rojas, urgencias y árbol CIF funcionan igual en los dos modos.
// Lo que el modo breve deja sin hacer sale como pendiente (getPendientesBreve)
// en la fase 1, la fase 5, 📋 Notas, 📄 Informe y el payload (`pe`).
function selectModo(modo) {
  if (modo !== 'breve' && modo !== 'completo') return;
  if (modo === state.modo) return;
  const pendientes = getPendientesBreve();
  // Pasar de breve a completo con pendientes: el resumen dejará de decir que
  // la valoración fue breve, así que se pide confirmación explícita.
  if (state.modo === 'breve' && modo === 'completo' && pendientes.length && state.maxVisitedIdx >= 1) {
    showConfirmBanner(
      'Pasar a consulta completa',
      `Las notas y el informe dejarán de indicar que la valoración fue breve. Complete antes estos pendientes: ${pendientes.map(p => p.texto).join(' · ')}.`,
      'Pasar a completa',
      () => _aplicarModo('completo'),
      { borra: false }
    );
    return;
  }
  _aplicarModo(modo);
}

function _aplicarModo(modo) {
  state.modo = modo;
  _pintarModoUI();
  // La 4b ordena los tests según el modo: se reconstruye al volver a entrar
  const hypCards = document.getElementById('hypothesisCards');
  if (hypCards) hypCards.innerHTML = '';
  const results = document.getElementById('resultsContent');
  if (results && results.children.length) buildResults();
  saveSession();
}

// Refleja state.modo en el DOM: clase del body, selector de la fase 1 y
// aviso de pendientes. Llamado al cambiar de modo y al restaurar sesión.
function _pintarModoUI() {
  const breve = state.modo === 'breve';
  document.body.classList.toggle('modo-breve', breve);
  if (!breve) document.body.classList.remove('breve-ver-todo');
  document.querySelectorAll('#modoConsulta .option-btn').forEach(b => {
    const m = (b.getAttribute('onclick') || '').match(/selectModo\('(\w+)'\)/);
    b.classList.toggle('selected', !!(m && m[1] === state.modo));
  });
  renderBrevePendientes();
}

// «+ Mostrar campos opcionales»: no se guarda en la sesión (es solo vista).
function toggleBreveVerTodo() {
  document.body.classList.toggle('breve-ver-todo');
}

// Lo que el modo breve ha dejado sin hacer. [] en modo completo.
// Cada pendiente: { texto, fase } — fase = adónde lleva «Completar».
function getPendientesBreve() {
  if (state.modo !== 'breve') return [];
  const pendientes = [];
  const data = SYSTEMIC_SCREENING[state.region];
  if (data) {
    const conEmbudo = sistemasActivos().filter(s => !s.soloHipermovilidad && !s.soloDisautonomia && !s.soloLupus && !s.soloMastocitos && !s.soloOsteoporosis && !s.soloEmbarazo && !s.soloAnticoagulado && !s.soloParkinson && !s.soloOncologico);   // los de las condiciones especiales no tienen embudo
    const porEmbudo = conEmbudo.filter(s => state.sistemicoBreve[s.id] === 'NO').map(s => s.nombre);
    const sinCribar = conEmbudo.filter(s => !state.sistemicoBreve[s.id]).map(s => s.nombre);
    if (porEmbudo.length) pendientes.push({ fase: 2, texto: `Cribado sistémico solo por embudo (sin preguntas una a una): ${porEmbudo.join(', ')}` });
    if (sinCribar.length) pendientes.push({ fase: 2, texto: `Sistemas sin cribar: ${sinCribar.join(', ')}` });
  } else if (state.maxVisitedIdx >= 1) {
    pendientes.push({ fase: 2, texto: 'Cribado sistémico sin hacer (falta la región)' });
  }
  if (state.irritabilidadDirecta && state.irritabilidadNivel) pendientes.push({ fase: 3, texto: 'Irritabilidad estimada sin la matriz' });
  else if (!state.irritabilidadNivel) pendientes.push({ fase: 3, texto: 'Irritabilidad sin registrar' });
  const sinTests = state.activeHypotheses
    .filter(h => HYPOTHESES[h] && !esTratada(h) && !Object.values(state.testResults[h] || {}).some(r => r === 'pos' || r === 'neg'))
    .map(h => HYPOTHESES[h].name);
  if (sinTests.length) pendientes.push({ fase: '4b', texto: `Tests de confirmación sin hacer: ${sinTests.join(', ')}` });
  if (!resumenFormularioPrevio().length) pendientes.push({ fase: 1, texto: 'Formulario del paciente sin rellenar' });
  if (esPosquirurgico(state.mecanismo) && !conProtocolo(state.cirugia)) {
    pendientes.push({ fase: 1, ancla: 'cardCirugia', texto: `${TEXTO_SIN_PROTOCOLO} (sin protocolo)` });
  }
  if (state.hipermovilidad?.estado === 'sospecha' && state.hipermovilidad.beighton === null) {
    pendientes.push({ fase: 2, texto: 'Escala de Beighton sin hacer (sospecha de hipermovilidad)' });
  }
  if (state.disautonomia?.estado === 'sospecha' && state.disautonomia.bipedestacion === null) {
    pendientes.push({ fase: 2, texto: 'Prueba de bipedestación sin hacer (sospecha de disautonomía)' });
  }
  pendientes.push(...pendientesLES(state.lupus));   // docs/lupus.md: corticoides o rasgos sin registrar
  pendientes.push(...pendientesMA(state.mastocitos));   // docs/mastocitaria.md: autoinyector sin registrar
  pendientes.push(...pendientesOP(state.osteoporosis));
  pendientes.push(...pendientesEM(state.embarazo));
  pendientes.push(...pendientesPK(state.parkinson));
  pendientes.push(...pendientesON(state.oncologico));   // docs/antecedente-oncologico.md: metástasis óseas y revisión del corazón sin registrar
  pendientes.push(...pendientesIE(state.implantes));   // docs/implantes-electrodos.md: qué lleva, sin registrar   // docs/parkinson.md: estimulador y fase on/off sin registrar
  pendientes.push(...pendientesAC(state.anticoagulado));   // docs/anticoagulado.md: qué toma, sin registrar   // docs/embarazo-posparto.md: semanas o fecha del parto sin registrar   // docs/osteoporosis.md: fracturas vertebrales o factores sin registrar
  return pendientes;
}

function _pendientesHTML(pendientes) {
  return `<ul>${pendientes.map(p => `<li>${p.texto}</li>`).join('')}</ul>`;
}

// Aviso de la fase 1: valoración breve ya avanzada con pendientes.
function renderBrevePendientes() {
  const el = document.getElementById('brevePendientes');
  if (!el) return;
  const pendientes = state.maxVisitedIdx >= 2 ? getPendientesBreve() : [];
  el.innerHTML = pendientes.length ? `<div class="breve-pendientes">
      <div class="breve-pendientes-title">⏱ Valoración breve con ${pendientes.length} pendiente${pendientes.length > 1 ? 's' : ''}</div>
      ${_pendientesHTML(pendientes)}
      <button class="btn btn-secondary" onclick="completarPendientesBreve()">Completar pendientes →</button>
    </div>` : '';
}

// Lleva al primer pendiente sin cambiar de modo: el clínico pasa a
// «Completa» cuando lo haya revisado todo (selectModo pide confirmación).
function completarPendientesBreve() {
  document.body.classList.add('breve-ver-todo');
  const [primero] = getPendientesBreve();
  if (!primero) return;
  if (primero.fase === 1) {
    if (state.currentPhase !== 1) goToPhase(1);
    if (primero.ancla) document.getElementById(primero.ancla)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    else abrirFormularioPrevio('comun');
    return;
  }
  const idx = { 2: 1, 3: 2, '4b': 4 }[primero.fase];
  if (idx !== undefined && idx <= state.maxVisitedIdx) goToPhase(primero.fase);
}

// Enlace del recordatorio de una zona de la tarjeta «Síntomas» (fase 3; hoy el
// periné → l6): vuelve a la fase 2, abre el sistema de esa pregunta (pestaña en
// escritorio, acordeón en móvil) y la destaca. Solo lleva; no contesta nada.
function irAPreguntaCribado(qId) {
  goToPhase(2);
  setTimeout(() => {
    const copias = [...document.querySelectorAll(`[id="sq2_${qId}"]`)];
    const panel = copias.map(c => c.closest('.sistema-panel')).find(Boolean);
    if (!panel) return;
    const sisId = panel.id.replace('panel_', '');
    const ids = [...document.querySelectorAll('#sistemaPanels .sistema-panel')].map(p => p.id.replace('panel_', ''));
    activeSistemaTab(sisId, ids.map(id => ({ id })));
    const row = document.getElementById(`acc_${sisId}`);
    if (row && !row.classList.contains('open') && row.offsetParent !== null) toggleAccordionRow(sisId, ids.join(','));
    setTimeout(() => {
      const visible = copias.find(c => c.offsetParent !== null);
      if (!visible) return;
      visible.scrollIntoView({ behavior: 'smooth', block: 'center' });
      visible.classList.remove('flash-destacar');
      void visible.offsetWidth;
      visible.classList.add('flash-destacar');
    }, 60);
  }, 150);
}

// ─── PHASE 2 HELPERS ─────────────────────────────────────────
// `despues`: lo que hay que hacer una vez cambiada la región (la silueta fija
// el lado); no se hace si se cancela el cambio.
function selectRegion(regionId, card, despues) {
  const aplicar = () => { applyRegionChange(regionId, card); despues?.(); };
  // If changing region after having visited phase 3+, ask for confirmation
  if (state.region && state.region !== regionId && state.maxVisitedIdx >= 2) {
    showConfirmBanner(
      'Cambiar región de valoración',
      'Al cambiar de región se perderá todo el progreso de las fases SINSS, Árbol de decisión y Confirmación de Hipótesis. ¿Desea continuar?',
      'Cambiar región',
      aplicar
    );
    return;
  }
  aplicar();
}

// ─── Silueta de la fase 2 (lib/silueta.js, data/siluetas.js) ─────
let _figuraPintada = '';

function _pintarSilueta() {
  const cont = document.getElementById('siluetaRegion');
  if (!cont) return;
  const figura = figuraSilueta(state.sexo);
  if (_figuraPintada !== figura || !cont.firstElementChild) {
    cont.innerHTML = siluetaHTML(SILUETAS[figura], figura);
    _figuraPintada = figura;
  }
  cont.classList.toggle('con-region', !!state.region);
  cont.querySelectorAll('.sil-zona').forEach(b => {
    const e = estadoZona({ region: b.dataset.region, lado: b.dataset.lado }, state.region, state.lado);
    b.classList.toggle('sil-zona-on', e === 'on');
    b.classList.toggle('sil-zona-region', e === 'region');
    b.setAttribute('aria-pressed', String(e === 'on'));
  });
  const { principal, sub } = textoElegida(state.region, state.lado);
  cont.querySelector('.sil-elegida-texto').textContent = principal;
  cont.querySelector('.sil-elegida-sub').textContent = sub;
  cont.querySelectorAll('.sil-sexo .option-btn').forEach(b => {
    b.classList.toggle('selected', b.dataset.sexo === state.sexo);
    b.setAttribute('aria-pressed', String(b.dataset.sexo === state.sexo));
  });
  cont.querySelector('.sil-nota').textContent = notaSexo(state.sexo);
}

// Toque en una zona: región y lado a la vez. Cambiar de región pasa por
// selectRegion (con su confirmación); el lado se fija después.
function tocarZonaSilueta(region, lado) {
  const nuevoLado = ladoAlTocar({ region, lado }, state.region, state.lado);
  const fijarLado = () => { state.lado = nuevoLado; _pintarLado(); saveSession(); };
  if (state.region === region) { fijarLado(); return; }
  selectRegion(region, document.querySelector(`.region-card[data-region="${region}"]`), fijarLado);
}

// Sexo desde la silueta: es el botón de la fase 1 (mismo dato, mismas reglas:
// un segundo toque lo quita); la figura se repinta, así que el foco vuelve al
// botón tocado.
function elegirSexoSilueta(valor) {
  const btn = [...document.querySelectorAll('#sexo .option-btn')].find(b => b.textContent.trim() === valor);
  if (!btn) return;
  selectOption('sexo', btn, valor);
  document.querySelector(`#siluetaRegion .sil-sexo [data-sexo="${valor}"]`)?.focus();
}

// Estadio del SINSS = la cronología de la fase 1 (mismas categorías). Se
// muestra de solo lectura para no preguntar dos veces lo mismo.
function _pintarEstadioCronologia() {
  const el = document.getElementById('estadioCronologia');
  if (!el) return;
  const icono = { 'Agudo (<6 semanas)': '🔴', 'Subagudo': '🟡', 'Crónico (>3 meses)': '🔵' }[state.cronologia];
  el.innerHTML = state.cronologia
    ? `<span class="estadio-valor">${icono || ''} ${_escapeAttr(state.cronologia)}</span><span class="estadio-fuente">Según la cronología de la fase 1</span>`
    : `<span class="estadio-fuente">Sin cronología: indíquela en la fase 1.</span>`;
  el.innerHTML += `<button type="button" class="estadio-editar" onclick="irACronologia()">${state.cronologia ? 'Cambiar' : 'Indicar'} en la fase 1 →</button>`;
}

// Enlace de la tarjeta Estadio (fase 3): vuelve a la fase 1 y lleva al campo.
function irACronologia() {
  goToPhase(1);
  setTimeout(() => {
    const card = document.getElementById('cardCronologia');
    if (!card) return;
    card.scrollIntoView({ behavior: 'smooth', block: 'center' });
    card.classList.remove('flash-destacar');
    void card.offsetWidth;
    card.classList.add('flash-destacar');
  }, 150);
}

function resetPhase3UI() {
  // Reset state
  state.naturaleza = '';
  state.estabilidad = '';
  state.signoComparable = '';
  state.severidad = null;
  state.irritabilidad = matrizVacia();
  state.irritabilidadNivel = null;
  state.irritabilidadDirecta = false;
  state.sintomaPrincipal = sintomaVacio();
  state.sintomasSecundarios = [];

  // Reset option-btn selections in phase 3
  document.querySelectorAll('#phase3 .option-btn').forEach(b => b.classList.remove('selected'));

  // Reset NRS buttons
  document.querySelectorAll('.nrs-btn').forEach(b => b.classList.remove('selected'));
  const nrsLabel = document.getElementById('nrsLabel');
  if (nrsLabel) nrsLabel.textContent = '— Sin seleccionar —';

  // Reset signo comparable input
  const sc = document.getElementById('signoComparable');
  if (sc) sc.value = '';

  // Matriz sin preselección (decisión 101)
  _pintarSeleccionIrritab();
  calcIrritabilidad();
  pintarSintomas();
}

function applyRegionChange(regionId, card) {
  document.querySelectorAll('.region-card').forEach(c => c.classList.remove('selected'));
  card.classList.add('selected');
  // Enable continue button
  const btn = document.getElementById('btnContinuarSinss');
  if (btn) btn.disabled = false;
  // Reset all data from phase 3 onwards when region changes
  if (state.region && state.region !== regionId) {
    state.activeHypotheses = [];
    state.treeAnswers = {};
    state.stepsCompleted = [];
    state.testResults = {};
    state.hypothesisScores = {};
    state.maxVisitedIdx = 1;
    state.regionChanged = false;
    state.treeModified = false;
    // Reset Phase 3 UI and state
    resetPhase3UI();
    // Reset Phase 4 tree DOM
    const treeContainer = document.getElementById('treeContainer');
    if (treeContainer) treeContainer.innerHTML = '';
    const treeAlert = document.getElementById('treeAlert');
    if (treeAlert) treeAlert.innerHTML = '';
    // Reset Phase 4b hypothesis cards
    const hypCards = document.getElementById('hypothesisCards');
    if (hypCards) hypCards.innerHTML = '';
    // Disable phase 4b button
    const btnConfirm = document.getElementById('btnGoConfirm');
    if (btnConfirm) btnConfirm.disabled = true;
    paintNav(1);
  }
  state.region = regionId;
  _pintarLado();
  buildSistemicoQuestions(regionId);
  precargarFormularioPrevio();
  saveSession();
}

// Sistemas que se ven en la región: el posquirúrgico (`soloPosquirurgico`)
// solo con mecanismo Post-quirúrgico, y de cada sistema solo las preguntas de
// esa región (`regiones`; sin él, todas). Todo lo que lee el cribado (alerta,
// urgencias, payload, pendientes) pasa por aquí, así que una respuesta de un
// sistema que ya no se ve no cuenta.
function sistemasActivos(regionId = state.region) {
  const data = SYSTEMIC_SCREENING[regionId];
  if (!data) return [];
  // Fase P: el sistema de hipermovilidad solo con la tarjeta activa, y de él
  // solo las preguntas y banderas de su estado (`hm`, lib/hipermovilidad.js)
  const enRegion = x => (typeof x === 'string' || !x.regiones || x.regiones.includes(regionId))
    && elementoHMVisible(x, state.hipermovilidad, state.sistemicoAnswers) && elementoLESVisible(x, state.lupus) && elementoOPVisible(x, state.osteoporosis)
    && elementoEMVisible(x, state.embarazo, state.osteoporosis) && elementoACVisible(x, state.anticoagulado)
    && elementoPKVisible(x, state.parkinson) && elementoONVisible(x, state.oncologico);
  return data.sistemas
    .filter(sis => !sis.soloPosquirurgico || esPosquirurgico(state.mecanismo))
    .filter(sis => !sis.soloHipermovilidad || hmActiva(state.hipermovilidad))
    .filter(sis => !sis.soloDisautonomia || dsActiva(state.disautonomia))
    .filter(sis => !sis.soloLupus || lesActivo(state.lupus))
    .filter(sis => !sis.soloMastocitos || maActivo(state.mastocitos))
    .filter(sis => !sis.soloOsteoporosis || opActivo(state.osteoporosis))
    .filter(sis => !sis.soloEmbarazo || emActivo(state.embarazo))
    .filter(sis => !sis.soloAnticoagulado || acActivo(state.anticoagulado))
    .filter(sis => !sis.soloParkinson || pkActivo(state.parkinson))
    .filter(sis => !sis.soloOncologico || onActivo(state.oncologico))
    .map(sis => [sis.preguntas, sis.banderasRojas || [], sis.banderasAmarillas || []].some(l => !l.every(enRegion))
      ? { ...sis, preguntas: sis.preguntas.filter(enRegion),
          banderasRojas: (sis.banderasRojas || []).filter(enRegion), banderasAmarillas: (sis.banderasAmarillas || []).filter(enRegion) }
      : sis);
}

// Respuestas del cribado de las preguntas que se ven ahora.
function _respuestasActivas() {
  const ids = new Set(sistemasActivos().flatMap(sis => sis.preguntas.map(q => q.id)));
  return Object.entries(state.sistemicoAnswers).filter(([id]) => ids.has(id));
}

// Repinta el cribado conservando las respuestas (restaurar sesión, cambiar el
// mecanismo con la región ya elegida); las preguntas nuevas empiezan en NO
// (sin respuesta en modo guía).
function _repintarCribado() {
  if (!state.region) return;
  const savedAnswers = { ...state.sistemicoAnswers };
  const savedBreve = { ...(state.sistemicoBreve || {}) };
  buildSistemicoQuestions(state.region);
  Object.assign(state.sistemicoAnswers, savedAnswers);
  state.sistemicoBreve = savedBreve;
  Object.entries(state.sistemicoAnswers).forEach(([qId, answer]) => _marcarRespuestaSist(qId, answer));
  sistemasActivos().forEach(sis => {
    const alerta = sis.preguntas.some(q => state.sistemicoAnswers[q.id] === 'SI');
    document.getElementById(`tab_${sis.id}`)?.classList.toggle('has-alert', alerta);
    document.getElementById(`acc_${sis.id}`)?.classList.toggle('has-alert', alerta);
  });
  evaluarCriteriosCompuestos(state.region);
  sistemasActivos().forEach(sis => _pintarEmbudo(sis.id));
  _pintarHMBloques();
  _pintarDsBloques();
  _pintarLESBloques();
  _pintarOPBloques();
  _pintarEMBloques();
  _pintarPKBloques();
  updateSistemicoAlert();
}

function buildSistemicoQuestions(regionId) {
  const data = SYSTEMIC_SCREENING[regionId];
  if (!data) return;
  const sistemas = sistemasActivos(regionId);

  const wrap = document.getElementById('sistemicoQuestions');
  const tabsContainer = document.getElementById('sistemaTabs');
  const panelsContainer = document.getElementById('sistemaPanels');
  const title = document.getElementById('sistemicoTitle');

  cerrarRazonamiento({ sinHistorial: true });
  title.textContent = `Cribado Sistémico — ${data.label}`;
  renderUrgenciaRegion(data);
  tabsContainer.innerHTML = '';
  panelsContainer.innerHTML = '';
  state.sistemicoAnswers = {};
  state.sistemicoBreve = {};

  // Modo teclado: todas empiezan en NO. Modo guía: sin respuesta («no preguntada»)
  if (!esGuia()) sistemas.forEach(sis => {
    sis.preguntas.forEach(q => { state.sistemicoAnswers[q.id] = 'NO'; });
  });

  // Build accordion container (mobile)
  let accordion = document.getElementById('sistemaAccordion');
  if (!accordion) {
    accordion = document.createElement('div');
    accordion.className = 'sistema-accordion';
    accordion.id = 'sistemaAccordion';
    // Insert accordion before the panels container
    panelsContainer.parentNode.insertBefore(accordion, panelsContainer);
  }
  accordion.innerHTML = '';

  // Build tabs + panels + accordion rows
  sistemas.forEach((sis, idx) => {
    // ── DESKTOP: Tab
    const tab = document.createElement('button');
    tab.className = 'sistema-tab' + (idx === 0 ? ' active' : '');
    tab.id = `tab_${sis.id}`;
    tab.innerHTML = `<span class="tab-dot"></span>${sis.icon} ${sis.nombre}<span class="embudo-estado" title="Cribado por embudo: sin hallazgos">✓</span>`;
    tab.onclick = () => activeSistemaTab(sis.id, sistemas);
    tabsContainer.appendChild(tab);

    // Build shared panel HTML
    const panelHTML = buildSistemaHTML(sis);

    // ── DESKTOP: Panel
    const panel = document.createElement('div');
    panel.className = 'sistema-panel card' + (idx === 0 ? ' active' : '');
    panel.id = `panel_${sis.id}`;
    panel.style.marginTop = '0';
    panel.innerHTML = panelHTML;
    panelsContainer.appendChild(panel);

    // ── MOBILE: Accordion row
    const row = document.createElement('div');
    row.className = 'sistema-accordion-row';
    row.id = `acc_${sis.id}`;
    row.innerHTML = `
      <div class="sistema-accordion-header" onclick="toggleAccordionRow('${sis.id}', '${sistemas.map(s=>s.id).join(',')}')">
        <span class="sistema-accordion-icon">${sis.icon}</span>
        <span class="sistema-accordion-name">${sis.nombre}<span class="embudo-estado" title="Cribado por embudo: sin hallazgos">✓</span></span>
        <span class="sistema-accordion-alert"></span>
        <span class="sistema-accordion-chevron">▶</span>
      </div>
      <div class="sistema-accordion-body">
        <div class="card" style="margin:0; border:none; border-radius:0; background:var(--surface);">
          ${panelHTML}
        </div>
      </div>`;
    accordion.appendChild(row);
  });

  // La herramienta recomendada ya no depende de la región (sin STarT Back)
  if (state.riesgoPsico) {
    const suggest = document.getElementById('psicoToolSuggest');
    if (suggest) {
      suggest.innerHTML = _herramientaPsicoHTML();
    }
  }

  wrap.style.display = 'block';
  evaluarCriteriosCompuestos(regionId);
  _pintarHMBloques();
  _pintarDsBloques();
  _pintarLESBloques();
  _pintarOPBloques();
  _pintarEMBloques();
  _pintarPKBloques();
  sistemas.forEach(sis => _pintarEmbudo(sis.id));
  updateSistemicoAlert();
}

function buildSistemaHTML(sis) {
  let html = `
    <div class="sistema-panel-header">
      <span class="sistema-icon">${sis.icon}</span>
      <span class="sistema-label">${sis.nombre}</span>
    </div>`;

  // Flags
  const hasRed = sis.banderasRojas && sis.banderasRojas.length > 0;
  const hasYellow = sis.banderasAmarillas && sis.banderasAmarillas.length > 0;
  if (hasRed || hasYellow) {
    html += `<div class="flags-grid">`;
    if (hasRed) {
      html += `<div class="flags-box red-box">
        <div class="flags-col-title red">🚩 Banderas Rojas</div>
        ${sis.banderasRojas.map((f, i) => banderaHTML(sis, f, 'rojas', i)).join('')}
      </div>`;
    }
    if (hasYellow) {
      html += `<div class="flags-box yellow-box">
        <div class="flags-col-title yellow">🟡 Banderas Amarillas</div>
        ${sis.banderasAmarillas.map((f, i) => banderaHTML(sis, f, 'amarillas', i)).join('')}
      </div>`;
    }
    html += `</div>`;
  }

  // Modo breve: un SÍ/NO por sistema leyendo sus banderas rojas (embudo).
  // Con NO se pliegan las preguntas del sistema salvo las de `urgencia`, que
  // se ven siempre. Oculto por CSS en modo completo.
  const tieneUrg = sis.preguntas.some(q => q.urgencia);
  // El sistema de hipermovilidad (Fase P) no tiene embudo: lo activó el fisio
  // a propósito y sus pocas preguntas se hacen siempre (`sinEmbudo`).
  if (sis.soloHipermovilidad) {
    html += `<div class="sis-body embudo-si" data-sis-body="${sis.id}">
      <div class="hm-bloque" data-hm-bloque></div>`;
  } else if (sis.soloDisautonomia || sis.soloLupus || sis.soloMastocitos || sis.soloOsteoporosis || sis.soloEmbarazo || sis.soloAnticoagulado || sis.soloParkinson || sis.soloOncologico) {
    // El de disautonomía (docs/pots.md) tampoco: primero las preguntas del
    // síncope y, después de ellas, la sospecha y la prueba (data-ds-bloque)
    html += `<div class="sis-body embudo-si" data-sis-body="${sis.id}">`;
  } else html += `<div class="embudo" data-embudo="${sis.id}">
      <span class="embudo-q">¿Presenta alguna de estas banderas rojas?
        <span class="embudo-nota">SÍ abre las preguntas de este sistema una a una.${tieneUrg ? ' Las preguntas de urgencia se hacen siempre.' : ''}</span></span>
      <div class="sq-btns">
        <button class="sq-btn si" onclick="selectEmbudo('${sis.id}','SI')">SÍ</button>
        <button class="sq-btn no" onclick="selectEmbudo('${sis.id}','NO')">NO</button>
      </div>
    </div>
    <div class="sis-body${tieneUrg ? ' tiene-urg' : ''}" data-sis-body="${sis.id}">`;

  // Screening questions
  if (sis.preguntas.length) html += `<div class="screening-section-title">❓ Preguntas de Cribado</div>`;
  sis.preguntas.forEach((q, qi) => {
    const urgBadge = q.urgencia ? `<span class="sq2-urg-badge">Urgencia</span>` : '';
    html += `
      <div class="sq2${q.alerta ? ' alerta-high' : ''}${q.urgencia ? ' sq2-urg' : ''}" id="sq2_${q.id}">
        <div class="sq2-badge${q.alerta ? ' alerta' : ''}">${qi + 1}</div>
        <div class="sq2-text">${q.text}${urgBadge}${q.urgencia ? `<span class="sq2-urg-msg">🚨 ${q.urgencia}</span>` : ''}${q.derivacion ? `<span class="sq2-deriv-msg">🩺 ${q.derivacion}</span>` : ''}${q.notaPosquirurgica ? `<div class="nota-posq solo-posq">🏥 ${TEXTO_NOTA_TRAUMA}</div>` : ''}${razonamientoInlineHTML(sis, q)}</div>
        <div class="sq-btns">
          <button class="sq-btn si" onclick="selectSistQ(this,'${q.id}','SI',${q.alerta},'${sis.id}')">SÍ</button>
          <button class="sq-btn no${esGuia() ? '' : ' selected'}" onclick="selectSistQ(this,'${q.id}','NO',${q.alerta},'${sis.id}')">NO</button>
        </div>
      </div>`;
  });

  // Composite screening criterion (e.g. Goodman's inflammatory-back-pain
  // 2-of-4 rule) — gated on demographics the individual SI/NO questions
  // above can't express by themselves. Rendered once per system that
  // declares one; evaluated by evaluarCriterioCompuesto() after every
  // relevant answer or edad change, never at build time (answers aren't
  // known yet here). Edad itself is collected in Fase 1 (#edadPaciente),
  // not here — this only renders the resulting banner (or a hint when
  // edad is still missing).
  if (sis.criterioCompuesto) {
    html += `<div id="criterioCompuesto_${sis.id}" class="criterio-compuesto-alert"></div>`;
  }
  // Regla de sospecha del subtipo vascular (lib/hipermovilidad.js)
  if (sis.soloHipermovilidad) html += `<div class="criterio-compuesto-alert" data-hm-vascular></div>`;
  // Patrón de sospecha y prueba de bipedestación activa (lib/disautonomia.js)
  if (sis.soloDisautonomia) html += `<div class="ds-bloque" data-ds-bloque></div>`;
  // Rasgos de la sospecha de lupus (lib/lupus.js)
  if (sis.soloLupus) html += `<div class="ds-bloque" data-les-bloque></div>`;
  // Factores de la sospecha y caídas de la osteoporosis (lib/osteoporosis.js)
  if (sis.soloOsteoporosis) html += `<div class="ds-bloque" data-op-bloque></div>`;
  // Ánimo y suelo pélvico del embarazo y el posparto (lib/embarazo.js)
  if (sis.soloEmbarazo) html += `<div class="ds-bloque" data-em-bloque></div>`;
  // Tensión tumbado y de pie y caídas del Parkinson (lib/parkinson.js)
  if (sis.soloParkinson) html += `<div class="ds-bloque" data-pk-bloque></div>`;

  html += `<div class="sis-extra">`;
  // Referred pain zones
  if (sis.zonasDolor && sis.zonasDolor.length > 0) {
    html += `<div class="screening-section-title" style="margin-top:1rem;">📍 Zonas de Dolor Referido</div>
      <div class="referred-zones">
        ${sis.zonasDolor.map(z => `
          <div class="referred-zone-item">
            <span class="referred-zone-label">${z.zona}</span>
            <span>${z.desc}</span>
          </div>`).join('')}
      </div>`;
  }

  // Impact collapsible
  const hasImpact = (sis.impactoDescanso?.length || 0) + (sis.impactoEjercicio?.length || 0) > 0;
  if (hasImpact) {
    const impId = `imp_${sis.id}`;
    html += `
      <div class="impact-toggle" id="toggle_${impId}" onclick="toggleImpact(this)">
        <span class="impact-chevron">▶</span>
        <span>Impacto en Descanso y Tolerancia al Ejercicio</span>
      </div>
      <div class="impact-body" id="${impId}">`;
    if (sis.impactoDescanso?.length) {
      html += `<div class="impact-col-title">🌙 Descanso y Sueño</div>`;
      html += sis.impactoDescanso.map(i => `<div class="impact-item">${i}</div>`).join('');
    }
    if (sis.impactoEjercicio?.length) {
      html += `<div class="impact-col-title">🏃 Tolerancia al Ejercicio</div>`;
      html += sis.impactoEjercicio.map(i => `<div class="impact-item">${i}</div>`).join('');
    }
    html += `</div>`;
  }
  html += `</div></div>`;   // .sis-extra, .sis-body
  return html;
}

// ─── RAZONAMIENTO DEL CRIBADO (fase 2) ───────────────────────
// Por qué se hace cada pregunta y cuánto pesa un SÍ (docs/razonamiento-cribado.md).
// Material de apoyo al clínico: nunca entra en el payload ni en los resúmenes.
// Nivel 1: <details> cerrado bajo la pregunta. Nivel 2 (`detalle`): panel
// lateral sin velo en escritorio (se sigue contestando con él abierto) y
// bottom sheet con velo en móvil. Una pregunta sin `razonamiento` no pinta nada.
const _esMovil = () => window.matchMedia ? window.matchMedia('(max-width: 768px)').matches : false;

// ─── Atrás con una ventana abierta (móvil) ─────────────────────
// Decisión del usuario (2026-10): si hay algo abierto encima, el atrás (botón o
// gesto) lo cierra y nunca cambia de fase. Las hojas de herramientas, el
// razonamiento y «Compartir» llevan su propia entrada (sus *_Historial); los
// diálogos de confirmación, el panel de sesión, la hoja de fases y el teclado
// numérico usan esta: al abrirse ponen una entrada encima y al cerrarse de
// cualquier otra forma la quitan, así que el historial queda como estaba. Si
// otra ventana se abre en el mismo tick (panel de sesión → «Borrar sesión», y
// de vuelta al cancelar), hereda la entrada en vez de quitarla y poner otra.
// El atrás de un diálogo es «Cancelar», nunca la acción; la acción y lo que
// navega después de cerrar (hoja de fases) esperan a que se vaya la entrada.
let _modal = null;           // { cerrar, empujada } de la ventana que tiene la entrada
let _modalLibre = false;     // entrada recién soltada, se quita al acabar el tick si nadie la hereda

// Toda ventana que pone entrada pasa por aquí, para heredar la que se acaba de soltar
function _empujarEntrada(st) {
  if (_modalLibre) { _modalLibre = false; history.replaceState(st, ''); }
  else history.pushState(st, '');
}

function _modalAbrir(cerrar) {
  if (!_esMovil()) return null;
  // Un diálogo que sustituye a otro se queda con su entrada
  if (_modal) { _modal.cerrar = cerrar; return _modal; }
  const m = { cerrar, empujada: false };
  _modal = m;
  const empujar = () => {
    if (_modal !== m) return;
    _empujarEntrada({ phase: state.currentPhase, modal: true });
    m.empujada = true;
  };
  // Si aún va de camino un history.back() nuestro (una hoja que se acaba de
  // cerrar), la entrada se pone cuando llegue; si no, la quitaría él
  if (_popIgnorar) { const antes = _trasPop; _trasPop = () => { antes?.(); empujar(); }; }
  else empujar();
  return m;
}

// ─── Atrás que cerraría la app (móvil, fuera del hub) ──────────
// Decisión del usuario (2026-10): en la fase 1, sin nada abierto, el atrás
// sale de la app; con una valoración en curso o grabando se pregunta antes (con
// nombre también: el automático del modo guía hacía que nunca preguntara;
// decisión del usuario, 2026-10), y solo la app vacía sale sin más. Ni Safari ni la
// app instalada muestran el aviso de `beforeunload`, así que se usa una entrada
// de guarda debajo de la de la fase 1: el atrás cae en ella y sale el diálogo.
// Chrome salta las entradas puestas sin un gesto del usuario, así que la guarda
// se pone en un clic o al escribir (_ponerGuardaSalida), y solo con algo en curso.
let _guardaSalida = false;    // la entrada de abajo es la guarda
let _salidaElegida = false;   // se eligió «Salir»: no volver a ponerla, y una guarda más
                              // abajo (de una recarga) se atraviesa sin preguntar otra vez

function _riesgoSalida() {
  const grabando = document.body.classList.contains('grab-activa');
  const motivo = document.getElementById('motivoConsulta')?.value;
  const nombre = (document.getElementById('patientName')?.value ?? state.patient ?? '').trim();
  const enCurso = !!motivo || _hasAssessmentData();
  const sinGuardar = !nombre && enCurso;
  return grabando || enCurso ? { grabando, sinGuardar, guardada: enCurso && !sinGuardar } : null;
}

function _ponerGuardaSalida() {
  if (_enHub() || !_esMovil() || _salidaElegida || _historyDepth !== 0) return;
  const st = history.state;
  // De vuelta en la guarda (se quedó tras el diálogo): se repone la fase 1 encima
  if (st?.guarda) { history.pushState({ phase: state.currentPhase }, ''); return; }
  if (_guardaSalida || st?.phase === undefined || Object.keys(st).length !== 1) return;
  if (!_riesgoSalida()) return;
  history.replaceState({ guarda: true }, '');
  history.pushState({ phase: state.currentPhase }, '');
  _guardaSalida = true;
}
['click', 'input'].forEach(t => document.addEventListener(t, e => {
  // Los botones del propio diálogo deciden ellos qué hacer con el historial
  if (e.target instanceof Element && e.target.closest('#confirmBanner.salida-app')) return;
  _ponerGuardaSalida();
}));

function _avisarSalida() {
  const r = _riesgoSalida();
  if (!r) { _salirDeVerdad(); return; }
  const frases = [];
  if (r.grabando) frases.push('Se está grabando la consulta. Si sales, la grabación se detiene; lo grabado hasta ahora se conserva.');
  if (r.sinGuardar) frases.push('La valoración no está guardada porque no tiene nombre de paciente. Si sales, se pierde.');
  if (r.guardada) frases.push('La valoración queda guardada (24 h) y vuelve al abrir la app.');
  showConfirmBanner('¿Salir de la app?', frases.join('<br><br>'), 'Salir', _salirDeVerdad,
    { borra: false, cancelLabel: 'Seguir aquí', sinEntrada: true, clase: 'salida-app',
      onCancel: () => history.pushState({ phase: state.currentPhase }, '') });
}

// Desde la guarda, atrás sale de la página; en la app instalada no hay nada
// detrás y history.back() no hace nada: entonces lo hace el atrás del sistema
function _salirDeVerdad() {
  _salidaElegida = true;
  history.back();
  setTimeout(() => { if (history.state?.guarda) showToast('Para salir, vuelve a hacer Atrás.'); }, 400);
}

// `despues`: lo que debe ocurrir cuando la entrada ya no está (navegar, la acción
// de un diálogo); sin entrada, se ejecuta ya
function _modalSoltar(m, despues = null) {
  if (!m || _modal !== m) { despues?.(); return; }
  _modal = null;
  if (!m.empujada) { despues?.(); return; }
  if (despues) { _popIgnorar = true; _trasPop = despues; history.back(); return; }
  _modalLibre = true;
  queueMicrotask(() => {
    if (!_modalLibre) return;
    _modalLibre = false;
    _popIgnorar = true; history.back();
  });
}
let _razonOrigen = null;       // botón «Ampliar» que abrió el panel (para devolverle el foco)
let _razonHistorial = false;   // el sheet móvil empujó una entrada al historial
let _trasPop = null;          // a ejecutar tras ese history.back() (irACondicion)
let _popIgnorar = false;      // el próximo popstate es nuestro history.back() (razonamiento o compartir), no el usuario

function razonamientoInlineHTML(sis, q) {
  const r = q.razonamiento;
  if (!r) return '';
  const ampliar = r.detalle
    ? ` <button type="button" class="razon-ampliar" onclick="abrirRazonamiento(this,'${sis.id}','${q.id}')">Ampliar →</button>`
    : '';
  return `<details class="razon">
      <summary>ⓘ ¿Por qué?</summary>
      <div class="razon-cuerpo" data-ia-ctx="${attrIA(ctxCribado(state.region, q.text))}">
        <p><span class="razon-etq">Por qué</span> ${citasEnTexto(r.porque)}${iaParrafoHTML()}</p>
        <p><span class="razon-etq">Cuánto pesa</span> ${citasEnTexto(r.peso)}</p>
        ${anatomiaLineaHTML(q)}
        <div class="razon-pie">— ${citasHTML(r.fuentes)}${ampliar}</div>
      </div>
    </details>`;
}

// «Fisiología, paso a paso»: la cadena causal del mecanismo al síntoma, cada
// paso con su fuente leída; la metáfora es un extra divulgativo que va después
// y nunca sustituye a la cadena; `nota` dice lo que la fuente no explica.
function razonFisiologiaHTML(f) {
  if (!f) return '';
  return `<div class="razon-seccion razon-fisio"><div class="razon-etq">Fisiología, paso a paso</div>
      <ol class="razon-pasos">${f.pasos.map(p => `<li>${citasEnTexto(p)}</li>`).join('')}</ol>
      ${f.nota ? `<p class="razon-fisio-nota">${citasEnTexto(f.nota)}</p>` : ''}
      <div class="razon-ia-pie">${iaParrafoHTML()}</div>
      ${f.metafora ? `<p class="razon-metafora"><span aria-hidden="true">💡</span> ${f.metafora}</p>` : ''}
    </div>`;
}

// Una cita es un texto o { texto, url }: el enlace abre el artículo (PMC, DOI,
// NCBI Bookshelf) en otra pestaña; tests/unit.js comprueba que coincide con el
// `url` del registro data/referencias.js.
function razonCitaHTML(c) {
  if (typeof c === 'string') return `<li>${c}</li>`;
  return `<li>${c.texto} <a class="razon-enlace" href="${c.url}" target="_blank" rel="noopener noreferrer">Abrir ↗</a></li>`;
}

function _buscarPregunta(sisId, qId) {
  const sis = (SYSTEMIC_SCREENING[state.region]?.sistemas || []).find(s => s.id === sisId);
  const q = sis?.preguntas.find(p => p.id === qId);
  return q ? { sis, q } : null;
}

// Secciones del panel para un `razonamiento` del cribado (de una pregunta o de
// una bandera); `x` lleva el `anatomia` (pregunta) o nada (bandera).
function razonCribadoPanelHTML(r, x = {}) {
  const parrafos = r.detalle ? r.detalle.split('\n\n').map(p => `<p>${citasEnTexto(p)}${iaParrafoHTML()}</p>`).join('') : '';
  return `
    <div class="razon-seccion"><div class="razon-etq">Por qué</div><p>${citasEnTexto(r.porque)}${iaParrafoHTML()}</p></div>
    <div class="razon-seccion"><div class="razon-etq">Cuánto pesa</div><p>${citasEnTexto(r.peso)}</p></div>
    ${razonFisiologiaHTML(r.fisiologia)}
    ${parrafos ? `<div class="razon-seccion"><div class="razon-etq">En detalle</div>${parrafos}</div>` : ''}
    ${anatomiaPanelHTML(x)}
    <div class="razon-seccion razon-fuentes"><div class="razon-etq">Fuentes</div>
      <ul>${(r.citas || r.fuentes).map(razonCitaHTML).join('')}</ul></div>`;
}

function abrirRazonamiento(btn, sisId, qId) {
  const hit = _buscarPregunta(sisId, qId);
  const r = hit?.q.razonamiento;
  if (!r || !r.detalle) return;
  abrirPanelRazon({
    btn, kicker: '¿Por qué esta pregunta?', titulo: hit.q.text,
    ia: ctxCribado(state.region, hit.q.text),
    html: razonCribadoPanelHTML(r, hit.q),
  });
}

// ─── RAZONAMIENTO DE LAS BANDERAS (fase 2) ───────────────────
// Una bandera es un texto o { texto, regiones?, pregunta?, fase1?, razonamiento? }
// (docs/razonamiento-banderas.md). Con `pregunta` (id o lista de ids del mismo
// sistema), su «¿Por qué?» es el de esa pregunta: no se escribe dos veces. Con
// `razonamiento` propio (misma forma que el de una pregunta), el suyo. `fase1`
// (br1–br4) solo pinta una etiqueta: se pregunta en las banderas de la fase 1.
// Solo se enlaza una pregunta visible en la región (`sis` ya filtrado).
function textoBandera(f) { return typeof f === 'string' ? f : f.texto; }

function preguntasDeBandera(sis, f) {
  if (typeof f === 'string' || !f.pregunta) return [];
  const ids = [].concat(f.pregunta);
  return sis.preguntas.filter(q => ids.includes(q.id) && q.razonamiento);
}

// Dos niveles, como las preguntas: el ⓘ despliega bajo la bandera «Por qué» y
// «Cuánto pesa» (los de la pregunta enlazada, o los suyos); «Ampliar →» abre
// el panel con todo. Un botón y no un <details>, para que el ⓘ siga al final
// del texto y la lista no crezca una línea por bandera.
function banderaHTML(sis, f, tipo, i) {
  const dot = tipo === 'rojas' ? 'flag-dot-red' : 'flag-dot-yellow';
  const fase1 = typeof f !== 'string' && f.fase1
    ? ` <span class="flag-fase1" title="También se pregunta en las banderas rojas de la fase 1">· fase 1</span>` : '';
  const cuerpo = razonBanderaInlineHTML(sis, f, tipo, i);
  const porque = cuerpo
    ? ` <button type="button" class="flag-porque" aria-expanded="false" aria-label="¿Por qué esta bandera?" onclick="toggleRazonBandera(this)">ⓘ</button>` : '';
  return `<div class="flag-item"><span class="${dot}">●</span><div class="flag-cuerpo"><span class="flag-texto">${textoBandera(f)}${fase1}${porque}</span>${cuerpo}</div></div>`;
}

// Nivel 1 del «¿Por qué?» de una bandera, o '' si no tiene. Con varias
// preguntas enlazadas, cada «Por qué» lleva delante su pregunta.
function razonBanderaInlineHTML(sis, f, tipo, i) {
  if (typeof f === 'string') return '';
  const fuentes = f.razonamiento ? [{ r: f.razonamiento, x: f }] : preguntasDeBandera(sis, f).map(q => ({ r: q.razonamiento, x: q }));
  if (!fuentes.length) return '';
  const varias = fuentes.length > 1;
  const ampliar = fuentes.some(({ r }) => r.detalle || r.fisiologia)
    ? ` <button type="button" class="razon-ampliar" onclick="abrirRazonBandera(this,'${sis.id}','${tipo}',${i})">Ampliar →</button>` : '';
  const partes = fuentes.map(({ r, x }) => `${varias ? `<p class="razon-bandera-q"><span class="razon-etq">Se pregunta así</span> ${x.text}</p>` : ''}
        <p><span class="razon-etq">Por qué</span> ${citasEnTexto(r.porque)}${iaParrafoHTML()}</p>
        <p><span class="razon-etq">Cuánto pesa</span> ${citasEnTexto(r.peso)}</p>
        ${anatomiaLineaHTML(x)}`).join('');
  const citas = [...new Set(fuentes.flatMap(({ r }) => r.fuentes))];
  return `<div class="razon razon-cuerpo razon-bandera" hidden data-ia-ctx="${attrIA(ctxCribado(state.region, textoBandera(f)))}">
        ${partes}
        <div class="razon-pie">— ${citasHTML(citas)}${ampliar}</div>
      </div>`;
}

function toggleRazonBandera(btn) {
  const cuerpo = btn.closest('.flag-item').querySelector('.razon-bandera');
  const abrir = cuerpo.hidden;
  cuerpo.hidden = !abrir;
  btn.setAttribute('aria-expanded', String(abrir));
}

// Contenido del panel de una bandera, o null si no tiene «¿Por qué?».
function razonBanderaHTML(sis, f) {
  if (typeof f === 'string') return null;
  if (f.razonamiento) return razonCribadoPanelHTML(f.razonamiento, f);
  const qs = preguntasDeBandera(sis, f);
  if (!qs.length) return null;
  return qs.map(q => `<div class="razon-seccion razon-bandera-pregunta"><div class="razon-etq">Se pregunta así</div><p>${q.text}</p></div>
    ${razonCribadoPanelHTML(q.razonamiento, q)}`).join('');
}

function abrirRazonBandera(btn, sisId, tipo, i) {
  const sis = sistemasActivos().find(s => s.id === sisId);
  const f = sis?.[tipo === 'rojas' ? 'banderasRojas' : 'banderasAmarillas'][i];
  const html = f && razonBanderaHTML(sis, f);
  if (!html) return;
  abrirPanelRazon({
    btn, kicker: tipo === 'rojas' ? '¿Por qué esta bandera roja?' : '¿Por qué esta bandera amarilla?',
    titulo: textoBandera(f), ia: ctxCribado(state.region, textoBandera(f)), html,
  });
}

// Panel del razonamiento, común a la fase 2 (preguntas de cribado) y a la
// 4b (tests, phase4b.js): lateral sin velo en escritorio, bottom sheet con
// velo en móvil. Si ya está abierto, solo cambia el contenido.
// `ia`: contexto para «Ampliar con IA» (ampliar-ia.js); sin él, no se ofrece.
function abrirPanelRazon({ btn, kicker, titulo, html, ia }) {
  const panel = document.getElementById('razonPanel');
  const yaAbierto = panel.classList.contains('open');
  panel.querySelector('.razon-kicker').textContent = kicker;
  document.getElementById('razonPregunta').textContent = titulo;
  const contenido = document.getElementById('razonContenido');
  contenido.innerHTML = html;
  if (ia) contenido.dataset.iaCtx = ia; else delete contenido.dataset.iaCtx;
  document.getElementById('razonContenido').scrollTop = 0;
  _razonOrigen = btn || null;
  if (!yaAbierto) {
    const movil = _esMovil();
    panel.classList.add('open');
    panel.setAttribute('aria-hidden', 'false');
    panel.setAttribute('aria-modal', movil ? 'true' : 'false');
    document.body.classList.add('razon-abierto');
    if (movil) {
      document.getElementById('razonScrim').classList.add('open');
      lockBodyScroll();
      window.parent.postMessage({ type: 'PHYSIQ_WIDGET_HIDE' }, '*');
      // El botón atrás del móvil cierra el sheet en vez de cambiar de fase.
      _empujarEntrada({ phase: state.currentPhase, razon: true });
      _razonHistorial = true;
    }
  }
  // En móvil la ✕ está oculta (no admite foco): el foco va al propio panel.
  (_esMovil() ? panel : document.getElementById('razonCerrar')).focus({ preventScroll: true });
}

// `desdeHistorial`: lo llama el popstate del botón atrás (la entrada ya salió
// del historial). `sinHistorial`: cierre forzado (el hub nos oculta, cambio de
// fase o de región) sin tocar el historial.
function cerrarRazonamiento({ desdeHistorial = false, sinHistorial = false } = {}) {
  const panel = document.getElementById('razonPanel');
  if (!panel || !panel.classList.contains('open')) return;
  const scrim = document.getElementById('razonScrim');
  const eraModal = scrim.classList.contains('open');
  panel.classList.remove('open');
  panel.setAttribute('aria-hidden', 'true');
  panel.style.transform = ''; panel.style.transition = '';
  scrim.classList.remove('open');
  document.body.classList.remove('razon-abierto');
  if (eraModal) { unlockBodyScroll(); window.parent.postMessage({ type: 'PHYSIQ_WIDGET_SHOW' }, '*'); }
  if (_razonHistorial) {
    _razonHistorial = false;
    if (!desdeHistorial && !sinHistorial) { _popIgnorar = true; history.back(); }
  }
  if (_razonOrigen && document.contains(_razonOrigen) && !sinHistorial) _razonOrigen.focus({ preventScroll: true });
  _razonOrigen = null;
}

document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && document.getElementById('razonPanel')?.classList.contains('open')) cerrarRazonamiento();
});

// Evaluates one system's criterioCompuesto (if it has one) and (re)renders
// its banner. Uses querySelectorAll rather than getElementById for the
// banner container: buildSistemaHTML's output is inserted twice (desktop
// tab panel + mobile accordion, see buildSistemicoQuestions), so both
// markup copies carry the same id and only querySelectorAll reaches both —
// getElementById would silently only ever touch whichever copy comes first
// in the DOM.
function evaluarCriterioCompuesto(sis) {
  const criterio = sis.criterioCompuesto;
  if (!criterio) return;
  const contenedores = document.querySelectorAll(`#criterioCompuesto_${sis.id}`);
  if (!contenedores.length) return;

  const edad = state.edadPaciente;
  const edadConocida = edad !== null && edad !== undefined && !isNaN(edad);
  const cumpleFiltro = edadConocida && edad < criterio.filtro.edadMax && state.cronologia === criterio.filtro.evolucion;
  const positivas = criterio.ids.filter(id => state.sistemicoAnswers[id] === 'SI').length;
  const cumpleCriterio = cumpleFiltro && positivas >= criterio.minPositivas;

  let html = '';
  if (cumpleCriterio) {
    html = `<div class="alert alert-warning">
        <span class="alert-icon">⚠️</span>
        <div><strong>${criterio.etiqueta}</strong> (${positivas}/${criterio.ids.length})
          <div style="font-size:0.82rem; color:var(--text2); margin-top:4px;">${criterio.nota}</div>
        </div>
      </div>`;
  } else if (!edadConocida) {
    html = `<div class="criterio-compuesto-hint">Indique la edad del paciente en la Fase 1 para poder aplicar este criterio.</div>`;
  } else if (cumpleFiltro) {
    // Modo guía: con preguntas del criterio sin responder, «no se cumple» aún no se sabe
    const sinResp = criterio.ids.filter(id => !['SI', 'NO'].includes(state.sistemicoAnswers[id])).length;
    if (sinResp && positivas + sinResp >= criterio.minPositivas) {
      html = `<div class="criterio-compuesto-hint">${criterio.etiqueta}: ${sinResp} de sus ${criterio.ids.length} preguntas sin responder; con ${positivas} positiva${positivas === 1 ? '' : 's'} aún no se puede aplicar.</div>`;
    }
  }
  contenedores.forEach(c => { c.innerHTML = html; });
}

// Re-evaluates every criterioCompuesto in the current region — called after
// building the panels (buildSistemicoQuestions) and after restoring a saved
// session (_restoreSessionDOM), where sistemicoAnswers/edadPaciente only
// reach their real values after the panels already exist.
function evaluarCriteriosCompuestos(regionId) {
  const data = SYSTEMIC_SCREENING[regionId];
  if (!data) return;
  data.sistemas.forEach(sis => { if (sis.criterioCompuesto) evaluarCriterioCompuesto(sis); });
}

function updateEdadPaciente(value) {
  const edad = value === '' ? null : parseInt(value, 10);
  state.edadPaciente = (edad === null || isNaN(edad)) ? null : edad;
  evaluarCriteriosCompuestos(state.region);
  _pintarHMBloques();   // el corte de Beighton depende de la edad
  _pintarDsResultado();  // y el de la prueba de bipedestación también
  _pintarOPBloques();   // y la regla de la sospecha de osteoporosis (50 años)
  saveSession();
}

// IMC is derived from talla/peso, never persisted in state — storing it
// separately would risk it going stale whenever either input is edited.
function calcImc(peso, talla) {
  if (!peso || !talla) return null;
  const m = talla / 100;
  return peso / (m * m);
}

// Rough resting-adult reference ranges, for visual flagging only (none of
// this feeds an algorithm) — below redLo or above redHi is red (alert),
// within greenLo..greenHi is green (normal), the two bands in between are
// orange (caution). loLabel/hiLabel name the out-of-range direction shown
// under the field (same label for the orange and red case — severity is
// already carried by color, not by wording).
const VITAL_BANDS = {
  fc:   { redLo: 50, greenLo: 60, greenHi: 100, redHi: 120, loLabel: 'Bradicardia',  hiLabel: 'Taquicardia' },
  fr:   { redLo: 8,  greenLo: 12, greenHi: 20,  redHi: 24,  loLabel: 'Bradipnea',    hiLabel: 'Taquipnea' },
  spo2: { redLo: 90, greenLo: 95, greenHi: 100, redHi: 100, loLabel: 'Hipoxemia' },
  tas:  { redLo: 70, greenLo: 90, greenHi: 139, redHi: 180, loLabel: 'Hipotensión',  hiLabel: 'Hipertensión' },
  tad:  { redLo: 40, greenLo: 60, greenHi: 89,  redHi: 110, loLabel: 'Hipotensión',  hiLabel: 'Hipertensión' },
};
const VITAL_INPUT_IDS = { fc: 'vitalFc', fr: 'vitalFr', spo2: 'vitalSpo2', tas: 'vitalTas', tad: 'vitalTad' };
const VITAL_FLAG_IDS = { fc: 'flagFc', fr: 'flagFr', spo2: 'flagSpo2', tas: 'flagTas', tad: 'flagTad', imc: 'flagImc' };

function bandCategory(value, bands) {
  if (value < bands.redLo) return { cls: 'vital-red', label: bands.loLabel };
  if (value > bands.redHi) return { cls: 'vital-red', label: bands.hiLabel };
  if (value < bands.greenLo) return { cls: 'vital-orange', label: bands.loLabel };
  if (value > bands.greenHi) return { cls: 'vital-orange', label: bands.hiLabel };
  return { cls: 'vital-green', label: null };
}

// IMC gets its own categorizer rather than VITAL_BANDS: sobrepeso and
// obesidad are different WHO categories, not "mild vs severe" of the same
// one, so a single hiLabel (as the other fields use) can't name both.
function imcCategory(imc) {
  if (imc < 18.5) return { cls: 'vital-orange', label: 'Bajo peso' };
  if (imc <= 24.9) return { cls: 'vital-green', label: null };
  if (imc <= 29.9) return { cls: 'vital-orange', label: 'Sobrepeso' };
  return { cls: 'vital-red', label: 'Obesidad' };
}

function applyVitalColor(el, flagEl, category) {
  if (el) el.classList.remove('vital-green', 'vital-orange', 'vital-red');
  if (flagEl) { flagEl.textContent = ''; flagEl.classList.remove('vital-orange', 'vital-red'); }
  if (!category) return;
  if (el) el.classList.add(category.cls);
  if (flagEl && category.label) { flagEl.textContent = category.label; flagEl.classList.add(category.cls === 'vital-red' ? 'vital-red' : 'vital-orange'); }
}

// Live numeric value only — no color/flag here (see updateImcColor), so
// typing talla/peso digit by digit doesn't flash the IMC field through
// unrelated categories before landing on the real value.
function updateImcDisplay() {
  const el = document.getElementById('imcCalculado');
  if (!el) return;
  const imc = calcImc(state.antropometria.peso, state.antropometria.talla);
  el.value = imc !== null ? imc.toFixed(1) : '';
}

function updateImcColor() {
  const el = document.getElementById('imcCalculado');
  if (!el) return;
  const imc = calcImc(state.antropometria.peso, state.antropometria.talla);
  applyVitalColor(el, document.getElementById('flagImc'), imc !== null ? imcCategory(imc) : null);
}

// Shared handler for the optional Fase 1 vitals/anthropometry fields
// (signosVitales: fc/fr/spo2/tas/tad, antropometria: talla/peso) — none of
// them drive any current algorithm, so a single generic setter avoids
// repeating updateEdadPaciente's body seven times over. Fires on every
// keystroke (oninput), so it only writes state/IMC's live number — see
// updateVitalColor for the color/flag, deferred to blur.
function updateVital(group, field, value) {
  const num = value === '' ? null : parseFloat(value);
  const val = (num === null || isNaN(num)) ? null : num;
  state[group][field] = val;
  if (group === 'antropometria') updateImcDisplay();
  saveSession();
}

// Color/flag for a vitals field, wired to onblur rather than oninput: a
// value like "140" typed digit by digit would otherwise flash through
// "1" and "14" (each landing in some band) before the real value lands,
// flickering the color and — worse — the flag's height, which shifts every
// card below it. Waiting for blur shows the category once, when the
// clinician has actually finished entering the value.
function updateVitalColor(group, field) {
  if (group === 'antropometria') { updateImcColor(); return; }
  // La tensión del embarazo se lee con los umbrales de NICE NG201 (decisión 5)
  if (field === 'tas' || field === 'tad') { _pintarEMTA(); updateSistemicoAlert(); }
  const bands = VITAL_BANDS[field];
  if (!bands) return;
  const val = state[group][field];
  const el = document.getElementById(VITAL_INPUT_IDS[field]);
  const flagEl = document.getElementById(VITAL_FLAG_IDS[field]);
  applyVitalColor(el, flagEl, val !== null ? bandCategory(val, bands) : null);
}

function activeSistemaTab(sisId, sistemas) {
  sistemas.forEach(s => {
    const tab = document.getElementById(`tab_${s.id}`);
    const panel = document.getElementById(`panel_${s.id}`);
    if (tab) tab.classList.toggle('active', s.id === sisId);
    if (panel) panel.classList.toggle('active', s.id === sisId);
  });
}

let _activeSisId = null;

function toggleAccordionRow(sisId, sisIdsStr) {
  const sisIds = sisIdsStr.split(',');
  const clickedRow = document.getElementById(`acc_${sisId}`);
  const isOpen = clickedRow.classList.contains('open');

  if (isOpen) {
    const header = clickedRow.querySelector('.sistema-accordion-header');
    const navbarH = window.innerWidth <= 768 ? 94 : 60;
    const headerTop = header.getBoundingClientRect().top;
    if (headerTop < navbarH) {
      const top = headerTop + window.scrollY - navbarH - 8;
      window.scrollTo({ top, behavior: 'smooth' });
    }
    setTimeout(() => {
      clickedRow.classList.remove('open');
      teardownSisObserver();
    }, 200);
  } else {
    // Close all others
    sisIds.forEach(id => {
      const row = document.getElementById(`acc_${id}`);
      if (row && row !== clickedRow) row.classList.remove('open');
    });
    teardownSisObserver();
    clickedRow.classList.add('open');
    setupSisObserver(sisId, clickedRow);
  }
}

function setupSisObserver(sisId, row) {
  _activeSisId = sisId;
  const header = row.querySelector('.sistema-accordion-header');
  const icon = header.querySelector('.sistema-accordion-icon')?.textContent || '📋';
  const name = header.querySelector('.sistema-accordion-name')?.textContent || '';

  document.getElementById('sisBannerIcon').textContent = icon;
  document.getElementById('sisBannerName').textContent = name;
  _actualizarBandas();
}

function teardownSisObserver() {
  _activeSisId = null;
  const banner = document.getElementById('sisContextBanner');
  if (banner) banner.classList.remove('visible');
}

// ─── Bandas de contexto (sistema abierto en la fase 2, formulario previo en 1 y 2) ──
// Una banda se ve mientras la cabecera de su bloque ha pasado por debajo de ella
// y el bloque aún ocupa la pantalla bajo la banda: así desaparece al dejar atrás
// el bloque, y el formulario regional y un sistema abierto nunca muestran dos a la vez.
function _bandaDebeVerse(banda, cabecera, bloque) {
  const top = parseFloat(getComputedStyle(banda).top) || 0;
  const alto = banda.offsetHeight || 40;
  return cabecera.getBoundingClientRect().bottom < top && bloque.getBoundingClientRect().bottom > top + alto;
}

function _formularioAbierto() {
  return document.querySelector('.phase-container.active .fp-details[open]');
}

export function _actualizarBandas() {
  const sis = document.getElementById('sisContextBanner');
  const fp = document.getElementById('fpContextBanner');
  let verSis = false;
  if (sis && _activeSisId && state.currentPhase === 2) {
    const row = document.getElementById(`acc_${_activeSisId}`);
    const header = row?.querySelector('.sistema-accordion-header');
    verSis = !!(header && row.classList.contains('open') && _bandaDebeVerse(sis, header, row));
  }
  sis?.classList.toggle('visible', verSis);
  _bandaIrritabilidad(verSis);
  if (!fp) return;
  const det = verSis ? null : _formularioAbierto();
  const verFp = !!(det && _bandaDebeVerse(fp, det.querySelector('summary'), det));
  if (verFp) {
    const nombre = det.querySelector('.fp-summary-titulo')?.textContent.replace(/^Formulario del paciente\s*·\s*/, '') || '';
    const cont = det.querySelector('.fp-contador')?.textContent || '';
    const elN = document.getElementById('fpBannerName');
    const elC = document.getElementById('fpBannerCont');
    if (elN.textContent !== `Formulario del paciente · ${nombre}`) elN.textContent = `Formulario del paciente · ${nombre}`;
    if (elC.textContent !== cont) elC.textContent = cont;
  }
  fp.classList.toggle('visible', verFp);
}

// Banda de irritabilidad (fase 3; usuario, 2026-11): el nivel calculado y lo que
// falta, en una línea, mientras la matriz está en pantalla y el recuadro completo
// (#irritabilidadResumen, debajo de la matriz) no se ve. Con el nivel elegido
// directamente (modo breve) no sale: la matriz no se usa.
function _bandaIrritabilidad(otraVisible) {
  const banda = document.getElementById('irrContextBanner');
  if (!banda) return;
  let ver = false, abajo = true;
  if (!otraVisible && state.currentPhase === 3 && !state.irritabilidadDirecta) {
    const matriz = [document.getElementById('irritabTarjetas'), document.getElementById('irritabTabla')].find(el => el?.offsetHeight > 0);
    const resumen = document.getElementById('irritabilidadResumen');
    if (matriz && resumen) {
      const arriba = (parseFloat(getComputedStyle(banda).top) || 0) + 44;
      const m = matriz.getBoundingClientRect(), r = resumen.getBoundingClientRect();
      const matrizEnPantalla = m.bottom > arriba + 24 && m.top < window.innerHeight - 48;
      const resumenVisible = r.top < window.innerHeight && r.bottom > arriba;
      ver = matrizEnPantalla && !resumenVisible;
      abajo = r.top >= window.innerHeight;
    }
  }
  if (ver) {
    const b = bandaIrritabilidad(state.irritabilidad);
    const pon = (id, txt) => { const el = document.getElementById(id); if (el.textContent !== txt) el.textContent = txt; };
    pon('irrBannerIcon', b.emoji); pon('irrBannerName', b.nivel); pon('irrBannerCont', b.detalle);
    pon('irrBannerDir', abajo ? '↓ ver' : '↑ volver');
  }
  banda.classList.toggle('visible', ver);
}
function irAResumenIrritabilidad() {
  document.getElementById('irritabilidadResumen')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

// Flag como propiedad de la función (no `let`): goToPhase la llama y podría
// ejecutarse antes de que el módulo llegue a esta línea.
function _programarBandas() {
  if (_programarBandas.pendiente) return;
  _programarBandas.pendiente = true;
  requestAnimationFrame(() => { _programarBandas.pendiente = false; _actualizarBandas(); });
}
window.addEventListener('scroll', _programarBandas, { passive: true });
window.addEventListener('resize', _programarBandas);
// `toggle` no burbujea: se escucha en captura para abrir o cerrar el formulario
document.addEventListener('toggle', e => { if (e.target.classList?.contains('fp-details')) _programarBandas(); }, true);

function scrollToFormularioPrevio() {
  const det = _formularioAbierto();
  const banda = document.getElementById('fpContextBanner');
  if (!det || !banda) return;
  const navbarH = parseFloat(getComputedStyle(banda).top) || 0;
  const top = det.getBoundingClientRect().top + window.scrollY - navbarH - 8;
  window.scrollTo({ top, behavior: 'smooth' });
}

function restoreSisObserver() {
  // Find any open accordion row and restore its observer
  const openRow = document.querySelector('.sistema-accordion-row.open');
  if (!openRow) return;
  const sisId = openRow.id.replace('acc_', '');
  setupSisObserver(sisId, openRow);
}

function scrollToActiveSisHeader() {
  if (!_activeSisId) return;
  const row = document.getElementById(`acc_${_activeSisId}`);
  if (!row) return;
  const header = row.querySelector('.sistema-accordion-header');
  const navbarH = window.innerWidth <= 768 ? 94 : 60;
  const top = header.getBoundingClientRect().top + window.scrollY - navbarH - 8;
  window.scrollTo({ top, behavior: 'smooth' });
}

function toggleImpact(toggleEl) {
  const body = toggleEl.nextElementSibling;
  if (!body) return;
  const isOpen = body.classList.contains('open');
  body.classList.toggle('open', !isOpen);
  toggleEl.classList.toggle('open', !isOpen);
}

// Cada pregunta se pinta dos veces con el mismo id (acordeón móvil y panel de
// escritorio): botón marcado y clase answered-si/no en las dos copias, o el
// mensaje de urgencia o derivación solo aparecía en la copia oculta.
function _marcarRespuestaSist(id, value) {
  document.querySelectorAll(`[id="sq2_${id}"]`).forEach(row => {
    row.querySelectorAll('.sq-btn').forEach(b => {
      const m = (b.getAttribute('onclick') || '').match(/'(SI|NO)'/);
      if (m) b.classList.toggle('selected', m[1] === value);
    });
    row.classList.toggle('answered-si', value === 'SI');
    row.classList.toggle('answered-no', value === 'NO');
  });
}

function selectSistQ(btn, id, value, isAlerta, sisId) {
  const derivabaVascular = !!reglaVascular(state.hipermovilidad, state.sistemicoAnswers)?.derivar;
  state.sistemicoAnswers[id] = value;
  _marcarRespuestaSist(id, value);
  // Un SÍ contradice un embudo en NO: el sistema pasa a tener hallazgos
  if (value === 'SI' && state.sistemicoBreve[sisId] === 'NO') state.sistemicoBreve[sisId] = 'SI';


  // Update tab and accordion alert indicators for this system
  const tab = document.getElementById(`tab_${sisId}`);
  const accRow = document.getElementById(`acc_${sisId}`);
  const sis = sistemasActivos().find(s => s.id === sisId);
  if (sis) {
    const hasAlert = sis.preguntas.some(q => state.sistemicoAnswers[q.id] === 'SI');
    if (tab) tab.classList.toggle('has-alert', hasAlert);
    if (accRow) accRow.classList.toggle('has-alert', hasAlert);
    if (sis.criterioCompuesto) evaluarCriterioCompuesto(sis);
    if (sis.soloHipermovilidad) _pintarHMVascular();
    _pintarEmbudo(sisId);
  }

  // Fase P: cumplir o dejar de cumplir la regla de sospecha vascular cambia si
  // se ven las urgencias arteriales (urgenciasVisibles); una ya marcada SÍ
  // sigue a la vista. Solo al responder una de sospecha: contestar NO a una
  // urgencia no la quita de debajo del dedo.
  if (derivabaVascular !== !!reglaVascular(state.hipermovilidad, state.sistemicoAnswers)?.derivar) _repintarCribado();
  updateSistemicoAlert();
  const q = SYSTEMIC_SCREENING[state.region]?.sistemas.flatMap(x => x.preguntas).find(x => x.id === id);
  if (q?.urgencia && value === 'SI') showToast(`🚨 ${q.urgencia}`, 'warning');
  else if (q?.derivacion && value === 'SI') showToast(`🩺 ${q.derivacion}`, 'warning');
  saveSession();
}

// Embudo del modo breve (ver buildSistemaHTML). NO solo se admite si el
// sistema no tiene ninguna respuesta SÍ: «sin hallazgos» no puede convivir
// con un hallazgo marcado.
function selectEmbudo(sisId, value) {
  const sis = sistemasActivos().find(s => s.id === sisId);
  if (!sis) return;
  if (value === 'NO' && sis.preguntas.some(q => state.sistemicoAnswers[q.id] === 'SI')) {
    showToast('Este sistema tiene respuestas SÍ: cámbielas a NO antes de marcarlo sin hallazgos', 'warning');
    return;
  }
  state.sistemicoBreve[sisId] = value;
  _pintarEmbudo(sisId);
  saveSession();
}

// Refleja el embudo de un sistema en sus dos copias (panel de escritorio y
// acordeón móvil) y en su pestaña. Las preguntas quedan a la vista si el
// embudo es SÍ o si alguna no urgente ya se respondió SÍ (nunca se esconde
// un hallazgo).
function _pintarEmbudo(sisId) {
  const sis = sistemasActivos().find(s => s.id === sisId);
  if (!sis) return;
  const v = state.sistemicoBreve[sisId];
  const abierto = sis.soloHipermovilidad || sis.soloDisautonomia || sis.soloLupus || sis.soloMastocitos || sis.soloOsteoporosis || sis.soloEmbarazo || sis.soloAnticoagulado || sis.soloParkinson || sis.soloOncologico || v === 'SI' || sis.preguntas.some(q => !q.urgencia && state.sistemicoAnswers[q.id] === 'SI');
  document.querySelectorAll(`[data-embudo="${sisId}"] .sq-btn`).forEach(b => {
    b.classList.toggle('selected', !!v && b.classList.contains(v === 'SI' ? 'si' : 'no'));
  });
  document.querySelectorAll(`[data-sis-body="${sisId}"]`).forEach(el => el.classList.toggle('embudo-si', abierto));
  document.getElementById(`tab_${sisId}`)?.classList.toggle('embudo-no', v === 'NO');
  document.getElementById(`acc_${sisId}`)?.classList.toggle('embudo-no', v === 'NO');
}

// Recuadro «URGENCIAS HOY» de la región (SYSTEMIC_SCREENING[region].urgencia,
// literal de la tarjeta de guía de consulta), arriba del cribado. Abierto por
// defecto: lo primero que se ve al elegir la región.
function renderUrgenciaRegion(data) {
  const el = document.getElementById('urgenciaRegion');
  if (!el) return;
  const u = data?.urgencia;
  el.innerHTML = u ? `<details class="urgencia-box" open>
      <summary>🚨 ${u.titulo}</summary>
      ${u.lineas.map(l => `<p>${l}</p>`).join('')}
    </details>` : '';
}

// Preguntas del cribado con `urgencia` respondidas SÍ en la región actual.
function getUrgenciasActivas() {
  return [...sistemasActivos().flatMap(sis => sis.preguntas)
    .filter(q => q.urgencia && state.sistemicoAnswers[q.id] === 'SI')
    .map(q => q.urgencia),
  // La tensión de 160/110 o más en el embarazo sale de la tarjeta y de las
  // constantes de la fase 1 (docs/embarazo-posparto.md, decisión 5)
  ...urgenciasEM(state.embarazo, state.signosVitales)];
}

// Preguntas del cribado con `derivacion` (derivación médica no urgente, p. ej.
// el quiste de Tarlov, l_u5) respondidas SÍ. Van con las del árbol CIF en
// getDerivacionesMedicas(): payload `dv`, fase 5, 📋 Notas y 📄 Informe.
function getDerivacionesCribado() {
  return sistemasActivos().flatMap(sis => sis.preguntas)
    .filter(q => q.derivacion && state.sistemicoAnswers[q.id] === 'SI')
    .map(q => q.derivacion);
}

// Todas las derivaciones médicas no urgentes: primero las del cribado.
function getDerivacionesMedicas() {
  // La de los corticoides sin protección ósea sale de la tarjeta de la
  // osteoporosis, no de una pregunta (docs/osteoporosis.md, decisión 5).
  return [...getDerivacionesCribado(), ...derivacionesOP(state.osteoporosis), ...derivacionesEM(state.embarazo, state.signosVitales),
    ...getDerivacionesArbol()];
}

function updateSistemicoAlert() {
  const alertDiv = document.getElementById('sistemicoAlert');
  const hasPositive = _respuestasActivas().some(([, v]) => v === 'SI');
  state.sistemicoAlerta = hasPositive;
  const urgencias = getUrgenciasActivas();
  // Una urgencia nunca lleva el mensaje de «watchful waiting»: aviso propio, arriba.
  const urgHtml = urgencias.length ? `<div class="alert alert-danger urgencia-alert">
      <span class="alert-icon">🚨</span>
      <div><strong>Derivación urgente hoy.</strong> No continuar con la valoración mecánica.
        ${urgencias.map(u => `<div>· ${u}</div>`).join('')}</div>
    </div>` : '';
  const derivaciones = getDerivacionesCribado();
  const derivHtml = derivaciones.length ? `<div class="alert alert-danger">
      <span class="alert-icon">🩺</span>
      <div><strong>Derivación médica.</strong> No es urgente: puede continuar con la valoración.
        ${derivaciones.map(m => `<div>· ${m}</div>`).join('')}</div>
    </div>` : '';
  // Si todos los SÍ son urgencias o derivaciones, sobra el aviso genérico
  // («no exige derivación automática»), que los contradiría.
  const soloUrgencias = (urgencias.length || derivaciones.length) && !_respuestasActivas()
    .some(([id, v]) => v === 'SI' && !sistemasActivos().some(s => s.preguntas.some(q => q.id === id && (q.urgencia || q.derivacion))));
  if (hasPositive && soloUrgencias) {
    alertDiv.style.display = 'block';
    alertDiv.innerHTML = urgHtml + derivHtml;
  } else if (hasPositive) {
    alertDiv.style.display = 'block';
    alertDiv.innerHTML = urgHtml + derivHtml + `<div class="alert alert-warning">
      <span class="alert-icon">⚠️</span>
      <div><strong>Respuesta afirmativa detectada.</strong> Evalúe en el contexto clínico completo. La presencia de una sola bandera sistémica no exige derivación automática (excepto emergencias claras). Considere un enfoque de "watchful waiting" y monitorice la evolución. Puede continuar con la evaluación mecánica.</div>
    </div>`;
  } else {
    alertDiv.style.display = 'none';
  }
}

// ─── PHASE 3 HELPERS ─────────────────────────────────────────


// Un segundo toque sobre el número marcado lo deja «no registrado» (null):
// el NRS es opcional y un 0 por defecto llegaba a los resúmenes como dato.
function selectNRS(btn, val) {
  const quitar = state.severidad === val;
  document.querySelectorAll('.nrs-btn').forEach(b => b.classList.remove('selected'));
  if (!quitar) btn.classList.add('selected');
  state.severidad = quitar ? null : val;
  const label = document.getElementById('nrsLabel');
  if (label) label.textContent = quitar ? '— Sin seleccionar —' : `${val}/10 — ${NRS_LABELS[val]}`;
  saveSession();
}

function initNRS() {
  document.querySelectorAll('.nrs-btn').forEach((btn, i) => {
    btn.classList.add(NRS_CLASSES[i < 5 ? i : i + 1] || NRS_CLASSES[10]);
  });
  // Assign correct nrs class based on data value
  document.querySelectorAll('.nrs-btn').forEach(btn => {
    const val = parseInt(btn.textContent.trim());
    if (!isNaN(val)) {
      btn.classList.add(`nrs-${val}`);
    }
  });
}

// Matriz de irritabilidad (decisiones 99–101 de docs/plan-tratamiento.md). Se
// pinta desde data/irritabilidad.js dos veces, tabla (escritorio) y tarjetas
// (móvil), con los mismos botones `data-key`/`data-valor`: elegir en una vista
// repinta las dos desde el estado. Sin preselección; un segundo toque en la
// opción marcada la vacía. El impacto en las actividades (gravedad) va en la
// tarjeta de severidad con los mismos botones.
const _btnIrritab = (clave, o) =>
  `<button type="button" class="irritab-btn" data-key="${clave}" data-valor="${o.valor}" onclick="selectIrritab(this)">${o.corto}</button>`;
// En dos grupos (decisión 124): lo que cuenta el paciente decide; el dolor con
// movimiento sale de la exploración y lo confirma o lo corrige.
function pintarMatrizIrritabilidad() {
  const grupos = gruposMatriz();
  const nota = `<p class="irritab-decide">${TEXTOS_IRRITABILIDAD.decideConfirma}</p>`;
  const tabla = document.getElementById('irritabTabla');
  if (tabla) tabla.innerHTML = `${nota}<table class="irritab-table"><thead><tr><th>Criterio</th><th>Seleccione nivel</th></tr></thead><tbody>${
    grupos.map(g => `<tr class="irritab-grupo"><th colspan="2">${g.nombre}</th></tr>${g.items.map(it => `<tr><td>${it.nombre}${it.ayuda ? `<div class="irritab-ayuda">${it.ayuda}</div>` : ''}</td><td><div class="irritab-select">${it.opciones.map(o => _btnIrritab(it.clave, o)).join('')}</div>${_detalleMovContenedor(it)}</td></tr>`).join('')}`).join('')
  }</tbody></table>`;
  const tarjetas = document.getElementById('irritabTarjetas');
  if (tarjetas) tarjetas.innerHTML = nota + grupos.map(g => `<div class="irritab-grupo-titulo">${g.nombre}</div>${g.items.map(it => `<div class="irritab-card"><div class="irritab-card-label">${it.nombre}</div>${it.ayuda ? `<div class="irritab-ayuda">${it.ayuda}</div>` : ''}<div class="irritab-card-btns${it.opciones.length > 3 ? ' irritab-card-btns-4' : ''}">${it.opciones.map(o => _btnIrritab(it.clave, o)).join('')}</div>${_detalleMovContenedor(it)}</div>`).join('')}`).join('');
  const impacto = document.getElementById('impactoActividades');
  if (impacto) impacto.innerHTML = `<div class="irritab-card-label">${ITEM_IMPACTO.nombre}</div><div class="irritab-card-btns">${ITEM_IMPACTO.opciones.map(o => _btnIrritab(ITEM_IMPACTO.clave, o)).join('')}</div>`;
  const pista = document.getElementById('irritabPistaBreve');
  if (pista) pista.textContent = TEXTOS_IRRITABILIDAD.pistaBreve;
  _pintarSeleccionIrritab();
}

function _pintarSeleccionIrritab() {
  document.querySelectorAll('.irritab-btn[data-key]').forEach(b => {
    b.classList.toggle('selected', (state.irritabilidad || {})[b.dataset.key] === b.dataset.valor);
  });
  _pintarDetalleMov();
}

// Detalle del dolor con movimiento (usuario, 2026-12; DETALLE_MOVIMIENTO): con
// «Antes FR», desde qué grado; con «Arco doloroso», de qué grado a qué grado y
// en qué fase (ida, vuelta o ambas). No cuenta para el nivel. Va en las dos
// vistas (tabla y tarjetas); escribir en una copia el valor a la otra.
const _detalleMovContenedor = it => it.clave === 'movimiento' ? '<div class="irritab-mov-detalle" data-mov-detalle hidden></div>' : '';
function _pintarDetalleMov() {
  const irr = state.irritabilidad || {};
  const campos = DETALLE_MOVIMIENTO.campos[irr.movimiento] || [];
  const conFase = DETALLE_MOVIMIENTO.conFase.includes(irr.movimiento);
  const d = irr.movDetalle || {};
  const nombre = { desde: campos.length > 1 ? 'Duele desde' : 'Empieza a doler en', hasta: 'Deja de doler en' };
  const html = !campos.length ? '' : `<div class="irritab-mov-grados">${campos.map(c => `<label class="irritab-mov-campo"><span>${nombre[c]}</span><span class="irritab-mov-num"><input type="number" inputmode="numeric" min="0" max="360" step="1" class="irritab-grados" data-campo="${c}" value="${d[c] ?? ''}" oninput="gradosMovimiento(this)" aria-label="${nombre[c]} (grados)">°</span></label>`).join('')}<span class="irritab-ayuda irritab-mov-opc">Opcional</span></div>${
    conFase ? `<div class="irritab-mov-fase"><span class="irritab-mov-fase-lbl">Fase</span><div class="irritab-mov-fase-btns" role="group" aria-label="Fase del movimiento">${DETALLE_MOVIMIENTO.fases.map(f => `<button type="button" class="irritab-btn${d.fase === f.valor ? ' selected' : ''}" data-fase="${f.valor}" aria-pressed="${d.fase === f.valor}" onclick="faseMovimiento(this)">${f.corto}</button>`).join('')}</div></div><div class="irritab-ayuda">${DETALLE_MOVIMIENTO.ayudaFase}</div>` : ''}`;
  document.querySelectorAll('[data-mov-detalle]').forEach(el => {
    // No repintar mientras se escribe en esta copia (se perdería el foco)
    if (el.contains(document.activeElement) && el.dataset.para === (irr.movimiento || '')) return;
    el.innerHTML = html; el.hidden = !html; el.dataset.para = irr.movimiento || '';
  });
}

function gradosMovimiento(input) {
  if (!state.irritabilidad) state.irritabilidad = matrizVacia();
  const d = state.irritabilidad.movDetalle = { ...(state.irritabilidad.movDetalle || {}) };
  d[input.dataset.campo] = input.value === '' ? '' : String(Math.round(Number(input.value)));
  document.querySelectorAll(`.irritab-grados[data-campo="${input.dataset.campo}"]`).forEach(x => { if (x !== input) x.value = input.value; });
  saveSession();
}

function faseMovimiento(btn) {
  if (!state.irritabilidad) state.irritabilidad = matrizVacia();
  const d = state.irritabilidad.movDetalle = { ...(state.irritabilidad.movDetalle || {}) };
  d.fase = d.fase === btn.dataset.fase ? '' : btn.dataset.fase;
  document.querySelectorAll('[data-fase]').forEach(b => { const on = d.fase === b.dataset.fase; b.classList.toggle('selected', on); b.setAttribute('aria-pressed', on); });
  saveSession();
}

function selectIrritab(btn) {
  const { key, valor } = btn.dataset;
  if (!state.irritabilidad) state.irritabilidad = matrizVacia();
  state.irritabilidad[key] = state.irritabilidad[key] === valor ? '' : valor;
  // Al cambiar la opción del movimiento, se queda solo el detalle que pide la nueva
  if (key === 'movimiento') {
    const d = detalleMovimiento(state.irritabilidad);
    if (Object.keys(d).length) state.irritabilidad.movDetalle = d; else delete state.irritabilidad.movDetalle;
  }
  // El impacto en las actividades es gravedad: no toca el nivel ni lo estimado
  if (key !== ITEM_IMPACTO.clave) _usarMatrizIrritabilidad();
  _pintarSeleccionIrritab();
  calcIrritabilidad();
  saveSession();
}

// Modo breve: nivel de irritabilidad elegido directamente, sin la matriz.
// Queda marcado (irritabilidadDirecta) para que el resumen diga «estimada»
// y la matriz salga como pendiente. Tocar la matriz lo deshace.
function selectIrritabDirecta(btn, nivel) {
  document.querySelectorAll('#irritabDirecta .option-btn').forEach(b => b.classList.toggle('selected', b === btn));
  state.irritabilidadNivel = nivel;
  state.irritabilidadDirecta = true;
  renderIrritabResumen(nivel);
  saveSession();
}

function _usarMatrizIrritabilidad() {
  state.irritabilidadDirecta = false;
  document.querySelectorAll('#irritabDirecta .option-btn').forEach(b => b.classList.remove('selected'));
}

// Nivel de la matriz con la misma regla que la fase 6 (lib/irritabilidad.js):
// el tiempo en calmarse marca el suelo y reposo + movimiento + tolerancia solo
// lo suben. Sin ninguna fila contestada, «no registrada» (null).
function calcIrritabilidad() {
  if (state.irritabilidadDirecta) { renderIrritabResumen(state.irritabilidadNivel); return; }
  const r = nivelMatriz(state.irritabilidad);
  state.irritabilidadNivel = r.nivel ? NOMBRE_NIVEL[r.nivel] : null;
  renderIrritabResumen(state.irritabilidadNivel, r);
}

// Textos con fuente (decisión 102): los dos modos de Maitland. Baja → «hasta
// el límite»; moderada y alta → «hasta el dolor»; alta añade la adaptación.
function renderIrritabResumen(nivel, matriz = null) {
  const div = document.getElementById('irritabilidadResumen');
  if (!div) return;
  const T = TEXTOS_IRRITABILIDAD;
  if (!nivel) {
    div.innerHTML = `<div class="alert alert-info"><span class="alert-icon">⚪</span><span>${citasEnTexto(T.noRegistrada)}</span></div>`;
    _programarBandas();
    return;
  }
  const { color, emoji } = { Baja: { color: 'var(--green)', emoji: '🟢' }, Moderada: { color: 'var(--orange)', emoji: '🟠' }, Alta: { color: 'var(--red)', emoji: '🔴' } }[nivel] || { color: 'var(--green)', emoji: '🟢' };
  const textos = [nivel === 'Baja' ? T.hastaLimite : T.hastaDolor];
  if (nivel === 'Alta') textos.push(T.alta);
  const falta = !state.irritabilidadDirecta && matriz?.incompleta ? (matriz.sinCalma ? T.sinCalma : matriz.soloExploracion ? T.pendienteExploracion : T.incompleta) : '';
  const reposo = !state.irritabilidadDirecta && avisoReposo(state.irritabilidad) ? T.reposoPresente : '';
  div.innerHTML = `<div class="alert alert-info" style="border-color:${color}33; background:${color}11;">
    <span class="alert-icon">${emoji}</span>
    <span ${atributosIA(ctxIrritabilidad(state.region, nivel))}><strong>Irritabilidad ${nivel}${state.irritabilidadDirecta ? ' (estimada, sin matriz)' : ''}</strong> — <span data-ia-parrafo>${citasEnTexto(textos.join(' '))}${iaParrafoHTML()}</span>${falta ? `<br><em>${citasEnTexto(falta)}</em>` : ''}${reposo ? `<br><em>${reposo}</em>` : ''}<br><span class="irritab-ayuda" data-ia-parrafo>${citasEnTexto(T.margen)}${iaParrafoHTML()}</span></span>
  </div>`;
  _programarBandas();
}

function collectPhase3() {
  state.signoComparable = document.getElementById('signoComparable').value;
}

// ─── PHASE 5 — RESULTS ───────────────────────────────────────

const BR_LABELS = Object.fromEntries(BANDERAS_FASE1.map(b => [b.id, b.texto]));   // data/fase1.js

function getSistemicoAffirmativeTexts() {
  const affirmativeIds = Object.entries(state.sistemicoAnswers)
    .filter(([, v]) => v === 'SI')
    .map(([id]) => id);
  if (!affirmativeIds.length || !state.region) return [];
  const texts = [];
  sistemasActivos().forEach(sis => {
    (sis.preguntas || []).forEach(q => {
      // `privada` (ánimo y psicosis del embarazo): solo cuenta su urgencia, no su texto
      if (affirmativeIds.includes(q.id) && !q.privada) texts.push(q.text);
    });
  });
  return texts;
}


const _escHTML = t => String(t ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Fase 5, tarjeta de hipótesis: la pauta y el pronóstico se pliegan para
// reducir el scroll. La pauta deja a la vista su primera frase; lo que es
// seguridad (🚑 Derivación, «ya diagnosticada y tratada», la nota
// posquirúrgica) nunca se pliega. Al imprimir se despliega todo (ver
// _desplegarParaImprimir).
// Primera frase: hasta el primer punto seguido de espacio y mayúscula (o «, ¿,
// paréntesis), así «rec. 1.3.1» o «p. ej.» no la cortan.
// Una frase de menos de 40 caracteres («Estadios I–II.») no dice nada sola: se
// le suma la siguiente. Una muy larga se recorta a 3 líneas por CSS.
// → { primera, resto } (resto '' si la pauta es una sola frase)
function partirPrimeraFrase(texto) {
  const t = String(texto || '').trim();
  const re = /[.!?](?=\s+[A-ZÁÉÍÓÚÑ¿«(])/g;
  let m;
  while ((m = re.exec(t))) {
    const fin = m.index + 1;
    if (fin >= 40) return { primera: t.slice(0, fin), resto: t.slice(fin).trim() };
  }
  return { primera: t, resto: '' };
}

// `ctx`: contexto de «✨ IA» (ampliar-ia.js, ctxPauta): la pauta es texto de
// data/, así que puede salir entera, también la primera frase del <summary>.
// El «✨ IA» va al final del texto desplegado (un enlace dentro del <summary>
// competiría con abrir y cerrar).
function _pautaPlegableHTML(dosis, fuente, ctx) {
  const { primera, resto } = partirPrimeraFrase(dosis);
  const ia = `data-ia-ctx="${attrIA(ctx)}" data-ia-tipo="practica" data-ia-parrafo`;
  const fuenteHTML = fuente ? `<div class="test-source ia-excluir" style="margin:4px 0 0;">${citasHTML(fuente)}</div>` : '';
  if (!resto) return `<div class="exercise-box" ${ia}>${citasEnTexto(dosis)}${iaParrafoHTML()}</div>${fuenteHTML}`;
  return `<details class="pauta-det" ${ia}>
    <summary class="exercise-box"><span class="pauta-det-primera">${citasEnTexto(primera)}</span><span class="pauta-det-mas">Ver pauta completa</span></summary>
    <div class="pauta-det-resto">${citasEnTexto(resto)}${iaParrafoHTML()}</div>
    ${fuenteHTML}
    <button type="button" class="pauta-det-menos" onclick="const d=this.closest('details'); d.open=false; d.scrollIntoView({block:'nearest'})">Ocultar pauta ▴</button>
  </details>`;
}

// Pauta partida por situación (lib/pauta.js): la rama que encaja con este caso
// delante, con su título, y las demás plegadas en «Otras situaciones». Sin rama
// que encaje (o sin ramas), la pauta entera como siempre.
function _pautaConRamasHTML(hyp) {
  const r = ramaPauta(hyp, state);
  if (!r) return _pautaPlegableHTML(hyp.dosis, hyp.dosisFuente, ctxPauta(hyp.region, hyp.name));
  const otras = r.otras.length
    ? `<details class="pauta-otras"><summary>Otras situaciones (${r.otras.length})</summary>
        ${r.otras.map(o => `<div class="pauta-otra" data-ia-ctx="${attrIA(ctxPauta(hyp.region, hyp.name, o.titulo))}" data-ia-tipo="practica"><div class="pauta-rama-tit">${o.titulo}</div><div data-ia-parrafo>${citasEnTexto(o.texto)}${iaParrafoHTML()}</div></div>`).join('')}
      </details>`
    : '';
  return `<div class="pauta-rama-tit">Para este caso: ${r.rama.titulo}</div>${_pautaPlegableHTML(r.texto, hyp.dosisFuente, ctxPauta(hyp.region, hyp.name, r.rama.titulo))}${otras}`;
}

// Cabecera de una tarjeta de hipótesis de la fase 5, en dos filas: punto +
// nombre (el punto alineado con la primera línea, el nombre con todo el ancho)
// y, debajo, la etiqueta de peso alineada con el nombre. En una sola fila, con
// nombres largos el nombre y la etiqueta se partían en columnas estrechas y el
// punto quedaba a media altura.
function _cabeceraHipHTML(color, sombra, nombreHTML, etiqueta, colorNombre) {
  return `<div class="hyp5-cab">
          <span class="hyp5-punto" style="background:${color};${sombra}"></span>
          <div class="hyp5-titulos">
            <div class="hyp5-nombre" style="color:${colorNombre};">${nombreHTML}</div>
            <div class="hyp5-etiqueta">${etiquetaHipHTML(etiqueta)}</div>
          </div>
        </div>`;
}

// Texto de la pauta de una hipótesis «Derivar» marcada como tratada.
function _textoTratada(cq) {
  if (!cq) return 'Diagnóstico médico ya confirmado y tratado: sin derivación por esta hipótesis.';
  return `Ya intervenida: seguir el protocolo del cirujano${cq.re ? ` (${_escHTML(cq.re)})` : ''}.`;
}

// Tarjeta de `pq1` en la fase 5: sin tests ni puntuación; la pauta es el
// protocolo del cirujano. Va la primera, sin medalla de puesto.
function _hipPosqResultadosHTML(hyp, cq) {
  const color = '#8b95a7';
  return `
      <div class="hyp5-card" style="border-color:${color}33;">
        ${_cabeceraHipHTML(color, '', `🏥 ${_escHTML(hyp.name)}`, ETIQUETA_HIP_POSQ.replace(/^🏥\s*/, ''), 'var(--text)')}
        <div style="margin-bottom:1rem;">
          <div style="font-size:0.65rem; font-family:'DM Mono',monospace; color:var(--accent); letter-spacing:2px; text-transform:uppercase; margin-bottom:4px;">PROM Recomendado</div>
          <span class="prom-badge">${hyp.prom}</span>${enlacesCalcular(hyp.prom)}
        </div>
        <div>
          <div style="font-size:0.65rem; font-family:'DM Mono',monospace; color:var(--accent2); letter-spacing:2px; text-transform:uppercase; margin-bottom:6px;">🏥 Protocolo del cirujano</div>
          <div class="exercise-box">${_escHTML(pautaHipPosq(cq))}</div>
        </div>
      </div>`;
}

// Recuadro de la fase 5 con la cirugía (docs/posquirurgico.md, punto 4).
function _cirugiaResultadosHTML(cq) {
  const cabecera = [cq.iv && _escHTML(cq.iv), fechaSemanasTexto(cq), cq.pr && `Protocolo: ${cq.pr.toLowerCase()}`].filter(Boolean).join(' · ');
  const conProt = cqConProtocolo(cq);
  return `
    <div class="alert ${conProt ? 'alert-info' : 'alert-warning'}" style="margin-bottom:1rem;">
      <span class="alert-icon">🏥</span>
      <div><strong>Paciente posquirúrgico.</strong>${cabecera ? ` ${cabecera}` : ''}
        ${cq.re ? `<div>Restricciones: ${_escHTML(cq.re)}</div>` : ''}
        ${cq.co.length ? `<div>Complicaciones: ${_escHTML(cq.co.join(', '))}</div>` : ''}
        <div>${conProt
          ? 'El plan se supedita al protocolo del cirujano: donde una pauta de abajo difiera, prevalece el protocolo.'
          : `${TEXTO_SIN_PROTOCOLO} antes de progresar carga o rango.`}</div>
      </div>
    </div>`;
}


// «Central» solo tiene sentido en la columna.
const REGIONES_COLUMNA = ['cervical', 'lumbar'];

// Selector de lado (fase 2): visible con una región elegida; «Central» solo en
// columna (si se cambia a otra región con «Central» marcado, se borra).
function _pintarLado() {
  const wrap = document.getElementById('ladoWrap');
  if (!wrap) return;
  wrap.hidden = !state.region;
  const columna = REGIONES_COLUMNA.includes(state.region);
  wrap.querySelector('.lado-central')?.toggleAttribute('hidden', !columna);
  if (state.lado === 'Central' && !columna) state.lado = '';
  wrap.querySelectorAll('.option-btn').forEach(b => b.classList.remove('selected'));
  _restoreOptionBtnGroup('lado', state.lado);
  _pintarSilueta();
}

// Fase 5: P1–P4 de la tarjeta «Síntomas» (solo lo que tiene datos)
function _sintomasResultadosHTML() {
  const { z1, ss } = payloadSintomas(state, ZONAS_SINTOMA[state.region] || []);
  const fila = (et, v) => `<div class="summary-row"><span class="summary-label">${et}</span><span class="summary-value">${_escapeAttr(v)}</span></div>`;
  return (z1 ? fila(ss.length ? 'Síntoma principal (P1)' : 'Zona del dolor', lineaP1(z1)) : '')
    + ss.map(s => fila(`P${s.n}`, lineaSecundario(s))).join('');
}
function _hayVariosSintomas() {
  return payloadSintomas(state, ZONAS_SINTOMA[state.region] || []).ss.length > 0;
}

function buildResults() {
  const container = document.getElementById('resultsContent');
  container.innerHTML = '';

  // Sort hypotheses by score (`pq1`, la posquirúrgica, siempre la primera)
  const sorted = hipotesisActivas()
    .map(h => ({ id: h, score: state.hypothesisScores[h]?.totalLR || 1, hyp: hipotesis(h) }))
    .filter(x => x.hyp)
    .sort((a, b) => (b.hyp.posquirurgica ? 1 : 0) - (a.hyp.posquirurgica ? 1 : 0) || b.score - a.score);

  const brAffirmative = Object.entries(state.banderasRojas)
    .filter(([, v]) => v === 'SI')
    .map(([k]) => BR_LABELS[k]);
  const sqAffirmative = getSistemicoAffirmativeTexts();
  const pendientesBreve = getPendientesBreve();
  const sinConfirmar = state.modo === 'breve' && pendientesBreve.some(p => p.fase === '4b');

  // ── Lo que quedó sin preguntar (modo guía), antes que nada
  container.innerHTML += _noPreguntadasHTML();

  // ── Modo breve: transparencia y pendientes
  if (state.modo === 'breve') {
    container.innerHTML += `
    <div class="breve-pendientes">
      <div class="breve-pendientes-title">⏱ ${TEXTO_VALORACION_BREVE}</div>
      ${pendientesBreve.length ? `<div>Pendiente para las próximas sesiones:</div>${_pendientesHTML(pendientesBreve)}` : '<div>Sin pendientes.</div>'}
    </div>`;
  }

  // ── Derivación médica no urgente: cribado (`derivacion`, p. ej. quiste de
  //    Tarlov) y árbol CIF (p. ej., claudicación vascular)
  const derivacionesArbol = getDerivacionesMedicas();
  if (derivacionesArbol.length) {
    container.innerHTML += `
    <div class="alert alert-danger" style="margin-bottom:1rem;">
      <span class="alert-icon">🩺</span>
      <div><strong>Derivación médica pendiente.</strong>${derivacionesArbol.map(m => `<div>· ${m}</div>`).join('')}</div>
    </div>`;
  }

  // ── Paciente posquirúrgico: el plan se supedita al protocolo del cirujano
  const cq = getCirugiaPayload();
  if (cq) container.innerHTML += _cirugiaResultadosHTML(cq);
  // ── Hipermovilidad (Fase P): consideraciones para el plan, nunca plegadas
  const hm = getHMPayload();
  if (hm) container.innerHTML += _hipermovilidadResultadosHTML(hm);
  // ── Disautonomía (Fase P): consideraciones para el plan, nunca plegadas
  const ds = getDsPayload();
  if (ds) container.innerHTML += _disautonomiaResultadosHTML(ds);
  // ── Lupus (Fase P, docs/lupus.md): consideraciones para el plan, nunca plegadas
  const le = getLePayload();
  if (le) container.innerHTML += _lupusResultadosHTML(le);
  // ── Trastorno mastocitario o anafilaxia (docs/mastocitaria.md): qué hacer, nunca plegado
  const ma = getMaPayload();
  if (ma) container.innerHTML += _mastocitosResultadosHTML(ma);
  // ── Osteoporosis o fragilidad ósea (docs/osteoporosis.md): ejercicio y seguridad, nunca plegados
  const op = getOpPayload();
  if (op) container.innerHTML += _osteoporosisResultadosHTML(op);
  // ── Embarazo o posparto (docs/embarazo-posparto.md): ejercicio y seguridad, nunca plegados
  const em = getEmPayload();
  if (em) container.innerHTML += _embarazoResultadosHTML(em);
  // ── Anticoagulado o antiagregado (docs/anticoagulado.md): técnica y banderas, nunca plegados
  const ac = getAcPayload();
  if (ac) container.innerHTML += _anticoaguladoResultadosHTML(ac);
  // ── Parkinson (docs/parkinson.md): estimulador, ejercicio y seguridad, nunca plegados
  const pk = getPkPayload();
  if (pk) container.innerHTML += _parkinsonResultadosHTML(pk);
  // ── Implantes con electrodos (docs/implantes-electrodos.md): líneas rojas, nunca plegadas
  const ie = getIePayload();
  if (ie) container.innerHTML += _implantesResultadosHTML(ie);
  // ── Antecedente de cáncer (docs/antecedente-oncologico.md): seguridad y dosis, nunca plegados
  const onc = getOnPayload();
  if (onc) container.innerHTML += _oncologicoResultadosHTML(onc);
  // ── Fármacos que toma (docs/farmacos-paciente.md, decisión 15): lista y
  // enlace a la guía, sin texto clínico; solo con alguna familia además de los
  // antitrombóticos, que ya tienen su recuadro
  const fams = familiasPaciente(state);
  if (fams.some(x => x.id !== FAMILIA_AC)) container.innerHTML += _farmacosResultadosHTML(fams);

  // ── Header summary
  container.innerHTML += `
  <div class="summary-section">
    <div class="summary-section-title">📋 Datos de Cabecera</div>
    ${state.patient ? `<div class="summary-row"><span class="summary-label">Paciente</span><span class="summary-value">${state.patient}</span></div>` : ''}
    <div class="summary-row"><span class="summary-label">Motivo de consulta</span><span class="summary-value">${state.motivoConsulta || '—'}</span></div>
    <div class="summary-row"><span class="summary-label">Mecanismo</span><span class="summary-value">${state.mecanismo || '—'}</span></div>
    <div class="summary-row"><span class="summary-label">Cronología</span><span class="summary-value">${state.cronologia || '—'}</span></div>
    <div class="summary-row"><span class="summary-label">Banderas rojas</span><span class="summary-value" style="${brAffirmative.length ? 'color:var(--red)' : ''}">${brAffirmative.length ? '⚠️ Bandera roja presente — watchful waiting' : '✓ Sin banderas rojas'}</span></div>
    ${brAffirmative.length ? `<div style="padding:2px 0 8px 1rem; display:flex; flex-direction:column; gap:3px;">${brAffirmative.map(t => `<span style="color:var(--red); font-size:0.78rem;">· ${t}</span>`).join('')}</div>` : ''}
    <div class="summary-row"><span class="summary-label">Cribado sistémico</span><span class="summary-value" style="${sqAffirmative.length ? 'color:var(--orange)' : ''}">${sqAffirmative.length ? '⚠️ Respuesta afirmativa en cribado sistémico' : '✓ Sin alertas sistémicas'}</span></div>
    ${sqAffirmative.length ? `<div style="padding:2px 0 8px 1rem; display:flex; flex-direction:column; gap:3px;">${sqAffirmative.map(t => `<span style="color:var(--orange); font-size:0.78rem;">· ${t}</span>`).join('')}</div>` : ''}
    <div class="summary-row"><span class="summary-label">Riesgo psicosocial</span><span class="summary-value">${state.riesgoPsico ? `${state.riesgoPsico === 'Bajo' ? '🟢' : state.riesgoPsico === 'Medio' ? '🟠' : '🔴'} ${state.riesgoPsico}` : '—'}</span></div>
    ${state.riesgoPsico === 'Alto' ? `<div class="summary-row"><span class="summary-label">Miedo/catastrofización</span><span class="summary-value">${state.psico_miedo || '—'}</span></div>
    <div class="summary-row"><span class="summary-label">Autoeficacia</span><span class="summary-value">${state.psico_autoef || '—'}</span></div>
    <div class="summary-row"><span class="summary-label">Componente emocional</span><span class="summary-value">${state.psico_emocional || '—'}</span></div>` : ''}
  </div>`;

  // ── SINSS
  container.innerHTML += `
  <div class="summary-section">
    <div class="summary-section-title">📊 SINSS — Caracterización del Cuadro</div>
    <div class="summary-row"><span class="summary-label">Región valorada</span><span class="summary-value">${regionConLado(state.region, state.lado)}</span></div>
    ${_sintomasResultadosHTML()}
    <div class="summary-row"><span class="summary-label">Severidad (EVN)${_hayVariosSintomas() ? ' de P1' : ''}</span><span class="summary-value">${state.severidad != null ? `${state.severidad}/10` : 'No registrada'}</span></div>
    <div class="summary-row"><span class="summary-label">Irritabilidad${_hayVariosSintomas() ? ' de P1' : ''}</span><span class="summary-value">${state.irritabilidadNivel || 'No registrada'}${state.irritabilidadDirecta && state.irritabilidadNivel ? ' (estimada, sin matriz)' : ''}</span></div>
    ${!state.irritabilidadDirecta && state.irritabilidad?.movimiento ? `<div class="summary-row"><span class="summary-label">Dolor con movimiento</span><span class="summary-value">${textoMovimiento(state.irritabilidad)}</span></div>` : ''}
    ${!state.irritabilidadDirecta && state.irritabilidad?.calma ? `<div class="summary-row"><span class="summary-label">Tiempo en calmarse</span><span class="summary-value">${state.irritabilidad.calma}</span></div>` : ''}
    ${state.irritabilidad?.discapacidad ? `<div class="summary-row"><span class="summary-label">Impacto en las actividades</span><span class="summary-value">${state.irritabilidad.discapacidad}</span></div>` : ''}
    <div class="summary-row"><span class="summary-label">Naturaleza</span><span class="summary-value">${state.naturaleza || '—'}</span></div>
    <div class="summary-row"><span class="summary-label">Estabilidad</span><span class="summary-value">${state.estabilidad || '—'}</span></div>
    <div class="summary-row"><span class="summary-label">Signo comparable</span><span class="summary-value">${state.signoComparable || '—'}</span></div>
  </div>`;

  // ── Cuestionarios puntuados en la calculadora (lo pinta _pintarCuestionariosFase5)
  container.innerHTML += `<div class="summary-section" id="cuestFase5" hidden></div>`;

  // ── Hypotheses with tests
  let hypHtml = `<div class="summary-section"><div class="summary-section-title">${sinConfirmar ? '🎯 Hipótesis de Trabajo — Confirmación pendiente' : '🎯 Hipótesis Diagnósticas — Ordenadas por Peso Diagnóstico'}</div>`;

  if (sorted.length === 0) {
    const showCS = state.cronologia === 'Crónico (>3 meses)' && state.riesgoPsico === 'Alto';
    hypHtml += `
      <div style="background:var(--surface2); border:1px solid var(--orange); border-radius:var(--radius); padding:1.2rem; color:var(--text2); font-size:0.85rem; line-height:1.7;">
        <div style="display:flex; align-items:center; gap:6px; color:var(--orange); font-weight:600; margin-bottom:8px;"><span style="line-height:1;">⚠️</span><span>Sin hipótesis diagnósticas identificadas</span></div>
        <div>El algoritmo no encontró un patrón dominante claro. Se recomienda trabajar con hipótesis de trabajo de <em>${dolorInespecifico(state.region)}</em>.</div>
        ${showCS ? `<div style="margin-top:8px; padding-top:8px; border-top:1px solid var(--border2);">Dado el perfil crónico y el riesgo psicosocial elevado, considere también <em>sensibilización central</em> como hipótesis complementaria.</div>` : ''}
      </div>`;
  } else {
    sorted.forEach((item, rank) => {
      const { id, hyp, score } = item;
      if (hyp.posquirurgica) { hypHtml += _hipPosqResultadosHTML(hyp, cq); return; }
      const scoreInfo = state.hypothesisScores[id];
      const tratada = esTratada(id);
      const colorClass = scoreInfo?.colorClass || 'hyp-orange';
      const colorMap = { 'hyp-green': '#38d9a9', 'hyp-orange': '#ff9f43', 'hyp-red': '#ff6b6b', 'hyp-neutral': '#8b95a7' };
      const puesto = rank - (sorted[0]?.hyp.posquirurgica ? 1 : 0);
      const rankEmoji = ['🥇','🥈','🥉'][puesto] || `${puesto+1}º`;
      const dotColor = colorMap[colorClass] || '#ff9f43';

      // Tests summary
      const results = state.testResults[id] || {};
      const filaTest = (t, i) => {
        const res = results[i];
        const resLabel = res === 'pos' ? '<span style="color:var(--green)">✓ Positivo</span>' : res === 'neg' ? '<span style="color:var(--red)">✗ Negativo</span>' : '<span style="color:var(--text3)">Sin datos</span>';
        const statsStr = [t.sn && `Sn:${t.sn}`, t.sp && `Sp:${t.sp}`, t.lr_pos && `LR+:${t.lr_pos}`, t.lr_neg && `LR-:${t.lr_neg}`].filter(Boolean).join(' | ');
        return `<div style="padding:6px 0; border-bottom:1px solid rgba(35,45,69,0.4); font-size:0.8rem;">
          <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
            <span style="color:var(--text2); flex:1;">${t.name}</span>
            <span>${resLabel}</span>
          </div>
          ${statsStr ? `<div style="color:var(--text3); font-size:0.7rem; font-family:'DM Mono',monospace; margin-top:2px;">${statsStr}</div>` : ''}
        </div>`;
      };
      // Los tests hechos (pos/neg), a la vista; los «Sin datos», juntos y plegados
      const hechos = hyp.tests.map((t, i) => [t, i]).filter(([, i]) => results[i] === 'pos' || results[i] === 'neg');
      const sinHacer = hyp.tests.map((t, i) => [t, i]).filter(([, i]) => results[i] !== 'pos' && results[i] !== 'neg');
      const testsHtml = hechos.map(([t, i]) => filaTest(t, i)).join('')
        + (sinHacer.length ? `<details class="tests-sin-datos"><summary>${sinHacer.length === hyp.tests.length ? 'Ningún test realizado' : sinHacer.length === 1 ? '1 test sin hacer' : `${sinHacer.length} tests sin hacer`}</summary>
            ${sinHacer.map(([t, i]) => filaTest(t, i)).join('')}
          </details>` : '');

      hypHtml += `
      <div class="hyp5-card" style="border-color:${dotColor}33;">
        ${_cabeceraHipHTML(dotColor, `box-shadow:0 0 8px ${dotColor}66;`, `${rankEmoji} ${hyp.name}`, scoreInfo?.label || 'Sin evaluar', dotColor)}
        ${casillaTratadaHTML(id)}
        <div style="margin-bottom:1rem;">
          <div style="font-size:0.65rem; font-family:'DM Mono',monospace; color:var(--accent); letter-spacing:2px; text-transform:uppercase; margin-bottom:8px;">Tests Realizados</div>
          ${tratada ? '<div style="font-size:0.8rem; color:var(--text3);">No aplicables: diagnóstico ya confirmado.</div>' : testsHtml}
        </div>
        <div style="margin-bottom:1rem;">
          <div style="font-size:0.65rem; font-family:'DM Mono',monospace; color:var(--accent); letter-spacing:2px; text-transform:uppercase; margin-bottom:4px;">PROM Recomendado</div>
          <span class="prom-badge">${hyp.prom}</span>${enlacesCalcular(hyp.prom)}
        </div>
        <div>
          <div style="font-size:0.65rem; font-family:'DM Mono',monospace; color:var(--accent2); letter-spacing:2px; text-transform:uppercase; margin-bottom:6px;">${tratada ? ETIQUETA_TRATADA : hyp.dosis === DOSIS_DERIVAR ? '🚑 Derivación' : hyp.dosisFuente ? '💊 Pauta de Tratamiento' : '💊 Dosis Día 1 (Baja Fricción)'}</div>
          ${!tratada && hyp.dosis && hyp.dosis !== DOSIS_DERIVAR
            ? _pautaConRamasHTML(hyp)
            : `<div class="exercise-box">${tratada ? _textoTratada(cq) : citasEnTexto(hyp.dosis) || '<em style="color:var(--text3)">Sin dosis de referencia: a criterio del clínico.</em>'}</div>
          ${!tratada && hyp.dosis && hyp.dosisFuente ? `<div class="test-source" style="margin:4px 0 0;">${citasHTML(hyp.dosisFuente)}</div>` : ''}`}
          ${cq && !tratada && hyp.dosis && hyp.dosis !== DOSIS_DERIVAR ? `<div class="nota-posq" style="margin-top:6px;">🏥 ${TEXTO_PAUTA_COMPATIBLE}</div>` : ''}
          ${SACROILIACAS_EM.includes(hyp.id) && emActivo(state.embarazo) && !tratada ? `<div class="nota-posq em-sacroiliaca" style="margin-top:6px;">${state.embarazo.estado === 'embarazada' ? '🤰' : '🤱'} ${citasEnTexto(EM.textos.sacroiliaca)}</div>` : ''}
        </div>
        ${hyp.pronostico ? `<details class="pronostico-det" style="margin-top:1rem;" data-ia-ctx="${attrIA(ctxPronostico(hyp.region, hyp.name))}" data-ia-tipo="practica">
          <summary style="font-size:0.65rem; font-family:'DM Mono',monospace; color:var(--accent); letter-spacing:2px; text-transform:uppercase;">🧭 Pronóstico y derivación</summary>
          ${hyp.pronostico.horizonte ? `<div data-ia-parrafo style="font-size:0.8rem; color:var(--text2); line-height:1.6;">${citasEnTexto(hyp.pronostico.horizonte)}${iaParrafoHTML()}</div>` : ''}
          ${hyp.pronostico.seguimiento ? `<div data-ia-parrafo style="font-size:0.8rem; color:var(--text2); line-height:1.6; margin-top:4px;"><strong>Seguimiento:</strong> ${citasEnTexto(hyp.pronostico.seguimiento)}${iaParrafoHTML()}</div>` : ''}
          ${hyp.pronostico.notas ? `<div data-ia-parrafo style="font-size:0.8rem; color:var(--text2); line-height:1.6; margin-top:4px;"><strong>A tener en cuenta:</strong> ${citasEnTexto(hyp.pronostico.notas)}${iaParrafoHTML()}</div>` : ''}
          ${hyp.pronostico.derivacion ? `<div data-ia-parrafo style="font-size:0.8rem; color:var(--text2); line-height:1.6; margin-top:4px;"><strong>Reconsiderar o derivar si:</strong> ${citasEnTexto(hyp.pronostico.derivacion)}${iaParrafoHTML()}</div>` : ''}
          ${hyp.pronostico.fuente ? `<div class="test-source" style="margin:4px 0 0;">${citasHTML(hyp.pronostico.fuente)}</div>` : ''}
        </details>` : ''}
      </div>`;
    });
  }
  hypHtml += `</div>`;
  container.innerHTML += hypHtml;

  // ── Plan notes
  container.innerHTML += `
  <div class="summary-section">
    <div class="summary-section-title">📝 Notas del Plan</div>
    <div class="plan-note-row">
      <div class="plan-note-label">Variable de control</div>
      <div class="plan-note-hint">¿Qué sensación indica que debemos parar? Ej: dolor &gt;4/10, hormigueo, fatiga excesiva</div>
      <textarea class="plan-note-input" id="planVariableControl" rows="2"
        placeholder="Ej: Parar si el dolor supera 4/10 durante el ejercicio o si aparece hormigueo en el brazo"
        oninput="state.planNotes.variableControl=this.value; saveSession()"
      >${state.planNotes.variableControl}</textarea>
      ${renderQuickInputBar('planVariableControl')}
    </div>
    <div class="plan-note-row">
      <div class="plan-note-label">Ventana de recuperación</div>
      <div class="plan-note-hint">¿Cómo está el dolor a las 24 horas? Dato clave para análisis de carga</div>
      <textarea class="plan-note-input" id="planVentana" rows="2"
        placeholder="Ej: Dolor basal de 3/10 debe volver a 3/10 o menos a las 24h. Si aumenta, reducir dosis."
        oninput="state.planNotes.ventanaRecuperacion=this.value; saveSession()"
      >${state.planNotes.ventanaRecuperacion}</textarea>
      ${renderQuickInputBar('planVentana')}
    </div>
    <div class="plan-note-row">
      <div class="plan-note-label">Anclaje de hábito</div>
      <div class="plan-note-hint">Vincular el ejercicio a una actividad existente del paciente para reducir la fricción</div>
      <textarea class="plan-note-input" id="planAnclaje" rows="2"
        placeholder="Ej: Hacer las rotaciones mientras espera que se haga el café por la mañana"
        oninput="state.planNotes.anclajeHabito=this.value; saveSession()"
      >${state.planNotes.anclajeHabito}</textarea>
      ${renderQuickInputBar('planAnclaje')}
    </div>
    <div style="margin-top:1rem; padding:1rem; background:var(--surface2); border-radius:var(--radius); border:1px solid var(--border2);">
      <p style="font-size:0.75rem; color:var(--text3); line-height:1.6;">
        <strong style="color:var(--text2);">Nota clínica:</strong> Las hipótesis diagnósticas se han generado mediante un árbol de decisión basado en evidencia clínica. Los tests confirmatorios deben interpretarse siempre en el contexto clínico completo del paciente. La presencia o ausencia de banderas rojas sistémicas requiere watchful waiting y posible derivación médica si los síntomas persisten o se agravan.
      </p>
    </div>
  </div>`;

  // ── Timestamp
  const now = new Date();
  container.innerHTML += `
  <div style="text-align:center; padding:1rem 0; color:var(--text3); font-family:'DM Mono',monospace; font-size:0.65rem; letter-spacing:1px;">
    PhysiQ-Assessment · ${now.toLocaleDateString('es-ES')} a las ${now.toLocaleTimeString('es-ES', {hour:'2-digit',minute:'2-digit'})}
  </div>`;

  // Wire chip sync last: every `container.innerHTML +=` above reparses and
  // recreates the whole subtree, which would drop listeners attached earlier.
  ['planVariableControl', 'planVentana', 'planAnclaje'].forEach(wireQuickInputBar);
  _pintarCuestionariosFase5();

  _montarInformeIA();
}

// Guarda la valoración completa en IDB y la anuncia por BroadcastChannel:
// physiq-report la lee de IDB al abrirse aunque nadie escuche ahora. Lo hace
// cada opción de «📤 Compartir» (y, en el hub, «Enviar al informe»).
export function registrarValoracionCompleta() {
  const _assessmentPayload = buildPhysiQPayload();
  writeSession({ assessment: _assessmentPayload, patient: state.patient || '', date: new Date().toLocaleDateString('es-ES') })
    .then(session => {
      if (session) updateSessionChip(session);
      _sessionCh.postMessage({ type: 'SESSION_ASSESSMENT', assessment: _assessmentPayload });
    });
}

// Hub: «Enviar al informe» del menú de «📤 Compartir». physiq-report lo lee
// de IDB; la navegación hasta él es cosa del hub.
function finalizarValoracion() {
  cerrarMenuCompartir();
  registrarValoracionCompleta();
  showToast('✓ Valoración enviada al informe', 'success');
}

// Modo breve: de la fase 4 a los resultados sin pasar por la 4b. Las
// hipótesis quedan como hipótesis de trabajo y sus tests, como pendientes.
function verResultadosSinConfirmar() {
  if (document.getElementById('btnGoConfirm')?.disabled) {
    showToast('Complete el árbol antes de ver los resultados', 'warning');
    return;
  }
  buildResults();
  goToPhase(5);
}

// ─── PHASE 2 VALIDATION ──────────────────────────────────────
function goToPhase2Next() {
  if (!state.region) return;
  goToPhase(3);
}

// ─── MOBILE PHASE SHEET ───────────────────────────────────


function updateMobilePhaseBar(phaseN) {
  const def = PHASE_DEFS.find(p => p.n === phaseN || String(p.n) === String(phaseN));
  if (!def) return;
  const label = document.getElementById('mobilePhaseLabel');
  if (label) label.textContent = `${def.short} · ${def.label}`;
}

function togglePhaseSheet() {
  buildPhaseSheetList();
  const sheet = document.getElementById('phaseSheet');
  const overlay = document.getElementById('phaseSheetOverlay');
  if (sheet.classList.contains('open')) { closePhaseSheet(); return; }
  sheet.classList.add('open');
  overlay.classList.add('open');
  document.getElementById('mobilePhaseBar')?.setAttribute('aria-expanded', 'true');
  lockBodyScroll();
  _modalHojaFases = _modalAbrir(() => closePhaseSheet());
}

// `despues`: navegar a la fase elegida cuando la entrada de la hoja ya no está
let _modalHojaFases = null;
function closePhaseSheet({ despues = null } = {}) {
  const sheet = document.getElementById('phaseSheet');
  const overlay = document.getElementById('phaseSheetOverlay');
  if (!sheet.classList.contains('open')) { despues?.(); return; }
  sheet.classList.remove('open');
  overlay.classList.remove('open');
  document.getElementById('mobilePhaseBar')?.setAttribute('aria-expanded', 'false');
  unlockBodyScroll();
  const m = _modalHojaFases; _modalHojaFases = null;
  _modalSoltar(m, despues);
}


// Flecha y ✓ del círculo de la hoja de fases dibujados en SVG: los glifos de
// DM Mono se quedan por debajo del centro (la flecha va en el eje matemático)
const _ICONO_FASE_ACTUAL = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="M13 6l6 6-6 6"/></svg>';
const _ICONO_FASE_HECHA = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

function buildPhaseSheetList() {
  const list = document.getElementById('phaseSheetList');
  list.innerHTML = '';
  PHASE_DEFS.forEach((def, i) => {
    const navEl = document.getElementById(PHASE_NAV_IDS[def.n]);
    const isActive = navEl?.classList.contains('active');
    const isCompleted = navEl?.classList.contains('completed');
    const isInvalidated = navEl?.classList.contains('invalidated');
    const isVisited = isActive || isCompleted;
    const isBlocked = !isVisited || isInvalidated;

    let stateClass = 'psi-blocked';
    let statusText = '🔒 No disponible';
    let iconContent = String(def.n);   // el número de la fase («4b»), no la posición en la lista

    if (isActive) {
      stateClass = 'psi-active';
      statusText = '→ Fase actual';
      iconContent = _ICONO_FASE_ACTUAL;
    } else if (isCompleted && !isInvalidated) {
      stateClass = 'psi-completed';
      statusText = '✓ Completada';
      iconContent = _ICONO_FASE_HECHA;
    } else if (isInvalidated) {
      stateClass = 'psi-blocked';
      statusText = '⚠ Requiere revisión';
    }

    const item = document.createElement('div');
    item.className = `phase-sheet-item ${stateClass}`;
    item.innerHTML = `
      <div class="phase-sheet-icon">${iconContent}</div>
      <div class="phase-sheet-info">
        <div class="phase-sheet-name">${def.short} · ${def.label}</div>
        <div class="phase-sheet-status">${statusText}</div>
      </div>`;

    if (!isBlocked && !isActive) {
      item.onclick = () => closePhaseSheet({ despues: () => navStepClick(def.n) });
    } else if (isInvalidated) {
      item.onclick = () => {
        closePhaseSheet();
        setTimeout(() => {
          const el = document.getElementById(PHASE_NAV_IDS[def.n]);
          if (el) showNavTooltip(el, 'Región modificada — complete las fases anteriores primero');
        }, 200);
      };
    }

    list.appendChild(item);
  });
}

// ─── CONFIRM BANNER (reemplaza confirm() nativo) ─────────────
// opts.cancelLabel cambia el texto del botón de cerrar («Cancelar» por
// defecto); opts.borra: false quita la papelera del botón de acción, para las
// acciones que no borran ni descartan nada (actualizar, cambiar de modo); opts.onCancel se llama al cancelar (botón, velo o Escape). Devuelve una función que cierra el diálogo sin confirmar, para
// quien necesite cerrarlo desde fuera (p. ej. si lo que se iba a confirmar ya
// no tiene sentido); no hace nada si ya está cerrado.
// Relevo de velos: cuando un velo se cierra y otro se abre en el mismo turno
// (panel de sesión → diálogo de confirmación, y al cancelar, de vuelta), el
// nuevo no se funde desde transparente: aparece ya opaco y solo se anima su
// recuadro. Si no, durante el fundido se veía la página sin velo (parpadeo).
let _veloRelevo = false;
function _marcarRelevoVelo() {
  _veloRelevo = true;
  queueMicrotask(() => { _veloRelevo = false; });
}

function showConfirmBanner(title, text, actionLabel, onConfirm, opts = {}) {
  // Un diálogo nuevo sustituye al que hubiera: su bloqueo de scroll se libera
  // aquí, porque ya no se cerrará por su dismiss()
  const existing = document.getElementById('confirmBanner');
  if (existing) { existing.remove(); unlockBodyScroll(); }
  const overlay = document.createElement('div');
  overlay.className = 'confirm-banner' + (_veloRelevo || existing ? ' relevo' : '') + (opts.clase ? ' ' + opts.clase : '');
  overlay.id = 'confirmBanner';
  overlay.innerHTML = `
    <div class="confirm-box">
      <div class="confirm-box-title">${title}</div>
      <div class="confirm-box-text">${text}</div>
      <div class="confirm-box-btns">
        <button class="confirm-btn-cancel" id="confirmCancel"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg> ${opts.cancelLabel || 'Cancelar'}</button>
        <button class="confirm-btn-ok" id="confirmAction">${opts.borra === false ? '' : '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/></svg> '}${actionLabel}</button>
      </div>
    </div>`;
  document.body.appendChild(overlay);
  lockBodyScroll();
  window.parent.postMessage({ type: 'PHYSIQ_WIDGET_HIDE' }, '*');
  // Móvil: el atrás = cancelar (nunca la acción) y no cambia de fase
  // (`sinEntrada`: el aviso de salida, que ya está en la guarda)
  const modal = opts.sinEntrada ? null : _modalAbrir(() => cancelar());
  // Tocar el velo o pulsar Escape = el botón de cerrar: nunca la acción. Solo
  // cuenta un toque que empieza y acaba en el velo (no seleccionar texto del
  // recuadro y soltar fuera). Se quita el listener de teclado al cerrar, también
  // si otro código retira el diálogo (_closeAllOverlays, otro diálogo encima).
  const alTeclado = e => {
    if (!overlay.isConnected) { document.removeEventListener('keydown', alTeclado); return; }
    if (e.key === 'Escape') { e.preventDefault(); cancelar(); }
  };
  // `despues` (la acción): cuando la entrada del historial ya no está, para que
  // lo que navegue no se cruce con ese atrás
  const dismiss = (despues = null) => {
    document.removeEventListener('keydown', alTeclado);
    if (!overlay.isConnected) return;
    overlay.remove(); unlockBodyScroll(); window.parent.postMessage({ type: 'PHYSIQ_WIDGET_SHOW' }, '*');
    _marcarRelevoVelo();
    _modalSoltar(modal, despues);
  };
  // Cancelar a mano (botón, velo o Escape) llama a opts.onCancel; el dismiss()
  // devuelto, para cerrarlo desde el código, no.
  const cancelar = () => { if (!overlay.isConnected) return; dismiss(); opts.onCancel?.(); };
  let empiezaEnVelo = false;
  overlay.addEventListener('pointerdown', e => { empiezaEnVelo = e.target === overlay; });
  overlay.addEventListener('click', e => { if (e.target === overlay && empiezaEnVelo) cancelar(); });
  document.addEventListener('keydown', alTeclado);
  document.getElementById('confirmCancel').onclick = cancelar;
  document.getElementById('confirmAction').onclick = () => dismiss(onConfirm);
  return () => dismiss();
}


// ─── SESSION PANEL ────────────────────────────────────────────
let _sessionLabel = '';

function _updateSessionPanelTitle() {
  const panelTitle = document.getElementById('sessionPanelTitle');
  const panel = document.getElementById('sessionPanel');
  const btn = document.getElementById('sessionBtn');
  if (!panelTitle) return;
  const name = (state.patient || '').trim();
  if (name) {
    panelTitle.textContent = `${name} · ${new Date().toLocaleDateString('es-ES')}`;
    panel?.classList.add('has-session');
    btn?.classList.add('active');
  } else {
    panelTitle.textContent = 'Sin sesión activa';
    panel?.classList.remove('has-session');
    btn?.classList.remove('active');
  }
}

function closeSessionPanel() {
  const panel = document.getElementById('sessionPanel');
  const overlay = document.getElementById('sessionPanelOverlay');
  const wasOpen = overlay?.classList.contains('open');
  overlay?.classList.remove('open');
  if (wasOpen) { unlockBodyScroll(); window.parent.postMessage({ type: 'PHYSIQ_WIDGET_SHOW' }, '*'); _marcarRelevoVelo(); }
  if (panel) { panel.style.transition = ''; panel.style.transform = ''; }
  const m = _modalSesion; _modalSesion = null;
  if (wasOpen) _modalSoltar(m);
}
let _modalSesion = null;

function _showSessionState(st) {
  const panel = document.getElementById('sessionPanel');
  if (!panel) return;
  const hasSession = !!(state.patient || '').trim();
  const label = _sessionLabel || (hasSession
    ? `${state.patient} · ${new Date().toLocaleDateString('es-ES')}` : '');
  panel.classList.toggle('has-session', hasSession);

  if (st === 'edit') {
    panel.innerHTML = `
      <div class="session-panel-handle"></div>
      <div class="session-panel-title" id="sessionPanelTitle">${label || 'Sin sesión activa'}</div>
      <div class="field">
        <label class="field-label">Paciente</label>
        <input class="field-input" type="text" id="patientName"
               placeholder="Nombre (opcional)" autocomplete="off">
      </div>
      <button type="button" class="session-reset-btn" id="sessionReset"${_hasAssessmentData() ? '' : ' disabled'}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/></svg>Reiniciar valoración</button>
      <div class="session-io-nota">El mismo paciente, desde cero: borra los datos clínicos y conserva el nombre.</div>
      <!-- «Borrar sesión» con texto, en su propia fila (decisión del usuario, 2026-10:
           la papelera sola junto al nombre parecía «borrar el campo») -->
      <button type="button" class="session-reset-btn session-borrar-btn" id="sessionPanelClear"${hasSession || _hasAssessmentData() ? '' : ' disabled'}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>Borrar sesión</button>
      <div class="session-io-nota">Para un paciente nuevo: borra la valoración y el nombre.</div>
      ${_ayudaReiniciarBorrarHTML()}
      <div class="session-io">
        <button type="button" class="session-io-btn" id="sessionExport"${state.maxVisitedIdx > 0 ? '' : ' disabled'}>⬇ Exportar</button>
        <button type="button" class="session-io-btn" id="sessionImport">⬆ Importar</button>
        <input type="file" id="sessionImportFile" accept=".json,application/json" hidden>
      </div>
      <div class="session-io-nota">Valoración completa en un archivo .json, con los datos clínicos y el nombre del paciente.${state.maxVisitedIdx > 0 ? '' : ' Se puede exportar a partir de la fase 2.'}</div>
      <!-- Hojas impresas (docs/esquemas): la página «Hojas para imprimir» de la guía, con la versión
           y el PDF de cada una (decisión del usuario, 2026-10: la app no enlazaba la guía) -->
      <div class="session-io"><a class="session-io-btn session-hojas" id="sessionHojas" href="./guia.html#hojas" target="_blank" rel="noopener"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 14h12v7H6z"/></svg>Hojas para imprimir ↗</a></div>
      <div class="session-io-nota">Esquemas en papel de cada región y hojas de consulta, con su versión y su PDF; su QR abre la guía de consulta.</div>
      <!-- Entrena (entrena.html): juegos para memorizar los árboles y los tests, en la región de la valoración (decisión del usuario, 2026-11) -->
      <div class="session-io"><a class="session-io-btn session-hojas" id="sessionEntrena" href="./entrena.html${state.region ? '#' + state.region : ''}" target="_blank" rel="noopener"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="5" r="2.5"/><circle cx="6" cy="19" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M12 7.5v4.5M12 12l-5 5M12 12l5 5"/></svg>Entrena ↗</a></div>
      <div class="session-io-nota">Juegos para memorizar los árboles de decisión y los tests de cada región; se puede instalar aparte.</div>
      <div class="session-version" id="sessionVersion">${_versionPanelHTML()}</div>`;
    panel.querySelector('#sessionReset').onclick = resetApp;
    panel.querySelector('#sessionExport').onclick = exportarValoracionArchivo;
    panel.querySelector('#sessionImport').onclick = () => panel.querySelector('#sessionImportFile').click();
    panel.querySelector('#sessionImportFile').onchange = e => {
      const f = e.target.files?.[0];
      e.target.value = '';
      if (f) importarValoracionArchivo(f);
    };
    const input = panel.querySelector('#patientName');
    input.value = state.patient || '';
    input.addEventListener('keydown', e => { if (e.key === 'Enter') closeSessionPanel(); });
    input.addEventListener('input', () => {
      state.patient = input.value;
      const titleEl = panel.querySelector('#sessionPanelTitle');
      const name = input.value.trim();
      if (titleEl) titleEl.textContent = name
        ? `${name} · ${new Date().toLocaleDateString('es-ES')}`
        : 'Sin sesión activa';
      panel.classList.toggle('has-session', !!name);
      panel.querySelector('#sessionPanelClear').disabled = !name && !_hasAssessmentData();
      saveSession();
    });
    panel.querySelector('#sessionPanelClear').onclick = promptClearSession;
    _engancharVersionPanel(panel);

  }
}

// ─── Exportar / importar la valoración (.json) ─────────────────
// Para repetir pruebas con los mismos datos (p. ej. regenerar el informe
// narrativo tras cambiar el prompt). Lógica pura en lib/valoracion-json.js,
// cargado solo al usarlo. Importar guarda el estado como sesión y recarga: lo
// restaura el mismo código que al abrir la app.
let _importando = false;   // bloquea saveSession(): el DOM aún tiene la valoración anterior

async function exportarValoracionArchivo() {
  saveSession();   // vuelca al estado lo último escrito (motivo, signo comparable…)
  try {
    const VJ = await import('./lib/valoracion-json.js');
    const ahora = new Date();
    const nombre = VJ.nombreArchivo(state.patient, ahora);
    const archivo = new File([JSON.stringify(VJ.exportarValoracion(state, ahora), null, 2)], nombre, { type: 'application/json' });
    // En el móvil, la hoja de compartir permite guardarlo en Archivos/Drive
    if (window.matchMedia?.('(pointer: coarse)').matches && navigator.canShare?.({ files: [archivo] })) {
      try { await navigator.share({ files: [archivo], title: nombre }); return; }
      catch (e) { if (e?.name === 'AbortError') return; }
    }
    const url = URL.createObjectURL(archivo);
    const a = Object.assign(document.createElement('a'), { href: url, download: nombre });
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast(`✓ Valoración exportada: ${nombre}`, 'success');
  } catch {
    showToast('No se ha podido exportar la valoración.', 'warning');
  }
}

async function importarValoracionArchivo(file) {
  let r;
  try {
    const VJ = await import('./lib/valoracion-json.js');
    r = VJ.leerImportacion(await file.text(), Object.keys(SYSTEMIC_SCREENING));
  } catch {
    showToast('No se ha podido leer el archivo.', 'warning');
    return;
  }
  if (!r.ok) { showToast(r.error, 'warning'); return; }
  closeSessionPanel();
  const quien = r.paciente ? `de «${r.paciente}»` : 'sin nombre de paciente';
  const cuando = r.exportado ? `, exportada el ${new Date(r.exportado).toLocaleDateString('es-ES')}` : '';
  showConfirmBanner('Importar valoración',
    `Se sustituirá la valoración en curso por la del archivo (${quien}${cuando}).${_avisoAudioSesion()}`,
    'Importar', () => _aplicarImportacion(r));
}

async function _aplicarImportacion(r) {
  _importando = true;
  try { await _grabMod?.descartarTodo(); } catch { /* el audio no impide importar */ }
  await clearSession();   // sin restos de la sesión anterior (payload final, ROM…)
  await writeSession({ patient: r.paciente, date: new Date().toLocaleDateString('es-ES'), assessmentState: r.assessmentState });
  location.reload();
}

// ─── Versión desplegada ────────────────────────────────────────
// La versión cargada (lib/version.js, la escribe deploy-to-hub.yml) se ve al
// pie del panel de sesión. Al arrancar, al volver a la app y con «Comprobar»
// del panel se pide version.json: si es otra, un aviso ofrece recargar. Sirve
// para saber, tras un merge, si ya ha llegado el despliegue a este dispositivo.
//
// version.json se pide por su URL normal (sin ?t=…), igual que el código: así
// los dos salen del mismo estado del servidor y de la CDN de GitHub Pages
// (~10 min). Con un ?t= único, version.json llegaba nuevo mientras
// lib/version.js seguía en caché, y el aviso volvía a salir tras recargar.
let _versionNueva = null;          // { sha, fecha } publicada, si es distinta de la cargada
let _versionComprobada = 0;        // ms de la última comprobación (máx. una por minuto)
let _versionAvisoCerrado = '';     // sha cuyo aviso se cerró: no se vuelve a mostrar
const _CLAVE_RECARGA = 'physiq-assessment-recarga';   // sessionStorage: sha por el que ya se recargó

function _shaRecargado() { try { return sessionStorage.getItem(_CLAVE_RECARGA) || ''; } catch { return ''; } }
function _anotarRecarga(sha) { try { sha ? sessionStorage.setItem(_CLAVE_RECARGA, sha) : sessionStorage.removeItem(_CLAVE_RECARGA); } catch { /* sin almacenamiento: solo se pierde el aviso de «aún publicándose» */ } }
// Ya se recargó por esta versión y sigue sin llegar: aún se está publicando.
const _versionPendiente = () => !!_versionNueva && _shaRecargado() === _versionNueva.sha;

function _versionPanelHTML() {
  // Una línea: versión a la izquierda y un solo botón a la derecha, que es
  // «Comprobar» (contorno) o, con una versión más nueva publicada, «Actualizar»
  // en azul relleno, como el del aviso flotante (que ya lo explica, así que no
  // se repite en texto).
  // Versión y fecha no se parten por dentro: si no caben, la fecha baja entera.
  const [sha, fecha] = textoVersion().split(' · ');
  const actual = `<span class="nw">Versión ${sha}</span>${fecha ? ` · <span class="nw">${fecha}</span>` : ''}`;
  const boton = _versionNueva
    ? `<button type="button" class="session-version-btn session-version-btn-nueva" id="sessionVersionRecargar" title="${_versionPendiente() ? 'La versión nueva aún se está publicando: prueba en unos minutos' : 'Hay una versión nueva'}">Actualizar</button>`
    : '<button type="button" class="session-version-btn" id="sessionVersionComprobar">Comprobar</button>';
  return `<span class="session-version-txt">${actual}</span>${boton}`;
}

function _engancharVersionPanel(v) {
  v.querySelector('#sessionVersionRecargar')?.addEventListener('click', recargarVersionNueva);
  v.querySelector('#sessionVersionComprobar')?.addEventListener('click', () => comprobarVersion({ manual: true }));
}

// manual: desde «Comprobar» del panel — sin el límite de una por minuto y
// diciendo siempre el resultado.
async function comprobarVersion({ manual = false } = {}) {
  if (VERSION_SHA === 'dev') { if (manual) showToast('Versión de desarrollo: no hay despliegue con el que comparar.', 'warning'); return; }
  if (!manual && Date.now() - _versionComprobada < 60000) return;
  _versionComprobada = Date.now();
  let publicada;
  try {
    const r = await fetch('./version.json', { cache: 'no-store' });
    if (!r.ok) throw new Error(String(r.status));
    publicada = await r.json();
  } catch {   // sin conexión: nada que decir, salvo si se pidió a mano
    if (manual) showToast('No se ha podido comprobar la versión (¿sin conexión?).', 'warning');
    return;
  }
  if (!esVersionNueva(publicada)) {
    _versionNueva = null;
    _anotarRecarga('');
    document.getElementById('versionAviso')?.remove();
    _puntoVersionSesion(false);
    if (manual) showToast(`✓ Estás en la última versión (${textoVersion()})`, 'success');
    return;
  }
  _versionNueva = publicada;
  const v = document.getElementById('sessionVersion');
  if (v) { v.innerHTML = _versionPanelHTML(); _engancharVersionPanel(v); }
  if (manual) _versionAvisoCerrado = '';
  _mostrarAvisoVersion();
}

// En móvil (≤768 px) el aviso es un snackbar abajo, justo encima de los
// botones de navegación fijos: al alcance del pulgar y sin tapar el título de
// la fase. Su altura cambia con el ancho y la fase, así que se mide.
function _colocarAvisoVersion() {
  const nav = document.querySelector('.phase-container.active .nav-buttons');
  const fija = nav && getComputedStyle(nav).position === 'fixed' && nav.offsetHeight > 0;
  document.documentElement.style.setProperty('--nav-alto', fija ? `${nav.offsetHeight}px` : '0px');
}

// Punto azul en el icono de sesión mientras haya una versión nueva y el aviso
// esté cerrado: el panel tiene su botón «Actualizar», así que no se pierde.
function _puntoVersionSesion(on) {
  const b = document.getElementById('sessionBtn');
  if (!b) return;
  b.classList.toggle('version-nueva', on);
  b.title = b.ariaLabel = on ? 'Sesión · hay una versión nueva' : 'Sesión';
}

function _mostrarAvisoVersion() {
  if (!_versionNueva || _versionAvisoCerrado === _versionNueva.sha) return;
  if (document.getElementById('versionAviso')) return;
  _puntoVersionSesion(false);
  _colocarAvisoVersion();
  const aviso = document.createElement('div');
  aviso.id = 'versionAviso';
  aviso.className = 'version-aviso';
  aviso.setAttribute('role', 'status');
  aviso.innerHTML = `<span class="version-aviso-texto">${_versionPendiente() ? 'La versión nueva aún se está publicando: prueba en unos minutos' : '<span class="version-aviso-largo">Hay una versión nueva</span><span class="version-aviso-corto">Versión nueva</span>'}</span>
    <button type="button" class="version-aviso-btn" id="versionAvisoRecargar">Actualizar</button>
    <button type="button" class="version-aviso-cerrar" id="versionAvisoCerrar" aria-label="Cerrar aviso" title="Ahora no"><svg class="icono-x" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg></button>`;
  document.body.appendChild(aviso);
  aviso.querySelector('#versionAvisoRecargar').onclick = recargarVersionNueva;
  aviso.querySelector('#versionAvisoCerrar').onclick = () => {
    _versionAvisoCerrado = _versionNueva?.sha || '';
    aviso.remove();
    _puntoVersionSesion(true);
  };
}
window.addEventListener('resize', () => { if (document.getElementById('versionAviso')) _colocarAvisoVersion(); });

// Mientras se recarga, el aviso es solo un estado («⟳ Actualizando…», una
// línea en cualquier ancho): el botón y la «×» ya no sirven, porque la app se
// va a recargar igualmente.
function _avisoActualizando() {
  const aviso = document.getElementById('versionAviso');
  if (aviso) {
    aviso.classList.add('version-aviso-actualizando');
    aviso.setAttribute('aria-busy', 'true');
    aviso.innerHTML = '<span class="version-aviso-giro" aria-hidden="true"></span><span class="version-aviso-texto">Actualizando…</span>';
  }
  const b = document.getElementById('sessionVersionRecargar');
  if (b) { b.disabled = true; b.textContent = 'Actualizando…'; }
}

// Antes de recargar se vuelven a pedir al servidor (cache: 'reload') los
// archivos propios que ha cargado esta página, para que la caché HTTP del
// navegador no sirva el código anterior aunque la página no esté bajo el
// service worker. Como mucho 4 s: si tarda, se recarga igual.
async function _refrescarArchivosApp() {
  const urls = [...new Set(performance.getEntriesByType('resource').map(e => e.name))].filter(u => {
    try {
      const x = new URL(u);
      return x.origin === location.origin && /\.(js|css)$/.test(x.pathname);
    } catch { return false; }
  });
  try { await navigator.serviceWorker?.getRegistration().then(r => r?.update()); } catch { /* sin SW */ }
  await Promise.race([
    Promise.allSettled(urls.map(u => fetch(u, { cache: 'reload' }))),
    new Promise(r => setTimeout(r, 4000)),
  ]);
}

// Recargar guarda la sesión, pero solo se guarda con nombre de paciente: sin
// él, una valoración empezada se perdería, así que se pide confirmación. Se
// anota por qué versión se recarga: si tras recargar sigue sin llegar, el
// aviso dice que aún se está publicando en vez de repetir «Hay una versión
// nueva» una y otra vez.
function recargarVersionNueva() {
  const recargar = async () => {
    saveSession();
    _anotarRecarga(_versionNueva?.sha || '');
    _avisoActualizando();
    await _refrescarArchivosApp();
    location.reload();
  };
  if (!(state.patient || '').trim() && _hasAssessmentData()) {
    closeSessionPanel();
    showConfirmBanner('Actualizar la app',
      'La valoración en curso no tiene nombre de paciente, así que no está guardada y se perderá al actualizar. Para conservarla, escribe un nombre en el panel de sesión antes de actualizar, o actualiza igualmente si no la necesitas.',
      'Actualizar', recargar, { borra: false });
    return;
  }
  recargar();
}

function toggleSessionPanel() {
  const overlay = document.getElementById('sessionPanelOverlay');
  if (!overlay) return;
  if (overlay.classList.contains('open')) { closeSessionPanel(); return; }
  _showSessionState('edit');
  overlay.classList.toggle('relevo', _veloRelevo);
  overlay.classList.add('open');
  lockBodyScroll();
  window.parent.postMessage({ type: 'PHYSIQ_WIDGET_HIDE' }, '*');
  _modalSesion = _modalAbrir(() => closeSessionPanel());
}

// Closes every open sheet/dialog. Called when the hub hides this satellite
// (e.g. navigating back to hub home) so a stale open dialog isn't still
// showing when the user returns. Never on a plain tab/app switch
// (visibilitychange), where everything stays open.
function _closeAllOverlays() {
  cerrarFicha({ sinFoco: true });
  // Sin tocar el historial, como las hojas con sinHistorial
  _modal = null; _modalLibre = false;
  cerrarRazonamiento({ sinHistorial: true });
  cerrarMenuCompartir({ sinHistorial: true });
  cerrarHerramientas({ sinHistorial: true });
  cerrarPreguntaIA({ sinHistorial: true });
  cerrarCondiciones({ sinHistorial: true });
  cerrarFarmacos({ sinHistorial: true });
  cerrarEjercicio({ sinHistorial: true });
  cerrarTiemposTejido({ sinHistorial: true });
  cerrarCuestionarios({ sinHistorial: true });
  _marcarOrigenHerr(false);
  cerrarTecladoNumerico();
  closePhaseSheet();
  closeSessionPanel();
  const banner = document.getElementById('confirmBanner');
  if (banner) {
    banner.remove();
    unlockBodyScroll();
    window.parent.postMessage({ type: 'PHYSIQ_WIDGET_SHOW' }, '*');
  }
}

function _setupSessionPanelDrag() {
  const panel = document.getElementById('sessionPanel');
  if (!panel) return;
  const EASE = 'transform 0.3s cubic-bezier(0.32,0.72,0,1)';
  let startY = 0, startTime = 0, dragging = false, delta = 0, snapTimer = null;
  let vvHeight = window.visualViewport ? window.visualViewport.height : window.innerHeight;

  // Closing the keyboard mid-drag resizes the visual viewport, which shifts
  // the panel's on-screen position by the same amount. Without compensating
  // startY, that shift cancels out the manual translateY delta and the sheet
  // feels stuck/resistant instead of following the finger.
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', () => {
      const newHeight = window.visualViewport.height;
      if (dragging) startY += newHeight - vvHeight;
      vvHeight = newHeight;
    });
  }

  panel.addEventListener('touchstart', e => {
    if (window.innerWidth > 768) return;
    if (e.touches[0].clientY - panel.getBoundingClientRect().top > 72) return;
    if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur();
    startY = e.touches[0].clientY;
    startTime = Date.now();
    delta = 0;
    dragging = true;
    clearTimeout(snapTimer);
    panel.style.transition = 'none';
  }, { passive: true });

  panel.addEventListener('touchmove', e => {
    if (!dragging) return;
    delta = Math.max(0, e.touches[0].clientY - startY);
    panel.style.transform = delta > 0 ? `translateY(${delta}px)` : 'translateY(0)';
  }, { passive: true });

  function onRelease() {
    if (!dragging) return;
    dragging = false;
    const velocity = delta / (Date.now() - startTime);
    if (delta > 80 || velocity > 0.3) {
      panel.style.transition = EASE;
      panel.style.transform = 'translateY(110%)';
      setTimeout(() => {
        panel.style.transition = 'none';
        closeSessionPanel();
        panel.style.transform = '';
        panel.style.transition = '';
      }, 300);
    } else {
      panel.style.transition = EASE;
      panel.style.transform = 'translateY(0)';
      snapTimer = setTimeout(() => {
        panel.style.transform = '';
        panel.style.transition = '';
      }, 310);
    }
  }

  panel.addEventListener('touchend', onRelease, { passive: true });
  panel.addEventListener('touchcancel', () => {
    if (!dragging) return;
    dragging = false;
    panel.style.transform = '';
    panel.style.transition = '';
  }, { passive: true });
}

function updateSessionChip(session) {
  const btn = document.getElementById('sessionBtn');
  if (!btn) return;
  if (!session || !session.patient) {
    _sessionLabel = '';
    btn.classList.remove('active');
  } else {
    _sessionLabel = `${session.patient} · ${session.date || '—'}`;
    btn.classList.add('active');
  }
  _updateSessionPanelTitle();
}

// «Borrar sesión»: el mismo diálogo centrado que el resto de confirmaciones
// (iconos, velo, Escape). Se cierra el panel de sesión mientras tanto; si se
// cancela, se vuelve a abrir, que es donde estaba quien pulsó la papelera.
// «¿Reiniciar o borrar?» del panel de sesión, plegado: los dos vuelven a la
// fase 1 y borran lo clínico; la diferencia es el nombre y lo que queda guardado
// en este navegador. Fuera del hub los datos solo viven aquí, y se dice.
function _ayudaReiniciarBorrarHTML() {
  const soloAqui = _enHub()
    ? ''
    : '<p>Sin el hub, la valoración solo está guardada en este navegador (24 h, y solo si tiene nombre). Para conservarla antes de borrarla, usa «⬇ Exportar».</p>';
  return `<details class="session-ayuda">
        <summary>¿Reiniciar o borrar?</summary>
        <p><strong>Reiniciar valoración</strong>: el mismo paciente, desde cero. Conserva el nombre y la sesión sigue guardada con él.</p>
        <p><strong>Borrar sesión</strong> (papelera junto al nombre): paciente nuevo, o al terminar. Borra también el nombre y no deja nada guardado; limpia la app si está abierta en otra pestaña o en el hub.</p>
        <p>Los dos borran los datos clínicos (fases 1 a 6, cuestionarios, informe y plan con IA y el audio) y conservan el modo de consulta.</p>
        ${soloAqui}
      </details>`;
}

function promptClearSession() {
  const panelAbierto = document.getElementById('sessionPanelOverlay')?.classList.contains('open');
  closeSessionPanel();
  const nombre = (state.patient || '').trim();
  showConfirmBanner('Borrar sesión',
    `Se borrarán todos los datos${nombre ? ` de «${_escHTML(nombre)}»` : ' de la valoración'} y la app volverá al inicio.${_avisoAudioSesion()}`,
    'Borrar sesión', _borrarSesion,
    { onCancel: () => { if (panelAbierto) toggleSessionPanel(); } });
}

function _borrarSesion() {
  _descartarAudioSesion();
  _sessionGen++; _sessionCleared = true;
  state.patient = '';
  // El panel sigue en el DOM con el nombre escrito, y saveSession() vuelca ese
  // campo al estado: hay que vaciarlo o el nombre volvería.
  const campo = document.getElementById('patientName');
  if (campo) campo.value = '';
  updateSessionChip(null);
  _softResetApp(); goToPhase(1);
  clearSession().then(() => { _sessionCh.postMessage({ type: 'SESSION_CLEAR' }); });
}

// ─── PHYSIQ EXPORT ───────────────────────────────────────────
function loadROMFromURL() {
  const raw = new URLSearchParams(location.search).get('rom');
  if (!raw) return;
  try {
    state.rom = JSON.parse(decodeURIComponent(escape(atob(raw))));
  } catch {}
}

function buildPhysiQPayload() {
  return {
    p:  state.patient ?? '',
    r:  state.region,
    la: state.lado || '',
    d:  new Date().toLocaleDateString('es-ES'),
    mo: state.motivoConsulta,
    sv: state.signosVitales,
    an: { ...state.antropometria, imc: calcImc(state.antropometria.peso, state.antropometria.talla) },
    me: state.mecanismo,
    ...(getCirugiaPayload() ? { cq: getCirugiaPayload() } : {}),
    ...(getHMPayload() ? { hm: getHMPayload() } : {}),
    ...(getDsPayload() ? { ds: getDsPayload() } : {}),
    ...(getLePayload() ? { le: getLePayload() } : {}),
    ...(getMaPayload() ? { ma: getMaPayload() } : {}),
    ...(getOpPayload() ? { op: getOpPayload() } : {}),
    ...(getEmPayload() ? { em: getEmPayload() } : {}),
    ...(getAcPayload() ? { ac: getAcPayload() } : {}),
    ...(getPkPayload() ? { pk: getPkPayload() } : {}),
    ...(getIePayload() ? { ie: getIePayload() } : {}),
    ...(getOnPayload() ? { on: getOnPayload() } : {}),
    ...(getFmPayload() ? { fm: getFmPayload() } : {}),
    cr: state.cronologia,
    rp: state.riesgoPsico,
    nr: state.severidad ?? null,   // null = no registrado (nunca un 0 por defecto)
    ir: state.irritabilidadNivel && state.irritabilidadDirecta ? `${state.irritabilidadNivel} (estimada)` : (state.irritabilidadNivel || null),
    ...payloadSintomas(state, ZONAS_SINTOMA[state.region] || []),   // z1 (zona de P1), ss (P2–P4)
    na: state.naturaleza,
    si: state.sistemicoAlerta,
    br: Object.entries(state.banderasRojas).filter(([, v]) => v === 'SI').map(([k]) => BR_LABELS[k]),
    sq: getSistemicoAffirmativeTexts(),
    ur: getUrgenciasActivas(),
    dv: getDerivacionesMedicas(),
    h:  hipotesisActivas().map(id => hipotesis(id)?.posquirurgica
        ? { id, name: hipotesis(id).name, sc: ETIQUETA_HIP_POSQ, lr: null, tr: {}, pq: true }
        : {
          id,
          name: HYPOTHESES[id]?.name ?? id,
          sc:   state.hypothesisScores[id]?.label ?? 'Sin evaluar',
          lr:   state.hypothesisScores[id]?.totalLR ?? null,
          tr:   state.testResults[id] ?? {},
          ...(esTratada(id) ? { dt: true } : {})
        }),
    pn: state.planNotes,
    fp: resumenFormularioPrevio(),
    ...(getCuestionariosPayload().length ? { cu: getCuestionariosPayload() } : {}),
    md: state.modo === 'breve' ? 'breve' : 'completo',
    ...(state.modo === 'breve' ? { pe: getPendientesBreve().map(p => p.texto) } : {}),
    // Sin preguntar (modo guía, docs/modo-guia.md): solo si hay algo, para no
    // cambiar la huella de los informes ya generados
    ...(lineasNoPreguntadas().length ? { np: lineasNoPreguntadas() } : {}),
    ...(esGuia() ? { rg: 'guia' } : {}),   // registro con grabadora externa: el texto libre está en el audio
    ...(state.rom ? { rom: state.rom } : {})
  };
}


// 📋 Notas: resumen abreviado para el propio fisio (texto en lib/resumenes.js)
function buildContextSummaryText() {
  return textoNotas(buildPhysiQPayload());
}

// Compartir y copiar son una sola acción: en táctil (fuera del hub) la hoja de
// compartir del sistema, que ya incluye «Copiar»; con ratón, o en el hub (el
// iframe suele bloquear navigator.share), se copia y se avisa. Mismo criterio
// que «⬇ Exportar».
export async function compartirTexto(text, { titulo, copiado }) {
  if (!_enHub() && window.matchMedia?.('(pointer: coarse)').matches && navigator.share) {
    try { await navigator.share({ title: titulo, text }); return; }
    catch (e) { if (e?.name === 'AbortError') return; }
  }
  try { await navigator.clipboard.writeText(text); showToast(copiado, 'success'); }
  catch { showToast('No se ha podido copiar el texto.', 'warning'); }
}

// «Notas clínicas» del menú de «📤 Compartir»: el resumen clínico abreviado
function compartirNotas() {
  cerrarMenuCompartir();
  registrarValoracionCompleta();
  compartirTexto(buildContextSummaryText(), { titulo: 'Notas clínicas — PhysiQ-Assessment', copiado: '✓ Notas clínicas copiadas al portapapeles' });
}

// 📄 Informe para el paciente / su médico (texto en lib/resumenes.js)
function buildInformeFisioterapiaText() {
  return textoInformePaciente(buildPhysiQPayload(), informeFormularioPrevio());
}

// «📤 Compartir» (barra inferior de la fase 5): un solo botón y un menú con
// cada documento — son para lectores distintos, así que siempre se elige.
// Cada opción registra la valoración completa (registrarValoracionCompleta).
function compartirInformePaciente() {
  cerrarMenuCompartir();
  registrarValoracionCompleta();
  compartirTexto(buildInformeFisioterapiaText(), { titulo: 'Informe de fisioterapia — PhysiQ-Assessment', copiado: '✓ Informe copiado — listo para pegar en tu plantilla' });
}

const _opcionCompartir = (accion, nombre, sub) => `
    <button type="button" class="compartir-op" onclick="${accion}()">
      <span class="compartir-op-nombre">${nombre}</span>
      <span class="compartir-op-sub">${sub}</span>
    </button>`;

// Hoja inferior en móvil / diálogo centrado en ancho (mismo patrón y CSS que
// el panel de sesión). En móvil empuja una entrada al historial, como el
// panel del razonamiento: el atrás de Android la cierra sin cambiar de fase.
let _compartirHistorial = false;
async function abrirMenuCompartir() {
  const overlay = document.getElementById('compartirOverlay');
  if (!overlay || overlay.classList.contains('open')) return;
  // Fase 6: el menú ofrece los documentos del plan (plan.js)
  if (state.currentPhase === 6) {
    if (!_planMod) return;
    document.getElementById('compartirOpciones').innerHTML = _planMod.opcionesCompartir().map(o => _opcionCompartir(o.accion, o.nombre, o.sub)).join('');
    return _abrirOverlayCompartir('btnCompartirPlan');
  }
  const conIA = !_enHub() && !!state.informeIA?.texto;
  // Puntos automáticos + «Antes de compartir», y cuántos siguen sin marcar
  let rev = { total: 0, pendientes: 0, altosPendientes: 0 };
  if (conIA) { try { rev = (await _cargarInformeIA()).estadoRevisionIA(); } catch { /* sin recuento */ } }
  const detalleIA = rev.pendientes
    ? `<span class="compartir-op-aviso${rev.altosPendientes ? ' alto' : ''}">⚠ ${rev.pendientes === rev.total ? rev.total : `${rev.pendientes} de ${rev.total}`} ${rev.total === 1 ? 'punto' : 'puntos'} sin revisar</span>`
    : rev.total ? `✓ ${rev.total === 1 ? 'Punto revisado' : `${rev.total} puntos revisados`}` : 'Documentación clínica';
  document.getElementById('compartirOpciones').innerHTML =
    _opcionCompartir('compartirInformePaciente', 'Para el paciente / médico', 'Informe de fisioterapia en lenguaje llano')
    + (conIA ? _opcionCompartir('compartirInformeIA', 'Informe clínico (IA)', detalleIA) : '')
    + _opcionCompartir('compartirNotas', 'Notas clínicas', 'Resumen abreviado para ti, con puntuaciones')
    + (_enHub() ? _opcionCompartir('finalizarValoracion', 'Enviar al informe', 'Deja la valoración lista en physiq-report') : '');
  _abrirOverlayCompartir('btnCompartir');
}

let _btnCompartirActivo = 'btnCompartir';
function _abrirOverlayCompartir(btnId) {
  const overlay = document.getElementById('compartirOverlay');
  _btnCompartirActivo = btnId;
  overlay.classList.add('open');
  document.getElementById(btnId)?.setAttribute('aria-expanded', 'true');
  lockBodyScroll();
  window.parent.postMessage({ type: 'PHYSIQ_WIDGET_HIDE' }, '*');
  if (_esMovil()) {
    _empujarEntrada({ phase: state.currentPhase, compartir: true });
    _compartirHistorial = true;
  }
  document.getElementById('compartirPanel').focus({ preventScroll: true });
}

// `desdeHistorial`: lo llama el popstate del atrás. `sinHistorial`: cierre
// forzado (el hub nos oculta) sin tocar el historial.
function cerrarMenuCompartir({ desdeHistorial = false, sinHistorial = false } = {}) {
  const overlay = document.getElementById('compartirOverlay');
  if (!overlay?.classList.contains('open')) return;
  overlay.classList.remove('open');
  const panel = document.getElementById('compartirPanel');
  panel.style.transform = ''; panel.style.transition = '';
  unlockBodyScroll();
  window.parent.postMessage({ type: 'PHYSIQ_WIDGET_SHOW' }, '*');
  if (_compartirHistorial) {
    _compartirHistorial = false;
    if (!desdeHistorial && !sinHistorial) { _popIgnorar = true; history.back(); }
  }
  const btn = document.getElementById(_btnCompartirActivo);
  btn?.setAttribute('aria-expanded', 'false');
  if (!sinHistorial) btn?.focus({ preventScroll: true });
}

function compartirInformeIA() {
  cerrarMenuCompartir();
  _cargarInformeIA().then(m => m.compartirInformeIA()).catch(() => {});
}

document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && document.getElementById('compartirOverlay')?.classList.contains('open')) cerrarMenuCompartir();
});

// ─── HERRAMIENTAS (cabecera, solo ≤768 px) ──────────────────────
// En móvil no caben como iconos sueltos los tiempos de tejido, los
// cuestionarios y «Preguntar a la IA» (decisión del usuario, 2026-10): un solo
// botón abre esta hoja y cada opción abre la suya. El menú conserva su entrada
// del historial y la herramienta pone la suya encima (decisión del usuario,
// 2026-10, para consultar varias seguidas): el atrás, o «‹ Herramientas» en la
// hoja (iOS instalada no tiene atrás), vuelve al menú; deslizar, tocar fuera o
// Escape cierra las dos y deja la fase (history.go(-2), _atrasHoja).
let _herrHistorial = false;
let _herrPendiente = false;  // herramientaElegir: la próxima entrada va encima de la del menú
let _herrOrigen = false;     // la hoja abierta tiene debajo la entrada del menú
function _marcarOrigenHerr(v) {
  _herrOrigen = v;
  document.body.classList.toggle('herr-volver', v);
}
function _entradaOverlay(st) {
  _empujarEntrada(st);
  if (_herrPendiente) { _herrPendiente = false; _marcarOrigenHerr(true); }
}
// Cierre de una hoja de herramienta que no viene del atrás: quita su entrada
// y, si se abrió desde el menú, también la de este
function _atrasHoja(despues = null) {
  _popIgnorar = true; _trasPop = despues;
  if (_herrOrigen) { _marcarOrigenHerr(false); history.go(-2); }
  else history.back();
}
// «‹ Herramientas»: lo mismo que el atrás del sistema (popstate)
function volverAHerramientas() {
  if (_herrOrigen) history.back();
}
// Botón de cabecera al que vuelve el foco: el de la herramienta si se ve
// (escritorio), si no el de «Herramientas»
const _botonCabecera = btn => (btn?.offsetParent ? btn : document.getElementById('herramientasBtn'));

// `enHistorial`: se vuelve desde una herramienta y la entrada del menú ya es
// la actual
function abrirHerramientas({ enHistorial = false } = {}) {
  const overlay = document.getElementById('herramientasOverlay');
  if (!overlay || overlay.classList.contains('open')) return;
  overlay.classList.add('open');
  document.getElementById('herramientasBtn')?.setAttribute('aria-expanded', 'true');
  lockBodyScroll();
  window.parent.postMessage({ type: 'PHYSIQ_WIDGET_HIDE' }, '*');
  if (enHistorial) _herrHistorial = true;
  else if (_esMovil()) {
    _empujarEntrada({ phase: state.currentPhase, herramientas: true });
    _herrHistorial = true;
  }
  document.getElementById('herramientasPanel').focus({ preventScroll: true });
}

// `traspaso`: se cierra para abrir una herramienta, que pone su entrada encima
// de la del menú y se queda con el foco
function cerrarHerramientas({ desdeHistorial = false, sinHistorial = false, traspaso = false } = {}) {
  const overlay = document.getElementById('herramientasOverlay');
  if (!overlay?.classList.contains('open')) return;
  overlay.classList.remove('open');
  const panel = document.getElementById('herramientasPanel');
  panel.style.transform = ''; panel.style.transition = '';
  unlockBodyScroll();
  window.parent.postMessage({ type: 'PHYSIQ_WIDGET_SHOW' }, '*');
  if (_herrHistorial) {
    _herrHistorial = false;
    if (traspaso) _herrPendiente = true;
    else if (!desdeHistorial && !sinHistorial) { _popIgnorar = true; history.back(); }
  }
  const btn = document.getElementById('herramientasBtn');
  btn?.setAttribute('aria-expanded', 'false');
  if (!sinHistorial && !traspaso) btn?.focus({ preventScroll: true });
}

function herramientaElegir(k) {
  cerrarHerramientas({ traspaso: true });
  ({ condiciones: abrirCondiciones, farmacos: abrirFarmacos, ejercicio: abrirEjercicio, tejidos: abrirTiemposTejido, cuestionarios: abrirCuestionarios, pregunta: abrirPreguntaIA })[k]?.();
  // Si la herramienta no llegó a abrirse, la entrada del menú sobra
  if (_herrPendiente) { _herrPendiente = false; _popIgnorar = true; history.back(); }
}

document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && document.getElementById('herramientasOverlay')?.classList.contains('open')) cerrarHerramientas();
});

// ─── PREGUNTAR A LA IA (cabecera, solo standalone) ──────────────
// Pregunta libre del clínico, en cualquier fase: abre Perplexity, Google (modo
// IA) o Claude en otra pestaña con la pregunta. Lo único que se añade del caso
// es la región («Contexto: valoración de hombro»), nunca datos del paciente;
// el aviso del diálogo pide no escribirlos. Mismo patrón que «📤 Compartir»:
// hoja inferior con atrás en móvil, diálogo centrado en ancho. El destino
// elegido es el mismo que el de «Ampliar con IA» (localStorage).
let _preguntaHistorial = false;
let _preguntaDestino = null;
// «Pregunta libre», «Fármacos» (docs/farmacologia.md, paso 1) o «Ejercicio»:
// siempre una de ellas; vuelve a «Pregunta libre» cada vez que se abre el diálogo.
let _preguntaTipo = TIPO_PREGUNTA_DEFECTO;
const _ctxPregunta = () => (state.region ? nombreRegion(state.region).toLowerCase() : '');

function _pintarPreguntaIA() {
  const d = _preguntaDestino;
  const t = _preguntaTipo;
  document.getElementById('preguntaTipos').innerHTML = Object.entries(TIPOS_PREGUNTA).map(([k, x]) =>
    `<button type="button" class="option-btn${k === t ? ' selected' : ''}" role="radio" aria-checked="${k === t}" data-tipo="${k}">${x.corto ? `<span class="btn-text-full">${x.nombre}</span><span class="btn-text-short">${x.corto}</span>` : x.nombre}</button>`).join('');
  document.getElementById('preguntaTexto').placeholder = TIPOS_PREGUNTA[t].placeholder;
  document.getElementById('preguntaTexto').setAttribute('aria-label', { farmacos: 'Fármacos o duda', ejercicio: 'Duda de prescripción de ejercicio' }[t] || 'Tu pregunta');
  const guion = document.getElementById('preguntaGuion');
  guion.textContent = TIPOS_PREGUNTA[t].guion || '';
  guion.hidden = !TIPOS_PREGUNTA[t].guion;
  document.getElementById('preguntaDestinos').innerHTML = Object.entries(DESTINOS_IA).map(([k, x]) =>
    `<button type="button" class="option-btn${k === d ? ' selected' : ''}" role="radio" aria-checked="${k === d}" data-destino="${k}">${x.nombre.replace(/ \(.*\)$/, '')}</button>`).join('');
  document.getElementById('preguntaVentaja').textContent = DESTINOS_IA[d].ventaja;
  const ir = document.getElementById('preguntaIr');
  ir.textContent = `Preguntar en ${DESTINOS_IA[d].nombre.replace(/ \(.*\)$/, '')} ↗`;
  const ctx = _ctxPregunta();
  document.getElementById('preguntaNota').textContent =
    `Se envía ${TIPOS_PREGUNTA[t].guion ? 'lo que escribas, un guion de lo que debe cubrir' : 'tu pregunta'}${ctx ? ` y la región («valoración de ${ctx}»)` : ''}, y se pide que use fuentes científicas y las enlace. ${NOTA_CUENTAS}`;
  _actualizarPreguntaIr();
}

function _actualizarPreguntaIr() {
  const ir = document.getElementById('preguntaIr');
  const q = document.getElementById('preguntaTexto').value.trim();
  ir.setAttribute('aria-disabled', q.length < 3 ? 'true' : 'false');
  ir.href = q.length < 3 ? '#' : urlIA(_preguntaDestino, promptPregunta({ contexto: _ctxPregunta(), pregunta: q, tipo: _preguntaTipo }));
}

// `tipo`: «Preguntar a la IA sobre fármacos →» de la guía de fármacos lo abre
// ya en esa modalidad; el botón de la cabecera, en «Pregunta libre».
function abrirPreguntaIA({ tipo } = {}) {
  const overlay = document.getElementById('preguntaOverlay');
  if (!overlay || overlay.classList.contains('open') || _enHub()) return;
  _preguntaDestino = destinoIA();
  _preguntaTipo = TIPOS_PREGUNTA[tipo] ? tipo : TIPO_PREGUNTA_DEFECTO;
  _pintarPreguntaIA();
  _pintarMicPregunta();
  overlay.classList.add('open');
  document.getElementById('preguntaIABtn')?.setAttribute('aria-expanded', 'true');
  lockBodyScroll();
  if (_esMovil()) {
    _entradaOverlay({ phase: state.currentPhase, pregunta: true });
    _preguntaHistorial = true;
  }
  _ajustarPreguntaTeclado();
  // En táctil (móvil, tablet) el foco va al diálogo, no al texto: si no, se
  // despliega el teclado nada más abrir y tapa los destinos y el 🎤.
  const tactil = window.matchMedia?.('(pointer: coarse)').matches;
  document.getElementById(tactil ? 'preguntaPanel' : 'preguntaTexto').focus({ preventScroll: true });
}

// 🎤 junto al título (el mismo dictado que los demás campos, toggleDictation).
// Desactivado mientras se graba la sesión (grabadora.js): el dictado y la
// grabación se disputarían el micrófono y en Android falla uno de los dos.
function _pintarMicPregunta() {
  const cab = document.getElementById('preguntaCabecera');
  if (!cab) return;
  let btn = cab.querySelector('.mic-btn');
  if (!btn) {
    const html = _renderMicButton('preguntaTexto');
    if (!html) return;
    cab.insertAdjacentHTML('beforeend', html);
    btn = cab.querySelector('.mic-btn');
  }
  const grabando = document.body.classList.contains('grab-activa');
  btn.disabled = grabando;
  btn.title = grabando ? 'Dictado no disponible mientras se graba la sesión' : 'Dictar por voz';
}

// Al cerrar o enviar: abort() (no stop()) y sin onresult, para que un último
// resultado no escriba en la caja ya oculta o recién vaciada.
function _pararDictadoPregunta() {
  const btn = document.querySelector('#preguntaCabecera .mic-btn');
  const rec = btn?._recognition;
  if (!rec) return;
  rec.onresult = null;
  try { rec.abort(); } catch { /* ya parado */ }
  btn._recognition = null;
  btn.classList.remove('listening');
}

function cerrarPreguntaIA({ desdeHistorial = false, sinHistorial = false } = {}) {
  const overlay = document.getElementById('preguntaOverlay');
  if (!overlay?.classList.contains('open')) return;
  _pararDictadoPregunta();
  overlay.classList.remove('open');
  overlay.style.paddingBottom = '';
  const panel = document.getElementById('preguntaPanel');
  panel.style.transform = ''; panel.style.transition = '';
  unlockBodyScroll();
  if (_preguntaHistorial) {
    _preguntaHistorial = false;
    if (!desdeHistorial && !sinHistorial) _atrasHoja();
  }
  const btn = document.getElementById('preguntaIABtn');
  btn?.setAttribute('aria-expanded', 'false');
  if (!sinHistorial) _botonCabecera(btn)?.focus({ preventScroll: true });
}

// Con el teclado abierto en móvil, la hoja se apoya encima de él en vez de
// quedar tapada (iOS no encoge el viewport de diseño, solo el visual).
function _ajustarPreguntaTeclado() {
  const overlay = document.getElementById('preguntaOverlay');
  const vv = window.visualViewport;
  if (!overlay?.classList.contains('open') || !vv) return;
  const teclado = Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop));
  overlay.style.paddingBottom = _esMovil() && teclado > 0 ? `${teclado}px` : '';
}
window.visualViewport?.addEventListener('resize', _ajustarPreguntaTeclado);

document.getElementById('preguntaTexto')?.addEventListener('input', _actualizarPreguntaIr);
document.getElementById('preguntaTexto')?.addEventListener('keydown', e => {
  if (e.key !== 'Enter' || e.shiftKey || e.isComposing) return;
  e.preventDefault();
  document.getElementById('preguntaIr').click();
});
document.getElementById('preguntaTipos')?.addEventListener('click', e => {
  const b = e.target instanceof Element ? e.target.closest('[data-tipo]') : null;
  if (!b || b.dataset.tipo === _preguntaTipo) return;
  _preguntaTipo = b.dataset.tipo;
  _pintarPreguntaIA();
});
document.getElementById('preguntaDestinos')?.addEventListener('click', e => {
  const b = e.target instanceof Element ? e.target.closest('[data-destino]') : null;
  if (!b) return;
  _preguntaDestino = b.dataset.destino;
  guardarDestinoIA(_preguntaDestino);
  _pintarPreguntaIA();
});
// <a target="_blank"> con el href ya calculado: el navegador no lo bloquea
// como haría con un window.open. Vacía, no navega y devuelve el foco al texto.
document.getElementById('preguntaIr')?.addEventListener('click', e => {
  const texto = document.getElementById('preguntaTexto');
  _actualizarPreguntaIr();
  if (texto.value.trim().length < 3) { e.preventDefault(); texto.focus(); return; }
  _pararDictadoPregunta();
  guardarDestinoIA(_preguntaDestino);
  setTimeout(() => { texto.value = ''; cerrarPreguntaIA(); }, 0);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && document.getElementById('preguntaOverlay')?.classList.contains('open')) cerrarPreguntaIA();
});

// ─── TIEMPOS DE RECUPERACIÓN DE TEJIDOS (cabecera, ⏱) ───────────
// Consulta en cualquier fase, también en el hub: el diagrama de
// data/tejidos.js (lib/tejidos.js). Con mecanismo Post-quirúrgico y semanas
// desde la cirugía, una línea «Hoy». Solo lee el estado para pintar; nada va
// al payload ni a los resúmenes. Mismo patrón que «✨ Preguntar a la IA»:
// hoja inferior con atrás en móvil, diálogo centrado en ancho.
let _tejidosHistorial = false;

// Filtro por tejido («Todos», «Ligamento»…): preferencia de este dispositivo,
// como el tema o el destino de la IA (localStorage, con try/catch).
const _CLAVE_FILTRO_TEJIDOS = 'physiq-assessment-tejidos-filtro';
// «Este paciente» (Fase J) no se guarda: depende de las hipótesis de esta valoración.
// Con alguna hipótesis activa que tenga filas (porHipotesis, data/tejidos.js), el panel
// se abre con ese filtro; tocar otra pastilla lo cambia hasta que se cierre.
let _filtroTejidosSesion = null;
function _filtroTejidos() {
  if (_filtroTejidosSesion) return _filtroTejidosSesion;
  try { return localStorage.getItem(_CLAVE_FILTRO_TEJIDOS) || 'todos'; } catch { return 'todos'; }
}
function _pacienteTejidos() {
  // Con la tarjeta de la osteoporosis y alguna fractura vertebral, su fila
  // (docs/osteoporosis.md, decisión 10), aunque ninguna hipótesis la enlace
  const op = state.osteoporosis;
  const { ids, hipotesis, sinFilas, soloFila, condiciones } = filasPaciente(TIEMPOS_TEJIDO, state.activeHypotheses || [], {
    posquirurgico: esPosquirurgico(state.mecanismo), mecanismo: state.mecanismo, cronologia: state.cronologia,
    condiciones: fracturaVertebral(op) ? ['fracturaVertebral'] : [],
  });
  const nombre = h => HYPOTHESES[h]?.name || h;
  const conds = condiciones.map(() => ({ tarjeta: 'Osteoporosis o fragilidad ósea', nombre: OP.textos.tejidosNombre,
    notaHTML: op.causa === 'plo' ? citasEnTexto(OP.textos.tejidosPLO) : '' }));
  return ids.length || sinFilas.length
    ? { ids, soloFila, nombres: hipotesis.map(nombre), sinPlazo: sinFilas.map(nombre), condiciones: conds } : null;
}
function _pintarTiemposTejido() {
  _cerrarInfoBarra({ sinFoco: true });
  const posquirurgico = esPosquirurgico(state.mecanismo);
  document.getElementById('tejidosCuerpo').innerHTML = tiemposTejidoHTML(TIEMPOS_TEJIDO, {
    posquirurgico, semanas: posquirurgico ? semanasCirugia(state.cirugia) : null, filtro: _filtroTejidos(), REF: _refTejidos,
    paciente: _pacienteTejidos(),
  });
  const fila = document.querySelector('#tejidosCuerpo .tej-filtro');
  if (!fila) return;
  // La pastilla activa, a la vista aunque esté al final de la fila
  const activa = fila.querySelector('.tej-filtro-btn.activo');
  if (activa) fila.scrollLeft = Math.max(0, activa.offsetLeft - fila.offsetLeft - 16);
  _bordesScroll(fila);
  fila.addEventListener('scroll', () => _bordesScroll(fila), { passive: true });
}
// Degradado en el lado por el que quedan pastillas o chips fuera de la vista
// (filtro de tejidos y filas de chips de los campos de texto)
function _bordesScroll(fila) {
  const max = fila.scrollWidth - fila.clientWidth;
  fila.classList.toggle('mas-izda', fila.scrollLeft > 2);
  fila.classList.toggle('mas-dcha', fila.scrollLeft < max - 2);
}
// ⓘ «Cómo leer el diagrama» (decisión del usuario, 2026-12): la franja de fases, la leyenda,
// la ayuda de «Hoy», las notas y las fuentes salen del final de la lista a su propia vista,
// como «← Cuestionarios» en la calculadora: «← Diagrama» (o Escape) vuelve al mismo sitio.
// Solo cambia lo que se ve (clase .ver-leyenda en el panel): al imprimir sale todo, como antes.
let _yTejidos = 0;
function verLeyendaTejidos(ver, { fases = false } = {}) {
  const panel = document.getElementById('tejidosPanel'), cuerpo = document.getElementById('tejidosCuerpo');
  if (!panel || !cuerpo || panel.classList.contains('ver-leyenda') === ver) return;
  _cerrarInfoBarra({ sinFoco: true });
  if (ver) _yTejidos = cuerpo.scrollTop;
  panel.classList.toggle('ver-leyenda', ver);
  document.getElementById('tejidosTitulo').textContent = ver ? 'Cómo leer el diagrama' : 'Tiempos de recuperación de tejidos';
  cuerpo.scrollTop = ver ? 0 : _yTejidos;
  if (ver && fases) cuerpo.querySelector('.tej-fases')?.scrollIntoView({ block: 'start' });
  (ver ? cuerpo.querySelector('[data-tej-volver]') : document.getElementById('tejLeyendaBtn'))?.focus({ preventScroll: true });
}
document.getElementById('tejidosCuerpo')?.addEventListener('click', e => {
  const barra = e.target instanceof Element ? e.target.closest('.tej-barra[data-barra]') : null;
  if (barra) { _alternarInfoBarra(barra); return; }
  if (e.target instanceof Element && e.target.closest('[data-tej-volver]')) { verLeyendaTejidos(false); return; }
  // La tira de fases del eje lleva a su explicación
  if (e.target instanceof Element && e.target.closest('.tej-eje')) { verLeyendaTejidos(true, { fases: true }); return; }
  const b = e.target instanceof Element ? e.target.closest('[data-filtro-tejido]') : null;
  if (!b) return;
  if (b.dataset.filtroTejido === FILTRO_PACIENTE) _filtroTejidosSesion = FILTRO_PACIENTE;
  else {
    _filtroTejidosSesion = null;
    try { localStorage.setItem(_CLAVE_FILTRO_TEJIDOS, b.dataset.filtroTejido); } catch { /* sin preferencia guardada */ }
  }
  _pintarTiemposTejido();
  const cuerpo = document.getElementById('tejidosCuerpo');
  cuerpo.scrollTop = 0;
  // El foco vuelve a la pastilla de ese tejido (también si se tocó su título de grupo)
  cuerpo.querySelector(`.tej-filtro-btn[data-grupo="${b.dataset.grupo}"]`)?.focus({ preventScroll: true });
});

// Tarjeta de una barra (infoBarraHTML, lib/tejidos.js): su gravedad, qué mide,
// su plazo y sus fuentes con enlace, junto a la barra tocada, para no bajar hasta
// la leyenda. Es la ficha flotante común (ficha.js, la misma de las citas): se
// cierra al tocar fuera o la misma barra, con Escape (antes que el panel), al
// desplazar, al cambiar el filtro y al cerrar el panel.
// Registro de referencias para enlazar las fuentes (de la tarjeta y de las notas de
// grupo): se carga con import() al abrir el panel, como el «Ampliar» de la fase 4b.
// Si llega con algo ya pintado, pone los enlaces; si falla, las fuentes quedan sin enlace.
let _refTejidos = null;
function _cargarRefTejidos() {
  if (_refTejidos) return;
  registroReferencias().then(REF => {
    _refTejidos = REF;
    document.querySelectorAll('#tejidosCuerpo .tej-grupo-fuentes ul[data-claves]')
      .forEach(ul => { ul.innerHTML = fuentesTejidoHTML(ul.dataset.claves.split('|'), REF); });
    const barra = fichaAbierta();
    if (barra?.matches('.tej-barra[data-barra]')) actualizarFicha(_infoBarraHTML(barra));
  });
}
const _infoBarraHTML = barra => infoBarraHTML(TIEMPOS_TEJIDO, barra.dataset.barra, _refTejidos);
function _alternarInfoBarra(barra) {
  alternarFicha(barra, _infoBarraHTML(barra), { id: 'tejInfo', clase: 'tej-info' });
}
function _cerrarInfoBarra({ sinFoco = false } = {}) {
  if (fichaAbierta()?.matches('.tej-barra[data-barra]')) cerrarFicha({ sinFoco });
}

function abrirTiemposTejido() {
  const overlay = document.getElementById('tejidosOverlay');
  if (!overlay || overlay.classList.contains('open')) return;
  _cargarRefTejidos();
  _filtroTejidosSesion = _pacienteTejidos()?.ids.length ? FILTRO_PACIENTE : null;
  _pintarTiemposTejido();
  overlay.classList.add('open');
  document.getElementById('tejidosBtn')?.setAttribute('aria-expanded', 'true');
  lockBodyScroll();
  window.parent.postMessage({ type: 'PHYSIQ_WIDGET_HIDE' }, '*');
  if (_esMovil()) {
    _entradaOverlay({ phase: state.currentPhase, tejidos: true });
    _tejidosHistorial = true;
  }
  const panel = document.getElementById('tejidosPanel');
  panel.scrollTop = 0;
  panel.focus({ preventScroll: true });
}

function cerrarTiemposTejido({ desdeHistorial = false, sinHistorial = false } = {}) {
  const overlay = document.getElementById('tejidosOverlay');
  if (!overlay?.classList.contains('open')) return;
  overlay.classList.remove('open');
  _cerrarInfoBarra({ sinFoco: true });
  verLeyendaTejidos(false);
  const panel = document.getElementById('tejidosPanel');
  panel.style.transform = ''; panel.style.transition = '';
  unlockBodyScroll();
  window.parent.postMessage({ type: 'PHYSIQ_WIDGET_SHOW' }, '*');
  if (_tejidosHistorial) {
    _tejidosHistorial = false;
    if (!desdeHistorial && !sinHistorial) _atrasHoja();
  }
  const btn = document.getElementById('tejidosBtn');
  btn?.setAttribute('aria-expanded', 'false');
  if (!sinHistorial) _botonCabecera(btn)?.focus({ preventScroll: true });
}
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape' || !document.getElementById('tejidosOverlay')?.classList.contains('open')) return;
  // Desde «Cómo leer el diagrama», un paso atrás: vuelve al diagrama
  if (document.getElementById('tejidosPanel')?.classList.contains('ver-leyenda')) verLeyendaTejidos(false);
  else cerrarTiemposTejido();
});

// ─── Condiciones especiales (cabecera, cualquier fase, también en el hub) ───
// Guía de lectura (docs/condiciones-especiales.md): cuándo pensar en cada
// condición que la app solo activa si se marca, y un botón que lleva a su
// tarjeta (fase 1) o a su pregunta (fase 2) y la resalta. Nunca marca nada ni
// guarda nada. Mismo patrón que «Tiempos de recuperación».
let _condHistorial = false;
function abrirCondiciones() {
  const overlay = document.getElementById('condOverlay');
  if (!overlay || overlay.classList.contains('open')) return;
  document.getElementById('condCuerpo').innerHTML = condicionesHTML(state);
  overlay.classList.add('open');
  document.getElementById('condBtn')?.setAttribute('aria-expanded', 'true');
  lockBodyScroll();
  window.parent.postMessage({ type: 'PHYSIQ_WIDGET_HIDE' }, '*');
  if (_esMovil()) {
    _entradaOverlay({ phase: state.currentPhase, condiciones: true });
    _condHistorial = true;
  }
  const panel = document.getElementById('condPanel');
  panel.scrollTop = 0;
  panel.focus({ preventScroll: true });
}

// `despues`: lo que hay que hacer cuando la entrada del historial de la hoja
// ya se ha ido (navegar a otra fase antes crearía dos navegaciones a la vez)
function cerrarCondiciones({ desdeHistorial = false, sinHistorial = false, despues = null } = {}) {
  const overlay = document.getElementById('condOverlay');
  if (!overlay?.classList.contains('open')) return;
  overlay.classList.remove('open');
  cerrarFicha({ sinFoco: true });
  const panel = document.getElementById('condPanel');
  panel.style.transform = ''; panel.style.transition = '';
  unlockBodyScroll();
  window.parent.postMessage({ type: 'PHYSIQ_WIDGET_SHOW' }, '*');
  const btn = document.getElementById('condBtn');
  btn?.setAttribute('aria-expanded', 'false');
  if (_condHistorial) {
    _condHistorial = false;
    if (!desdeHistorial && !sinHistorial) {
      _atrasHoja(despues);
      if (!despues) _botonCabecera(btn)?.focus({ preventScroll: true });
      return;
    }
  }
  if (despues) despues();
  else if (!sinHistorial) _botonCabecera(btn)?.focus({ preventScroll: true });
}

// Botón de una fila: cierra el diálogo y lleva a la tarjeta (fase 1) o a la
// pregunta del cribado (fase 2), resaltada. No marca nada.
function irACondicion(id) {
  const c = CONDICIONES.find(x => x.id === id);
  if (!c) return;
  const ir = c.destino.pregunta
    ? () => irAPreguntaCribado(c.destino.pregunta)
    : () => {
      goToPhase(1);
      setTimeout(() => {
        const card = document.getElementById(c.destino.tarjeta);
        if (!card) return;
        card.scrollIntoView({ behavior: 'smooth', block: 'center' });
        card.classList.remove('flash-destacar');
        void card.offsetWidth;
        card.classList.add('flash-destacar');
      }, 150);
    };
  // Fila de una región que no es la elegida (decisión 9): sin región, la
  // elige y navega; con otra, pregunta antes (borra el cribado), siempre,
  // aunque no se haya pasado de la fase 2. Cancelar vuelve a la guía.
  if (c.region && state.region !== c.region) {
    const cambiar = () => {
      applyRegionChange(c.region, document.querySelector(`.region-card[data-region="${c.region}"]`));
      ir();
    };
    const aviso = avisoCambioRegion(c, state);
    cerrarCondiciones({
      despues: aviso
        ? () => showConfirmBanner(aviso.titulo, aviso.texto, 'Cambiar región', cambiar, { onCancel: abrirCondiciones })
        : cambiar,
    });
    return;
  }
  cerrarCondiciones({ despues: ir });
}
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && document.getElementById('condOverlay')?.classList.contains('open')) cerrarCondiciones();
});

// ─── Guía de fármacos (cabecera, cualquier fase, también en el hub) ───
// docs/farmacologia.md, paso 2: qué vigilar por familia de fármacos
// (data/farmacos.js, lib/farmacos.js). No lee ni guarda datos del paciente.
// Mismo patrón que «Condiciones especiales».
let _farmHistorial = false;
// `familia` (opcional): abre la guía ya en esa familia (p. ej. desde la tarjeta
// del anticoagulado, docs/anticoagulado.md, decisión 15).
// Con familias del paciente se abre en «Este paciente» (como los tiempos de
// tejido), salvo si `familia` no es una de ellas; `filtro: 'paciente'` lo pide.
let _filtroFarmSesion = '';
function _pintarGuiaFarmacos() {
  document.getElementById('farmCuerpo').innerHTML = farmacosHTML({ paciente: _pacienteFarmacos(), filtro: _filtroFarmSesion });
}
function abrirFarmacos(opts) {
  const overlay = document.getElementById('farmOverlay');
  if (!overlay || overlay.classList.contains('open')) return;
  const paciente = _pacienteFarmacos();
  const fuera = typeof opts?.familia === 'string' && !paciente.some(x => x.id === opts.familia);
  _filtroFarmSesion = paciente.length && !fuera ? FILTRO_PACIENTE_FARM : '';
  _pintarGuiaFarmacos();
  const familia = typeof opts?.familia === 'string' ? document.querySelector(`#farmCuerpo [data-familia="${opts.familia}"]`) : null;
  if (familia) familia.open = true;
  overlay.classList.add('open');
  document.getElementById('farmBtn')?.setAttribute('aria-expanded', 'true');
  lockBodyScroll();
  window.parent.postMessage({ type: 'PHYSIQ_WIDGET_HIDE' }, '*');
  if (_esMovil()) {
    _entradaOverlay({ phase: state.currentPhase, farmacos: true });
    _farmHistorial = true;
  }
  const panel = document.getElementById('farmPanel');
  panel.scrollTop = 0;
  if (familia) panel.scrollTop = familia.getBoundingClientRect().top - panel.getBoundingClientRect().top - 8;
  panel.focus({ preventScroll: true });
}

function cerrarFarmacos({ desdeHistorial = false, sinHistorial = false, despues = null } = {}) {
  const overlay = document.getElementById('farmOverlay');
  if (!overlay?.classList.contains('open')) return;
  overlay.classList.remove('open');
  cerrarFicha({ sinFoco: true });
  const panel = document.getElementById('farmPanel');
  panel.style.transform = ''; panel.style.transition = '';
  unlockBodyScroll();
  window.parent.postMessage({ type: 'PHYSIQ_WIDGET_SHOW' }, '*');
  const btn = document.getElementById('farmBtn');
  btn?.setAttribute('aria-expanded', 'false');
  if (_farmHistorial) {
    _farmHistorial = false;
    if (!desdeHistorial && !sinHistorial) {
      _atrasHoja(despues);
      if (!despues) _botonCabecera(btn)?.focus({ preventScroll: true });
      return;
    }
  }
  if (despues) despues();
  else if (!sinHistorial) _botonCabecera(btn)?.focus({ preventScroll: true });
}

// «Preguntar a la IA sobre fármacos →» (familias pendientes): cierra la guía y
// abre el diálogo en la modalidad «Fármacos». No en el hub (no hay diálogo).
function farmacosPreguntarIA() {
  if (_enHub()) return;
  cerrarFarmacos({ despues: () => abrirPreguntaIA({ tipo: 'farmacos' }) });
}
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && document.getElementById('farmOverlay')?.classList.contains('open')) cerrarFarmacos();
});
// «Este paciente»: un toque filtra, otro vuelve a todas (nunca se guarda)
document.addEventListener('click', e => {
  const b = e.target instanceof Element ? e.target.closest('#farmCuerpo [data-filtro-farmaco]') : null;
  if (!b) return;
  _filtroFarmSesion = b.dataset.filtroFarmaco === FILTRO_PACIENTE_FARM ? FILTRO_PACIENTE_FARM : '';
  _pintarGuiaFarmacos();
  document.getElementById('farmPanel').scrollTop = 0;
  document.querySelector('#farmCuerpo [data-filtro-farmaco]')?.focus({ preventScroll: true });
}, true);   // en captura: el panel corta la propagación del click (como «✨ IA»)
// «Ficha técnica (CIMA)»: el enlace abre el buscador de CIMA (vacío: no admite
// enlazar a una búsqueda) y aquí se copia el nombre para pegarlo. El enlace
// sigue su curso; si el portapapeles falla (iframe del hub), el aviso lo dice.
document.addEventListener('click', e => {
  const a = e.target instanceof Element ? e.target.closest('#farmCuerpo a[data-cima]') : null;
  if (!a) return;
  const n = a.dataset.cima;
  const fallo = () => showToast(textoCima(TEXTOS_FARMACOS.cimaSinCopiar, n), 'warning');
  try { navigator.clipboard.writeText(n).then(() => showToast(textoCima(TEXTOS_FARMACOS.cimaCopiado, n), 'success'), fallo); }
  catch { fallo(); }
}, true);

// ─── Efectos del ejercicio (cabecera, cualquier fase, también en el hub) ───
// docs/efectos-ejercicio.md: qué hace el ejercicio en el cuerpo y hasta dónde
// llega la evidencia (data/ejercicio.js, lib/ejercicio.js). No lee ni guarda
// datos del paciente. Mismo patrón que la guía de fármacos.
let _ejercicioHistorial = false;
// `bloque` (opcional): abre la guía ya en ese bloque (el enlace «Para explicárselo
// al paciente →» de la fase 6, docs/efectos-ejercicio.md); una clave que no es
// de un bloque escrito no hace nada.
function abrirEjercicio(opts) {
  const overlay = document.getElementById('ejercicioOverlay');
  if (!overlay || overlay.classList.contains('open')) return;
  document.getElementById('ejercicioCuerpo').innerHTML = ejercicioHTML();
  const bloque = typeof opts?.bloque === 'string'
    ? [...document.querySelectorAll('#ejercicioCuerpo [data-bloque]')].find(d => d.dataset.bloque === opts.bloque) : null;
  if (bloque) bloque.open = true;
  overlay.classList.add('open');
  document.getElementById('ejercicioBtn')?.setAttribute('aria-expanded', 'true');
  lockBodyScroll();
  window.parent.postMessage({ type: 'PHYSIQ_WIDGET_HIDE' }, '*');
  if (_esMovil()) {
    _entradaOverlay({ phase: state.currentPhase, ejercicio: true });
    _ejercicioHistorial = true;
  }
  const panel = document.getElementById('ejercicioPanel');
  panel.scrollTop = 0;
  if (bloque) panel.scrollTop = bloque.getBoundingClientRect().top - panel.getBoundingClientRect().top - 8;
  panel.focus({ preventScroll: true });
}

function cerrarEjercicio({ desdeHistorial = false, sinHistorial = false, despues = null } = {}) {
  const overlay = document.getElementById('ejercicioOverlay');
  if (!overlay?.classList.contains('open')) return;
  overlay.classList.remove('open');
  cerrarFicha({ sinFoco: true });
  const panel = document.getElementById('ejercicioPanel');
  panel.style.transform = ''; panel.style.transition = '';
  unlockBodyScroll();
  window.parent.postMessage({ type: 'PHYSIQ_WIDGET_SHOW' }, '*');
  const btn = document.getElementById('ejercicioBtn');
  btn?.setAttribute('aria-expanded', 'false');
  if (_ejercicioHistorial) {
    _ejercicioHistorial = false;
    if (!desdeHistorial && !sinHistorial) {
      _atrasHoja(despues);
      if (!despues) _botonCabecera(btn)?.focus({ preventScroll: true });
      return;
    }
  }
  if (despues) despues();
  else if (!sinHistorial) _botonCabecera(btn)?.focus({ preventScroll: true });
}
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && document.getElementById('ejercicioOverlay')?.classList.contains('open')) cerrarEjercicio();
});
// Chip de nivel de una afirmación: abre la ficha flotante con su explicación
// (en captura: el panel corta la propagación del click, como «✨ IA» y las citas)
document.addEventListener('click', e => {
  const b = e.target instanceof Element ? e.target.closest('#ejercicioCuerpo button.ej-nivel') : null;
  if (!b) return;
  alternarFicha(b, nivelFichaHTML(b.dataset.nivel), { id: 'ejNivelFicha', clase: 'ej-ficha-flotante' });
}, true);

// ─── Calculadora de cuestionarios (cabecera, cualquier fase, también en el hub) ───
// El paciente rellena la hoja en papel; aquí se toca el valor de cada ítem y
// se ve la puntuación y su interpretación al momento (lib/cuestionarios.js,
// data/cuestionarios.js). Las respuestas van en state.cuestionarios y el
// resultado al payload (`cu`), a 📋 Notas y al informe con IA. Mismo patrón
// que «Tiempos de recuperación»: hoja inferior con atrás en móvil, diálogo
// centrado en ancho. Dentro, lista de cuestionarios o el de `_cuestActivo`.
let _cuestHistorial = false;
let _cuestActivo = null;

function getCuestionariosPayload() {
  return resumenCuestionarios(CUESTIONARIOS, state.cuestionarios || {});
}

function _defCuest(id) { return CUESTIONARIOS.find(d => d.id === id); }
function _respuestasCuest(id) { return state.cuestionarios?.[id]?.r || {}; }

function _pintarCuestionarios({ foco } = {}) {
  const cuerpo = document.getElementById('cuestCuerpo');
  const titulo = document.getElementById('cuestTitulo');
  const def = _cuestActivo && _defCuest(_cuestActivo);
  titulo.textContent = 'Cuestionarios';
  if (def) {
    cuerpo.innerHTML = formularioCuestionarioHTML(def, _respuestasCuest(def.id));
  } else {
    _cuestActivo = null;
    cuerpo.innerHTML = listaCuestionariosHTML(CUESTIONARIOS, GRUPOS_CUESTIONARIO, state.cuestionarios || {}, { region: state.region });
  }
  cuerpo.scrollTop = 0;
  observarFilas(cuerpo);
  if (foco) cuerpo.querySelector(foco)?.focus({ preventScroll: true });
}

// Un toque: guarda la respuesta y repinta solo ese ítem y el resultado, para
// no perder la posición. Un segundo toque sobre la opción marcada la borra
// (regla de la app para grupos sin valor por defecto); en `marcas`, alterna.
function _tocarCuest(item, valorTxt) {
  const def = _defCuest(_cuestActivo);
  const it = def?.items.find(x => String(x.n) === item);
  if (!it) return;
  const tipo = it.tipo || 'escala';
  const valor = tipo === 'sino' || valorTxt === 'na' ? valorTxt : Number(valorTxt);
  const reg = state.cuestionarios[def.id] ||= { r: {} };
  const actual = reg.r[it.n];
  if (tipo === 'marcas') {
    const lista = Array.isArray(actual) ? [...actual] : [];
    const i = lista.indexOf(valor);
    if (i >= 0) lista.splice(i, 1); else lista.push(valor);
    lista.sort((a, b) => a - b);
    if (lista.length) reg.r[it.n] = lista; else delete reg.r[it.n];
  } else if (actual === valor) delete reg.r[it.n];
  else reg.r[it.n] = valor;
  if (!Object.keys(reg.r).length) delete state.cuestionarios[def.id];
  const r = _respuestasCuest(def.id);
  const nodo = document.querySelector(`#cuestCuerpo .cuest-item[data-item="${it.n}"]`);
  if (nodo) {
    nodo.outerHTML = itemCuestionarioHTML(def, it, r[it.n]);
    observarFilas(document.querySelector(`#cuestCuerpo .cuest-item[data-item="${it.n}"]`));
    document.querySelector(`#cuestCuerpo .cuest-item[data-item="${it.n}"] .cuest-op[data-valor="${valorTxt}"]`)?.focus({ preventScroll: true });
  }
  document.getElementById('cuestResultado').innerHTML = resultadoCuestionarioHTML(def, r);
  const borrar = document.querySelector('#cuestCuerpo [data-cuest-borrar]');
  if (borrar) borrar.disabled = !Object.keys(r).length;
  saveSession();
}

// Ítems `numero` (mm de una escala visual): se guarda al teclear; vacío o
// fuera de rango no cuenta. Solo se repinta el resultado, no el ítem, para no
// perder el foco del campo.
document.getElementById('cuestCuerpo')?.addEventListener('input', e => {
  const campo = e.target instanceof HTMLInputElement && e.target.classList.contains('cuest-num') ? e.target : null;
  const def = campo && _defCuest(_cuestActivo);
  const n = campo?.closest('.cuest-item')?.dataset.item;
  if (!def || !n) return;
  const reg = state.cuestionarios[def.id] ||= { r: {} };
  const v = campo.value === '' ? NaN : Number(campo.value);
  if (Number.isFinite(v)) reg.r[n] = v; else delete reg.r[n];
  if (!Object.keys(reg.r).length) delete state.cuestionarios[def.id];
  const r = _respuestasCuest(def.id);
  document.getElementById('cuestResultado').innerHTML = resultadoCuestionarioHTML(def, r);
  const borrar = document.querySelector('#cuestCuerpo [data-cuest-borrar]');
  if (borrar) borrar.disabled = !Object.keys(r).length;
  saveSession();
});
document.getElementById('cuestCuerpo')?.addEventListener('click', e => {
  const t = e.target instanceof Element ? e.target : null;
  if (!t) return;
  const tarjeta = t.closest('[data-cuest]');
  if (tarjeta) { _cuestActivo = tarjeta.dataset.cuest; _pintarCuestionarios({ foco: '.cuest-volver' }); return; }
  if (t.closest('[data-cuest-volver]')) {
    const antes = _cuestActivo;
    _cuestActivo = null;
    _pintarCuestionarios({ foco: `[data-cuest="${antes}"]` });
    return;
  }
  if (t.closest('[data-cuest-borrar]')) {
    const def = _defCuest(_cuestActivo);
    if (!def) return;
    cerrarCuestionarios({ sinFoco: true });
    showConfirmBanner('Borrar respuestas', `Se borrarán las respuestas del ${def.nombre}.`, 'Borrar', () => {
      delete state.cuestionarios[def.id];
      saveSession();
      abrirCuestionarios(def.id);
    }, { onCancel: () => abrirCuestionarios(def.id) });
    return;
  }
  const op = t.closest('.cuest-op');
  const item = op?.closest('.cuest-item');
  if (op && item) _tocarCuest(item.dataset.item, op.dataset.valor);
});

function abrirCuestionarios(id) {
  const overlay = document.getElementById('cuestOverlay');
  if (!overlay || overlay.classList.contains('open')) return;
  if (typeof id === 'string' && _defCuest(id)) _cuestActivo = id;
  _pintarCuestionarios();
  overlay.classList.add('open');
  document.getElementById('cuestBtn')?.setAttribute('aria-expanded', 'true');
  lockBodyScroll();
  window.parent.postMessage({ type: 'PHYSIQ_WIDGET_HIDE' }, '*');
  if (_esMovil()) {
    _entradaOverlay({ phase: state.currentPhase, cuestionarios: true });
    _cuestHistorial = true;
  }
  document.getElementById('cuestPanel').focus({ preventScroll: true });
}

function cerrarCuestionarios({ desdeHistorial = false, sinHistorial = false, sinFoco = false } = {}) {
  const overlay = document.getElementById('cuestOverlay');
  if (!overlay?.classList.contains('open')) return;
  overlay.classList.remove('open');
  cerrarFicha({ sinFoco: true });
  const panel = document.getElementById('cuestPanel');
  panel.style.transform = ''; panel.style.transition = '';
  unlockBodyScroll();
  window.parent.postMessage({ type: 'PHYSIQ_WIDGET_SHOW' }, '*');
  if (_cuestHistorial) {
    _cuestHistorial = false;
    if (!desdeHistorial && !sinHistorial) _atrasHoja();
  }
  const btn = document.getElementById('cuestBtn');
  btn?.setAttribute('aria-expanded', 'false');
  // Si se abrió desde un enlace «Calcular», el foco vuelve a ese enlace
  const origen = _cuestOrigen;
  _cuestOrigen = null;
  // Si la fase 5 ya está pintada, su bloque de cuestionarios se pone al día,
  // y los enlaces «Calcular» muestran lo que lleva hecho cada cuestionario
  _pintarCuestionariosFase5();
  _refrescarEnlacesCalcular();
  if (!sinHistorial && !sinFoco) {
    const vuelta = origen && [...document.querySelectorAll(`[data-cuest-abrir="${origen}"]`)].find(b => b.offsetParent);
    (vuelta || _botonCabecera(btn))?.focus({ preventScroll: true });
  }
}
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape' || !document.getElementById('cuestOverlay')?.classList.contains('open')) return;
  if (document.getElementById('confirmBanner')) return;
  cerrarCuestionarios();
});

// Fase 5: los cuestionarios puntuados, con un enlace para abrir la calculadora
// Enlaces «Calcular <cuestionario>» junto a los textos que los recomiendan
// (fase 1, badge del PROM en 4b y 5): abren la calculadora en ese
// cuestionario y, al cerrarla, se repintan con lo que lleva hecho.
export function enlacesCalcular(texto) {
  return enlacesCalcularHTML(cuestionariosEnTexto(texto, CUESTIONARIOS), CUESTIONARIOS, state.cuestionarios);
}
let _cuestOrigen = null;
function _refrescarEnlacesCalcular() {
  document.querySelectorAll('.cuest-calc[data-cuest-ids]').forEach(el => {
    el.outerHTML = enlacesCalcularHTML(el.dataset.cuestIds.split(' '), CUESTIONARIOS, state.cuestionarios);
  });
}
document.addEventListener('click', e => {
  const btn = e.target.closest?.('[data-cuest-abrir]');
  if (!btn) return;
  _cuestOrigen = btn.dataset.cuestAbrir;
  abrirCuestionarios(btn.dataset.cuestAbrir);
});

function _pintarCuestionariosFase5() {
  const caja = document.getElementById('cuestFase5');
  if (!caja) return;
  const lista = getCuestionariosPayload();
  caja.hidden = !lista.length;
  caja.innerHTML = lista.length
    ? `<div class="summary-section-title">📑 Cuestionarios</div><ul class="cuest-f5">${lista.map(c =>
      `<li><strong>${_escapeAttr(c.n)}</strong>: ${_escapeAttr(c.v)}${c.i ? ` — ${_escapeAttr(c.i)}` : ''}${c.a?.length ? `<div class="cuest-alerta">⚠️ ${c.a.map(_escapeAttr).join(' · ')}</div>` : ''}</li>`).join('')}</ul>`
      + '<button type="button" class="cuest-f5-abrir" onclick="abrirCuestionarios()">Abrir la calculadora</button>'
    : '';
}

// Aviso inferior. Estilos en styles.css (.app-toast): en móvil, banda a todo
// el ancho justo encima de los botones de navegación fijos (--nav-alto) y, si
// está el aviso de versión nueva, encima de este (--toast-sobre).
function showToast(message, tone) {
  const existing = document.getElementById('appToast');
  if (existing) existing.remove();
  _colocarAvisoVersion();
  const aviso = document.getElementById('versionAviso');
  const altoAviso = aviso && aviso.offsetHeight > 0 && getComputedStyle(aviso).position === 'fixed'
    && aviso.getBoundingClientRect().top > window.innerHeight / 2 ? aviso.offsetHeight + 8 : 0;
  document.documentElement.style.setProperty('--toast-sobre', `${altoAviso}px`);
  const toast = document.createElement('div');
  toast.id = 'appToast';
  toast.className = tone === 'warning' ? 'app-toast app-toast-warning' : 'app-toast';
  toast.setAttribute('role', 'status');
  toast.textContent = message;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), tone === 'warning' ? 3500 : 2500);
}

// ─── SESSION PERSISTENCE ─────────────────────────────────────

function _hasVitalsData() {
  return Object.values(state.signosVitales).some(v => v !== null)
    || Object.values(state.antropometria).some(v => v !== null);
}

function _hasAssessmentData() {
  return state.maxVisitedIdx > 0
    || !!state.motivoConsulta
    || state.edadPaciente !== null
    || !!state.sexo
    || _hasVitalsData()
    || !!state.mecanismo
    || !!state.cirugia?.intervencion
    || !!state.hipermovilidad?.estado
    || !!state.disautonomia?.estado
    || !!state.lupus?.estado
    || !!state.mastocitos?.estado
    || !!state.osteoporosis?.estado
    || !!state.embarazo?.estado
    || !!state.anticoagulado?.estado
    || !!state.parkinson?.estado
    || !!state.implantes?.estado
    || !!state.oncologico?.estado
    || !!state.cronologia
    || !!state.riesgoPsico
    || !!state.psico_miedo
    || !!state.psico_autoef
    || !!state.psico_emocional
    || Object.values(state.banderasRojas).includes('SI')
    || resumenFormularioPrevio().length > 0;
}

function saveSession() {
  if (_importando) return;
  const patientEl = document.getElementById('patientName');
  if (patientEl) state.patient = patientEl.value;
  const motivoEl = document.getElementById('motivoConsulta');
  if (motivoEl) state.motivoConsulta = motivoEl.value;
  const signoEl = document.getElementById('signoComparable');
  if (signoEl) state.signoComparable = signoEl.value;
  // Sin nombre no se guardaría nada, y un cierre de la app en segundo plano perdería
  // la valoración: pasada la fase 1 se pone el automático, en los dos modos (decisión
  // del usuario, 2026-10; antes solo en modo guía). «Borrar sesión» deja maxVisitedIdx
  // en 0 y no se rehace sola; mientras se escribe en el campo del nombre no se toca,
  // para poder vaciarlo y escribir el real.
  if (!state.patient && state.maxVisitedIdx > 0 && document.activeElement !== patientEl) _ponerNombreAuto();
  _updateSessionPanelTitle();
  // Aviso de pendientes del modo breve: el formulario previo se rellena en la fase 1
  if (state.currentPhase === 1 && state.modo === 'breve') renderBrevePendientes();
  // After a clear, block writes until a patient name is entered
  if (_sessionCleared) {
    if (!state.patient) return;
    _sessionCleared = false;
  }
  if (state.patient) {
    const date = new Date().toLocaleDateString('es-ES');
    const gen = _sessionGen;
    writeSession({ patient: state.patient, date, assessmentState: { ...state } })
      .then(session => {
        if (_sessionGen !== gen) { clearSession(); return; }
        if (session) updateSessionChip(session);
        _sessionCh.postMessage({ type: 'SESSION_PATIENT', patient: state.patient });
        // En la 5 y en la 6 la valoración ya está completa: no se anuncia como parcial
        if (state.currentPhase !== 5 && state.currentPhase !== 6) {
          const _hasPhase1Data = state.motivoConsulta || state.edadPaciente !== null || _hasVitalsData() || state.mecanismo || state.cronologia || state.riesgoPsico;
          if (state.maxVisitedIdx > 0 || _hasPhase1Data) {
            _sessionCh.postMessage({ type: 'SESSION_ASSESSMENT_PARTIAL', phase: _faseAnunciada(), region: state.region || null });
          }
        }
        _sessionCh.postMessage({ type: 'SESSION_ASSESSMENT_STATE', assessmentState: { ...state } });
      });
  }
}

function _restoreOptionBtnGroup(groupId, val) {
  if (!val) return;
  const group = document.getElementById(groupId);
  if (!group) return;
  group.querySelectorAll('.option-btn').forEach(btn => {
    const m = (btn.getAttribute('onclick') || '').match(/,\s*this\s*,\s*'([^']*)'\s*\)/);
    btn.classList.toggle('selected', !!(m && m[1] === val));
  });
}

// NRS e irritabilidad de P1 desde el estado (restaurar la sesión, o cuando
// «Hacer principal» de la tarjeta Síntomas cambia P1)
function repintarP1Fase3() {
  document.querySelectorAll('.nrs-btn').forEach(btn => {
    btn.classList.toggle('selected', state.severidad !== null && parseInt(btn.textContent.trim()) === state.severidad);
  });
  const nrsLabel = document.getElementById('nrsLabel');
  if (nrsLabel) nrsLabel.textContent = state.severidad !== null ? `${state.severidad}/10 — ${NRS_LABELS[state.severidad]}` : '— Sin seleccionar —';
  _pintarSeleccionIrritab();
  document.querySelectorAll('#irritabDirecta .option-btn').forEach(btn => {
    const m = (btn.getAttribute('onclick') || '').match(/'(\w+)'\)/);
    btn.classList.toggle('selected', !!(state.irritabilidadDirecta && m && m[1] === state.irritabilidadNivel));
  });
  calcIrritabilidad();
}

function _restoreSessionDOM() {
  _pintarModoUI();
  _pintarRegistroUI();
  const patientEl = document.getElementById('patientName');
  if (patientEl) patientEl.value = state.patient || '';
  const motivoEl = document.getElementById('motivoConsulta');
  if (motivoEl) motivoEl.value = state.motivoConsulta || '';
  syncQuickPhraseChips('motivoConsulta');
  const edadEl = document.getElementById('edadPaciente');
  if (edadEl) edadEl.value = state.edadPaciente ?? '';
  Object.entries(VITAL_INPUT_IDS).forEach(([field, id]) => {
    const el = document.getElementById(id);
    const val = state.signosVitales[field] ?? null;
    if (el) el.value = val ?? '';
    const bands = VITAL_BANDS[field];
    applyVitalColor(el, document.getElementById(VITAL_FLAG_IDS[field]), val !== null && bands ? bandCategory(val, bands) : null);
  });
  const tallaEl = document.getElementById('vitalTalla');
  if (tallaEl) tallaEl.value = state.antropometria.talla ?? '';
  const pesoEl = document.getElementById('vitalPeso');
  if (pesoEl) pesoEl.value = state.antropometria.peso ?? '';
  updateImcDisplay();
  updateImcColor();

  ['mecanismo', 'cronologia', 'riesgoPsico', 'sexo'].forEach(g => _restoreOptionBtnGroup(g, state[g]));
  // Sesiones anteriores al posquirúrgico: sin cirugia / derivacionResuelta
  state.cirugia = { ...cirugiaVacia(), ...(state.cirugia || {}) };
  state.hipermovilidad = normalizarHipermovilidad(state.hipermovilidad);   // sesiones anteriores a la Fase P
  state.disautonomia = normalizarDisautonomia(state.disautonomia);         // sesiones anteriores al POTS
  state.anticoagulado = migrarCasillaLupus(state.lupus, state.anticoagulado); // casilla antigua del lupus → tarjeta propia (antes de normalizarLupus, que la quita)
  state.lupus = normalizarLupus(state.lupus);                               // sesiones anteriores al lupus
  state.mastocitos = normalizarMastocitos(state.mastocitos);                // sesiones anteriores a la tarjeta mastocitaria
  state.osteoporosis = normalizarOsteoporosis(state.osteoporosis);          // sesiones anteriores a la osteoporosis
  state.embarazo = normalizarEmbarazo(state.embarazo);                      // sesiones anteriores al embarazo
  state.parkinson = normalizarParkinson(state.parkinson);                   // sesiones anteriores al Parkinson
  state.implantes = normalizarImplantes(state.implantes);                   // sesiones anteriores a los implantes con electrodos
  state.oncologico = normalizarOncologico(state.oncologico);                // sesiones anteriores al antecedente de cáncer
  // Sesiones anteriores con el estimulador del Parkinson en «Sí»: el chip del
  // estimulador cerebral profundo (el mismo dato, docs/implantes-electrodos.md, decisión 11).
  state.implantes = sincronizarEstimulador({ ie: state.implantes, pk: state.parkinson, evento: 'restaurar' }).ie;
  state.farmacos = normalizarFarmacos(state.farmacos);                      // sesiones anteriores al paso 3 de la farmacología
  if (!state.derivacionResuelta) state.derivacionResuelta = {};
  normalizarSintomas(state);   // sesiones anteriores a la tarjeta Síntomas
  _pintarCirugiaUI();
  _pintarHMUI();
  _pintarDsUI();
  _pintarLESUI();
  _pintarMAUI();
  _pintarOPUI();
  _pintarEMUI();
  _pintarACUI();
  _pintarPKUI();
  _pintarIEUI();
  _pintarONUI();
  _pintarFarmacosUI();
  _pintarLado();

  _pintarBanderasRojas();

  if (state.riesgoPsico) {
    const suggest = document.getElementById('psicoToolSuggest');
    if (suggest) suggest.style.display = 'block';
    const altoQ = document.getElementById('psicoAltoQuestions');
    if (altoQ) altoQ.style.display = state.riesgoPsico === 'Alto' ? 'block' : 'none';
  }
  if (state.riesgoPsico === 'Alto') {
    ['psico_miedo', 'psico_autoef', 'psico_emocional'].forEach(g => _restoreOptionBtnGroup(g, state[g]));
    updatePsicoRecomendacion();
  }

  if (state.maxVisitedIdx < 1) return;

  if (state.region) {
    document.querySelectorAll('.region-card').forEach(card => {
      card.classList.toggle('selected', (card.getAttribute('onclick') || '').includes(`'${state.region}'`));
    });
    _repintarCribado();
    const btnSinss = document.getElementById('btnContinuarSinss');
    if (btnSinss) btnSinss.disabled = false;
  }

  if (state.maxVisitedIdx < 2) return;

  repintarP1Fase3();
  pintarSintomas();
  ['naturaleza', 'estabilidad'].forEach(g => _restoreOptionBtnGroup(g, state[g]));
  const signoEl = document.getElementById('signoComparable');
  if (signoEl) signoEl.value = state.signoComparable || '';
  syncQuickPhraseChips('signoComparable');
  precargarFormularioPrevio();   // contador de la fase 1 + esquema de la región
  // Phases 4 / 4b / 5 restore automatically via initCIFTree / buildHypothesisCards / buildResults
}

function _applyRemoteAssessmentState(as) {
  const gen = _sessionGen;
  // Preserve local device's navigation — each device navigates independently
  const localPhase = state.currentPhase;
  const localMaxIdx = state.maxVisitedIdx;
  const localIdx = Math.max(0, _idxFase(localPhase));

  Object.assign(state, as);
  state.currentPhase = localPhase;
  // Only advance maxVisitedIdx, never regress it
  state.maxVisitedIdx = Math.max(localMaxIdx, as.maxVisitedIdx ?? 0);

  _restoreSessionDOM();

  teardownHypObserver();
  teardownSisObserver();

  // Re-render components for the LOCAL current phase only
  if (localPhase === 2 && typeof restoreSisObserver === 'function') setTimeout(restoreSisObserver, 50);
  if (localPhase === 4) initCIFTree();
  if (localPhase === '4b') {
    const hypContainer = document.getElementById('hypothesisCards');
    // Preserve which card was open before rebuilding
    const openCard = hypContainer?.querySelector('.hypothesis-card.open');
    const openHypId = openCard?.id?.replace('hypcard_', '') || null;
    if (hypContainer) hypContainer.innerHTML = '';
    buildHypothesisCards();
    if (openHypId) {
      const restoredCard = document.getElementById(`hypcard_${openHypId}`);
      if (restoredCard) restoredCard.classList.add('open');
    }
    if (typeof restoreHypObserver === 'function') setTimeout(restoreHypObserver, 50);
  }
  if (localPhase === 5 || localPhase === 6) buildResults();
  if (localPhase === 6) _montarPlan();

  // Update nav breadcrumbs to reflect combined maxVisitedIdx
  paintNav(localIdx);

  const date = as.date || new Date().toLocaleDateString('es-ES');
  writeSession({ patient: state.patient || '', date, assessmentState: { ...state } })
    .then(session => {
      if (_sessionGen !== gen) return;
      if (session) updateSessionChip(session);
    });
}


// ─── INIT ─────────────────────────────────────────────────────
// ─── TRANSLATE BANNER ────────────────────────────────────────
let _translateTimer = null;
function handleTranslateClick() {
  if (window.innerWidth > 768) return;
  const banner = document.getElementById('translateBanner');
  if (!banner) return;
  banner.classList.add('visible');
  clearTimeout(_translateTimer);
  _translateTimer = setTimeout(hideTranslateBanner, 4000);
}
function hideTranslateBanner() {
  clearTimeout(_translateTimer);
  const banner = document.getElementById('translateBanner');
  if (banner) banner.classList.remove('visible');
}

document.addEventListener('DOMContentLoaded', () => {
  // Init NRS buttons with color classes
  initNRS();
  // Init irritability: la matriz sale de data/irritabilidad.js
  pintarMatrizIrritabilidad();
  calcIrritabilidad();
  // Init mobile phase bar
  updateMobilePhaseBar(1);
  // Grupos de opciones que eligen una fila, dos por fila o una por fila según quepan (filas.js)
  observarFilas();
  // Init session panel drag-to-dismiss
  _setupSessionPanelDrag();
  // Init quick-input chips + dictation for static text fields
  initQuickInputBars();
  _initTecladoNumerico();
  // Tarjeta «Cirugía»: chips de complicaciones (se repinta al restaurar sesión)
  _pintarCirugiaUI();
  _pintarHMUI();
  _pintarDsUI();
  _pintarLESUI();
  _pintarMAUI();
  _pintarOPUI();
  _pintarEMUI();
  _pintarACUI();
  _pintarPKUI();
  _pintarIEUI();
  _pintarONUI();
  _pintarFarmacosUI();
  // Silueta de la fase 2 (se repinta al restaurar sesión, desde _pintarLado)
  _pintarSilueta();
  // Formulario previo: contador de la fase 1 (se vuelve a llamar tras restaurar sesión)
  precargarFormularioPrevio();

  // Seed history so the first back press steps through phases
  history.replaceState({ phase: 1 }, '');

  // Autosave when app is backgrounded (covers swipe-away on Android PWA).
  // Los diálogos y paneles abiertos se quedan como estaban: al consultar
  // varios enlaces (CIMA, Kenhub, «✨ IA») y volver, la guía sigue abierta
  // con su scroll (decisión del usuario, 2026-10). Solo se cierra la tarjeta
  // de una cita, colocada junto a su botón. Cuando el hub oculta la app
  // (PHYSIQ_SAT_HIDDEN, abajo) sí se cierra todo.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      saveSession();
      cerrarFicha({ sinFoco: true });
    }
    else comprobarVersion();
  });

  document.getElementById('patientName')?.addEventListener('blur', saveSession);

  loadROMFromURL();
  readSession().then(session => {
    if (!session) return;
    updateSessionChip(session);
    if (session.assessmentState?.maxVisitedIdx > 0) {
      Object.assign(state, session.assessmentState);
      // sesiones de antes del modo guía; y en el hub nunca hay modo guía (solo standalone)
      if (state.registro !== 'guia' || _enHub()) state.registro = 'teclado';
      _restoreSessionDOM();
      const targetPhase = state.currentPhase;
      if (targetPhase === 5 || targetPhase === 6) buildResults();
      _handlingPopState = true;
      goToPhase(targetPhase);
      _handlingPopState = false;
      // Rebuild history stack so swipe-back steps through each phase
      const targetIdx = Math.max(0, _idxFase(targetPhase));
      history.replaceState({ phase: 1 }, '');
      for (let i = 1; i <= targetIdx; i++) history.pushState({ phase: _FASES[i] }, '');
      _historyDepth = targetIdx;
    } else {
      const patientEl = document.getElementById('patientName');
      if (session.patient && patientEl && !patientEl.value) {
        patientEl.value = session.patient;
        state.patient = session.patient;
      }
      // Modo elegido en la fase 1 antes de salir de ella (maxVisitedIdx 0)
      if (session.assessmentState?.modo === 'breve') { state.modo = 'breve'; _pintarModoUI(); }
      if (session.assessmentState?.registro === 'guia' && !_enHub()) {
        state.registro = 'guia';
        state.banderasRojas = banderasRojasIniciales();
        _pintarBanderasRojas();
        _pintarRegistroUI();
      }
    }
    if (session.rom && !state.rom) state.rom = session.rom;
    _updateSessionPanelTitle();
  });
});

// Al imprimir, lo plegado de la fase 5 (pauta, pronóstico, tests sin hacer)
// sale desplegado; después se deja como estaba.
let _plegadosImpresion = [];
window.addEventListener('beforeprint', () => {
  _plegadosImpresion = [...document.querySelectorAll('#phase5 details:not([open])')];
  _plegadosImpresion.forEach(d => { d.open = true; });
});
window.addEventListener('afterprint', () => {
  _plegadosImpresion.forEach(d => { d.open = false; });
  _plegadosImpresion = [];
});

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
comprobarVersion();

// ─── HUB INTEGRATION ─────────────────────────────────────────
// physiq-assessment runs inside an iframe in the PhysiQ hub. Moved here (was
// a trailing inline <script> in index.html) so it can reference module-scoped
// state (_historyDepth, _pendingBackNav, _closeAllOverlays) directly instead
// of needing them exposed on window.
// ─── THEME ───────────────────────────────────────────────────
// Tema y tamaño de letra: lib/apariencia.js, compartido con la guía de consulta
// (misma preferencia guardada). En el hub la app va siempre en oscuro y el botón
// de tema se oculta (.in-hub .theme-btn), así que la elección guardada en el
// mismo origen nunca llega a la copia embebida.
function applyTheme() { aplicarTema({ forzarOscuro: window.self !== window.top }); }
// Botón de la cabecera: cada toque pasa Sistema → Claro → Oscuro; el icono muestra la elección.
function cycleThemePref() { setThemePref(THEME_UI[getThemePref()].next); }
function setThemePref(pref) { guardarTema(pref); applyTheme(); }
seguirSistema(applyTheme);
applyTheme();

// Tamaño de letra (decisión del usuario, 2026-10): Normal o Grande (+12,5 %). También en el hub.
function applyLetra() { aplicarLetra(); }
function alternarLetra() { cambiarLetra(); }
applyLetra();

function _initHubIntegration() {
  if (window.self === window.top) return;
  document.body.classList.add('in-hub');
  document.querySelector('.logo-main').addEventListener('click', () => {
    window.parent.postMessage({ type: 'PHYSIQ_GO_HOME' }, '*');
  });
  // When the hub re-shows this iframe, rebuild the phase history stack so
  // swipe-back steps through phases (phase N → … → phase 1 → hub home).
  // Only replaceState+pushState — never history.go() inside an iframe, as
  // iOS Safari merges iframe and top-level history into one stack.
  window.addEventListener('message', e => {
    // The hub only toggles the `hidden` attribute on satellite iframes — it
    // never navigates away — so document.visibilitychange (tab-level) never
    // fires here. The hub tells us explicitly when it's about to hide us so
    // any open dialog (delete session, edit patient name…) doesn't linger.
    if (e.data?.type === 'PHYSIQ_SAT_HIDDEN') {
      saveSession();
      _closeAllOverlays();
      return;
    }
    if (e.data?.type !== 'PHYSIQ_SAT_VISIBLE') return;
    if (_pendingBackNav) return;
    const targetIdx = Math.max(0, _idxFase(state.currentPhase));
    history.replaceState({ phase: 1 }, '');
    for (let i = 1; i <= targetIdx; i++) history.pushState({ phase: _FASES[i] }, '');
    _historyDepth = targetIdx;
  });
}
_initHubIntegration();
_iniciarGrabadora();
initAmpliarIA();
initRazonPlegable();

// ─── PUBLIC API ──────────────────────────────────────────────
// Named exports for phase4.js / phase4b.js (which import these directly) and
// for tests/unit.js.
export { saveSession, showConfirmBanner, paintNav, buildPhysiQPayload, getUrgenciasActivas, getCirugiaPayload, cerrarMenuCompartir, resumenFormularioIA, buildInformeFisioterapiaText, getSistemicoAffirmativeTexts,
  buildContextSummaryText, getPendientesBreve, getNoPreguntadas, lineasNoPreguntadas, preguntasVerbales, respuestasUrgentes, buildSistemaHTML, sistemasActivos, textoBandera, razonBanderaHTML,
  precargarFormularioPrevio, nombreRegion, showToast,
  injectQuickInputBar, repintarP1Fase3, lockBodyScroll, unlockBodyScroll, partirPrimeraFrase, abrirPanelRazon, razonCitaHTML, cerrarRazonamiento };

// Exposed on window for inline onclick/oninput attributes across index.html
// and dynamically-generated HTML — those resolve only against the global
// scope, never a module's private scope.
Object.assign(window, {
  abrirFormularioPrevio, abrirRazonamiento, abrirRazonBandera, toggleRazonBandera, cerrarRazonamiento, irACronologia, irAPreguntaCribado, appendQuickPhrase, buildResults, closePhaseSheet, closeSessionPanel, compartirNotas,
  abrirMenuCompartir, cerrarMenuCompartir, abrirHerramientas, cerrarHerramientas, herramientaElegir, volverAHerramientas, abrirPreguntaIA, cerrarPreguntaIA, abrirTiemposTejido, cerrarTiemposTejido, verLeyendaTejidos, abrirCondiciones, cerrarCondiciones, irACondicion, abrirFarmacos, cerrarFarmacos, abrirEjercicio, cerrarEjercicio, selectACEstado, toggleACToma, irATarjetaAC, selectPKEstado, selectPKFila, selectIEEstado, toggleIETipo, irATarjetaIE, selectONEstado, selectONFila, toggleONChip, irATarjetaOP, pkTensionHacer, pkTensionQuitar, updatePKTension, pkRelojEmpezar, pkRelojParar, toggleFarmaco, farmacosPreguntarIA, abrirCuestionarios, cerrarCuestionarios, compartirInformePaciente, compartirInformeIA, finalizarValoracion, goToPhase, goToPhase2Next, handleTranslateClick, hideTranslateBanner,
  navStepClick, promptClearSession, resetApp, saveSession, scrollToActiveSisHeader, scrollToFormularioPrevio, irAResumenIrritabilidad, selectIrritab, gradosMovimiento, faseMovimiento,
  selectNRS, selectOption, selectPsico, selectRegion, selectSQ, selectSistQ,
  tocarZonaSilueta, elegirSexoSilueta,
  toggleAccordionRow, toggleDictation, toggleImpact, togglePhaseSheet, toggleSessionPanel,
  cycleThemePref, alternarLetra, selectModo, selectRegistro, togglePreguntado, cerrarTecladoNumerico, toggleBreveVerTodo, completarPendientesBreve, selectEmbudo, selectIrritabDirecta, verResultadosSinConfirmar,
  updateEdadPaciente, updateVital, updateVitalColor,
  updateCirugia, selectCirProtocolo, toggleCirComplicacion, toggleDiagnosticoTratado,
  selectHMEstado, selectHMSubtipo, selectHMCuest, toggleHMBeighton, hmBeightonHacer, hmBeightonQuitar,
  selectDsEstado, selectDsTipo, selectDsSospecha, dsPruebaHacer, dsPruebaQuitar, toggleDsPrep, updateDsPrueba,
  dsRelojEmpezar, dsRelojParar,
  selectLESEstado, selectLESFila, toggleLESCasilla, selectLESRasgo,
  selectMAEstado, selectMAFila, toggleMADesencadenante, updateMAOtro,
  selectOPEstado, selectOPFila, toggleOPCasilla, selectOPFactor, selectOPCaidas, toggleOPCaidaCasilla,
  selectEMEstado, updateEM, selectEMFila, toggleEMCasilla, selectEMBloque, emVerTarjeta,
  pintarTarjetaEmbarazo: _pintarEMUI,
});

// ========= SWIPE-TO-DISMISS BOTTOM SHEET =========
(function () {
  // `activo`: opcional; el panel del razonamiento solo es sheet en móvil (en
  // escritorio es un panel lateral y arrastrarlo hacia abajo no tiene sentido).
  function initSwipe(sheet, closeFn, activo = () => true) {
    let startY = 0, startTime = 0, dragging = false, delta = 0, snapTimer = null;
    const EASE = 'transform 0.3s cubic-bezier(0.32,0.72,0,1)';

    sheet.addEventListener('touchstart', e => {
      if (!activo()) return;
      if (e.touches[0].clientY - sheet.getBoundingClientRect().top > 72) return;
      startY = e.touches[0].clientY;
      startTime = Date.now();
      delta = 0;
      dragging = true;
      clearTimeout(snapTimer);
      sheet.style.transition = 'none';
    }, { passive: true });

    sheet.addEventListener('touchmove', e => {
      if (!dragging) return;
      delta = Math.max(0, e.touches[0].clientY - startY);
      sheet.style.transform = delta > 0 ? `translateY(${delta}px)` : 'translateY(0)';
    }, { passive: true });

    function onRelease() {
      if (!dragging) return;
      dragging = false;
      const velocity = delta / (Date.now() - startTime);
      if (delta > 80 || velocity > 0.3) {
        sheet.style.transition = EASE;
        sheet.style.transform = 'translateY(110%)';
        setTimeout(() => {
          sheet.style.transition = 'none';
          closeFn();
          sheet.style.transform = '';
          sheet.style.transition = '';
        }, 300);
      } else {
        sheet.style.transition = EASE;
        sheet.style.transform = 'translateY(0)';
        snapTimer = setTimeout(() => {
          sheet.style.transform = '';
          sheet.style.transition = '';
        }, 310);
      }
    }

    sheet.addEventListener('touchend', onRelease, { passive: true });
    sheet.addEventListener('touchcancel', () => {
      if (!dragging) return;
      dragging = false;
      sheet.style.transform = '';
      sheet.style.transition = '';
    }, { passive: true });
  }

  const sheet = document.getElementById('phaseSheet');
  if (sheet) initSwipe(sheet, closePhaseSheet);
  const razon = document.getElementById('razonPanel');
  if (razon) initSwipe(razon, () => cerrarRazonamiento(), _esMovil);
  const compartir = document.getElementById('compartirPanel');
  if (compartir) initSwipe(compartir, () => cerrarMenuCompartir(), _esMovil);
  const pregunta = document.getElementById('preguntaPanel');
  if (pregunta) initSwipe(pregunta, () => cerrarPreguntaIA(), _esMovil);
  const herr = document.getElementById('herramientasPanel');
  if (herr) initSwipe(herr, () => cerrarHerramientas(), _esMovil);
  const cond = document.getElementById('condPanel');
  if (cond) initSwipe(cond, () => cerrarCondiciones(), _esMovil);
  const farm = document.getElementById('farmPanel');
  if (farm) initSwipe(farm, () => cerrarFarmacos(), _esMovil);
  const ejer = document.getElementById('ejercicioPanel');
  if (ejer) initSwipe(ejer, () => cerrarEjercicio(), _esMovil);
  const tejidos = document.getElementById('tejidosPanel');
  if (tejidos) initSwipe(tejidos, () => cerrarTiemposTejido(), _esMovil);
  const cuest = document.getElementById('cuestPanel');
  if (cuest) initSwipe(cuest, () => cerrarCuestionarios(), _esMovil);
}());

