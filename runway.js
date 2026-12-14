/* Solène — 2 · The runway
   The looks stand in depth on a runway. Stepping next wraps the front look to
   the back, so each look walks forward. Drag the runway, use the arrows, the
   ticks or the arrow keys. */

(() => {
  const { LOOKS, money, pad } = window.SOLENE;
  const n = LOOKS.length;

  const wrap = (v) => {
    while (v < -1) v += n;
    while (v > n - 1) v -= n;
    return v;
  };

  /* [x (vw), y (svh), scale, blur (px), opacity] by position behind the front */
  const DEPTH_DESKTOP = {
    [-1]: [-25, 8, 1.42, 12, 0],
    0: [0, 0, 1, 0, 1],
    1: [18, -5, 0.72, 2, 1],
    2: [28.5, -9.5, 0.53, 5, 0.92],
    3: [35.5, -13, 0.4, 9, 0.7],
    4: [40, -15, 0.32, 13, 0],
  };
  const DEPTH_MOBILE = {
    [-1]: [-48, 5, 1.5, 12, 0],
    0: [0, 0, 1, 0, 1],
    1: [36, -3, 0.66, 2, 1],
    2: [55, -6, 0.46, 5, 0.85],
    3: [68, -8, 0.34, 9, 0],
    4: [74, -9, 0.28, 12, 0],
  };

  const section = document.getElementById("runway");
  const stage = document.getElementById("rw-stage");
  const figureBox = document.getElementById("rw-figures");
  const numeral = document.getElementById("rw-numeral");
  const lookBox = document.getElementById("rw-look");
  const piecesBox = document.getElementById("rw-pieces");
  const ticksBox = document.getElementById("rw-ticks");

  if (!section) return;

  let order = LOOKS.map((_, i) => (i === n - 1 ? -1 : i));
  let still = [];
  let drag = 0;
  let dragging = false;
  let ready = false;
  let settled = false;
  let mobile = false;
  let hot = -1;
  let sizes = {};
  let queue = null;

  const figures = [];

  /* ── Build the figures ───────────────────────────────────────── */
  LOOKS.forEach((look, i) => {
    const fig = document.createElement("div");
    fig.className = "rw-figure";
    fig.style.setProperty("--i", i);
    fig.setAttribute("aria-hidden", "true");

    const lean = document.createElement("div");
    lean.className = "rw-lean";
    const shadow = document.createElement("span");
    shadow.className = "rw-shadow";
    const body = document.createElement("div");
    body.className = "rw-body";

    const refl = document.createElement("img");
    refl.className = "rw-refl";
    refl.src = look.model;
    refl.alt = "";
    refl.draggable = false;

    const img = document.createElement("img");
    img.className = "rw-img";
    img.src = look.model;
    img.alt = "";
    img.draggable = false;

    body.append(refl, img);
    lean.append(shadow, body);
    fig.append(lean);

    fig.addEventListener("click", () => {
      if (order[i] >= 1 && order[i] <= 3 && !dragging) step(order[i]);
    });

    figureBox.append(fig);
    figures.push(fig);

    const b = document.createElement("b");
    b.textContent = pad(i + 1);
    numeral.append(b);
  });

  const numeralTrack = document.createElement("span");
  numeralTrack.style.setProperty("--n", 0);
  while (numeral.firstChild) numeralTrack.append(numeral.firstChild);
  numeral.append(numeralTrack);

  /* ── Ticks ───────────────────────────────────────────────────── */
  LOOKS.forEach((look, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.setAttribute("role", "tab");
    b.setAttribute("aria-selected", String(i === 0));
    b.setAttribute("aria-label", `Look ${i + 1}, ${look.name}`);
    if (i === 0) b.className = "is-on";
    const bar = document.createElement("i");
    b.append(bar);
    b.addEventListener("click", () => {
      const d = (i - current() + n) % n;
      walk(d > n / 2 ? d - n : d);
    });
    ticksBox.append(b);
  });

  const current = () => Math.max(0, order.findIndex((v) => v === 0));
  const currentLook = () => LOOKS[current()];

  /* ── Stepping ────────────────────────────────────────────────── */
  const move = (dir) => {
    hot = -1;
    const wrapped = [];
    const bumped = order.map((v, i) => {
      if (v >= n - 1) { wrapped.push(i); return v - n; }
      return v;
    });
    const staged = bumped.map((v, i) => {
      if (v - dir < -1) { if (!wrapped.includes(i)) wrapped.push(i); return n - 1; }
      return v;
    });
    const next = bumped.map((v) => (v - dir < -1 ? v - dir + n : v - dir));

    if (wrapped.length) {
      still = wrapped;
      order = staged;
      paint();
      requestAnimationFrame(() => requestAnimationFrame(() => {
        still = [];
        order = next;
        paint();
      }));
    } else {
      order = next;
      paint();
    }
  };

  /* Several steps queue up 380ms apart, as the reference does */
  const walk = (delta) => {
    if (queue) clearTimeout(queue);
    const dir = delta > 0 ? 1 : -1;
    let left = Math.abs(delta);
    const run = () => {
      if (!left) return;
      move(dir);
      left -= 1;
      if (left) queue = setTimeout(run, 380);
    };
    run();
  };

  /* ── Paint one frame ─────────────────────────────────────────── */
  const depthMap = () => (mobile ? DEPTH_MOBILE : DEPTH_DESKTOP);

  const paint = () => {
    const map = depthMap();
    const front = Math.max(0, order.findIndex((v) => v === 0));

    LOOKS.forEach((look, i) => {
      const d = wrap(order[i] - drag);
      const clamped = Math.max(-1, Math.min(4, ready ? d : Math.min(4, d + 1.6)));
      const lo = Math.floor(clamped);
      const hi = Math.ceil(clamped);
      const t = clamped - lo;
      const a = map[lo] ?? map[4];
      const b = map[hi] ?? map[4];
      const [x, y, s, blur, o] = a.map((v, k) => v + (b[k] - v) * t);

      const fig = figures[i];
      const slot = order[i];
      const isFront = !dragging && (slot === 0 || slot === -1 && n === 1);
      const clickable = slot >= 1 && slot <= 3;

      fig.style.setProperty("--x", x.toFixed(3));
      fig.style.setProperty("--y", y.toFixed(3));
      fig.style.setProperty("--s", s.toFixed(4));
      fig.style.setProperty("--b", `${blur.toFixed(2)}px`);
      fig.style.setProperty("--o", (ready ? o : 0).toFixed(3));
      fig.style.setProperty("--d", Math.max(0, d).toFixed(2));
      fig.style.zIndex = drag < -0.5 ? 30 : Math.round(20 - 4 * drag);
      fig.style.pointerEvents = o < 0.3 ? "none" : "";
      fig.style.cursor = clickable ? "pointer" : "";
      fig.classList.toggle("is-front", isFront);
      fig.classList.toggle("is-still", still.includes(i));
      fig.setAttribute("aria-hidden", String(!isFront));

      const img = fig.querySelector(".rw-img");
      img.alt = isFront ? look.alt : "";
      img.draggable = false;

      if (isFront) paintSpots(fig, look);
      else fig.querySelectorAll(".rw-spot").forEach((s2) => s2.remove());
    });

    if (front >= 0) {
      numeralTrack.style.setProperty("--n", front);
      renderCaption(front);
    }

    ticksBox.querySelectorAll("button").forEach((b, i) => {
      b.classList.toggle("is-on", i === front);
      b.setAttribute("aria-selected", String(i === front));
    });
  };

  const paintSpots = (fig, look) => {
    const body = fig.querySelector(".rw-body");
    if (body.querySelector(".rw-spot")) return;
    look.pieces.forEach((piece, k) => {
      const spot = document.createElement("button");
      spot.type = "button";
      spot.className = `rw-spot${piece.spot[0] > 60 ? " rw-spot--left" : ""}`;
      spot.style.left = `${piece.spot[0]}%`;
      spot.style.top = `${piece.spot[1]}%`;
      spot.style.setProperty("--k", k);
      spot.setAttribute("aria-label", `${piece.title}, ${money(piece.price)}`);
      const dot = document.createElement("i");
      const tag = document.createElement("span");
      tag.className = "rw-tag";
      tag.textContent = `${piece.title} · ${money(piece.price)}`;
      spot.append(dot, tag);

      const setHot = (v) => { hot = v; syncHot(); };
      spot.addEventListener("pointerenter", () => setHot(k));
      spot.addEventListener("pointerleave", () => setHot(-1));
      spot.addEventListener("focus", () => setHot(k));
      spot.addEventListener("blur", () => setHot(-1));
      spot.addEventListener("click", (e) => { e.stopPropagation(); setHot(k); });
      body.append(spot);
    });
  };

  const syncHot = () => {
    figures.forEach((fig) => {
      fig.querySelectorAll(".rw-spot").forEach((spot, k) => {
        spot.classList.toggle("is-hot", k === hot);
      });
    });
    piecesBox.querySelectorAll(".rw-piece").forEach((li, k) => {
      li.classList.toggle("is-hot", k === hot);
    });
  };

  /* ── Caption + pieces ────────────────────────────────────────── */
  const variantOf = (piece) =>
    piece.variants.find((v) => v.id === sizes[piece.handle]) ??
    piece.variants.find((v) => v.available) ??
    piece.variants[0];

  const addPieces = (list, text) => {
    const entries = list
      .map((p) => ({ p, v: variantOf(p) }))
      .filter(({ v }) => v.available);
    window.Bag.add(entries, text);
  };

  let shownLook = -1;
  const renderCaption = (lookIndex) => {
    if (lookIndex === shownLook) return;
    shownLook = lookIndex;
    const look = LOOKS[lookIndex];
    const total = look.pieces.reduce((sum, p) => sum + p.price, 0);
    section.style.setProperty("--tone", look.tone);

    lookBox.innerHTML = "";
    const count = document.createElement("p");
    count.className = "rw-count";
    const c1 = document.createElement("span");
    c1.textContent = `Look ${pad(lookIndex + 1)}`;
    const c2 = document.createElement("span");
    c2.textContent = `/ ${pad(n)}`;
    count.append(c1, document.createTextNode(" "), c2);

    const name = document.createElement("h2");
    name.className = "rw-name";
    const nameSpan = document.createElement("span");
    nameSpan.textContent = look.name;
    name.append(nameSpan);

    const line = document.createElement("p");
    line.className = "rw-line";
    line.textContent = look.line;

    const addAll = document.createElement("button");
    addAll.type = "button";
    addAll.className = "rw-all";
    const a1 = document.createElement("span");
    a1.textContent = "Add the look";
    const a2 = document.createElement("span");
    a2.textContent = money(total);
    addAll.append(a1, a2);
    addAll.addEventListener("click", () => addPieces(look.pieces, `Look ${pad(lookIndex + 1)} added to your bag`));

    lookBox.append(count, name, line, addAll);

    piecesBox.innerHTML = "";
    piecesBox.setAttribute("aria-label", `Pieces in look ${lookIndex + 1}`);
    look.pieces.forEach((piece, k) => {
      const v = variantOf(piece);
      const li = document.createElement("li");
      li.className = "rw-piece";
      li.style.setProperty("--k", k);
      li.addEventListener("pointerenter", () => { hot = k; syncHot(); });
      li.addEventListener("pointerleave", () => { hot = -1; syncHot(); });

      const thumb = document.createElement("span");
      thumb.className = "rw-thumb";
      const timg = document.createElement("img");
      timg.src = piece.image;
      timg.alt = "";
      timg.draggable = false;
      thumb.append(timg);

      const info = document.createElement("div");
      info.className = "rw-info";
      const no = document.createElement("p");
      no.className = "rw-no";
      no.textContent = `${pad(lookIndex + 1)}.${k + 1}`;
      const h3 = document.createElement("h3");
      h3.textContent = piece.title;
      const price = document.createElement("p");
      price.className = "rw-price";
      const b = document.createElement("b");
      b.textContent = money(piece.price);
      price.append(b);
      if (piece.compareAt && piece.compareAt > piece.price) {
        const s = document.createElement("s");
        s.textContent = money(piece.compareAt);
        price.append(s);
      }

      const buy = document.createElement("div");
      buy.className = "rw-buy";
      if (piece.variants.length > 1) {
        const label = document.createElement("label");
        label.className = "rw-size";
        const sr = document.createElement("span");
        sr.className = "rw-sr";
        sr.textContent = `Size of ${piece.title}`;
        const select = document.createElement("select");
        for (const opt of piece.variants) {
          const o = document.createElement("option");
          o.value = String(opt.id);
          o.disabled = !opt.available;
          o.textContent = opt.title + (opt.available ? "" : " · sold out");
          if (opt.id === v.id) o.selected = true;
          select.append(o);
        }
        select.addEventListener("change", (e) => {
          sizes = { ...sizes, [piece.handle]: Number(e.target.value) };
        });
        label.append(sr, select);
        buy.append(label);
      } else {
        const one = document.createElement("span");
        one.className = "rw-one";
        one.textContent = piece.variants[0].title;
        buy.append(one);
      }

      const addBtn = document.createElement("button");
      addBtn.type = "button";
      addBtn.className = "rw-add";
      addBtn.setAttribute("aria-label", `Add ${piece.title} to bag`);
      addBtn.textContent = "+";
      addBtn.addEventListener("click", () => addPieces([piece], `${piece.title} added to your bag`));
      buy.append(addBtn);

      info.append(no, h3, price, buy);
      li.append(thumb, info);
      piecesBox.append(li);
    });

    syncHot();
  };

  /* ── Drag the runway ────────────────────────────────────────── */
  let press = null;

  stage.addEventListener("pointerdown", (e) => {
    if ((e.pointerType === "mouse" && e.button !== 0) || e.target.closest(".rw-spot")) return;
    press = { x: e.clientX, y: e.clientY, moved: false };
  });

  stage.addEventListener("pointermove", (e) => {
    if (!press) return;
    const dx = e.clientX - press.x;
    const dy = e.clientY - press.y;
    if (!press.moved) {
      if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(dy)) return;
      press.moved = true;
      dragging = true;
      section.classList.add("is-drag");
      hot = -1;
      stage.setPointerCapture?.(e.pointerId);
    }
    const span = (section.clientWidth || 1) * (mobile ? 0.42 : 0.2);
    drag = Math.max(-1.4, Math.min(1.4, -dx / span));
    paint();
  });

  const release = () => {
    if (!press) return;
    const wasDrag = press.moved;
    press = null;
    if (!wasDrag) return;
    const dir = Math.abs(drag) > 0.22 ? (drag > 0 ? 1 : -1) : 0;
    /* Two beats, as the reference does. First the fractional place the drag left
       the looks in, held without a transition; then the whole-step order they
       settle into, so a look that falls off the back comes round to the front. */
    const unwound = order.map((v) => wrap(v - drag));
    const settled = order
      .map((v) => (v >= n - 1 ? v - n : v))
      .map((v) => {
        const shifted = v - dir;
        return shifted < -1 ? shifted + n : shifted;
      });

    order = unwound;
    still = LOOKS.map((_, i) => i);
    drag = 0;
    dragging = false;
    section.classList.remove("is-drag");
    paint();

    requestAnimationFrame(() => requestAnimationFrame(() => {
      still = [];
      order = settled;
      paint();
    }));
  };

  window.addEventListener("pointerup", release);
  window.addEventListener("pointercancel", release);
  window.addEventListener("blur", () => { if (press) release(); });

  /* The whole figure leans with the pointer */
  section.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    const r = section.getBoundingClientRect();
    section.style.setProperty("--px", (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(3));
  });

  stage.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { e.preventDefault(); walk(1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); walk(-1); }
  });

  section.querySelectorAll(".rw-step [data-step]").forEach((b) => {
    b.addEventListener("click", () => walk(Number(b.dataset.step)));
  });

  /* ── Boot ────────────────────────────────────────────────────── */
  const media = window.matchMedia("(max-width: 820px)");
  const syncMedia = () => { mobile = media.matches; };
  syncMedia();
  media.addEventListener("change", syncMedia);

  requestAnimationFrame(() => requestAnimationFrame(() => {
    ready = true;
    section.classList.add("is-ready");
    paint();
  }));

  setTimeout(() => {
    settled = true;
    section.classList.add("is-settled");
  }, 2300);

  paint();
})();
