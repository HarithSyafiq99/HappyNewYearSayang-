// ============================================================================
// 🌸 APLIKASI UTAMA: HAPPY NEW YEAR SAYANG 🌸
// ============================================================================

(function () {
  const STORAGE_PROGRESS_KEY = "hny_sayang_unlocked_months_v1";
  const STORAGE_CUSTOM_KEY = "hny_awak_custom_config_v2";
  const STORAGE_HUGS_KEY = "hny_sayang_hugs_count_v1";
  const STORAGE_KISSES_KEY = "hny_sayang_bouquet_kisses_v1";

  // Merge user custom overrides (from localStorage) on top of LOVE_CONFIG
  const config = loadMergedConfig();
  let unlockedMonths = loadUnlockedSet();
  let hugCount = Number(localStorage.getItem(STORAGE_HUGS_KEY) || 0);
  let kissStampCount = Number(localStorage.getItem(STORAGE_KISSES_KEY) || 0);
  let activeMonthId = null;
  let activeGalleryItems = [];
  let activeGalleryIndex = 0;
  let bloomLevel = 1;
  let whisperIdx = 0;
  let closeBouquetCardFn = null;

  // --------------------------------------------------------------------------
  // 🎵 WEB AUDIO ROMANTIC MUSIC BOX & SOUND EFFECTS SYNTHESIZER
  // --------------------------------------------------------------------------
  const LoveAudio = (function () {
    let ctx = null;
    let musicPlaying = false;
    let userManuallyStopped = false;

    function ensureCtx() {
      if (!ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) ctx = new AudioCtx();
      }
      if (ctx && ctx.state === "suspended") {
        ctx.resume();
      }
      return ctx;
    }

    function playTone(freq, duration = 0.25, vol = 0.09, type = "sine") {
      const c = ensureCtx();
      if (!c) return;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, c.currentTime);

      gain.gain.setValueAtTime(0.001, c.currentTime);
      gain.gain.exponentialRampToValueAtTime(vol, c.currentTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0008, c.currentTime + duration);

      osc.connect(gain);
      gain.connect(c.destination);
      osc.start();
      osc.stop(c.currentTime + duration + 0.02);
    }

    function playPop(freq = 640) {
      playTone(freq, 0.18, 0.08, "triangle");
    }

    function playChime() {
      [523.25, 659.25, 783.99, 1046.5].forEach((n, i) => {
        setTimeout(() => playTone(n, 0.35, 0.07, "sine"), i * 75);
      });
    }

    function playWin() {
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((n, i) => {
        setTimeout(() => playTone(n, 0.45, 0.09, "triangle"), i * 90);
      });
    }

    function syncMusicButton(playing) {
      const btn = document.getElementById("musicToggleBtn");
      const icon = document.getElementById("musicIcon");
      const label = document.getElementById("musicLabel");
      if (btn) btn.classList.toggle("playing", playing);
      if (icon) icon.textContent = playing ? "🎶" : "🎵";
      if (label) label.textContent = playing ? "Lagu ON" : "Lagu";
    }

    function startMusic(isAuto = false) {
      if (isAuto && (musicPlaying || userManuallyStopped)) return false;
      const audio = document.getElementById("bgMusicAudio");
      if (!audio) return false;
      audio.volume = 0.55;
      const p = audio.play();
      if (p && typeof p.then === "function") {
        p.then(() => {
          musicPlaying = true;
          syncMusicButton(true);
        }).catch(() => {});
      } else {
        musicPlaying = true;
        syncMusicButton(true);
      }
      return true;
    }

    function toggleMusic() {
      ensureCtx();
      const audio = document.getElementById("bgMusicAudio");
      if (!audio) return false;

      if (musicPlaying) {
        audio.pause();
        musicPlaying = false;
        userManuallyStopped = true;
        syncMusicButton(false);
      } else {
        userManuallyStopped = false;
        audio.volume = 0.55;
        audio.play().catch(() => {});
        musicPlaying = true;
        syncMusicButton(true);
      }
      return musicPlaying;
    }

    return { playPop, playChime, playWin, startMusic, toggleMusic };
  })();

  // --------------------------------------------------------------------------
  // 🌸 AMBIENT SAKURA PETALS & FLOATING HEARTS CANVAS
  // --------------------------------------------------------------------------
  function initAmbientPetals() {
    const canvas = document.getElementById("petalCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);

    window.addEventListener("resize", () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    });

    const count = Math.min(34, Math.max(18, Math.floor(w / 42)));
    const particles = Array.from({ length: count }, () => createPetal(w, h, true));

    function createPetal(width, height, randomY) {
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -24,
        size: 7 + Math.random() * 9,
        speedY: 0.55 + Math.random() * 0.9,
        speedX: -0.35 + Math.random() * 0.7,
        angle: Math.random() * Math.PI * 2,
        spin: -0.015 + Math.random() * 0.03,
        isHeart: Math.random() < 0.34,
        alpha: 0.32 + Math.random() * 0.38,
        color: Math.random() < 0.5 ? "#ff8cb8" : "#ffb8d5"
      };
    }

    function drawHeart(x, y, s, color, alpha) {
      ctx.save();
      ctx.translate(x, y);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, s * 0.35);
      ctx.bezierCurveTo(-s * 0.8, -s * 0.35, -s * 0.4, -s * 0.95, 0, -s * 0.4);
      ctx.bezierCurveTo(s * 0.4, -s * 0.95, s * 0.8, -s * 0.35, 0, s * 0.35);
      ctx.fill();
      ctx.restore();
    }

    function drawSakuraPetal(p) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size, p.size * 0.56, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    function animate() {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.y += p.speedY;
        p.x += p.speedX + Math.sin(p.y * 0.015) * 0.35;
        p.angle += p.spin;

        if (p.isHeart) {
          drawHeart(p.x, p.y, p.size * 0.9, "#ff6b9d", p.alpha);
        } else {
          drawSakuraPetal(p);
        }

        if (p.y > h + 28) {
          Object.assign(p, createPetal(w, h, false));
        }
      }
      requestAnimationFrame(animate);
    }
    animate();
  }

  // --------------------------------------------------------------------------
  // 🎆 HEART FIREWORKS & PETAL CONFETTI CELEBRATION ENGINE
  // --------------------------------------------------------------------------
  const Celebration = (function () {
    const canvas = document.getElementById("celebrationCanvas");
    const ctx = canvas ? canvas.getContext("2d") : null;
    const bursts = [];
    let running = false;

    function resize() {
      if (!canvas) return;
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    window.addEventListener("resize", resize);
    resize();

    function launchHeartBurst(cx, cy) {
      if (!canvas) return;
      const colors = ["#ff4d88", "#ff85b3", "#ffd166", "#e066ff", "#ffffff"];
      const total = 38;
      for (let i = 0; i < total; i++) {
        const t = (i / total) * Math.PI * 2;
        // Parametric heart velocity!
        const hx = 16 * Math.pow(Math.sin(t), 3);
        const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
        const scale = 0.22 + Math.random() * 0.1;
        bursts.push({
          x: cx,
          y: cy,
          vx: hx * scale,
          vy: hy * scale,
          life: 1,
          decay: 0.014 + Math.random() * 0.01,
          size: 4 + Math.random() * 4,
          color: colors[i % colors.length]
        });
      }
      if (!running) {
        running = true;
        requestAnimationFrame(tick);
      }
    }

    function celebrateShow(count = 4) {
      if (!canvas) return;
      LoveAudio.playChime();
      for (let i = 0; i < count; i++) {
        setTimeout(() => {
          const x = window.innerWidth * (0.2 + Math.random() * 0.6);
          const y = window.innerHeight * (0.18 + Math.random() * 0.38);
          launchHeartBurst(x, y);
        }, i * 260);
      }
    }

    function tick() {
      if (!ctx || !canvas) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = bursts.length - 1; i >= 0; i--) {
        const p = bursts[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.045; // gentle gravity
        p.vx *= 0.985;
        p.vy *= 0.985;
        p.life -= p.decay;

        if (p.life <= 0) {
          bursts.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      if (bursts.length > 0) {
        requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        running = false;
      }
    }

    return { celebrateShow, launchHeartBurst };
  })();

  // Subtle Cursor Sparkle Trail
  function initCursorHearts() {
    let lastSpawn = 0;
    const icons = ["💗", "🌸", "✨", "💕"];
    window.addEventListener("pointermove", (e) => {
      const now = Date.now();
      if (now - lastSpawn < 140) return;
      lastSpawn = now;
      const span = document.createElement("span");
      span.className = "cursor-heart";
      span.textContent = icons[Math.floor(Math.random() * icons.length)];
      span.style.left = `${e.clientX}px`;
      span.style.top = `${e.clientY}px`;
      document.body.appendChild(span);
      setTimeout(() => span.remove(), 950);
    });
  }

  // --------------------------------------------------------------------------
  // ⏳ COUNTDOWN TAHUN BARU
  // --------------------------------------------------------------------------
  function initCountdown() {
    const targetDate = new Date(`${config.targetYear}-01-01T00:00:00`).getTime();
    const dEl = document.getElementById("cdDays");
    const hEl = document.getElementById("cdHours");
    const mEl = document.getElementById("cdMinutes");
    const sEl = document.getElementById("cdSeconds");
    const headingEl = document.getElementById("countdownHeading");
    let celebratedMidnight = false;

    function update() {
      const diff = targetDate - Date.now();
      if (diff <= 0) {
        dEl.textContent = "00";
        hEl.textContent = "00";
        mEl.textContent = "00";
        sEl.textContent = "00";
        headingEl.innerHTML = `🎆 Happy New Year ${config.targetYear}, ${escapeHtml(config.partnerName)}! 💖`;
        if (!celebratedMidnight) {
          celebratedMidnight = true;
          Celebration.celebrateShow(5);
        }
        return;
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const mins = Math.floor((diff / (1000 * 60)) % 60);
      const secs = Math.floor((diff / 1000) % 60);

      dEl.textContent = String(days).padStart(2, "0");
      hEl.textContent = String(hours).padStart(2, "0");
      mEl.textContent = String(mins).padStart(2, "0");
      sEl.textContent = String(secs).padStart(2, "0");
    }

    update();
    setInterval(update, 1000);
  }

  // --------------------------------------------------------------------------
  // 💌 RENDER TEXTS, KAD UCAPAN & BUNGA BESAR
  // --------------------------------------------------------------------------
  function applyConfigToDOM() {
    document.getElementById("heroTitle").textContent = config.heroTitle;
    document.getElementById("heroSubtitle").textContent = config.heroSubtitle;

    document.querySelectorAll(".partner-name-slot").forEach((el) => {
      el.textContent = config.partnerName;
    });
    document.querySelectorAll(".target-year-slot, #targetYearText").forEach((el) => {
      el.textContent = config.targetYear;
    });
    document.getElementById("footerSenderName").textContent = config.senderName;

    // Tucked Bouquet 3D Greeting Card
    const bc = config.bouquetTuckedCard || {};
    document.getElementById("bCardCoverBadge").textContent = bc.coverBadge || "✨ Ada kad kecil untuk awak ✨";
    document.getElementById("bCardCoverTitle").textContent = bc.coverTitle || `Untuk ${config.partnerName}`;
    document.getElementById("bCardCoverSub").textContent =
      bc.coverSub || "Saja selit kad ni dekat bunga besar awak 🌸";
    document.getElementById("bCardLeftQuote").textContent =
      bc.leftQuote || "“Bunga besar ni khas untuk awak sorang je.”";
    document.getElementById("bCardLeftNote").textContent =
      bc.leftNote || "Harap awak suka bunga ni macam mana saya suka tengok awak happy hari-hari 🌷💕";
    document.getElementById("bCardHeading").textContent =
      bc.heading || `Happy New Year, ${config.partnerName}! 🌸`;
    document.getElementById("bCardMessage").textContent =
      bc.message ||
      "Hai awak! Saja selit kad kecil dekat bunga ni untuk wish Happy New Year dekat awak. Terima kasih sebab selalu ada dengan saya! 💖";
    document.getElementById("bCardFooterSign").textContent = bc.footerSign || "Daripada,";
    document.getElementById("bCardSenderSign").textContent = `${config.senderName} ♥`;
    document.getElementById("kissStampCount").textContent = String(kissStampCount);
  }

  // --------------------------------------------------------------------------
  // 💐 BUNGA BESAR INTERAKTIF (GIANT BLOOMING BOUQUET)
  // --------------------------------------------------------------------------
  function initGiantFlower() {
    const stage = document.getElementById("giantBouquetStage");
    const waterBtn = document.getElementById("waterFlowerBtn");
    const nextWhisperBtn = document.getElementById("nextWhisperBtn");
    const stageLabel = document.getElementById("bloomStageLabel");
    const dots = document.querySelectorAll("#bloomDots .b-dot");
    const bubble = document.getElementById("flowerWhisperBubble");
    const whisperText = document.getElementById("flowerWhisperText");

    const stageNames = [
      "🌱 Baru Nak Kembang (1/4)",
      "🌷 Tengah Kembang (2/4)",
      "🌸 Dah Kembang Cantik (3/4)",
      "💖 Dah Kembang Penuh + Rama-Rama! (4/4)"
    ];

    function showWhisper(index) {
      const list = config.giantFlowerWhispers;
      whisperIdx = index % list.length;
      whisperText.textContent = list[whisperIdx];
      bubble.classList.remove("pop");
      void bubble.offsetWidth;
      bubble.classList.add("pop");
    }

    function updateBloomUI() {
      stage.dataset.bloomLevel = String(bloomLevel);
      stageLabel.textContent = stageNames[bloomLevel - 1];
      dots.forEach((d, idx) => {
        d.classList.toggle("active", idx < bloomLevel);
      });
      if (bloomLevel === 4) {
        waterBtn.innerHTML = `<span>✨ Bunga Dah Kembang Penuh! (Siram Lagi 💕)</span>`;
      }
    }

    function triggerBouquetRustle() {
      stage.classList.remove("is-rustling");
      void stage.offsetWidth;
      stage.classList.add("is-rustling");
      setTimeout(() => stage.classList.remove("is-rustling"), 750);
    }

    function spawnWaterDroplets() {
      const layer = document.getElementById("waterDropletsLayer");
      if (!layer) return;
      const drops = ["💧", "💖", "🌸", "💧", "✨", "🌷", "💧", "💕"];
      drops.forEach((emo, i) => {
        setTimeout(() => {
          const span = document.createElement("span");
          span.className = "water-drop-particle";
          span.textContent = emo;
          span.style.left = `${30 + Math.random() * 40}%`;
          span.style.top = `${6 + Math.random() * 14}%`;
          layer.appendChild(span);
          setTimeout(() => span.remove(), 980);
        }, i * 55);
      });
    }

    function spawnBouquetPetalScatter(originXPercent = 64, originYPercent = 30) {
      const layer = document.getElementById("waterDropletsLayer");
      if (!layer) return;
      const petals = ["🌸", "🌷", "💖", "✨", "🌸", "💕", "🌺", "✨", "🌸", "💗"];
      petals.forEach((emo, i) => {
        const span = document.createElement("span");
        span.className = "bouquet-scatter-petal";
        span.textContent = emo;
        span.style.left = `${originXPercent}%`;
        span.style.top = `${originYPercent}%`;
        const angle = (i / petals.length) * Math.PI * 2;
        const dist = 55 + Math.random() * 65;
        span.style.setProperty("--tx", `${Math.round(Math.cos(angle) * dist)}px`);
        span.style.setProperty("--ty", `${Math.round(Math.sin(angle) * dist - 25)}px`);
        span.style.setProperty("--rot", `${Math.round(-180 + Math.random() * 360)}deg`);
        layer.appendChild(span);
        setTimeout(() => span.remove(), 1020);
      });
    }

    waterBtn.addEventListener("click", () => {
      if (bloomLevel < 4) {
        bloomLevel++;
      }
      updateBloomUI();
      triggerBouquetRustle();
      spawnWaterDroplets();
      showWhisper(whisperIdx + 1);
      const rect = stage.getBoundingClientRect();
      Celebration.launchHeartBurst(rect.left + rect.width / 2, rect.top + rect.height * 0.36);
      LoveAudio.playChime();
    });

    // ------------------------------------------------------------------------
    // 💌 TUCKED-IN BOUQUET GREETING CARD CHOREOGRAPHY (PULL OUT & 3D OPEN)
    // ------------------------------------------------------------------------
    const tuckedSvg = document.getElementById("tuckedBouquetCardSvg");
    const calloutBtn = document.getElementById("tuckedCardCalloutBtn");
    const openTuckedBtn = document.getElementById("openTuckedCardBtn");
    const bModal = document.getElementById("bouquetCardModal");
    const bScene = document.getElementById("bifoldScene");
    const bCover = document.getElementById("bifoldCover");
    const toggleFoldBtn = document.getElementById("toggleFoldCardBtn");
    const tuckBackBtn = document.getElementById("tuckBackCardBtn");
    const closeXBtn = document.getElementById("closeBouquetCardX");
    const stampKissBtn = document.getElementById("stampKissBtn");
    const kissStampsBox = document.getElementById("bCardKissStamps");

    // Pre-populate existing kiss stamps (up to 6 visible stamps)
    const stampIcons = ["💋", "💖", "🌸", "💕"];
    for (let i = 0; i < Math.min(kissStampCount, 6); i++) {
      const s = document.createElement("span");
      s.className = "kiss-stamp-item";
      s.textContent = stampIcons[i % stampIcons.length];
      kissStampsBox.appendChild(s);
    }

    let isCardAnimating = false;
    let autoUnfoldTimer = null;

    function pullAndOpenBouquetCard() {
      if (isCardAnimating || !bModal.classList.contains("hidden")) return;
      isCardAnimating = true;

      // Phase 1: Rustle bouquet + scatter petals + slide card UP & OUT from flowers
      LoveAudio.playPop(640);
      triggerBouquetRustle();
      spawnBouquetPetalScatter(65, 30);
      stage.classList.remove("card-tucking-in", "card-is-out");
      stage.classList.add("card-pulling-out");

      // Phase 2: Show 3D Folded Florist Card arriving center-screen
      setTimeout(() => {
        stage.classList.remove("card-pulling-out");
        stage.classList.add("card-is-out");

        bScene.classList.remove("is-leaving", "is-open");
        bModal.classList.remove("hidden");
        LoveAudio.playPop(740);

        // Phase 3: Smoothly swing open the 3D Hinged Front Cover!
        autoUnfoldTimer = setTimeout(() => {
          bScene.classList.add("is-open");
          LoveAudio.playChime();
          const rect = bScene.getBoundingClientRect();
          Celebration.launchHeartBurst(rect.left + rect.width / 2, rect.top + rect.height * 0.35);
          isCardAnimating = false;
        }, 560);
      }, 520);
    }

    function foldAndTuckBackBouquetCard() {
      if (bModal.classList.contains("hidden") || isCardAnimating) return;
      isCardAnimating = true;
      clearTimeout(autoUnfoldTimer);

      const wasOpen = bScene.classList.contains("is-open");
      // Step 1: Fold the 3D front cover closed first
      bScene.classList.remove("is-open");
      LoveAudio.playPop(520);

      const foldDelay = wasOpen ? 520 : 80;
      setTimeout(() => {
        // Step 2: Shrink card back toward the giant bouquet
        bScene.classList.add("is-leaving");

        setTimeout(() => {
          bModal.classList.add("hidden");
          bScene.classList.remove("is-leaving");

          // Step 3: Slide the tucked card back DOWN behind the overlapping flower & leaf!
          stage.classList.remove("card-is-out");
          stage.classList.add("card-tucking-in");
          triggerBouquetRustle();
          spawnBouquetPetalScatter(65, 30);
          LoveAudio.playPop(600);

          setTimeout(() => {
            stage.classList.remove("card-tucking-in");
            isCardAnimating = false;
          }, 700);
        }, 380);
      }, foldDelay);
    }

    closeBouquetCardFn = foldAndTuckBackBouquetCard;

    [tuckedSvg, calloutBtn, openTuckedBtn].forEach((trigger) => {
      if (!trigger) return;
      trigger.addEventListener("click", (e) => {
        e.stopPropagation();
        pullAndOpenBouquetCard();
      });
    });

    if (tuckedSvg) {
      tuckedSvg.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          pullAndOpenBouquetCard();
        }
      });
    }

    if (calloutBtn) {
      calloutBtn.addEventListener("mouseenter", () => stage.classList.add("callout-hovered"));
      calloutBtn.addEventListener("mouseleave", () => stage.classList.remove("callout-hovered"));
    }

    function toggleCardFoldState(e) {
      if (e) e.stopPropagation();
      clearTimeout(autoUnfoldTimer);
      isCardAnimating = false;
      const nowOpen = !bScene.classList.contains("is-open");
      bScene.classList.toggle("is-open", nowOpen);
      if (nowOpen) LoveAudio.playChime();
      else LoveAudio.playPop(480);
    }

    bCover.addEventListener("click", toggleCardFoldState);
    bCover.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        toggleCardFoldState(e);
      }
    });
    toggleFoldBtn.addEventListener("click", toggleCardFoldState);

    tuckBackBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      foldAndTuckBackBouquetCard();
    });
    closeXBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      foldAndTuckBackBouquetCard();
    });

    stampKissBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      kissStampCount++;
      localStorage.setItem(STORAGE_KISSES_KEY, String(kissStampCount));
      document.getElementById("kissStampCount").textContent = String(kissStampCount);

      if (kissStampsBox.children.length >= 8) {
        kissStampsBox.removeChild(kissStampsBox.firstChild);
      }
      const stamp = document.createElement("span");
      stamp.className = "kiss-stamp-item";
      stamp.textContent = stampIcons[(kissStampCount - 1) % stampIcons.length];
      kissStampsBox.appendChild(stamp);

      Celebration.launchHeartBurst(e.clientX || window.innerWidth / 2, e.clientY || window.innerHeight / 2);
      LoveAudio.playChime();
      showToast(`Cop Love ke-${kissStampCount} dekat kad awak! 💋💖`);
    });

    if (nextWhisperBtn) {
      nextWhisperBtn.addEventListener("click", () => {
        showWhisper(whisperIdx + 1);
        LoveAudio.playPop(660);
      });
    }

    document.querySelectorAll(".clickable-bloom").forEach((el) => {
      el.addEventListener("click", (e) => {
        const idx = Number(el.dataset.whisperIdx || 0);
        showWhisper(idx);
        Celebration.launchHeartBurst(e.clientX, e.clientY);
        LoveAudio.playPop(720);
      });
    });

    document.querySelectorAll(".palette-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        document.querySelectorAll(".palette-chip").forEach((c) => c.classList.remove("active"));
        chip.classList.add("active");
        stage.dataset.palette = chip.dataset.palette;
        LoveAudio.playPop(590);
      });
    });
  }

  // --------------------------------------------------------------------------
  // 🗓️ 12 BULAN MEMORI & MINI GAMES
  // --------------------------------------------------------------------------
  function renderMonthsGrid() {
    const grid = document.getElementById("monthsGrid");
    grid.innerHTML = "";

    config.months.forEach((m) => {
      const isUnlocked = unlockedMonths.has(m.id);
      const hasPhoto = Boolean(m.image && m.hasImage !== false);
      const card = document.createElement("article");
      card.className = `month-card ${isUnlocked ? "is-unlocked" : "is-locked"} ${hasPhoto ? "" : "is-text-only"}`;

      const mediaCountBadge =
        hasPhoto && isUnlocked && Array.isArray(m.gallery) && m.gallery.length > 1
          ? `<span class="month-media-count">📸 ${m.gallery.filter((g) => g.type === "image").length}${
              m.gallery.some((g) => g.type === "video")
                ? ` • 🎬 ${m.gallery.filter((g) => g.type === "video").length}`
                : ""
            }</span>`
          : "";

      const thumbContent = hasPhoto
        ? `<img src="${escapeAttr(m.image)}" alt="Memory ${escapeAttr(m.month)}" loading="lazy" />${mediaCountBadge}`
        : `<div class="month-text-only-preview">
             <div class="text-only-icon">${m.icon} 💌</div>
             ${isUnlocked ? `<p class="text-only-quote">Tiada gambar sebab kita LDR huhu 🥺💕</p>` : ""}
           </div>`;

      const unlockedBtnLabel = hasPhoto ? "📖 Tengok Gambar & Memory" : "💌 Baca Kata-Kata";

      card.innerHTML = `
        <div>
          <div class="month-card-top">
            <span class="month-name-pill">${m.icon} ${escapeHtml(m.month)}</span>
            <span class="month-status-tag ${isUnlocked ? "unlocked" : "locked"}">
              ${isUnlocked ? "💖 Dah Buka" : "🔒 Mini Game"}
            </span>
          </div>

          <div class="month-polaroid-box">
            <div class="month-thumb-wrap">
              ${thumbContent}
              ${
                isUnlocked
                  ? ""
                  : `<div class="lock-mystery-overlay">
                      <div class="lock-heart-circle">🔒💖</div>
                      <span class="lock-hint-txt">${escapeHtml(m.gameTitle)}</span>
                    </div>`
              }
            </div>
            <div class="month-card-caption">
              <h3 class="month-card-title">${isUnlocked ? escapeHtml(m.memoryTitle) : `Memory Bulan ${escapeHtml(m.month)}`}</h3>
              <p class="month-flower-sub">🌷 ${escapeHtml(m.flower)}</p>
            </div>
          </div>
        </div>

        <div class="month-card-actions">
          ${
            isUnlocked
              ? `<button type="button" class="btn-month-view" data-action="view" data-id="${m.id}">${unlockedBtnLabel}</button>
                 <button type="button" class="btn-month-replay" data-action="play" data-id="${m.id}" title="Main Semula Game">🎮</button>`
              : `<button type="button" class="btn-month-play" data-action="play" data-id="${m.id}">🎮 Main Game & Buka</button>`
          }
        </div>
      `;

      card.querySelector(".month-polaroid-box").addEventListener("click", () => {
        if (isUnlocked) openMemoryModal(m.id, false);
        else openGameModal(m.id);
      });
      card.querySelector(".month-polaroid-box").style.cursor = "pointer";

      card.querySelectorAll("button[data-action]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = Number(btn.dataset.id);
          if (btn.dataset.action === "view") openMemoryModal(id, false);
          else openGameModal(id);
        });
      });

      grid.appendChild(card);
    });

    updateProgressHeader();
  }

  function updateProgressHeader() {
    const count = unlockedMonths.size;
    const total = config.months.length;
    document.getElementById("unlockedCountText").textContent = `${count} / ${total}`;
    document.getElementById("memoryProgressFill").style.width = `${Math.round((count / total) * 100)}%`;

    const sub = document.getElementById("progressEncouragement");
    const finaleBtn = document.getElementById("grandFinaleBtn");

    if (count === total) {
      sub.textContent = "Yay! Semua 12 bulan memory kita dah siap buka! 👑💖";
      finaleBtn.classList.remove("hidden");
    } else if (count > 0) {
      sub.textContent = `Nice! Lagi ${total - count} bulan je lagi untuk buka semua 12 memory kita! 🌸`;
      finaleBtn.classList.add("hidden");
    } else {
      sub.textContent = "Main mana-mana game dekat bawah ni untuk buka gambar & memory kita!";
      finaleBtn.classList.add("hidden");
    }
  }

  // Open Mini Game Modal
  function openGameModal(monthId) {
    const m = config.months.find((item) => item.id === monthId);
    if (!m) return;
    activeMonthId = monthId;

    document.getElementById("gameModalMonthPill").textContent = `${m.icon} Bulan ${m.month}`;
    document.getElementById("gameModalTitle").textContent = m.gameTitle;
    document.getElementById("gameModalInstruction").textContent = m.gameInstruction;

    const modal = document.getElementById("gameModal");
    const stage = document.getElementById("gameStageContainer");
    const badge = document.getElementById("gameProgressBadge");

    modal.classList.remove("hidden");
    LoveAudio.playPop(540);

    window.MiniGameEngine.start(
      m,
      stage,
      badge,
      () => {
        // On Mini-Game Win!
        const wasAllUnlocked = unlockedMonths.size === config.months.length;
        unlockedMonths.add(m.id);
        saveUnlockedSet();
        renderMonthsGrid();

        closeGameModal();
        Celebration.celebrateShow(3);
        openMemoryModal(m.id, true);

        if (!wasAllUnlocked && unlockedMonths.size === config.months.length) {
          showToast("👑 Yay semua 12 bulan dah siap buka! 🎆");
        }
      },
      LoveAudio
    );
  }

  function closeGameModal() {
    window.MiniGameEngine.stopCurrent();
    document.getElementById("gameModal").classList.add("hidden");
  }

  // Render active slide inside Memory Modal Polaroid
  function renderMemoryGallerySlide(index) {
    const imgEl = document.getElementById("memoryModalImg");
    const vidEl = document.getElementById("memoryModalVideo");
    const prevBtn = document.getElementById("galleryPrevBtn");
    const nextBtn = document.getElementById("galleryNextBtn");
    const counterEl = document.getElementById("galleryCounterPill");
    const stripEl = document.getElementById("galleryThumbsStrip");

    if (!activeGalleryItems.length) return;
    activeGalleryIndex = (index + activeGalleryItems.length) % activeGalleryItems.length;
    const item = activeGalleryItems[activeGalleryIndex];

    vidEl.pause();
    if (item.type === "video") {
      imgEl.classList.add("hidden");
      vidEl.classList.remove("hidden");
      vidEl.src = item.src;
    } else {
      vidEl.classList.add("hidden");
      vidEl.removeAttribute("src");
      imgEl.classList.remove("hidden");
      imgEl.src = item.src;
    }

    const multi = activeGalleryItems.length > 1;
    prevBtn.classList.toggle("hidden", !multi);
    nextBtn.classList.toggle("hidden", !multi);
    counterEl.classList.toggle("hidden", !multi);
    stripEl.classList.toggle("hidden", !multi);

    if (multi) {
      counterEl.textContent = `${activeGalleryIndex + 1} / ${activeGalleryItems.length}`;
      stripEl.querySelectorAll(".gallery-thumb-btn").forEach((btn, idx) => {
        btn.classList.toggle("active", idx === activeGalleryIndex);
        if (idx === activeGalleryIndex) {
          btn.scrollIntoView({ behavior: "smooth", inline: "nearest", block: "nearest" });
        }
      });
    }
  }

  // Open Polaroid Memory Reveal Modal
  function openMemoryModal(monthId, justUnlocked) {
    const m = config.months.find((item) => item.id === monthId);
    if (!m) return;
    activeMonthId = monthId;

    const hasPhoto = Boolean(m.image && m.hasImage !== false);
    const modalCard = document.querySelector("#memoryModal .memory-modal-card");
    const polaroidFrame = document.querySelector("#memoryModal .polaroid-frame");
    const modalGrid = document.querySelector("#memoryModal .memory-modal-grid");
    const banner = document.getElementById("memoryUnlockedBanner");
    const imgEl = document.getElementById("memoryModalImg");
    const vidEl = document.getElementById("memoryModalVideo");
    const stripEl = document.getElementById("galleryThumbsStrip");

    vidEl.pause();
    vidEl.removeAttribute("src");
    stripEl.innerHTML = "";

    if (hasPhoto) {
      polaroidFrame.classList.remove("hidden");
      modalGrid.classList.remove("text-only-mode");
      modalCard.classList.remove("text-only-card");
      imgEl.alt = `Gambar Memory ${m.month}`;

      activeGalleryItems =
        Array.isArray(m.gallery) && m.gallery.length > 0
          ? m.gallery
          : [{ type: "image", src: m.image }];

      if (activeGalleryItems.length > 1) {
        activeGalleryItems.forEach((g, idx) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = `gallery-thumb-btn ${g.type === "video" ? "is-video" : ""}`;
          btn.title = g.type === "video" ? `Video ${idx + 1}` : `Gambar ${idx + 1}`;
          btn.innerHTML =
            g.type === "video"
              ? `🎬`
              : `<img src="${escapeAttr(g.src)}" alt="Thumb ${idx + 1}" loading="lazy" />`;
          btn.addEventListener("click", () => renderMemoryGallerySlide(idx));
          stripEl.appendChild(btn);
        });
      }

      renderMemoryGallerySlide(0);
      banner.textContent = justUnlocked
        ? `✨ Yay! Gambar & Memory Bulan ${m.month} Dah Buka! ✨`
        : `💖 Memory Bulan ${m.month} Kita 💖`;
    } else {
      activeGalleryItems = [];
      polaroidFrame.classList.add("hidden");
      modalGrid.classList.add("text-only-mode");
      modalCard.classList.add("text-only-card");
      imgEl.removeAttribute("src");
      banner.textContent = justUnlocked
        ? `✨ Yay! Kata-Kata Bulan ${m.month} Dah Buka! ✨`
        : `💌 Kata-Kata Bulan ${m.month} Untuk Awak 💌`;
    }

    document.getElementById("memoryModalDateLabel").textContent = m.dateLabel;
    document.getElementById("memoryModalFlowerTag").textContent = `🌷 ${m.flower}`;
    document.getElementById("memoryModalTitle").textContent = m.memoryTitle;
    document.getElementById("memoryModalQuote").textContent = m.memoryQuote;
    document.getElementById("memoryModalText").textContent = m.memoryText;

    const nextBtn = document.getElementById("nextMonthBtn");
    if (monthId < 12) {
      const nextM = config.months.find((x) => x.id === monthId + 1);
      nextBtn.innerHTML = `<span>${unlockedMonths.has(nextM.id) ? "Tengok" : "Main"} ${escapeHtml(nextM.month)} 🌸 &rarr;</span>`;
    } else if (unlockedMonths.size === 12) {
      nextBtn.innerHTML = `<span>👑 Tengok Semua 12 Bulan!</span>`;
    } else {
      nextBtn.innerHTML = `<span>Okay Siap 💕</span>`;
    }

    document.getElementById("memoryModal").classList.remove("hidden");
  }

  function closeMemoryModal() {
    const vidEl = document.getElementById("memoryModalVideo");
    if (vidEl) {
      vidEl.pause();
      vidEl.removeAttribute("src");
    }
    document.getElementById("memoryModal").classList.add("hidden");
  }

  // Open Grand Finale 12/12 Modal
  function openFinaleModal() {
    const collage = document.getElementById("finaleCollageGrid");
    collage.innerHTML = config.months
      .map((m) => {
        const hasPhoto = Boolean(m.image && m.hasImage !== false);
        const visual = hasPhoto
          ? `<img src="${escapeAttr(m.image)}" alt="${escapeAttr(m.month)}" />`
          : `<div class="finale-mini-text-only"><span>${m.icon}</span><small>Kata-Kata</small></div>`;
        return `
      <div class="finale-mini-card">
        ${visual}
        <span>${escapeHtml(m.shortMonth)} ♥</span>
      </div>`;
      })
      .join("");

    document.getElementById("finaleModal").classList.remove("hidden");
    Celebration.celebrateShow(5);
  }

  // --------------------------------------------------------------------------
  // ✏️ CUSTOMIZER (UPLOAD PHOTOS, CHANGE PARTNER NAME & EXPORT DATA)
  // --------------------------------------------------------------------------
  function initCustomizer() {
    const modal = document.getElementById("customizerModal");
    const openBtn = document.getElementById("openCustomizerBtn");
    const closeBtn = document.getElementById("closeCustomizerBtn");
    const partnerIn = document.getElementById("custPartnerName");
    const senderIn = document.getElementById("custSenderName");
    const bouquetMsgIn = document.getElementById("custBouquetCardMsg");
    const monthSel = document.getElementById("custMonthSelect");
    const titleIn = document.getElementById("custMonthTitle");
    const quoteIn = document.getElementById("custMonthQuote");
    const textIn = document.getElementById("custMonthText");
    const imgPathIn = document.getElementById("custMonthImgPath");
    const fileIn = document.getElementById("custMonthFile");

    monthSel.innerHTML = config.months
      .map((m) => `<option value="${m.id}">${m.id}. ${escapeHtml(m.month)}</option>`)
      .join("");

    function populateMonthFields() {
      const m = config.months.find((x) => x.id === Number(monthSel.value));
      if (!m) return;
      const imgStr = m.image || "";
      titleIn.value = m.memoryTitle;
      quoteIn.value = m.memoryQuote;
      textIn.value = m.memoryText;
      imgPathIn.value = imgStr.startsWith("data:") ? "(Gambar dimuat naik)" : imgStr;
      imgPathIn.dataset.rawData = imgStr.startsWith("data:") ? imgStr : "";
      fileIn.value = "";
    }

    openBtn.addEventListener("click", () => {
      partnerIn.value = config.partnerName;
      senderIn.value = config.senderName;
      if (bouquetMsgIn) {
        bouquetMsgIn.value = (config.bouquetTuckedCard && config.bouquetTuckedCard.message) || "";
      }
      populateMonthFields();
      modal.classList.remove("hidden");
    });

    closeBtn.addEventListener("click", () => modal.classList.add("hidden"));
    monthSel.addEventListener("change", populateMonthFields);

    // Resize uploaded image nicely so localStorage & GitHub export stay fast
    fileIn.addEventListener("change", () => {
      const file = fileIn.files && fileIn.files[0];
      if (!file) return;
      resizeImageFile(file, 900, 0.84, (dataUrl) => {
        imgPathIn.value = `(Gambar dipilih: ${file.name})`;
        imgPathIn.dataset.rawData = dataUrl;
        showToast("Gambar berjaya dimuatkan! Tekan 'Simpan Perubahan' 💕");
      });
    });

    document.getElementById("saveCustomizerBtn").addEventListener("click", () => {
      config.partnerName = partnerIn.value.trim() || "Awak";
      config.senderName = senderIn.value.trim() || "Harith";
      config.heroTitle = `Happy New Year, ${config.partnerName}!`;
      if (!config.bouquetTuckedCard) config.bouquetTuckedCard = {};
      if (bouquetMsgIn && bouquetMsgIn.value.trim()) {
        config.bouquetTuckedCard.message = bouquetMsgIn.value.trim();
      }
      config.bouquetTuckedCard.heading = `Happy New Year, ${config.partnerName}! 🌸`;

      const m = config.months.find((x) => x.id === Number(monthSel.value));
      if (m) {
        m.memoryTitle = titleIn.value.trim() || m.memoryTitle;
        m.memoryQuote = quoteIn.value.trim() || m.memoryQuote;
        m.memoryText = textIn.value.trim() || m.memoryText;
        if (imgPathIn.dataset.rawData && imgPathIn.value.startsWith("(Gambar")) {
          m.image = imgPathIn.dataset.rawData;
          m.hasImage = true;
        } else if (imgPathIn.value.trim() && !imgPathIn.value.startsWith("(Gambar")) {
          m.image = imgPathIn.value.trim();
          m.hasImage = true;
        }
      }

      try {
        localStorage.setItem(STORAGE_CUSTOM_KEY, JSON.stringify(config));
      } catch (err) {
        showToast("Gambar agak besar untuk browser cache — guna butang Muat Turun memories-data.js!");
      }

      applyConfigToDOM();
      renderMonthsGrid();
      showToast("Perubahan memori & gambar berjaya disimpan! 🌸");
    });

    document.getElementById("exportConfigBtn").addEventListener("click", () => {
      const content =
        "// Fail konfigurasi memori Happy New Year Sayang\nwindow.LOVE_CONFIG = " +
        JSON.stringify(config, null, 2) +
        ";\n";
      const blob = new Blob([content], { type: "application/javascript;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "memories-data.js";
      a.click();
      URL.revokeObjectURL(url);
      showToast("Fail memories-data.js dimuat turun! Gantikan dalam folder js/ ✨");
    });

    document.getElementById("unlockAllTestBtn").addEventListener("click", () => {
      config.months.forEach((m) => unlockedMonths.add(m.id));
      saveUnlockedSet();
      renderMonthsGrid();
      modal.classList.add("hidden");
      Celebration.celebrateShow(4);
      showToast("Kesemua 12 bulan memori telah dibuka! 💖");
    });

    document.getElementById("resetProgressBtn").addEventListener("click", () => {
      unlockedMonths.clear();
      localStorage.removeItem(STORAGE_PROGRESS_KEY);
      localStorage.removeItem(STORAGE_CUSTOM_KEY);
      location.reload();
    });
  }

  // --------------------------------------------------------------------------
  // HELPERS & EVENT WIRING
  // --------------------------------------------------------------------------
  function loadMergedConfig() {
    const base = JSON.parse(JSON.stringify(window.LOVE_CONFIG));
    try {
      const saved = localStorage.getItem(STORAGE_CUSTOM_KEY);
      if (!saved) return base;
      const parsed = JSON.parse(saved);
      if (parsed.partnerName) base.partnerName = parsed.partnerName;
      if (parsed.senderName) base.senderName = parsed.senderName;
      if (parsed.heroTitle) base.heroTitle = parsed.heroTitle;
      if (parsed.bouquetTuckedCard) {
        base.bouquetTuckedCard = Object.assign({}, base.bouquetTuckedCard || {}, parsed.bouquetTuckedCard);
      }
      if (Array.isArray(parsed.months)) {
        parsed.months.forEach((pm) => {
          const target = base.months.find((bm) => bm.id === pm.id);
          if (target) {
            target.memoryTitle = pm.memoryTitle || target.memoryTitle;
            target.memoryQuote = pm.memoryQuote || target.memoryQuote;
            target.memoryText = pm.memoryText || target.memoryText;
            if (target.hasImage !== false && pm.image && !pm.image.endsWith(".svg")) {
              target.image = pm.image;
            }
          }
        });
      }
    } catch (_) {}
    return base;
  }

  function loadUnlockedSet() {
    try {
      const arr = JSON.parse(localStorage.getItem(STORAGE_PROGRESS_KEY) || "[]");
      return new Set(Array.isArray(arr) ? arr : []);
    } catch (_) {
      return new Set();
    }
  }

  function saveUnlockedSet() {
    localStorage.setItem(STORAGE_PROGRESS_KEY, JSON.stringify(Array.from(unlockedMonths)));
  }

  function resizeImageFile(file, maxDim, quality, callback) {
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const c = document.createElement("canvas");
        c.width = width;
        c.height = height;
        c.getContext("2d").drawImage(img, 0, 0, width, height);
        callback(c.toDataURL("image/jpeg", quality));
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  }

  let toastTimer = null;
  function showToast(msg) {
    const t = document.getElementById("sweetToast");
    t.textContent = msg;
    t.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.add("hidden"), 3400);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function escapeAttr(str) {
    return escapeHtml(str);
  }

  // Global Modal & Button Listeners
  function initGlobalEvents() {
    document.getElementById("musicToggleBtn").addEventListener("click", (e) => {
      e.stopPropagation();
      const isPlaying = LoveAudio.toggleMusic();
      showToast(isPlaying ? "Lagu ON 🎶💕" : "Lagu OFF 🎵");
    });

    // Auto-start song gently on first user interaction (browser autoplay policy)
    const autoPlayOnce = (e) => {
      if (e.target && e.target.closest && e.target.closest("#musicToggleBtn")) return;
      LoveAudio.startMusic(true);
      document.removeEventListener("pointerdown", autoPlayOnce);
    };
    document.addEventListener("pointerdown", autoPlayOnce, { passive: true });

    document.getElementById("celebrateNowBtn").addEventListener("click", () => {
      Celebration.celebrateShow(5);
      showToast(`Happy New Year ${config.targetYear}, ${config.partnerName}! 🎆💖`);
    });

    document.getElementById("closeGameModalBtn").addEventListener("click", (e) => {
      e.stopPropagation();
      closeGameModal();
    });
    document.getElementById("restartGameBtn").addEventListener("click", () => {
      if (activeMonthId) openGameModal(activeMonthId);
    });

    document.getElementById("closeMemoryModalBtn").addEventListener("click", (e) => {
      e.stopPropagation();
      closeMemoryModal();
    });
    document.getElementById("galleryPrevBtn").addEventListener("click", (e) => {
      e.stopPropagation();
      renderMemoryGallerySlide(activeGalleryIndex - 1);
    });
    document.getElementById("galleryNextBtn").addEventListener("click", (e) => {
      e.stopPropagation();
      renderMemoryGallerySlide(activeGalleryIndex + 1);
    });
    const closeMemBottom = document.getElementById("closeMemoryBottomBtn");
    if (closeMemBottom) {
      closeMemBottom.addEventListener("click", (e) => {
        e.stopPropagation();
        closeMemoryModal();
      });
    }
    document.getElementById("replayMonthGameBtn").addEventListener("click", () => {
      const id = activeMonthId;
      closeMemoryModal();
      if (id) openGameModal(id);
    });

    document.getElementById("nextMonthBtn").addEventListener("click", () => {
      const id = activeMonthId;
      closeMemoryModal();
      if (id && id < 12) {
        const nextId = id + 1;
        if (unlockedMonths.has(nextId)) openMemoryModal(nextId, false);
        else openGameModal(nextId);
      } else if (unlockedMonths.size === 12) {
        openFinaleModal();
      }
    });

    document.getElementById("grandFinaleBtn").addEventListener("click", openFinaleModal);
    document.getElementById("closeFinaleModalBtn").addEventListener("click", () => {
      document.getElementById("finaleModal").classList.add("hidden");
    });
    document.getElementById("finaleFireworksBtn").addEventListener("click", () => {
      Celebration.celebrateShow(6);
    });
    document.getElementById("nextSurpriseBtn").addEventListener("click", () => {
      document.getElementById("finaleModal").classList.add("hidden");
      const expiryEl = document.getElementById("voucherExpiryPill");
      const expiryTime = new Date("2027-01-01T23:59:59+08:00").getTime();
      if (Date.now() > expiryTime) {
        expiryEl.classList.add("expired");
        expiryEl.innerHTML = `⏰ Tamat Tempoh: <strong>11:59 Malam • 1/1/2027</strong>`;
      } else {
        expiryEl.classList.remove("expired");
        expiryEl.innerHTML = `⏰ Sah sehingga: <strong>11:59 Malam • 1/1/2027</strong>`;
      }
      document.getElementById("voucherModal").classList.remove("hidden");
      Celebration.celebrateShow(3);
    });
    document.getElementById("closeVoucherModalBtn").addEventListener("click", () => {
      document.getElementById("voucherModal").classList.add("hidden");
    });
    document.getElementById("backToFinaleBtn").addEventListener("click", () => {
      document.getElementById("voucherModal").classList.add("hidden");
      openFinaleModal();
    });

    // Close backdrop on outside click or Escape key
    document.querySelectorAll(".modal-backdrop").forEach((bd) => {
      bd.addEventListener("click", (e) => {
        if (e.target === bd) {
          if (bd.id === "gameModal") closeGameModal();
          else if (bd.id === "bouquetCardModal" && closeBouquetCardFn) closeBouquetCardFn();
          else bd.classList.add("hidden");
        }
      });
    });

    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeGameModal();
        closeMemoryModal();
        if (closeBouquetCardFn) closeBouquetCardFn();
        document.getElementById("finaleModal").classList.add("hidden");
        document.getElementById("voucherModal").classList.add("hidden");
        document.getElementById("customizerModal").classList.add("hidden");
      }
    });
  }

  // Boot Everything!
  document.addEventListener("DOMContentLoaded", () => {
    applyConfigToDOM();
    initAmbientPetals();
    initCursorHearts();
    initCountdown();
    initGiantFlower();
    renderMonthsGrid();
    initCustomizer();
    initGlobalEvents();
  });
})();
