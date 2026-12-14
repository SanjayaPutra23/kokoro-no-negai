/* ==========================================================================
   KONFIGURASI TEKS UTAMA (MUDAH DIEDIT)
   Ubah kata-kata di bawah ini tanpa perlu membongkar file index.html.
   Gunakan {recipient} atau {sender} jika ingin otomatis memakai nama di atas,
   atau tulis langsung teks lengkapnya.
   ========================================================================== */
const CONFIG = {
  recipientName: "Mayyy",
  senderName: "Um Jayyy",

  // Judul Halaman
  projectTitle: "Kokoro no Negai",
  projectJpTitle: "心の願い",
  browserTitle: "Kokoro no Negai — Untuk {recipient}",

  // Tahap 1 — Sampul / Amplop
  coverPretitle: "Sebuah halaman kecil untuk {recipient}",
  coverHint: "Ketuk segel hati pada amplop",
  openButtonText: "Buka Pesan",

  // Tahap 2 — Kutipan Bahasa Jepang (Centerpiece)
  quoteHeading: "Sepenggal Keinginan",
  japaneseQuote: "あなたのわたしは心がほしいです。",
  revealPromptText: "Ketuk untuk melihat artinya",
  quoteTranslation: "\"Sebuah keinginan... Aku menginginkan hatimu.\"",
  stage2NextButton: "Lanjut",
  typewriterDelayMs: 85,

  // Tahap 3 — Ucapan Personal (2–3 paragraf pendek yang hangat & natural)
  letterGreeting: "Untuk {recipient},",
  letterParagraphs: [
    "Waktu kamu memilih kalimat Jepang tadi dan penasaran dengan artinya, rasanya manis sekali. Dari sekian banyak ungkapan, pilihanmu jatuh pada kalimat sederhana yang ternyata menyimpan makna sedalam itu.",
    "Buatku, rasa ingin tahumu selalu punya cara tersendiri untuk membuat percakapan terasa lebih hidup dan hangat. Halaman kecil ini sengaja kubuat supaya kutipan pilihanmu punya tempat yang rapi untuk dikenang.",
    "Semoga makna di balik kalimat itu sampai ke kamu dengan perasaan yang sama tulusnya. Tetap jadi {recipient} yang hangat, menyenangkan, dan penuh rasa penasaran seperti sekarang, ya."
  ],
  letterSignature: "— {sender}",
  stage3NextButton: "Lanjut",

  // Tahap 4 — Momen Interaktif Penutup (Kartu Screenshot)
  closingFor: "Khusus untuk {recipient}",
  closingNote:
    "Terima kasih sudah membaca sampai akhir. Semoga ada hangat kecil yang ikut tinggal di hatimu hari ini.",
  closingSignature: "— {sender}",
  acceptButtonText: "Terima Hatinya 🤍",
  acceptedButtonText: "Keinginan Tersimpan di Hati 🤍",
  acceptedSubtext: "Terima kasih sudah menerimanya dengan hangat, {recipient}.",
  replayButtonText: "Ulangi dari Awal"
};

/* ==========================================================================
   APPLICATION LOGIC & ANIMATIONS
   ========================================================================== */
(function () {
  "use strict";

  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  let prefersReducedMotion = reducedMotionQuery.matches;

  function formatText(template) {
    if (typeof template !== "string") return "";
    return template
      .replace(/\{recipient\}/g, CONFIG.recipientName)
      .replace(/\{sender\}/g, CONFIG.senderName);
  }

  function setText(id, value) {
    const el = document.getElementById(id);
    if (el) {
      el.textContent = formatText(value);
    }
  }

  /* ------------------------------------------------------------------------
     1. Hydrate DOM from CONFIG
     ------------------------------------------------------------------------ */
  function applyConfig() {
    document.title = formatText(CONFIG.browserTitle);

    setText("top-whisper", `${CONFIG.projectJpTitle} · ${CONFIG.projectTitle}`);

    // Tahap 1
    setText("cover-pretitle", CONFIG.coverPretitle);
    setText("cover-jp-title", CONFIG.projectJpTitle);
    setText("cover-title", CONFIG.projectTitle);
    setText("cover-hint", CONFIG.coverHint);
    setText("btn-open-text", CONFIG.openButtonText);

    // Tahap 2
    setText("quote-heading", CONFIG.quoteHeading);
    const jpQuoteEl = document.getElementById("jp-quote-text");
    if (jpQuoteEl) {
      jpQuoteEl.setAttribute("aria-label", CONFIG.japaneseQuote);
    }
    setText("reveal-prompt-text", CONFIG.revealPromptText);
    setText("quote-translation", CONFIG.quoteTranslation);
    setText("btn-stage-2-next", CONFIG.stage2NextButton);

    // Tahap 3
    setText("letter-greeting", CONFIG.letterGreeting);
    const letterBody = document.getElementById("letter-paragraphs");
    if (letterBody) {
      letterBody.innerHTML = "";
      CONFIG.letterParagraphs.forEach((paragraph) => {
        const p = document.createElement("p");
        p.textContent = formatText(paragraph);
        letterBody.appendChild(p);
      });
    }
    setText("letter-signature", CONFIG.letterSignature);
    setText("btn-stage-3-next", CONFIG.stage3NextButton);

    // Tahap 4
    setText("closing-for", CONFIG.closingFor);
    setText("closing-title", CONFIG.projectTitle);
    setText("closing-jp-quote", CONFIG.japaneseQuote);
    setText("closing-translation", CONFIG.quoteTranslation);
    setText("closing-note", CONFIG.closingNote);
    setText("closing-signature", CONFIG.closingSignature);
    setText("btn-accept-text", CONFIG.acceptButtonText);
    setText("accepted-subtext", CONFIG.acceptedSubtext);
    setText("btn-replay-text", CONFIG.replayButtonText);
  }

  /* ------------------------------------------------------------------------
     2. Multi-Step Stage Controller
     ------------------------------------------------------------------------ */
  let currentStage = 1;
  let isTransitioning = false;
  let isEnvelopeOpening = false;
  let typewriterTimers = [];
  let isMeaningRevealed = false;
  let isHeartAccepted = false;

  const stages = {
    1: document.getElementById("stage-1"),
    2: document.getElementById("stage-2"),
    3: document.getElementById("stage-3"),
    4: document.getElementById("stage-4")
  };
  const stepDots = Array.from(document.querySelectorAll(".step-dot"));

  function updateProgressDots(targetStep) {
    stepDots.forEach((dot) => {
      const dotNum = Number(dot.getAttribute("data-dot"));
      dot.classList.toggle("is-active", dotNum === targetStep);
      dot.classList.toggle("is-done", dotNum < targetStep);
    });
  }

  function clearTypewriterTimers() {
    typewriterTimers.forEach((timerId) => clearTimeout(timerId));
    typewriterTimers = [];
  }

  function startJapaneseReveal() {
    clearTypewriterTimers();
    const jpContainer = document.getElementById("jp-quote-text");
    if (!jpContainer) return;

    jpContainer.innerHTML = "";
    const characters = Array.from(CONFIG.japaneseQuote);

    characters.forEach((char, index) => {
      const span = document.createElement("span");
      span.className = "jp-char";
      span.textContent = char;
      jpContainer.appendChild(span);

      if (prefersReducedMotion) {
        span.classList.add("is-revealed");
      } else {
        const timerId = window.setTimeout(() => {
          span.classList.add("is-revealed");
        }, 160 + index * CONFIG.typewriterDelayMs);
        typewriterTimers.push(timerId);
      }
    });
  }

  function finishJapaneseRevealImmediately() {
    clearTypewriterTimers();
    const chars = document.querySelectorAll("#jp-quote-text .jp-char");
    chars.forEach((span) => span.classList.add("is-revealed"));
  }

  function goToStage(nextStage) {
    if (isTransitioning || nextStage === currentStage || !stages[nextStage]) {
      return;
    }

    isTransitioning = true;
    const outgoing = stages[currentStage];
    const incoming = stages[nextStage];

    updateProgressDots(nextStage);

    if (nextStage === 2) {
      startJapaneseReveal();
    }

    const transitionMs = prefersReducedMotion ? 100 : 440;

    outgoing.classList.remove("is-active");
    outgoing.classList.add("is-exiting");

    window.setTimeout(() => {
      outgoing.hidden = true;
      outgoing.classList.remove("is-exiting");

      incoming.hidden = false;
      incoming.scrollTop = 0;

      // Force reflow before activating transition class
      void incoming.offsetWidth;
      incoming.classList.add("is-active");

      currentStage = nextStage;
      isTransitioning = false;
    }, transitionMs);
  }

  /* ------------------------------------------------------------------------
     3. Interactive Actions per Stage
     ------------------------------------------------------------------------ */
  function setupInteractions() {
    const envelopeBtn = document.getElementById("envelope-trigger");
    const openMsgBtn = document.getElementById("btn-open-message");
    const revealMeaningBtn = document.getElementById("btn-reveal-meaning");
    const meaningPanel = document.getElementById("meaning-panel");
    const stage2Actions = document.getElementById("stage-2-actions");
    const toStage3Btn = document.getElementById("btn-to-stage-3");
    const toStage4Btn = document.getElementById("btn-to-stage-4");
    const acceptHeartBtn = document.getElementById("btn-accept-heart");
    const acceptHeartText = document.getElementById("btn-accept-text");
    const acceptedSubtext = document.getElementById("accepted-subtext");
    const replayBtn = document.getElementById("btn-replay");

    function triggerEnvelopeOpen() {
      if (isEnvelopeOpening || isTransitioning || currentStage !== 1) return;
      isEnvelopeOpening = true;

      if (envelopeBtn) {
        envelopeBtn.classList.add("is-opening");

        if (!prefersReducedMotion) {
          const rect = envelopeBtn.getBoundingClientRect();
          spawnCelebrationBurst(
            rect.left + rect.width * 0.5,
            rect.top + rect.height * 0.52,
            12
          );
        }
      }

      const openDelay = prefersReducedMotion ? 160 : 760;
      window.setTimeout(() => {
        goToStage(2);
        isEnvelopeOpening = false;
      }, openDelay);
    }

    if (envelopeBtn) {
      envelopeBtn.addEventListener("click", triggerEnvelopeOpen);
    }
    if (openMsgBtn) {
      openMsgBtn.addEventListener("click", triggerEnvelopeOpen);
    }

    // Tahap 2: Reveal translation & "Lanjut" CTA
    if (revealMeaningBtn) {
      revealMeaningBtn.addEventListener("click", () => {
        if (isMeaningRevealed) return;
        isMeaningRevealed = true;

        finishJapaneseRevealImmediately();
        revealMeaningBtn.setAttribute("aria-expanded", "true");
        revealMeaningBtn.hidden = true;

        if (meaningPanel) {
          meaningPanel.hidden = false;
        }
        if (stage2Actions) {
          stage2Actions.hidden = false;
        }
      });
    }

    if (toStage3Btn) {
      toStage3Btn.addEventListener("click", () => goToStage(3));
    }

    // Tahap 3 -> Tahap 4
    if (toStage4Btn) {
      toStage4Btn.addEventListener("click", () => goToStage(4));
    }

    // Tahap 4: Accept Heart & Celebration Particle Burst
    if (acceptHeartBtn) {
      acceptHeartBtn.addEventListener("click", () => {
        const rect = acceptHeartBtn.getBoundingClientRect();
        const originX = rect.left + rect.width * 0.5;
        const originY = rect.top + rect.height * 0.45;

        if (!prefersReducedMotion) {
          spawnCelebrationBurst(originX, originY, isHeartAccepted ? 16 : 34);
        }

        if (!isHeartAccepted) {
          isHeartAccepted = true;
          acceptHeartBtn.classList.add("is-accepted");
          if (acceptHeartText) {
            acceptHeartText.textContent = formatText(CONFIG.acceptedButtonText);
          }
          if (acceptedSubtext) {
            acceptedSubtext.hidden = false;
          }
          if (replayBtn) {
            replayBtn.hidden = false;
          }
        }
      });
    }

    // Replay from Stage 1
    if (replayBtn) {
      replayBtn.addEventListener("click", () => {
        if (isTransitioning) return;

        // Reset Stage 1 envelope
        if (envelopeBtn) {
          envelopeBtn.classList.remove("is-opening");
        }
        isEnvelopeOpening = false;

        // Reset Stage 2 state
        isMeaningRevealed = false;
        clearTypewriterTimers();
        if (revealMeaningBtn) {
          revealMeaningBtn.hidden = false;
          revealMeaningBtn.setAttribute("aria-expanded", "false");
        }
        if (meaningPanel) {
          meaningPanel.hidden = true;
        }
        if (stage2Actions) {
          stage2Actions.hidden = true;
        }

        // Reset Stage 4 state after leaving
        goToStage(1);
        window.setTimeout(() => {
          isHeartAccepted = false;
          if (acceptHeartBtn) {
            acceptHeartBtn.classList.remove("is-accepted");
          }
          if (acceptHeartText) {
            acceptHeartText.textContent = formatText(CONFIG.acceptButtonText);
          }
          if (acceptedSubtext) {
            acceptedSubtext.hidden = true;
          }
          replayBtn.hidden = true;
        }, 460);
      });
    }
  }

  /* ------------------------------------------------------------------------
     4. Background Sakura & Soft Light Particle Canvas (60fps Mobile Optimized)
     ------------------------------------------------------------------------ */
  const bgCanvas = document.getElementById("sakura-canvas");
  const bgCtx = bgCanvas ? bgCanvas.getContext("2d") : null;
  let bgWidth = 0;
  let bgHeight = 0;
  let bgDpr = 1;
  let ambientParticles = [];
  let bgRafId = null;

  function drawSakuraPetalShape(ctx, size) {
    ctx.beginPath();
    ctx.moveTo(0, -size);
    ctx.bezierCurveTo(size * 0.85, -size * 0.72, size * 0.78, size * 0.55, 0, size);
    ctx.bezierCurveTo(-size * 0.78, size * 0.55, -size * 0.85, -size * 0.72, 0, -size);
    ctx.closePath();
    ctx.fill();
  }

  function drawHeartShape(ctx, size) {
    const s = size * 0.065;
    ctx.beginPath();
    ctx.moveTo(0, s * 5);
    ctx.bezierCurveTo(-s * 10, -s * 2, -s * 15, -s * 11, -s * 7.5, -s * 14.5);
    ctx.bezierCurveTo(-s * 3, -s * 16.5, 0, -s * 12.5, 0, -s * 9.5);
    ctx.bezierCurveTo(0, -s * 12.5, s * 3, -s * 16.5, s * 7.5, -s * 14.5);
    ctx.bezierCurveTo(s * 15, -s * 11, s * 10, -s * 2, 0, s * 5);
    ctx.closePath();
    ctx.fill();
  }

  function createAmbientParticle(randomY) {
    const isPetal = Math.random() < 0.64;
    return {
      isPetal,
      x: Math.random() * bgWidth,
      y: randomY ? Math.random() * bgHeight : -20 - Math.random() * 40,
      size: isPetal ? 4.5 + Math.random() * 4.8 : 2 + Math.random() * 3.2,
      speedY: isPetal ? 0.32 + Math.random() * 0.45 : 0.14 + Math.random() * 0.25,
      speedX: -0.22 + Math.random() * 0.44,
      swayAmp: 0.25 + Math.random() * 0.55,
      swayFreq: 0.008 + Math.random() * 0.014,
      phase: Math.random() * Math.PI * 2,
      angle: Math.random() * Math.PI * 2,
      spin: (-0.012 + Math.random() * 0.024),
      alpha: isPetal ? 0.26 + Math.random() * 0.34 : 0.22 + Math.random() * 0.32,
      color: isPetal
        ? (Math.random() < 0.5 ? "#EAAAB7" : "#F3C6CF")
        : "#FFF7EB"
    };
  }

  function resizeBgCanvas() {
    if (!bgCanvas || !bgCtx) return;
    bgDpr = Math.min(window.devicePixelRatio || 1, 2);
    bgWidth = window.innerWidth;
    bgHeight = window.innerHeight;

    bgCanvas.width = Math.floor(bgWidth * bgDpr);
    bgCanvas.height = Math.floor(bgHeight * bgDpr);
    bgCtx.setTransform(bgDpr, 0, 0, bgDpr, 0, 0);

    const targetCount = bgWidth < 520 ? 18 : 26;
    if (ambientParticles.length === 0) {
      for (let i = 0; i < targetCount; i += 1) {
        ambientParticles.push(createAmbientParticle(true));
      }
    } else if (ambientParticles.length > targetCount) {
      ambientParticles.length = targetCount;
    } else {
      while (ambientParticles.length < targetCount) {
        ambientParticles.push(createAmbientParticle(true));
      }
    }

    if (prefersReducedMotion) {
      renderAmbientFrame(false);
    }
  }

  function renderAmbientFrame(shouldAdvance) {
    if (!bgCtx) return;
    bgCtx.clearRect(0, 0, bgWidth, bgHeight);

    for (let i = 0; i < ambientParticles.length; i += 1) {
      const p = ambientParticles[i];

      if (shouldAdvance) {
        p.phase += p.swayFreq;
        p.y += p.speedY;
        p.x += p.speedX + Math.sin(p.phase) * p.swayAmp;
        p.angle += p.spin;

        if (p.y > bgHeight + 24) {
          ambientParticles[i] = createAmbientParticle(false);
          continue;
        }
        if (p.x < -24) p.x = bgWidth + 20;
        if (p.x > bgWidth + 24) p.x = -20;
      }

      bgCtx.save();
      bgCtx.globalAlpha = p.alpha;
      bgCtx.fillStyle = p.color;
      bgCtx.translate(p.x, p.y);

      if (p.isPetal) {
        bgCtx.rotate(p.angle);
        bgCtx.scale(1, 0.72 + Math.sin(p.phase) * 0.22);
        drawSakuraPetalShape(bgCtx, p.size);
      } else {
        bgCtx.beginPath();
        bgCtx.arc(0, 0, p.size, 0, Math.PI * 2);
        bgCtx.fill();
      }
      bgCtx.restore();
    }
  }

  function animateAmbient() {
    if (prefersReducedMotion || document.hidden) {
      bgRafId = null;
      return;
    }
    renderAmbientFrame(true);
    bgRafId = window.requestAnimationFrame(animateAmbient);
  }

  function startAmbientLoop() {
    if (prefersReducedMotion) {
      if (bgRafId) {
        window.cancelAnimationFrame(bgRafId);
        bgRafId = null;
      }
      renderAmbientFrame(false);
      return;
    }
    if (!bgRafId && !document.hidden) {
      bgRafId = window.requestAnimationFrame(animateAmbient);
    }
  }

  /* ------------------------------------------------------------------------
     5. Foreground Heart & Sakura Burst Canvas (On-Demand Only)
     ------------------------------------------------------------------------ */
  const fxCanvas = document.getElementById("fx-canvas");
  const fxCtx = fxCanvas ? fxCanvas.getContext("2d") : null;
  let fxWidth = 0;
  let fxHeight = 0;
  let fxDpr = 1;
  let fxParticles = [];
  let fxRafId = null;

  const BURST_COLORS = ["#C96E7F", "#E69AA8", "#F4C2CC", "#D4A373", "#FFF6F7"];

  function resizeFxCanvas() {
    if (!fxCanvas || !fxCtx) return;
    fxDpr = Math.min(window.devicePixelRatio || 1, 2);
    fxWidth = window.innerWidth;
    fxHeight = window.innerHeight;
    fxCanvas.width = Math.floor(fxWidth * fxDpr);
    fxCanvas.height = Math.floor(fxHeight * fxDpr);
    fxCtx.setTransform(fxDpr, 0, 0, fxDpr, 0, 0);
  }

  function spawnCelebrationBurst(originX, originY, count) {
    if (!fxCtx || prefersReducedMotion) return;

    for (let i = 0; i < count; i += 1) {
      const angle = -Math.PI * 0.5 + (-0.95 + Math.random() * 1.9);
      const speed = 1.8 + Math.random() * 4.2;
      const isHeart = Math.random() < 0.58;

      fxParticles.push({
        isHeart,
        x: originX + (-14 + Math.random() * 28),
        y: originY + (-6 + Math.random() * 12),
        vx: Math.cos(angle) * speed * (0.7 + Math.random() * 0.7),
        vy: Math.sin(angle) * speed - (0.8 + Math.random() * 1.6),
        gravity: 0.045 + Math.random() * 0.03,
        drag: 0.982,
        size: isHeart ? 7 + Math.random() * 6 : 5 + Math.random() * 4.5,
        rotation: (-0.5 + Math.random()) * 0.8,
        spin: -0.03 + Math.random() * 0.06,
        alpha: 0.96,
        decay: 0.009 + Math.random() * 0.009,
        color: BURST_COLORS[i % BURST_COLORS.length]
      });
    }

    if (!fxRafId) {
      fxRafId = window.requestAnimationFrame(animateFxBurst);
    }
  }

  function animateFxBurst() {
    if (!fxCtx) return;
    fxCtx.clearRect(0, 0, fxWidth, fxHeight);

    for (let i = fxParticles.length - 1; i >= 0; i -= 1) {
      const p = fxParticles[i];
      p.vx *= p.drag;
      p.vy = p.vy * p.drag + p.gravity;
      p.x += p.vx;
      p.y += p.vy;
      p.rotation += p.spin;
      p.alpha -= p.decay;

      if (p.alpha <= 0.01) {
        fxParticles.splice(i, 1);
        continue;
      }

      fxCtx.save();
      fxCtx.globalAlpha = Math.max(0, p.alpha);
      fxCtx.fillStyle = p.color;
      fxCtx.translate(p.x, p.y);
      fxCtx.rotate(p.rotation);

      if (p.isHeart) {
        drawHeartShape(fxCtx, p.size);
      } else {
        drawSakuraPetalShape(fxCtx, p.size);
      }
      fxCtx.restore();
    }

    if (fxParticles.length > 0) {
      fxRafId = window.requestAnimationFrame(animateFxBurst);
    } else {
      fxCtx.clearRect(0, 0, fxWidth, fxHeight);
      fxRafId = null;
    }
  }

  /* ------------------------------------------------------------------------
     6. Lifecycle & Listeners
     ------------------------------------------------------------------------ */
  function handleMotionPreferenceChange(event) {
    prefersReducedMotion = event.matches;
    startAmbientLoop();
  }

  if (typeof reducedMotionQuery.addEventListener === "function") {
    reducedMotionQuery.addEventListener("change", handleMotionPreferenceChange);
  } else if (typeof reducedMotionQuery.addListener === "function") {
    reducedMotionQuery.addListener(handleMotionPreferenceChange);
  }

  window.addEventListener("resize", () => {
    resizeBgCanvas();
    resizeFxCanvas();
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      if (bgRafId) {
        window.cancelAnimationFrame(bgRafId);
        bgRafId = null;
      }
    } else {
      startAmbientLoop();
    }
  });

  // Initialize application
  applyConfig();
  setupInteractions();
  resizeBgCanvas();
  resizeFxCanvas();
  startAmbientLoop();
})();
