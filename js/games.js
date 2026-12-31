// ============================================================================
// 🎮 ENJIN 12 MINI GAME COMEL SETIAP BULAN (JANUARI - DISEMBER) 🎮
// ============================================================================

window.MiniGameEngine = (function () {
  let activeCleanup = null;
  let won = false;

  function stopCurrent() {
    won = false;
    if (typeof activeCleanup === "function") {
      activeCleanup();
      activeCleanup = null;
    }
  }

  function finishWin(onWin, sfx) {
    if (won) return;
    won = true;
    if (sfx) sfx.playWin();
    setTimeout(() => {
      if (typeof onWin === "function") onWin();
    }, 550);
  }

  function start(monthData, stageEl, badgeEl, onWin, sfx) {
    stopCurrent();
    stageEl.innerHTML = "";

    const handlers = {
      catch_hearts: runCatchHearts,
      memory_match: runMemoryMatch,
      bloom_garden: runBloomGarden,
      heart_puzzle: runHeartPuzzle,
      pluck_petals: runPluckPetals,
      pop_bubbles: runPopBubbles,
      flower_melody: runFlowerMelody,
      star_constellation: runStarConstellation,
      scratch_card: runScratchCard,
      build_bouquet: runBuildBouquet,
      hidden_hearts: runHiddenHearts,
      newyear_fireworks: runNewYearFireworks
    };

    const runner = handlers[monthData.gameType] || runCatchHearts;
    activeCleanup = runner(stageEl, badgeEl, () => finishWin(onWin, sfx), sfx);
  }

  // --------------------------------------------------------------------------
  // 1. JANUARI: TANGKAP HATI CINTA (Catch 8 falling hearts in floral basket)
  // --------------------------------------------------------------------------
  function runCatchHearts(stageEl, badgeEl, triggerWin, sfx) {
    const target = 8;
    let score = 0;
    badgeEl.textContent = `💕 Ditangkap: 0 / ${target}`;

    const arena = document.createElement("div");
    arena.className = "arena-stage";

    const basket = document.createElement("div");
    basket.className = "catcher-basket";
    basket.innerHTML = "🧺🌸";
    arena.appendChild(basket);
    stageEl.appendChild(arena);

    let basketX = 180;
    const hearts = [];
    let rafId = null;

    function updateBasketPos(clientX) {
      const rect = arena.getBoundingClientRect();
      if (!rect.width) return;
      const rel = Math.max(44, Math.min(rect.width - 44, clientX - rect.left));
      basketX = rel;
      basket.style.left = `${basketX}px`;
    }

    requestAnimationFrame(() => {
      const w = arena.clientWidth || 360;
      basketX = w / 2;
      basket.style.left = `${basketX}px`;
    });

    const onPointerMove = (e) => {
      const pt = e.touches ? e.touches[0] : e;
      if (pt) updateBasketPos(pt.clientX);
    };

    arena.addEventListener("mousemove", onPointerMove);
    arena.addEventListener("touchmove", onPointerMove, { passive: true });
    arena.addEventListener("touchstart", onPointerMove, { passive: true });

    const emojis = ["💖", "💕", "💗", "🌸", "💝"];
    const spawnTimer = setInterval(() => {
      if (won) return;
      const w = arena.clientWidth || 340;
      const el = document.createElement("div");
      el.className = "falling-heart-item";
      el.textContent = emojis[Math.floor(Math.random() * emojis.length)];
      const x = 28 + Math.random() * Math.max(60, w - 56);
      el.style.left = `${x}px`;
      el.style.top = `-32px`;
      arena.appendChild(el);
      hearts.push({ el, x, y: -32, speed: 2.1 + Math.random() * 1.4 });
    }, 620);

    function loop() {
      const h = arena.clientHeight || 330;
      for (let i = hearts.length - 1; i >= 0; i--) {
        const item = hearts[i];
        item.y += item.speed;
        item.el.style.top = `${item.y}px`;

        // Check basket collision
        if (item.y >= h - 74 && item.y <= h - 18 && Math.abs(item.x - basketX) < 52) {
          item.el.remove();
          hearts.splice(i, 1);
          score++;
          if (sfx) sfx.playPop(580 + score * 45);
          badgeEl.textContent = `💕 Ditangkap: ${Math.min(score, target)} / ${target}`;
          if (score >= target) {
            triggerWin();
            return;
          }
        } else if (item.y > h + 20) {
          item.el.remove();
          hearts.splice(i, 1);
        }
      }
      rafId = requestAnimationFrame(loop);
    }
    rafId = requestAnimationFrame(loop);

    return () => {
      clearInterval(spawnTimer);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }

  // --------------------------------------------------------------------------
  // 2. FEBRUARI: PADANKAN KAD CINTA (Memory Card Match - 3 Romantic Pairs)
  // --------------------------------------------------------------------------
  function runMemoryMatch(stageEl, badgeEl, triggerWin, sfx) {
    const symbols = ["🌹", "💌", "💍", "🌹", "💌", "💍"];
    for (let i = symbols.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [symbols[i], symbols[j]] = [symbols[j], symbols[i]];
    }

    let matchedPairs = 0;
    let firstCard = null;
    let lockBoard = false;
    badgeEl.textContent = `🃏 Pasangan: 0 / 3`;

    const grid = document.createElement("div");
    grid.className = "match-grid";

    symbols.forEach((sym) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "match-card-btn";
      btn.textContent = "♥";
      btn.dataset.symbol = sym;

      btn.addEventListener("click", () => {
        if (lockBoard || btn.classList.contains("flipped") || btn.classList.contains("matched")) return;
        btn.classList.add("flipped");
        btn.textContent = sym;
        if (sfx) sfx.playPop(520);

        if (!firstCard) {
          firstCard = btn;
          return;
        }

        if (firstCard.dataset.symbol === sym) {
          firstCard.classList.add("matched");
          btn.classList.add("matched");
          firstCard = null;
          matchedPairs++;
          if (sfx) sfx.playPop(760);
          badgeEl.textContent = `🃏 Pasangan: ${matchedPairs} / 3`;
          if (matchedPairs === 3) triggerWin();
        } else {
          lockBoard = true;
          const prev = firstCard;
          firstCard = null;
          setTimeout(() => {
            prev.classList.remove("flipped");
            prev.textContent = "♥";
            btn.classList.remove("flipped");
            btn.textContent = "♥";
            lockBoard = false;
          }, 650);
        }
      });

      grid.appendChild(btn);
    });

    stageEl.appendChild(grid);
    return () => {};
  }

  // --------------------------------------------------------------------------
  // 3. MAC: MEKARKAN TAMAN BUNGA (Tap 6 buds to water & bloom flowers)
  // --------------------------------------------------------------------------
  function runBloomGarden(stageEl, badgeEl, triggerWin, sfx) {
    const blooms = [
      { emoji: "🌸", name: "Sakura" },
      { emoji: "🌷", name: "Tulip" },
      { emoji: "🌹", name: "Mawar" },
      { emoji: "🌺", name: "Hibiscus" },
      { emoji: "🌼", name: "Daisy" },
      { emoji: "🌻", name: "Sunflower" }
    ];
    let count = 0;
    badgeEl.textContent = `🌸 Dah Kembang: 0 / 6`;

    const grid = document.createElement("div");
    grid.className = "garden-grid";

    blooms.forEach((b, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "flower-bud-btn";
      btn.innerHTML = `<span class="bud-emoji">🌱</span><span class="bud-lbl">Siram Sini 💧</span>`;

      btn.addEventListener("click", () => {
        if (btn.classList.contains("bloomed")) return;
        btn.classList.add("bloomed");
        btn.innerHTML = `<span class="bud-emoji">${b.emoji}</span><span class="bud-lbl">${b.name} ♥</span>`;
        count++;
        if (sfx) sfx.playPop(500 + idx * 60);
        badgeEl.textContent = `🌸 Dah Kembang: ${count} / 6`;
        if (count === blooms.length) triggerWin();
      });

      grid.appendChild(btn);
    });

    stageEl.appendChild(grid);
    return () => {};
  }

  // --------------------------------------------------------------------------
  // 4. APRIL: CANTUMKAN KEPINGAN HATI (2x2 Cute Floral Heart Tile Swap Puzzle)
  // --------------------------------------------------------------------------
  function runHeartPuzzle(stageEl, badgeEl, triggerWin, sfx) {
    const svgArt = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240">
      <rect width="240" height="240" fill="#ffe3ef"/>
      <circle cx="120" cy="120" r="98" fill="#fff5f9" stroke="#ff99c2" stroke-width="4" stroke-dasharray="8 5"/>
      <path d="M120 192 C60 144 42 100 68 74 C88 54 112 68 120 86 C128 68 152 54 172 74 C198 100 180 144 120 192 Z" fill="#ff4d88"/>
      <text x="120" y="132" text-anchor="middle" font-family="sans-serif" font-size="24" font-weight="bold" fill="#fff">LOVE</text>
      <circle cx="48" cy="48" r="14" fill="#ffb3d1"/><circle cx="192" cy="48" r="14" fill="#ffb3d1"/>
      <circle cx="48" cy="192" r="14" fill="#ffb3d1"/><circle cx="192" cy="192" r="14" fill="#ffb3d1"/>
    </svg>`;
    const bgUrl = `url("data:image/svg+xml;utf8,${encodeURIComponent(svgArt)}")`;

    let order = [2, 0, 3, 1];
    let selectedIdx = null;
    badgeEl.textContent = `🧩 Susun Kepingan Hati`;

    const grid = document.createElement("div");
    grid.className = "puzzle-grid";

    function renderTiles() {
      grid.innerHTML = "";
      let solvedCount = 0;
      order.forEach((pieceId, slotIdx) => {
        if (pieceId === slotIdx) solvedCount++;
        const tile = document.createElement("button");
        tile.type = "button";
        tile.className = "puzzle-tile" + (selectedIdx === slotIdx ? " selected" : "");
        tile.style.backgroundImage = bgUrl;
        tile.style.backgroundSize = "200% 200%";
        const col = pieceId % 2;
        const row = Math.floor(pieceId / 2);
        tile.style.backgroundPosition = `${col * 100}% ${row * 100}%`;

        tile.addEventListener("click", () => {
          if (selectedIdx === null) {
            selectedIdx = slotIdx;
            if (sfx) sfx.playPop(520);
            renderTiles();
          } else if (selectedIdx === slotIdx) {
            selectedIdx = null;
            renderTiles();
          } else {
            [order[selectedIdx], order[slotIdx]] = [order[slotIdx], order[selectedIdx]];
            selectedIdx = null;
            if (sfx) sfx.playPop(680);
            renderTiles();
          }
        });
        grid.appendChild(tile);
      });

      badgeEl.textContent = `🧩 Betul: ${solvedCount} / 4`;
      if (solvedCount === 4) triggerWin();
    }

    stageEl.appendChild(grid);
    renderTiles();
    return () => {};
  }

  // --------------------------------------------------------------------------
  // 5. MEI: PETIK KELOPAK CINTA (Pluck 8 glowing love petals around flower)
  // --------------------------------------------------------------------------
  function runPluckPetals(stageEl, badgeEl, triggerWin, sfx) {
    const messages = [
      "Suka tengok awak senyum 💕",
      "Terima kasih selalu ada 🌸",
      "Awak memang comel 🥰",
      "Seronok bila dengan awak 💖",
      "Selalu buat saya happy ✨",
      "Jangan merajuk lama-lama 🍓",
      "Jom makan sedap lagi nanti 🌷",
      "Happy New Year awak! 🎉"
    ];
    let plucked = 0;
    badgeEl.textContent = `🌼 Kelopak: 0 / 8`;

    const wrap = document.createElement("div");
    wrap.className = "pluck-stage";

    const whisper = document.createElement("div");
    whisper.className = "pluck-whisper";
    whisper.textContent = "Tekan kelopak bunga ni satu-satu 🌸";
    wrap.appendChild(whisper);

    messages.forEach((msg, i) => {
      const petal = document.createElement("button");
      petal.type = "button";
      petal.className = "daisy-petal-btn";
      const angle = i * 45;
      petal.style.transform = `translateY(-43px) rotate(${angle}deg)`;

      petal.addEventListener("click", () => {
        if (petal.classList.contains("plucked")) return;
        petal.classList.add("plucked");
        petal.style.transform = `translateY(-43px) rotate(${angle + 15}deg) translateY(-42px) scale(0.5)`;
        plucked++;
        whisper.textContent = msg;
        if (sfx) sfx.playPop(520 + plucked * 40);
        badgeEl.textContent = `🌼 Kelopak: ${plucked} / 8`;
        if (plucked === messages.length) triggerWin();
      });

      wrap.appendChild(petal);
    });

    const center = document.createElement("div");
    center.className = "daisy-center-heart";
    center.textContent = "💖";
    wrap.appendChild(center);

    stageEl.appendChild(wrap);
    return () => {};
  }

  // --------------------------------------------------------------------------
  // 6. JUN: PECAHKAN BUIH CINTA (Pop 8 floating heart soap bubbles)
  // --------------------------------------------------------------------------
  function runPopBubbles(stageEl, badgeEl, triggerWin, sfx) {
    const target = 8;
    let popped = 0;
    badgeEl.textContent = `🫧 Buih Cinta: 0 / ${target}`;

    const arena = document.createElement("div");
    arena.className = "arena-stage";
    stageEl.appendChild(arena);

    const bubbles = [];
    let rafId = null;
    const icons = ["💖", "💕", "🌸", "💗", "✨"];

    function spawnBubble() {
      if (won) return;
      const w = arena.clientWidth || 340;
      const h = arena.clientHeight || 330;
      const b = document.createElement("button");
      b.type = "button";
      b.className = "love-bubble";
      b.textContent = icons[Math.floor(Math.random() * icons.length)];
      const x = 20 + Math.random() * Math.max(60, w - 88);
      const y = h + 10;
      b.style.left = `${x}px`;
      b.style.top = `${y}px`;

      const item = { el: b, x, y, speed: 1.2 + Math.random() * 1.1, wobble: Math.random() * 6 };
      b.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        if (item.dead) return;
        item.dead = true;
        b.style.transform = "scale(1.4)";
        b.style.opacity = "0";
        setTimeout(() => b.remove(), 140);
        popped++;
        if (sfx) sfx.playPop(650 + popped * 35);
        badgeEl.textContent = `🫧 Buih Cinta: ${Math.min(popped, target)} / ${target}`;
        if (popped >= target) triggerWin();
      });

      arena.appendChild(b);
      bubbles.push(item);
    }

    // Spawn 3 right away
    spawnBubble();
    setTimeout(spawnBubble, 220);
    const timer = setInterval(spawnBubble, 560);

    function loop() {
      for (let i = bubbles.length - 1; i >= 0; i--) {
        const b = bubbles[i];
        if (b.dead) {
          bubbles.splice(i, 1);
          continue;
        }
        b.y -= b.speed;
        b.wobble += 0.05;
        b.el.style.top = `${b.y}px`;
        b.el.style.left = `${b.x + Math.sin(b.wobble) * 10}px`;
        if (b.y < -70) {
          b.el.remove();
          bubbles.splice(i, 1);
        }
      }
      rafId = requestAnimationFrame(loop);
    }
    rafId = requestAnimationFrame(loop);

    return () => {
      clearInterval(timer);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }

  // --------------------------------------------------------------------------
  // 7. JULAI: IKUT RENTAK BUNGA (Musical Flower Simon Sequence - 2 Quick Rounds)
  // --------------------------------------------------------------------------
  function runFlowerMelody(stageEl, badgeEl, triggerWin, sfx) {
    const flowers = [
      { icon: "🌸", freq: 523.25 },
      { icon: "🌷", freq: 659.25 },
      { icon: "🌹", freq: 783.99 },
      { icon: "🌺", freq: 987.77 }
    ];
    let round = 1;
    const totalRounds = 2;
    let sequence = [];
    let userStep = 0;
    let accepting = false;
    let alive = true;

    badgeEl.textContent = `🎶 Pusingan: 1 / ${totalRounds}`;

    const wrap = document.createElement("div");
    wrap.className = "melody-wrap";

    const status = document.createElement("div");
    status.className = "melody-status";
    status.textContent = "Tengok bunga mana menyala dulu... ✨";
    wrap.appendChild(status);

    const grid = document.createElement("div");
    grid.className = "melody-grid";

    const btns = flowers.map((f, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "melody-flower-btn";
      btn.textContent = f.icon;

      btn.addEventListener("click", () => {
        if (!accepting) return;
        flashFlower(idx);
        if (idx === sequence[userStep]) {
          userStep++;
          if (userStep === sequence.length) {
            accepting = false;
            if (round >= totalRounds) {
              status.textContent = "Yay betul semua, pandai awak! 💖";
              triggerWin();
            } else {
              round++;
              badgeEl.textContent = `🎶 Pusingan: ${round} / ${totalRounds}`;
              status.textContent = "Nice! Tengok urutan kedua pula... 🎵";
              setTimeout(startRound, 800);
            }
          }
        } else {
          accepting = false;
          status.textContent = "Eh tersalah sikit, cuba ikut balik urutan ni tau 🌸";
          setTimeout(playSequence, 850);
        }
      });

      grid.appendChild(btn);
      return btn;
    });

    wrap.appendChild(grid);
    stageEl.appendChild(wrap);

    function flashFlower(idx) {
      const btn = btns[idx];
      if (!btn) return;
      btn.classList.add("lit");
      if (sfx) sfx.playPop(flowers[idx].freq);
      setTimeout(() => btn.classList.remove("lit"), 320);
    }

    function startRound() {
      if (!alive) return;
      const len = round + 2; // 3 steps then 4 steps
      sequence = Array.from({ length: len }, () => Math.floor(Math.random() * 4));
      playSequence();
    }

    function playSequence() {
      if (!alive) return;
      accepting = false;
      userStep = 0;
      status.textContent = "Tengok urutan bunga ni... 👀";
      sequence.forEach((flowerIdx, step) => {
        setTimeout(() => {
          if (!alive) return;
          flashFlower(flowerIdx);
          if (step === sequence.length - 1) {
            setTimeout(() => {
              if (!alive) return;
              accepting = true;
              status.textContent = "Okay giliran awak tekan! 💕";
            }, 380);
          }
        }, 480 * (step + 1));
      });
    }

    setTimeout(startRound, 350);
    return () => {
      alive = false;
    };
  }

  // --------------------------------------------------------------------------
  // 8. OGOS: SAMBUNGKAN BINTANG CINTA (Connect 7 Stars to Draw a Heart)
  // --------------------------------------------------------------------------
  function runStarConstellation(stageEl, badgeEl, triggerWin, sfx) {
    // Heart coordinates in percentages
    const pts = [
      { x: 50, y: 82 },
      { x: 23, y: 54 },
      { x: 22, y: 26 },
      { x: 38, y: 18 },
      { x: 50, y: 34 },
      { x: 62, y: 18 },
      { x: 78, y: 26 },
      { x: 77, y: 54 }
    ];
    let current = 0;
    badgeEl.textContent = `⭐ Bintang: 0 / ${pts.length}`;

    const sky = document.createElement("div");
    sky.className = "sky-stage";

    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("viewBox", "0 0 100 100");
    svg.setAttribute("preserveAspectRatio", "none");
    svg.style.position = "absolute";
    svg.style.inset = "0";
    svg.style.width = "100%";
    svg.style.height = "100%";

    const poly = document.createElementNS(svgNS, "polyline");
    poly.setAttribute("fill", "rgba(255, 107, 157, 0.2)");
    poly.setAttribute("stroke", "#ffd166");
    poly.setAttribute("stroke-width", "1.4");
    poly.setAttribute("points", "");
    svg.appendChild(poly);
    sky.appendChild(svg);

    const connectedCoords = [];
    const starBtns = pts.map((p, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "star-node-btn" + (idx === 0 ? " next-star" : "");
      btn.style.left = `${p.x}%`;
      btn.style.top = `${p.y}%`;
      btn.textContent = `${idx + 1}★`;

      btn.addEventListener("click", () => {
        if (idx !== current) return;
        btn.classList.remove("next-star");
        btn.classList.add("connected");
        connectedCoords.push(`${p.x},${p.y}`);
        current++;
        if (sfx) sfx.playPop(500 + current * 55);
        badgeEl.textContent = `⭐ Bintang: ${current} / ${pts.length}`;

        if (current < pts.length) {
          poly.setAttribute("points", connectedCoords.join(" "));
          starBtns[current].classList.add("next-star");
        } else {
          // Close heart constellation loop!
          connectedCoords.push(`${pts[0].x},${pts[0].y}`);
          poly.setAttribute("points", connectedCoords.join(" "));
          triggerWin();
        }
      });

      sky.appendChild(btn);
      return btn;
    });

    stageEl.appendChild(sky);
    return () => {};
  }

  // --------------------------------------------------------------------------
  // 9. SEPTEMBER: GORES KAD KEJUTAN CINTA (Scratch-Off Glitter Rose Card)
  // --------------------------------------------------------------------------
  function runScratchCard(stageEl, badgeEl, triggerWin, sfx) {
    badgeEl.textContent = `🪙 Gosok Kad: 0%`;

    const wrap = document.createElement("div");
    wrap.className = "scratch-wrap";

    const under = document.createElement("div");
    under.className = "scratch-underlay";
    under.innerHTML = `<div style="font-size:2.8rem">💖🌸💖</div><h4 style="color:#d62f6e;margin-top:6px">Happy New Year, Awak!</h4><p style="font-size:0.86rem;color:#7c4860;font-weight:700">Memory September Dah Buka ✨</p>`;
    wrap.appendChild(under);

    const canvas = document.createElement("canvas");
    canvas.width = 300;
    canvas.height = 240;
    canvas.className = "scratch-canvas";
    wrap.appendChild(canvas);
    stageEl.appendChild(wrap);

    const ctx = canvas.getContext("2d");
    const grad = ctx.createLinearGradient(0, 0, 300, 240);
    grad.addColorStop(0, "#ff8ab5");
    grad.addColorStop(0.5, "#ffd166");
    grad.addColorStop(1, "#ff6b9d");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 300, 240);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 17px Quicksand, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("✨ Gosok Sini Awak ✨", 150, 115);
    ctx.font = "14px Quicksand, sans-serif";
    ctx.fillText("🌸 Tengok Apa Dekat Dalam 🌸", 150, 142);

    let isDown = false;
    let moveCount = 0;

    function scratchAt(clientX, clientY) {
      const rect = canvas.getBoundingClientRect();
      const x = ((clientX - rect.left) / rect.width) * canvas.width;
      const y = ((clientY - rect.top) / rect.height) * canvas.height;
      ctx.globalCompositeOperation = "destination-out";
      ctx.beginPath();
      ctx.arc(x, y, 26, 0, Math.PI * 2);
      ctx.fill();

      moveCount++;
      if (moveCount % 6 === 0) checkProgress();
    }

    function checkProgress() {
      const data = ctx.getImageData(0, 0, 300, 240).data;
      let cleared = 0;
      const total = data.length / 4;
      for (let i = 3; i < data.length; i += 16) {
        if (data[i] < 128) cleared++;
      }
      const pct = Math.min(100, Math.round((cleared / (total / 4)) * 100));
      badgeEl.textContent = `🪙 Gosok Kad: ${pct}%`;
      if (pct >= 46) {
        canvas.style.transition = "opacity 0.35s ease";
        canvas.style.opacity = "0";
        if (sfx) sfx.playPop(780);
        triggerWin();
      }
    }

    canvas.addEventListener("pointerdown", (e) => {
      isDown = true;
      scratchAt(e.clientX, e.clientY);
    });
    canvas.addEventListener("pointermove", (e) => {
      if (isDown || e.pointerType === "mouse") {
        scratchAt(e.clientX, e.clientY);
      }
    });
    const up = () => {
      isDown = false;
    };
    window.addEventListener("pointerup", up);

    return () => {
      window.removeEventListener("pointerup", up);
    };
  }

  // --------------------------------------------------------------------------
  // 10. OKTOBER: GUBAH SEJAMBAK BUNGA (Pick 5 blooms & ribbon for Sayang)
  // --------------------------------------------------------------------------
  function runBuildBouquet(stageEl, badgeEl, triggerWin, sfx) {
    const options = ["🌹", "🌷", "🌸", "🎀", "🌺", "🌼", "💐", "🦋", "💝"];
    const target = 5;
    let picked = 0;
    badgeEl.textContent = `💐 Jambangan: 0 / ${target}`;

    const wrap = document.createElement("div");
    wrap.className = "bouquet-builder-stage";

    const tray = document.createElement("div");
    tray.className = "picked-tray";
    tray.textContent = "Pilih 5 bunga comel 🌸";
    wrap.appendChild(tray);

    const grid = document.createElement("div");
    grid.className = "garden-picks-grid";

    const chosenEmojis = [];
    options.forEach((em) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "pick-bloom-btn";
      btn.textContent = em;

      btn.addEventListener("click", () => {
        if (btn.classList.contains("picked") || picked >= target) return;
        btn.classList.add("picked");
        chosenEmojis.push(em);
        picked++;
        tray.textContent = chosenEmojis.join(" ");
        if (sfx) sfx.playPop(540 + picked * 50);
        badgeEl.textContent = `💐 Jambangan: ${picked} / ${target}`;
        if (picked === target) triggerWin();
      });

      grid.appendChild(btn);
    });

    wrap.appendChild(grid);
    stageEl.appendChild(wrap);
    return () => {};
  }

  // --------------------------------------------------------------------------
  // 11. NOVEMBER: CARI HATI TERSEMBUNYI (Find 4 Golden Hearts under 9 bushes)
  // --------------------------------------------------------------------------
  function runHiddenHearts(stageEl, badgeEl, triggerWin, sfx) {
    const items = ["💛", "💛", "💛", "💛", "🦋", "✨", "🦋", "✨", "🍃"];
    for (let i = items.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [items[i], items[j]] = [items[j], items[i]];
    }

    let found = 0;
    badgeEl.textContent = `💛 Hati Dijumpai: 0 / 4`;

    const grid = document.createElement("div");
    grid.className = "bush-grid";
    const bushCovers = ["🌸", "🌺", "🌷"];

    items.forEach((prize, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "bush-btn";
      btn.textContent = bushCovers[idx % bushCovers.length];

      btn.addEventListener("click", () => {
        if (btn.dataset.opened) return;
        btn.dataset.opened = "1";
        btn.textContent = prize;

        if (prize === "💛") {
          btn.classList.add("found-heart");
          found++;
          if (sfx) sfx.playPop(680 + found * 55);
          badgeEl.textContent = `💛 Hati Dijumpai: ${found} / 4`;
          if (found === 4) triggerWin();
        } else {
          btn.classList.add("empty-bush");
          if (sfx) sfx.playPop(420);
        }
      });

      grid.appendChild(btn);
    });

    stageEl.appendChild(grid);
    return () => {};
  }

  // --------------------------------------------------------------------------
  // 12. DISEMBER: BUNGA API TAHUN BARU (Tap 6 Star Rockets to burst Fireworks!)
  // --------------------------------------------------------------------------
  function runNewYearFireworks(stageEl, badgeEl, triggerWin, sfx) {
    const target = 6;
    let lit = 0;
    badgeEl.textContent = `🎆 Bunga Api: 0 / ${target}`;

    const sky = document.createElement("div");
    sky.className = "firework-stage";
    stageEl.appendChild(sky);

    function spawnStarRocket() {
      if (won || lit >= target) return;
      const star = document.createElement("button");
      star.type = "button";
      star.className = "rocket-star-btn";
      star.textContent = "🌟";
      const x = 18 + Math.random() * 64;
      const y = 20 + Math.random() * 60;
      star.style.left = `${x}%`;
      star.style.top = `${y}%`;

      star.addEventListener("click", () => {
        star.remove();
        const burst = document.createElement("div");
        burst.className = "fw-burst-emoji";
        burst.style.left = `${x}%`;
        burst.style.top = `${y}%`;
        burst.textContent = "🎆💖✨";
        sky.appendChild(burst);
        setTimeout(() => burst.remove(), 750);

        lit++;
        if (sfx) sfx.playPop(620 + lit * 60);
        badgeEl.textContent = `🎆 Bunga Api: ${lit} / ${target}`;
        if (lit >= target) {
          triggerWin();
        } else {
          spawnStarRocket();
        }
      });

      sky.appendChild(star);
    }

    // Start with 2 glowing stars on screen so tapping feels quick and fun
    spawnStarRocket();
    setTimeout(spawnStarRocket, 250);

    return () => {};
  }

  return {
    start,
    stopCurrent
  };
})();
