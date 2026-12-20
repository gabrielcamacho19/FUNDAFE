/* ==========================================================================
   FUNDAFE Voz Accesible — Plugin de Lectura por Voz y Discapacidad Visual
   Diseñado especialmente para personas ciegas y con baja visión (WCAG 2.1 AA/AAA)
   - Síntesis de voz en español (prioriza es-CO / es-419 / es-MX / es-ES)
   - Lectura continua de página con resaltado visual sincronizado y autoscroll
   - Lectura de descripciones alternativas (alt) de fotografías
   - Modo "Leer al enfocar (Tab) o pasar cursor" con anuncio de roles
   - Resumen auditivo rápido + navegación por bloques (Alt+N / Alt+P)
   - Ayudas visuales: Alto Contraste AAA (sin amarillo), Guía de lectura,
     Cursor ampliado, Tamaño de texto hasta 150%, Escala de grises y Dislexia
   ========================================================================== */

(function () {
  "use strict";

  const STORAGE_KEY = "fundafe_voz_a11y_v2";
  const root = document.documentElement;
  const synth = "speechSynthesis" in window ? window.speechSynthesis : null;

  const DEFAULT_PREFS = {
    fontScale: 1,
    rate: 1,
    voiceURI: "",
    readImages: true,
    hoverRead: false,
    "high-contrast": false,
    "reading-guide": false,
    "big-cursor": false,
    "readable-spacing": false,
    "underline-links": false,
    grayscale: false,
    "reduce-motion": false,
  };

  let prefs = { ...DEFAULT_PREFS };
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) prefs = { ...DEFAULT_PREFS, ...JSON.parse(saved) };
  } catch (_) {}

  /* ------------------------------------------------------------------------
     Gentle Web Audio Feedback Chime (for Blind / Screen-Reader Orientation)
     ------------------------------------------------------------------------ */
  let audioCtx = null;
  function playTone(freq, durationMs) {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === "suspended") audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.06, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + durationMs / 1000);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + durationMs / 1000);
    } catch (_) {}
  }

  function announceSR(msg) {
    const announcer = document.getElementById("a11y-announcer");
    if (!announcer) return;
    announcer.textContent = "";
    window.setTimeout(() => {
      announcer.textContent = msg;
    }, 30);
  }

  /* ------------------------------------------------------------------------
     Inject Plugin UI cleanly into DOM (Zero Overlap Mid-Right Dock + Player)
     ------------------------------------------------------------------------ */
  function mountPluginUI() {
    // Remove any legacy widget if present
    document.querySelectorAll(".a11y-widget").forEach((el) => el.remove());

    const wrapper = document.createElement("div");
    wrapper.id = "fundafe-a11y-plugin";
    wrapper.innerHTML = `
      <!-- Mid-Right Dock on Desktop / Full Fixed Bottom Accessibility Bar on Mobile -->
      <aside class="a11y-dock" aria-label="Plugin de lectura por voz y accesibilidad visual">
        <button class="a11y-edge-btn a11y-edge-btn--voice" id="tts-quick-btn" type="button" aria-pressed="false" aria-label="Leer esta página en voz alta (Atajo Alt + L)" title="Leer página en voz alta (Alt + L)">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
            <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
            <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
          </svg>
          <span>Leer en voz</span>
        </button>
        <button class="a11y-edge-btn" id="a11y-open-panel" type="button" aria-expanded="false" aria-controls="a11y-panel" aria-label="Abrir panel de accesibilidad visual (Atajo Alt + A)" title="Accesibilidad visual (Alt + A)">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="12" cy="4.5" r="2" /><path d="M5 9h14" /><path d="M12 9v5" /><path d="M9 21l3-7 3 7" />
          </svg>
          <span>Accesibilidad</span>
        </button>
        <button class="a11y-edge-btn a11y-edge-btn--top" id="mobile-top-btn" type="button" aria-label="Volver al inicio de la página">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <polyline points="18 15 12 9 6 15" />
          </svg>
          <span>Subir</span>
        </button>
      </aside>

      <!-- Live Synchronized Voice Reader Control Bar -->
      <div class="tts-bar" id="tts-bar" role="region" aria-label="Reproductor de lectura por voz" hidden>
        <div class="tts-bar__top">
          <div class="tts-bar__status">
            <span class="tts-eq" aria-hidden="true"><span></span><span></span><span></span><span></span></span>
            <span id="tts-status-label">Leyendo página en voz alta</span>
          </div>
          <div class="tts-bar__controls">
            <button class="tts-ctrl-btn" type="button" id="tts-prev-btn" aria-label="Bloque anterior (Alt + P)">⏮ Anterior</button>
            <button class="tts-ctrl-btn tts-ctrl-btn--primary" type="button" id="tts-pause-btn" aria-label="Pausar o reanudar lectura (Alt + L)">⏸ Pausar</button>
            <button class="tts-ctrl-btn" type="button" id="tts-next-btn" aria-label="Siguiente bloque (Alt + N)">Siguiente ⏭</button>
            <button class="tts-ctrl-btn" type="button" id="tts-speed-btn" aria-label="Cambiar velocidad de voz">1.0x</button>
            <button class="tts-ctrl-btn" type="button" id="tts-stop-btn" aria-label="Detener lectura (Alt + S)">⏹ Detener</button>
          </div>
        </div>
        <p class="tts-bar__preview" id="tts-preview" aria-live="off">Preparando lectura en español...</p>
      </div>

      <!-- Full Visual-Disability Accessibility Drawer -->
      <div class="a11y-panel" id="a11y-panel" role="dialog" aria-modal="false" aria-labelledby="a11y-panel-heading" hidden>
        <div class="a11y-panel__head">
          <h2 id="a11y-panel-heading">Accesibilidad y Lector de Voz</h2>
          <button class="a11y-close-btn" id="a11y-close-panel" type="button" aria-label="Cerrar panel de accesibilidad">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" width="18" height="18" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
          </button>
        </div>

        <p class="a11y-section-title">Lector de Voz (Discapacidad Visual)</p>
        <div class="a11y-voice-box">
          <p>Escucha todo el contenido de FUNDAFE en español con resaltado sincronizado y lectura de imágenes.</p>
          <div class="a11y-voice-grid">
            <button class="a11y-voice-btn a11y-voice-btn--main" type="button" id="panel-tts-play">▶ Leer Página Completa</button>
            <button class="a11y-voice-btn" type="button" id="panel-tts-summary">✨ Resumen Rápido</button>
            <button class="a11y-voice-btn" type="button" id="panel-tts-stop">⏹ Detener Voz</button>
          </div>
          <label for="a11y-voice-select" class="sr-only">Seleccionar voz en español</label>
          <select class="a11y-voice-select" id="a11y-voice-select" aria-label="Voz en español"></select>
          <div class="a11y-rate-row">
            <label for="a11y-rate-range">Velocidad: <strong id="a11y-rate-val">1.0x</strong></label>
            <input id="a11y-rate-range" type="range" min="0.75" max="1.5" step="0.25" value="1" aria-label="Velocidad de lectura" />
          </div>
        </div>

        <div class="a11y-toggle-list">
          <button class="a11y-toggle-btn" type="button" data-voice-toggle="hoverRead" aria-pressed="false">
            <span>Leer al enfocar (Tab) o pasar cursor</span><span aria-hidden="true">🔊</span>
          </button>
          <button class="a11y-toggle-btn" type="button" data-voice-toggle="readImages" aria-pressed="true">
            <span>Describir fotografías en voz alta</span><span aria-hidden="true">🖼</span>
          </button>
        </div>

        <p class="a11y-section-title">Ayudas para Baja Visión y Lectura</p>
        <div class="a11y-control-row">
          <span>Tamaño de texto (<strong id="a11y-font-pct">100%</strong>)</span>
          <div class="a11y-size-btns">
            <button class="a11y-mini-btn" type="button" id="a11y-font-dec" aria-label="Disminuir tamaño de texto">A-</button>
            <button class="a11y-mini-btn" type="button" id="a11y-font-inc" aria-label="Aumentar tamaño de texto">A+</button>
          </div>
        </div>

        <div class="a11y-toggle-list">
          <button class="a11y-toggle-btn" type="button" data-a11y-toggle="high-contrast" aria-pressed="false">
            <span>Modo Alto Contraste (AAA)</span><span aria-hidden="true">◐</span>
          </button>
          <button class="a11y-toggle-btn" type="button" data-a11y-toggle="reading-guide" aria-pressed="false">
            <span>Guía Visual de Lectura</span><span aria-hidden="true">═</span>
          </button>
          <button class="a11y-toggle-btn" type="button" data-a11y-toggle="big-cursor" aria-pressed="false">
            <span>Cursor Ampliado</span><span aria-hidden="true">➤</span>
          </button>
          <button class="a11y-toggle-btn" type="button" data-a11y-toggle="readable-spacing" aria-pressed="false">
            <span>Espaciado de Lectura / Dislexia</span><span aria-hidden="true">Aa</span>
          </button>
          <button class="a11y-toggle-btn" type="button" data-a11y-toggle="underline-links" aria-pressed="false">
            <span>Subrayar Todos los Enlaces</span><span aria-hidden="true">U</span>
          </button>
          <button class="a11y-toggle-btn" type="button" data-a11y-toggle="grayscale" aria-pressed="false">
            <span>Escala de Grises</span><span aria-hidden="true">◑</span>
          </button>
          <button class="a11y-toggle-btn" type="button" data-a11y-toggle="reduce-motion" aria-pressed="false">
            <span>Pausar Animaciones</span><span aria-hidden="true">⏸</span>
          </button>
        </div>

        <div class="a11y-shortcuts-note">
          <strong>Atajos de teclado:</strong><br />
          <code>Alt + L</code> Leer/Pausar · <code>Alt + S</code> Detener<br />
          <code>Alt + N</code> / <code>Alt + P</code> Siguiente/Anterior bloque<br />
          <code>Alt + A</code> Panel · <code>Alt + H</code> Alto Contraste
        </div>

        <button class="a11y-reset-btn" type="button" id="a11y-reset">Restablecer todos los ajustes</button>
      </div>

      <!-- Horizontal Reading Guide Ruler -->
      <div class="a11y-reading-guide" id="a11y-reading-guide" aria-hidden="true" hidden></div>
    `;
    document.body.appendChild(wrapper);
  }

  mountPluginUI();

  /* ------------------------------------------------------------------------
     Voice Engine (Spanish Priority + Synchronized Block Queue)
     ------------------------------------------------------------------------ */
  const quickVoiceBtn = document.getElementById("tts-quick-btn");
  const openPanelBtn = document.getElementById("a11y-open-panel");
  const closePanelBtn = document.getElementById("a11y-close-panel");
  const panel = document.getElementById("a11y-panel");
  const ttsBar = document.getElementById("tts-bar");
  const ttsStatusLabel = document.getElementById("tts-status-label");
  const ttsPreview = document.getElementById("tts-preview");
  const ttsPrevBtn = document.getElementById("tts-prev-btn");
  const ttsPauseBtn = document.getElementById("tts-pause-btn");
  const ttsNextBtn = document.getElementById("tts-next-btn");
  const ttsSpeedBtn = document.getElementById("tts-speed-btn");
  const ttsStopBtn = document.getElementById("tts-stop-btn");
  const panelPlayBtn = document.getElementById("panel-tts-play");
  const panelSummaryBtn = document.getElementById("panel-tts-summary");
  const panelStopBtn = document.getElementById("panel-tts-stop");
  const voiceSelect = document.getElementById("a11y-voice-select");
  const rateRange = document.getElementById("a11y-rate-range");
  const rateVal = document.getElementById("a11y-rate-val");
  const readingGuide = document.getElementById("a11y-reading-guide");

  let availableVoices = [];
  let queue = [];
  let queueIdx = -1;
  let isReading = false;
  let isPaused = false;
  let activeHighlightEl = null;
  let keepAliveTimer = null;
  let speechToken = 0;
  let fallbackTimer = null;

  function loadVoices() {
    if (!synth || !voiceSelect) return;
    const all = synth.getVoices() || [];
    const esVoices = all.filter((v) => /^es/i.test(v.lang));
    availableVoices = esVoices.length ? esVoices : all;

    // Prioritize Colombian / Latin American Spanish voices
    availableVoices.sort((a, b) => {
      const score = (v) => {
        const l = v.lang.toLowerCase();
        if (l.includes("es-co")) return 0;
        if (l.includes("es-419") || l.includes("es-mx") || l.includes("es-us")) return 1;
        if (l.startsWith("es")) return 2;
        return 3;
      };
      return score(a) - score(b);
    });

    voiceSelect.innerHTML = "";
    if (!availableVoices.length) {
      const opt = document.createElement("option");
      opt.value = "";
      opt.textContent = "Voz en español del sistema";
      voiceSelect.appendChild(opt);
      return;
    }

    availableVoices.forEach((v) => {
      const opt = document.createElement("option");
      opt.value = v.voiceURI;
      opt.textContent = `${v.name} (${v.lang})`;
      voiceSelect.appendChild(opt);
    });

    if (prefs.voiceURI && availableVoices.some((v) => v.voiceURI === prefs.voiceURI)) {
      voiceSelect.value = prefs.voiceURI;
    } else if (availableVoices[0]) {
      prefs.voiceURI = availableVoices[0].voiceURI;
      voiceSelect.value = prefs.voiceURI;
    }
  }

  if (synth) {
    loadVoices();
    if (typeof synth.onvoiceschanged !== "undefined") {
      synth.onvoiceschanged = loadVoices;
    }
  }

  function getSelectedVoice() {
    if (!availableVoices.length) return null;
    return availableVoices.find((v) => v.voiceURI === prefs.voiceURI) || availableVoices[0];
  }

  function clearHighlight() {
    if (activeHighlightEl) {
      activeHighlightEl.classList.remove("tts-reading-active");
      activeHighlightEl = null;
    }
  }

  function highlightElement(el) {
    clearHighlight();
    if (!el || !el.isConnected) return;
    activeHighlightEl = el;
    el.classList.add("tts-reading-active");
    const reduced = root.classList.contains("a11y-reduce-motion") || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" });
  }

  function buildReadingQueue() {
    const main = document.querySelector("main") || document.body;
    const selector = "h1, h2, h3, p, blockquote, li, figcaption, caption, td, img[alt]";
    const nodes = Array.from(main.querySelectorAll(selector));
    const items = [];
    const seen = new Set();

    nodes.forEach((el) => {
      // Skip hidden elements or elements inside hidden containers
      if (el.hidden || el.closest("[hidden], .sr-only, .modal:not(.is-open)")) return;
      if (el.offsetParent === null && el.tagName !== "CAPTION") return;

      let text = "";
      if (el.tagName === "IMG") {
        if (!prefs.readImages) return;
        const alt = (el.getAttribute("alt") || "").trim();
        if (alt.length < 6) return;
        text = `Fotografía: ${alt}`;
      } else {
        // Avoid duplicating text already inside a parent li/p or nested heading
        if (el.tagName === "LI" && el.querySelector("p, h3, h4")) return;
        text = (el.dataset.ttsText || el.innerText || el.textContent || "").replace(/\s+/g, " ").trim();
        if (text.length < 3) return;
        if (el.tagName === "H1") text = `Título principal: ${text}`;
        else if (el.tagName === "H2") text = `Sección: ${text}`;
        else if (el.tagName === "BLOCKQUOTE") text = `Testimonio: ${text}`;
      }

      if (!seen.has(text)) {
        seen.add(text);
        items.push({ el, text });
      }
    });

    return items;
  }

  function updateReadingUI() {
    if (quickVoiceBtn) quickVoiceBtn.setAttribute("aria-pressed", String(isReading));
    if (ttsBar) ttsBar.hidden = !isReading;
    if (ttsPauseBtn) ttsPauseBtn.textContent = isPaused ? "▶ Reanudar" : "⏸ Pausar";
    if (panelPlayBtn) {
      panelPlayBtn.textContent = isReading
        ? isPaused
          ? "▶ Reanudar Lectura"
          : "⏸ Pausar Lectura"
        : "▶ Leer Página Completa";
    }
    if (ttsSpeedBtn) ttsSpeedBtn.textContent = `${prefs.rate}x`;
    if (ttsBar) ttsBar.classList.toggle("is-paused", isPaused);
    if (ttsStatusLabel) {
      ttsStatusLabel.textContent = isPaused
        ? `Lectura en pausa (${queueIdx + 1} de ${queue.length})`
        : `Leyendo bloque ${Math.max(1, queueIdx + 1)} de ${Math.max(1, queue.length)}`;
    }
  }

  function stopKeepAlive() {
    if (keepAliveTimer) {
      clearInterval(keepAliveTimer);
      keepAliveTimer = null;
    }
    if (fallbackTimer) {
      clearTimeout(fallbackTimer);
      fallbackTimer = null;
    }
  }

  function startKeepAlive() {
    stopKeepAlive();
    keepAliveTimer = setInterval(() => {
      if (synth && synth.speaking && !isPaused) {
        synth.pause();
        synth.resume();
      }
    }, 10000);
  }

  function stopReading(silent) {
    speechToken += 1;
    if (synth) synth.cancel();
    stopKeepAlive();
    isReading = false;
    isPaused = false;
    queueIdx = -1;
    clearHighlight();
    updateReadingUI();
    if (!silent) {
      playTone(360, 110);
      announceSR("Lectura por voz detenida.");
    }
  }

  function speakQueueIndex(index) {
    if (!synth) {
      announceSR("Tu navegador no soporta síntesis de voz nativa.");
      return;
    }
    if (index < 0 || index >= queue.length) {
      playTone(580, 160);
      stopReading(true);
      announceSR("Lectura de la página finalizada.");
      return;
    }

    const myToken = ++speechToken;
    stopKeepAlive();
    synth.cancel();
    queueIdx = index;
    const item = queue[queueIdx];
    isReading = true;
    isPaused = false;
    highlightElement(item.el);
    if (ttsPreview) ttsPreview.textContent = item.text;
    updateReadingUI();

    window.setTimeout(() => {
      if (myToken !== speechToken || !isReading || isPaused) return;
      const utter = new SpeechSynthesisUtterance(item.text);
      const voice = getSelectedVoice();
      if (voice) utter.voice = voice;
      utter.lang = (voice && voice.lang) || "es-CO";
      utter.rate = prefs.rate;
      utter.pitch = 1;

      utter.onend = () => {
        if (myToken !== speechToken) return;
        if (isReading && !isPaused) {
          speakQueueIndex(queueIdx + 1);
        }
      };
      utter.onerror = (ev) => {
        if (myToken !== speechToken) return;
        if (ev.error === "interrupted" || ev.error === "canceled") return;
        // Keep the player bar open & usable if host lacks speech audio device
        if (ttsStatusLabel) {
          ttsStatusLabel.textContent = `Lectura guiada (${queueIdx + 1} de ${queue.length}) · Usa Anterior / Siguiente`;
        }
      };

      try {
        synth.speak(utter);
        startKeepAlive();
      } catch (_) {
        if (ttsStatusLabel) {
          ttsStatusLabel.textContent = `Lectura guiada (${queueIdx + 1} de ${queue.length})`;
        }
      }
    }, 45);
  }

  function startFullPageReading() {
    if (!synth) {
      alert("Tu navegador actual no soporta la síntesis de voz integrada. Recomendamos usar Chrome, Edge o Safari.");
      return;
    }
    queue = buildReadingQueue();
    if (!queue.length) return;
    playTone(520, 110);
    speakQueueIndex(0);
  }

  function togglePlayPause() {
    if (!isReading) {
      startFullPageReading();
      return;
    }
    if (!synth) return;
    if (isPaused) {
      isPaused = false;
      synth.resume();
      if (!synth.speaking && queueIdx >= 0) {
        speakQueueIndex(queueIdx);
      }
      playTone(520, 90);
      updateReadingUI();
    } else {
      isPaused = true;
      synth.pause();
      playTone(400, 90);
      updateReadingUI();
    }
  }

  function speakQuickText(text) {
    if (!synth || !text) return;
    synth.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    const voice = getSelectedVoice();
    if (voice) utter.voice = voice;
    utter.lang = (voice && voice.lang) || "es-CO";
    utter.rate = prefs.rate;
    synth.speak(utter);
  }

  function speakPageSummary() {
    const h1 = document.querySelector("h1");
    const h2s = Array.from(document.querySelectorAll("main h2"))
      .map((h) => (h.dataset.ttsText || h.textContent).replace(/\s+/g, " ").trim())
      .slice(0, 8);
    const title = h1 ? (h1.dataset.ttsText || h1.textContent).replace(/\s+/g, " ").trim() : document.title;
    const summary = `Estás en FUNDAFE, Fundación por la Vida, la Fe y la Esperanza. Página actual: ${title}. Secciones disponibles: ${h2s.join(", ")}. Usa Alt más L para escuchar la página completa, Alt más N para avanzar de bloque, y Alt más S para detener.`;
    playTone(560, 120);
    if (ttsBar) ttsBar.hidden = false;
    if (ttsPreview) ttsPreview.textContent = summary;
    if (ttsStatusLabel) ttsStatusLabel.textContent = "Resumen auditivo rápido";
    speakQuickText(summary);
  }

  /* ------------------------------------------------------------------------
     Hover / Focus Automatic Voice Description Mode (For Blind & Low Vision)
     ------------------------------------------------------------------------ */
  let lastSpokenHoverEl = null;
  let hoverDebounce = null;

  function describeElementForVoice(target) {
    if (!target || target.closest("#fundafe-a11y-plugin")) return "";
    const el = target.closest("a, button, h1, h2, h3, p, img[alt], input, select, textarea");
    if (!el || el === lastSpokenHoverEl) return "";
    lastSpokenHoverEl = el;

    if (el.tagName === "IMG") {
      const alt = (el.getAttribute("alt") || "").trim();
      return alt ? `Fotografía: ${alt}` : "";
    }
    const label = (
      el.dataset.ttsText ||
      el.getAttribute("aria-label") ||
      el.innerText ||
      el.textContent ||
      el.placeholder ||
      ""
    )
      .replace(/\s+/g, " ")
      .trim();
    if (!label) return "";

    if (el.tagName === "A") return `Enlace: ${label}`;
    if (el.tagName === "BUTTON") return `Botón: ${label}`;
    if (el.tagName === "H1" || el.tagName === "H2" || el.tagName === "H3")
      return `Encabezado: ${label}`;
    return label.slice(0, 220);
  }

  document.addEventListener("focusin", (e) => {
    if (!prefs.hoverRead || isReading) return;
    const txt = describeElementForVoice(e.target);
    if (txt) speakQuickText(txt);
  });

  document.addEventListener("mouseover", (e) => {
    if (!prefs.hoverRead || isReading) return;
    clearTimeout(hoverDebounce);
    hoverDebounce = setTimeout(() => {
      const txt = describeElementForVoice(e.target);
      if (txt) speakQuickText(txt);
    }, 260);
  });

  /* ------------------------------------------------------------------------
     Visual Reading Guide Ruler Tracking
     ------------------------------------------------------------------------ */
  document.addEventListener("mousemove", (e) => {
    if (!prefs["reading-guide"] || !readingGuide) return;
    readingGuide.style.top = `${e.clientY}px`;
  });

  /* ------------------------------------------------------------------------
     Apply & Persist All Accessibility Preferences
     ------------------------------------------------------------------------ */
  function savePrefs() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch (_) {}
  }

  function applyPrefs(persist) {
    root.style.setProperty("--font-scale", String(prefs.fontScale));
    const fontPct = document.getElementById("a11y-font-pct");
    if (fontPct) fontPct.textContent = `${Math.round(prefs.fontScale * 100)}%`;

    if (rateRange) rateRange.value = String(prefs.rate);
    if (rateVal) rateVal.textContent = `${prefs.rate}x`;
    if (ttsSpeedBtn) ttsSpeedBtn.textContent = `${prefs.rate}x`;

    const cssModes = [
      "high-contrast",
      "big-cursor",
      "readable-spacing",
      "underline-links",
      "grayscale",
      "reduce-motion",
    ];
    cssModes.forEach((key) => {
      const on = Boolean(prefs[key]);
      root.classList.toggle(`a11y-${key}`, on);
      const btn = document.querySelector(`[data-a11y-toggle="${key}"]`);
      if (btn) btn.setAttribute("aria-pressed", String(on));
    });

    if (readingGuide) readingGuide.hidden = !prefs["reading-guide"];
    const guideBtn = document.querySelector('[data-a11y-toggle="reading-guide"]');
    if (guideBtn) guideBtn.setAttribute("aria-pressed", String(Boolean(prefs["reading-guide"])));

    ["hoverRead", "readImages"].forEach((key) => {
      const btn = document.querySelector(`[data-voice-toggle="${key}"]`);
      if (btn) btn.setAttribute("aria-pressed", String(Boolean(prefs[key])));
    });

    if (persist) savePrefs();
  }

  applyPrefs(false);

  /* ------------------------------------------------------------------------
     Panel Open/Close & Button Bindings
     ------------------------------------------------------------------------ */
  function setPanelOpen(open) {
    if (!panel || !openPanelBtn) return;
    panel.hidden = !open;
    openPanelBtn.setAttribute("aria-expanded", String(open));
    if (open) {
      if (closePanelBtn) closePanelBtn.focus();
      announceSR("Panel de accesibilidad y lector de voz abierto.");
    } else {
      openPanelBtn.focus();
      announceSR("Panel de accesibilidad cerrado.");
    }
  }

  if (openPanelBtn) openPanelBtn.addEventListener("click", () => setPanelOpen(panel.hidden));
  if (closePanelBtn) closePanelBtn.addEventListener("click", () => setPanelOpen(false));
  const mobileTopBtn = document.getElementById("mobile-top-btn");
  if (mobileTopBtn) {
    mobileTopBtn.addEventListener("click", () => {
      const reduced = root.classList.contains("a11y-reduce-motion") || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
      announceSR("Regresaste al inicio de la página.");
    });
  }
  if (quickVoiceBtn) quickVoiceBtn.addEventListener("click", togglePlayPause);
  if (panelPlayBtn) panelPlayBtn.addEventListener("click", togglePlayPause);
  if (panelSummaryBtn) panelSummaryBtn.addEventListener("click", speakPageSummary);
  if (panelStopBtn) panelStopBtn.addEventListener("click", () => stopReading(false));
  if (ttsPauseBtn) ttsPauseBtn.addEventListener("click", togglePlayPause);
  if (ttsStopBtn) ttsStopBtn.addEventListener("click", () => stopReading(false));
  if (ttsNextBtn) {
    ttsNextBtn.addEventListener("click", () => {
      if (isReading) {
        playTone(620, 70);
        speakQueueIndex(queueIdx + 1);
      }
    });
  }
  if (ttsPrevBtn) {
    ttsPrevBtn.addEventListener("click", () => {
      if (isReading) {
        playTone(440, 70);
        speakQueueIndex(Math.max(0, queueIdx - 1));
      }
    });
  }
  if (ttsSpeedBtn) {
    ttsSpeedBtn.addEventListener("click", () => {
      const steps = [0.75, 1, 1.25, 1.5];
      const next = steps[(steps.indexOf(prefs.rate) + 1) % steps.length];
      prefs.rate = next;
      applyPrefs(true);
      if (isReading && !isPaused) speakQueueIndex(queueIdx);
    });
  }

  if (voiceSelect) {
    voiceSelect.addEventListener("change", () => {
      prefs.voiceURI = voiceSelect.value;
      applyPrefs(true);
      speakQuickText("Voz seleccionada correctamente para FUNDAFE.");
    });
  }

  if (rateRange) {
    rateRange.addEventListener("input", () => {
      prefs.rate = Number(rateRange.value);
      applyPrefs(true);
    });
  }

  // Bind any inline page buttons like "Escuchar esta página" in Hero or Skip Links
  document.querySelectorAll("[data-voice-read-page]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      togglePlayPause();
    });
  });

  // Font scaling
  const fontInc = document.getElementById("a11y-font-inc");
  const fontDec = document.getElementById("a11y-font-dec");
  if (fontInc) {
    fontInc.addEventListener("click", () => {
      prefs.fontScale = Math.min(1.5, Number((prefs.fontScale + 0.125).toFixed(3)));
      applyPrefs(true);
      announceSR(`Tamaño de texto al ${Math.round(prefs.fontScale * 100)} por ciento.`);
    });
  }
  if (fontDec) {
    fontDec.addEventListener("click", () => {
      prefs.fontScale = Math.max(0.875, Number((prefs.fontScale - 0.125).toFixed(3)));
      applyPrefs(true);
      announceSR(`Tamaño de texto al ${Math.round(prefs.fontScale * 100)} por ciento.`);
    });
  }

  // Visual toggles
  document.querySelectorAll("[data-a11y-toggle]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.dataset.a11yToggle;
      prefs[key] = !prefs[key];
      applyPrefs(true);
      const msg = `${btn.textContent.trim()} ${prefs[key] ? "activado" : "desactivado"}.`;
      announceSR(msg);
      if (prefs.hoverRead) speakQuickText(msg);
    });
  });

  // Voice toggles
  document.querySelectorAll("[data-voice-toggle]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.dataset.voiceToggle;
      prefs[key] = !prefs[key];
      applyPrefs(true);
      const msg = `${btn.textContent.trim()} ${prefs[key] ? "activado" : "desactivado"}.`;
      announceSR(msg);
      speakQuickText(msg);
    });
  });

  // Reset all
  const resetBtn = document.getElementById("a11y-reset");
  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      stopReading(true);
      prefs = { ...DEFAULT_PREFS };
      loadVoices();
      applyPrefs(true);
      announceSR("Todos los ajustes de accesibilidad han sido restablecidos.");
    });
  }

  /* ------------------------------------------------------------------------
     Global Keyboard Shortcuts for Blind & Keyboard-Only Users
     ------------------------------------------------------------------------ */
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && panel && !panel.hidden) {
      setPanelOpen(false);
      return;
    }
    if (!e.altKey) return;
    const k = e.key.toLowerCase();
    if (k === "l") {
      e.preventDefault();
      togglePlayPause();
    } else if (k === "s") {
      e.preventDefault();
      stopReading(false);
    } else if (k === "n" && isReading) {
      e.preventDefault();
      speakQueueIndex(queueIdx + 1);
    } else if (k === "p" && isReading) {
      e.preventDefault();
      speakQueueIndex(Math.max(0, queueIdx - 1));
    } else if (k === "a") {
      e.preventDefault();
      setPanelOpen(panel.hidden);
    } else if (k === "h") {
      e.preventDefault();
      prefs["high-contrast"] = !prefs["high-contrast"];
      applyPrefs(true);
      speakQuickText(
        prefs["high-contrast"] ? "Modo alto contraste activado." : "Modo alto contraste desactivado."
      );
    }
  });

  window.addEventListener("beforeunload", () => {
    if (synth) synth.cancel();
  });
})();
