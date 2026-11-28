(() => {
  "use strict";

  const cfg = window.BIRTHDAY_CONFIG || {};
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const STORAGE_KEY = "birthday_keepsake_claimed_coupons_v1";

  /* =========================================================
     UTILITIES & TOAST
     ========================================================= */
  const $ = (id) => document.getElementById(id);

  let toastTimer = null;
  function showToast(message) {
    const toast = $("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.add("hidden");
    }, 3000);
  }

  function formatTime(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  }

  /* =========================================================
     AUDIO ENGINE (WEB AUDIO CHIMES + REAL AUDIO/VIDEO SUPPORT)
     ========================================================= */
  const AudioEngine = {
    ctx: null,
    bgAudioEl: null,
    bgPlaying: false,
    chimeTimer: null,
    chimeStep: 0,
    activeVoice: null,

    ensureContext() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    },

    playTone(freq, duration = 0.45, volume = 0.06, type = "sine", delay = 0) {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(volume, now + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.04);
    },

    playPopChime() {
      const notes = [523.25, 587.33, 659.25, 783.99, 880.0];
      const base = notes[Math.floor(Math.random() * notes.length)];
      this.playTone(base, 0.38, 0.055, "sine", 0);
      this.playTone(base * 1.5, 0.45, 0.03, "triangle", 0.05);
    },

    playCandleBlow() {
      this.playTone(440, 0.22, 0.035, "triangle", 0);
      this.playTone(659.25, 0.3, 0.03, "sine", 0.04);
    },

    playCelebrationChord() {
      const chord = [523.25, 659.25, 783.99, 987.77, 1174.66];
      chord.forEach((freq, idx) => {
        this.playTone(freq, 0.9, 0.048, "sine", idx * 0.075);
      });
    },

    startBackgroundMusic() {
      this.ensureContext();
      const bgSrc = cfg.backgroundMusic && cfg.backgroundMusic.src ? cfg.backgroundMusic.src.trim() : "";

      if (bgSrc) {
        if (!this.bgAudioEl) {
          this.bgAudioEl = new Audio(bgSrc);
          this.bgAudioEl.loop = true;
          this.bgAudioEl.volume = 0.34;
        }
        this.bgAudioEl
          .play()
          .then(() => {
            this.bgPlaying = true;
            this.updateMusicPill();
          })
          .catch(() => {
            this.startMusicBoxLoop();
          });
      } else {
        this.startMusicBoxLoop();
      }
    },

    startMusicBoxLoop() {
      this.stopMusicBoxLoop();
      const melody = [523.25, 659.25, 783.99, 659.25, 587.33, 739.99, 880.0, 783.99];
      this.bgPlaying = true;
      this.updateMusicPill();

      const tick = () => {
        if (!this.bgPlaying) return;
        const note = melody[this.chimeStep % melody.length];
        this.playTone(note, 1.35, 0.022, "sine", 0);
        this.chimeStep += 1;
      };

      tick();
      this.chimeTimer = setInterval(tick, 1450);
    },

    stopMusicBoxLoop() {
      if (this.chimeTimer) {
        clearInterval(this.chimeTimer);
        this.chimeTimer = null;
      }
    },

    pauseBackgroundMusic() {
      this.bgPlaying = false;
      this.stopMusicBoxLoop();
      if (this.bgAudioEl) {
        this.bgAudioEl.pause();
      }
      this.updateMusicPill();
    },

    toggleBackgroundMusic() {
      if (this.bgPlaying) {
        this.pauseBackgroundMusic();
      } else {
        this.stopActiveVoice();
        this.startBackgroundMusic();
      }
    },

    updateMusicPill() {
      const btn = $("bg-music-toggle");
      const label = $("bg-music-label");
      if (!btn || !label) return;
      btn.classList.toggle("is-playing", this.bgPlaying);
      btn.setAttribute("aria-pressed", String(this.bgPlaying));
      const baseTitle =
        (cfg.backgroundMusic && cfg.backgroundMusic.title) || "Soft Chimes";
      label.textContent = this.bgPlaying ? baseTitle : "Sound Paused";
    },

    registerActiveVoice(controller) {
      if (this.activeVoice && this.activeVoice !== controller) {
        this.activeVoice.stop();
      }
      if (this.bgPlaying) {
        this.pauseBackgroundMusic();
      }
      this.activeVoice = controller;
    },

    stopActiveVoice() {
      if (this.activeVoice) {
        this.activeVoice.stop();
        this.activeVoice = null;
      }
    },
  };

  /* =========================================================
     REUSABLE AUDIO PLAYER WIDGET
     ========================================================= */
  function createAudioWidget({ src, title }) {
    const wrap = document.createElement("div");
    wrap.className = "audio-widget";

    const playBtn = document.createElement("button");
    playBtn.type = "button";
    playBtn.className = "audio-play-btn";
    playBtn.setAttribute("aria-label", `Play ${title}`);
    playBtn.textContent = "▶";

    const info = document.createElement("div");
    info.className = "audio-info";

    const titleRow = document.createElement("div");
    titleRow.className = "audio-title-row";

    const titleText = document.createElement("span");
    titleText.className = "audio-title-text";
    titleText.textContent = title || "Voice Note";

    const timeText = document.createElement("span");
    timeText.className = "audio-time";
    timeText.textContent = "0:00";

    titleRow.append(titleText, timeText);

    const track = document.createElement("div");
    track.className = "audio-progress-track";
    const fill = document.createElement("div");
    fill.className = "audio-progress-fill";
    track.appendChild(fill);

    info.append(titleRow, track);
    wrap.append(playBtn, info);

    let audioEl = null;
    let isPlaying = false;

    if (src) {
      audioEl = new Audio(src);
      audioEl.preload = "metadata";
      audioEl.addEventListener("loadedmetadata", () => {
        timeText.textContent = `0:00 / ${formatTime(audioEl.duration)}`;
      });
      audioEl.addEventListener("timeupdate", () => {
        if (!audioEl.duration) return;
        const pct = (audioEl.currentTime / audioEl.duration) * 100;
        fill.style.width = `${pct}%`;
        timeText.textContent = `${formatTime(audioEl.currentTime)} / ${formatTime(audioEl.duration)}`;
      });
      audioEl.addEventListener("ended", () => {
        controller.stop();
      });
      audioEl.addEventListener("error", () => {
        timeText.textContent = "Preview error";
      });
    }

    const controller = {
      stop() {
        isPlaying = false;
        playBtn.textContent = "▶";
        if (audioEl) {
          audioEl.pause();
        }
      },
    };

    playBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      AudioEngine.ensureContext();

      if (isPlaying) {
        controller.stop();
        return;
      }

      AudioEngine.registerActiveVoice(controller);

      if (audioEl) {
        audioEl
          .play()
          .then(() => {
            isPlaying = true;
            playBtn.textContent = "❚❚";
          })
          .catch((err) => {
            console.error("Playback error:", err);
            showToast("Could not play audio. Tap again to allow sound.");
          });
      }
    });

    track.addEventListener("click", (e) => {
      e.stopPropagation();
      if (!audioEl || !audioEl.duration) return;
      const rect = track.getBoundingClientRect();
      const ratio = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1);
      audioEl.currentTime = ratio * audioEl.duration;
    });

    return wrap;
  }

  /* =========================================================
     SPARKLE & CONFETTI CANVASES
     ========================================================= */
  function initSparkleCanvas() {
    if (prefersReducedMotion) return;
    const canvas = $("sparkle-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    let width = 0;
    let height = 0;
    const particles = [];
    const COUNT = 26;

    function resize() {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    }

    resize();
    window.addEventListener("resize", resize);

    for (let i = 0; i < COUNT; i += 1) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 1.2 + Math.random() * 2.2,
        vy: -0.15 - Math.random() * 0.25,
        vx: (Math.random() - 0.5) * 0.18,
        phase: Math.random() * Math.PI * 2,
        hue: Math.random() > 0.5 ? "rgba(217, 168, 92," : "rgba(222, 144, 168,",
      });
    }

    function draw() {
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        p.y += p.vy;
        p.x += p.vx;
        p.phase += 0.025;
        if (p.y < -10) {
          p.y = height + 10;
          p.x = Math.random() * width;
        }
        const alpha = 0.22 + 0.35 * (0.5 + 0.5 * Math.sin(p.phase));
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `${p.hue}${alpha.toFixed(2)})`;
        ctx.fill();
      }
      requestAnimationFrame(draw);
    }

    requestAnimationFrame(draw);
  }

  const Confetti = {
    pieces: [],
    running: false,

    launch(count = 70) {
      if (prefersReducedMotion) return;
      const canvas = $("confetti-canvas");
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;

      const palette = ["#f2a8b8", "#d7bef2", "#f6d79c", "#b7e1cb", "#f8c7b0", "#fff5e4"];
      for (let i = 0; i < count; i += 1) {
        this.pieces.push({
          x: canvas.width * (0.2 + Math.random() * 0.6),
          y: canvas.height * 0.28 + (Math.random() - 0.5) * 60,
          vx: (Math.random() - 0.5) * 9,
          vy: -4 - Math.random() * 7,
          size: 5 + Math.random() * 6,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.2,
          color: palette[Math.floor(Math.random() * palette.length)],
          life: 1,
        });
      }

      if (this.running) return;
      this.running = true;

      const step = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        this.pieces = this.pieces.filter((p) => p.life > 0.02 && p.y < canvas.height + 30);

        for (const p of this.pieces) {
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.21;
          p.vx *= 0.99;
          p.rot += p.vRot;
          p.life -= 0.0085;

          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.globalAlpha = Math.max(p.life, 0);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
          ctx.restore();
        }

        if (this.pieces.length > 0) {
          requestAnimationFrame(step);
        } else {
          this.running = false;
          ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
      };

      requestAnimationFrame(step);
    },
  };

  /* =========================================================
     POPULATE & WIRE EACH CHAPTER
     ========================================================= */
  function initEntranceAndHeader() {
    document.title = cfg.pageTitle || "Happy Birthday ✨";
    const ent = cfg.entrance || {};
    $("entrance-badge").textContent = ent.badge || "A Little Something For You";
    $("entrance-headline").textContent = ent.headline || `Happy Birthday, ${cfg.friendName || "Friend"}`;
    $("entrance-subtext").textContent = ent.subtext || "";
    $("entrance-btn-text").textContent = ent.buttonText || "Tap to Open ✨";

    $("header-date-label").textContent = cfg.birthdayDateLabel || "A Special Day ✨";
    $("header-for-label").textContent = `Made for ${cfg.friendName || "You"}`;

    $("open-keepsake-btn").addEventListener("click", () => {
      AudioEngine.ensureContext();
      AudioEngine.playCelebrationChord();
      AudioEngine.startBackgroundMusic();

      const gate = $("entrance-gate");
      const main = $("main-experience");
      const controls = $("floating-controls");

      gate.classList.add("is-exiting");
      setTimeout(() => {
        gate.classList.add("hidden");
        main.classList.remove("hidden");
        controls.classList.remove("hidden");
        Confetti.launch(65);
        initScrollReveal();
      }, 520);
    });

    $("bg-music-toggle").addEventListener("click", () => {
      AudioEngine.toggleBackgroundMusic();
    });

    $("sparkle-burst-btn").addEventListener("click", () => {
      AudioEngine.playPopChime();
      Confetti.launch(45);
    });
  }

  function initScrollReveal() {
    const els = document.querySelectorAll(".reveal-on-scroll");
    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    els.forEach((el) => observer.observe(el));
  }

  function initCakeChapter() {
    const cakeCfg = cfg.cake || {};
    $("cake-eyebrow").textContent = cakeCfg.eyebrow || "Chapter 01 • Make a Wish";
    $("cake-title").textContent = cakeCfg.title || "Blow out the candles";
    $("cake-instruction").textContent = cakeCfg.instruction || "";
    $("blow-candles-btn").textContent = cakeCfg.blowButtonText || "Blow Out Candles ✨";
    $("wish-revealed-title").textContent = cakeCfg.wishRevealedTitle || "";
    $("wish-revealed-text").textContent = cakeCfg.wishRevealedText || "";

    const count = Math.max(1, Math.min(cakeCfg.candleCount || 5, 8));
    const row = $("candles-row");
    const progressEl = $("candle-progress");
    const wishBox = $("wish-revealed-box");
    const blowBtn = $("blow-candles-btn");
    const relightBtn = $("relight-candles-btn");

    let blownCount = 0;
    let wishCelebrated = false;

    function updateCandleStatus() {
      const remaining = count - blownCount;
      if (remaining > 0) {
        progressEl.textContent = `${remaining} candle${remaining === 1 ? "" : "s"} still glowing`;
      } else {
        progressEl.textContent = "All candles blown out! Wish locked in ✨";
        wishBox.classList.remove("hidden");
        blowBtn.classList.add("hidden");
        relightBtn.classList.remove("hidden");
        if (!wishCelebrated) {
          wishCelebrated = true;
          AudioEngine.playCelebrationChord();
          Confetti.launch(85);
        }
      }
    }

    function blowCandle(btn) {
      if (btn.classList.contains("is-blown")) return;
      btn.classList.add("is-blown", "just-blown");
      btn.setAttribute("aria-pressed", "true");
      blownCount += 1;
      AudioEngine.playCandleBlow();
      updateCandleStatus();
    }

    row.innerHTML = "";
    for (let i = 0; i < count; i += 1) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "candle-btn";
      btn.setAttribute("aria-label", `Blow out candle ${i + 1}`);
      btn.setAttribute("aria-pressed", "false");
      btn.innerHTML = `
        <span class="candle-smoke" aria-hidden="true"></span>
        <span class="candle-flame" aria-hidden="true"></span>
        <span class="candle-wick" aria-hidden="true"></span>
        <span class="candle-stick" aria-hidden="true"></span>
      `;
      btn.addEventListener("click", () => blowCandle(btn));
      row.appendChild(btn);
    }

    blowBtn.addEventListener("click", () => {
      const unblown = Array.from(row.querySelectorAll(".candle-btn:not(.is-blown)"));
      unblown.forEach((btn, idx) => {
        setTimeout(() => blowCandle(btn), idx * 140);
      });
    });

    relightBtn.addEventListener("click", () => {
      blownCount = 0;
      wishCelebrated = false;
      wishBox.classList.add("hidden");
      blowBtn.classList.remove("hidden");
      relightBtn.classList.add("hidden");
      row.querySelectorAll(".candle-btn").forEach((btn) => {
        btn.classList.remove("is-blown", "just-blown");
        btn.setAttribute("aria-pressed", "false");
      });
      AudioEngine.playPopChime();
      updateCandleStatus();
    });

    updateCandleStatus();
  }

  function initBubblesChapter() {
    const bCfg = cfg.bubbles || {};
    $("bubbles-eyebrow").textContent = bCfg.eyebrow || "Chapter 02";
    $("bubbles-title").textContent = bCfg.title || "Tap the floating bubbles";
    $("bubbles-subtitle").textContent = bCfg.subtitle || "";

    const items = bCfg.items || [];
    const stage = $("bubbles-stage");
    const placeholder = $("bubble-note-placeholder");
    const content = $("bubble-note-content");
    const tagEl = $("bubble-note-tag");
    const textEl = $("bubble-note-text");
    const counterEl = $("bubble-counter");

    const opened = new Set();

    function updateCounter() {
      counterEl.textContent = `${opened.size} of ${items.length} little notes discovered`;
    }

    items.forEach((item, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "dream-bubble";
      btn.innerHTML = `
        <span class="bubble-emoji" aria-hidden="true">${item.emoji || "🫧"}</span>
        <span>${item.label || `Note ${idx + 1}`}</span>
      `;
      btn.addEventListener("click", () => {
        AudioEngine.playPopChime();
        opened.add(idx);
        btn.classList.add("is-popped");
        stage.querySelectorAll(".dream-bubble").forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");

        placeholder.classList.add("hidden");
        content.classList.remove("hidden");
        tagEl.textContent = `${item.emoji || "✨"} ${item.label || "Note"}`;
        textEl.textContent = item.note || "";
        updateCounter();

        if (opened.size === items.length) {
          Confetti.launch(40);
        }
      });
      stage.appendChild(btn);
    });

    updateCounter();
  }

  function openPolaroidModal(mem) {
    const modal = $("polaroid-modal");
    const mediaWrap = $("modal-media-wrap");
    mediaWrap.innerHTML = "";

    if (mem.type === "video") {
      const vid = document.createElement("video");
      vid.src = mem.src;
      vid.controls = true;
      vid.autoplay = true;
      vid.playsInline = true;
      vid.className = "modal-video-player";
      mediaWrap.appendChild(vid);
    } else {
      const img = document.createElement("img");
      img.src = mem.src;
      img.alt = mem.caption || "Birthday memory photo";
      mediaWrap.appendChild(img);
    }

    $("modal-date").textContent = mem.date || "";
    $("modal-caption").textContent = mem.caption || "";
    $("modal-note").textContent = mem.handwrittenNote || "";

    modal.classList.remove("hidden");
    $("modal-close-btn").focus();
  }

  function initScrapbookChapter() {
    const sCfg = cfg.scrapbook || {};
    $("scrapbook-eyebrow").textContent = sCfg.eyebrow || "Chapter 03";
    $("scrapbook-title").textContent = sCfg.title || "Scrapbook Pages";
    $("scrapbook-subtitle").textContent = sCfg.subtitle || "";

    const grid = $("polaroid-grid");
    const memories = sCfg.memories || [];

    memories.forEach((mem) => {
      const card = document.createElement("article");
      card.className = "polaroid-card";
      card.style.setProperty("--tilt", mem.tilt || "0deg");

      const tape = document.createElement("div");
      tape.className = `washi-tape washi-top-center washi-${mem.tapeColor || "blush"}`;
      tape.setAttribute("aria-hidden", "true");
      card.appendChild(tape);

      const mediaBtn = document.createElement("button");
      mediaBtn.type = "button";
      mediaBtn.className = "polaroid-photo-btn";
      mediaBtn.setAttribute("aria-label", `View memory: ${mem.caption || "Memory"}`);

      if (mem.type === "video") {
        const vid = document.createElement("video");
        vid.src = mem.src;
        vid.muted = true;
        vid.loop = true;
        vid.playsInline = true;
        vid.autoplay = true;
        vid.className = "polaroid-inline-video";
        mediaBtn.appendChild(vid);

        const playBadge = document.createElement("span");
        playBadge.className = "polaroid-zoom-badge video-badge";
        playBadge.textContent = "▶ Tap to play video";
        mediaBtn.appendChild(playBadge);
      } else {
        const img = document.createElement("img");
        img.src = mem.src;
        img.alt = mem.caption || "Memory photo";
        img.loading = "lazy";
        mediaBtn.appendChild(img);

        const zoomBadge = document.createElement("span");
        zoomBadge.className = "polaroid-zoom-badge";
        zoomBadge.textContent = "Tap to view ✨";
        mediaBtn.appendChild(zoomBadge);
      }

      mediaBtn.addEventListener("click", () => openPolaroidModal(mem));
      card.appendChild(mediaBtn);

      const meta = document.createElement("div");
      meta.className = "polaroid-meta";
      meta.innerHTML = `
        <span class="polaroid-date">${mem.date || ""}</span>
        <h3 class="polaroid-caption">${mem.caption || ""}</h3>
        <p class="polaroid-note">${mem.handwrittenNote || ""}</p>
      `;
      card.appendChild(meta);

      grid.appendChild(card);
    });

    const modal = $("polaroid-modal");
    const closeModal = () => {
      const vid = modal.querySelector("video");
      if (vid) vid.pause();
      modal.classList.add("hidden");
    };
    $("modal-close-btn").addEventListener("click", closeModal);
    modal.querySelector("[data-close-modal='true']").addEventListener("click", closeModal);
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !modal.classList.contains("hidden")) {
        closeModal();
      }
    });
  }

  function initVoiceNotesChapter() {
    const vCfg = cfg.voiceNotes || {};
    $("voice-eyebrow").textContent = vCfg.eyebrow || "Chapter 04";
    $("voice-title").textContent = vCfg.title || "Voice Note For You";
    $("voice-subtitle").textContent = vCfg.subtitle || "";

    const list = $("voice-notes-list");
    const tracks = vCfg.tracks || [];

    tracks.forEach((track) => {
      const card = document.createElement("article");
      card.className = "voice-card";
      card.innerHTML = `
        <div class="voice-card-top">
          <div>
            <h3 class="voice-card-title">${track.title || "Voice Recording"}</h3>
            <p class="voice-card-sub">${track.subtitle || ""}</p>
          </div>
          <span class="voice-badge">${track.durationHint || "Audio"}</span>
        </div>
        ${track.note ? `<p class="voice-card-note">${track.note}</p>` : ""}
      `;

      card.appendChild(
        createAudioWidget({
          src: track.src || "",
          title: track.title || "Play Voice Note",
        })
      );

      list.appendChild(card);
    });
  }

  function initLetterChapter() {
    const lCfg = cfg.letter || {};
    $("letter-eyebrow").textContent = lCfg.eyebrow || "Chapter 05";
    $("letter-title").textContent = lCfg.title || "A Little Note On Paper";
    $("letter-tap-label").textContent = lCfg.tapToOpenLabel || "Tap to Unfold the Letter 💌";
    $("letter-salutation").textContent = lCfg.salutation || "";
    $("letter-signoff").textContent = lCfg.signOff || "";
    $("letter-signature").textContent = lCfg.signature || "";

    const body = $("letter-body");
    (lCfg.paragraphs || []).forEach((para) => {
      const p = document.createElement("p");
      p.textContent = para;
      body.appendChild(p);
    });

    const unfoldBtn = $("unfold-letter-btn");
    const paper = $("unfolded-letter");

    unfoldBtn.addEventListener("click", () => {
      AudioEngine.playCelebrationChord();
      Confetti.launch(50);
      unfoldBtn.classList.add("hidden");
      paper.classList.remove("hidden");
    });
  }

  function initFinaleChapter() {
    const fCfg = cfg.finale || {};
    $("finale-eyebrow").textContent = fCfg.eyebrow || "Chapter 06";
    $("finale-question").textContent = fCfg.question || "Do you promise to celebrate yourself extra big today?";

    const yesBtn = $("promise-yes-btn");
    const noBtn = $("promise-no-btn");
    const dodgeMsg = $("dodge-message");
    const couponsReveal = $("coupons-reveal");

    yesBtn.textContent = fCfg.yesButton || "Pinky Promise! ✨";
    noBtn.textContent = fCfg.noButton || "Maybe later 🙈";

    let dodgeCount = 0;
    const dodges = fCfg.noDodges || ["Try the other button! ✨"];

    noBtn.addEventListener("click", () => {
      AudioEngine.playPopChime();
      dodgeMsg.textContent = dodges[dodgeCount % dodges.length];
      dodgeCount += 1;

      const xShift = (Math.random() - 0.5) * 90;
      const yShift = (Math.random() - 0.5) * 28;
      const scale = Math.max(0.74, 1 - dodgeCount * 0.06);
      noBtn.style.transform = `translate(${xShift.toFixed(0)}px, ${yShift.toFixed(0)}px) scale(${scale})`;

      if (dodgeCount >= 4) {
        noBtn.classList.add("hidden");
        dodgeMsg.textContent = "Okay, no more dodging—only celebration allowed today! 🎉";
      }
    });

    yesBtn.addEventListener("click", () => {
      AudioEngine.playCelebrationChord();
      Confetti.launch(95);
      noBtn.classList.add("hidden");
      dodgeMsg.textContent = `Yay! Happy Birthday again ✨`;
      couponsReveal.classList.remove("hidden");
      couponsReveal.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });

    $("coupons-title").textContent = fCfg.couponsTitle || "Birthday Treat Vouchers 🎟️";
    $("coupons-subtitle").textContent = fCfg.couponsSubtitle || "";

    let claimed = {};
    try {
      claimed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    } catch (_) {
      claimed = {};
    }

    const grid = $("coupons-grid");
    (fCfg.coupons || []).forEach((coupon) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "coupon-card";
      if (claimed[coupon.id]) card.classList.add("is-claimed");

      const statusText = claimed[coupon.id] ? "Claimed ✓" : "Tap to Claim 🎟️";
      card.innerHTML = `
        <div>
          <span class="coupon-tag">${coupon.tag || "Birthday Treat"}</span>
          <h4 class="coupon-title">${coupon.title || "Treat"}</h4>
          <p class="coupon-detail">${coupon.detail || ""}</p>
        </div>
        <span class="coupon-status">${statusText}</span>
      `;

      card.addEventListener("click", () => {
        const nextState = !card.classList.contains("is-claimed");
        card.classList.toggle("is-claimed", nextState);
        claimed[coupon.id] = nextState;
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(claimed));
        } catch (_) {}

        const statusEl = card.querySelector(".coupon-status");
        statusEl.textContent = nextState ? "Claimed ✓" : "Tap to Claim 🎟️";

        AudioEngine.playPopChime();
        if (nextState) {
          Confetti.launch(35);
          showToast(`"${coupon.title}" stamped! Screenshot or remind me anytime ✨`);
        }
      });

      grid.appendChild(card);
    });

    $("footer-note").textContent = `Crafted with warmth by ${cfg.senderName || "your friend"}`;
    $("replay-magic-btn").addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
      AudioEngine.playCelebrationChord();
      Confetti.launch(70);
    });
  }

  /* =========================================================
     BOOT
     ========================================================= */
  document.addEventListener("DOMContentLoaded", () => {
    initSparkleCanvas();
    initEntranceAndHeader();
    initCakeChapter();
    initBubblesChapter();
    initScrapbookChapter();
    initVoiceNotesChapter();
    initLetterChapter();
    initFinaleChapter();
  });
})();
