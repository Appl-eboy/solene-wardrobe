/* Solène — 1 · The wardrobe
   Ten cards (the five looks twice) turn on a leaning oval. Choosing one swings
   it to the front, its pieces fly off the card to where they are worn, and the
   model changes into it while the page takes the look's colour. */

(() => {
  const { LOOKS, money, pad } = window.SOLENE;
  const n = LOOKS.length;
  const total = 2 * n;
  const step = (2 * Math.PI) / total;

  const section = document.getElementById("wd");
  const orbit = document.getElementById("wd-orbit");
  const modelBox = document.getElementById("wd-model");
  const flyBox = document.getElementById("wd-fly");
  const loadEl = document.getElementById("wd-load");
  const infoBox = document.getElementById("wd-info");
  const wearingBox = document.getElementById("wd-wearing");

  if (!section) return;

  const cards = [];
  const models = [];

  const state = {
    rot: 0,
    target: 0,
    spread: 0.3,
    open: false,
    raf: 0,
    worn: 0,
    still: false,
    seen: false,
    hover: false,
    pending: -1,
    rest: 0,
    timers: [],
  };

  let active = 0;
  let front = 0;
  let loaded = 0;
  let ready = false;
  let flyKey = 0;

  /* ── Build the cards ─────────────────────────────────────────── */
  for (let i = 0; i < total; i += 1) {
    const look = LOOKS[i % n];
    const card = document.createElement("button");
    card.type = "button";
    card.className = "wd-card";
    card.setAttribute("aria-label", `Wear ${look.name}`);

    const set = document.createElement("span");
    set.className = "wd-set";
    for (const piece of look.pieces) {
      const img = document.createElement("img");
      img.src = piece.image;
      img.alt = "";
      img.draggable = false;
      set.append(img);
    }

    const label = document.createElement("span");
    label.className = "wd-label";
    label.textContent = look.name;

    card.append(set, label);
    card.addEventListener("pointerenter", (e) => {
      if (e.pointerType === "mouse") state.hover = true;
    });
    card.addEventListener("pointerleave", () => { state.hover = false; });
    card.addEventListener("click", () => turnTo(i));
    orbit.append(card);
    cards.push(card);
  }

  /* ── Build the model stack ───────────────────────────────────── */
  const shadow = document.createElement("span");
  shadow.className = "wd-shadow";
  modelBox.append(shadow);
  LOOKS.forEach((look, i) => {
    const img = document.createElement("img");
    img.src = look.model;
    img.alt = "";
    img.draggable = false;
    if (i === 0) img.className = "is-on";
    modelBox.append(img);
    models.push(img);
  });

  /* ── Layout: where each card sits on the oval ────────────────── */
  const layout = () => {
    if (!section) return undefined;
    const w = section.clientWidth;
    const h = section.clientHeight;
    const narrow = w < 820;
    const radiusX = w * (narrow ? 0.36 : 0.27) * state.spread;
    const radiusY = h * (narrow ? 0.1 : 0.14) * state.spread;
    const lean = (Math.PI / 180) * (narrow ? -10 : -14);
    const cos = Math.cos(lean);
    const sin = Math.sin(lean);
    const lift = (1 - state.spread) * h * (narrow ? 0.1 : 0.16);

    let best = -2;
    let frontIndex = 0;

    for (let i = 0; i < total; i += 1) {
      const card = cards[i];
      if (!card) continue;
      const angle = i * step - state.rot;
      const depth = Math.cos(angle);
      const frontness = (depth + 1) / 2;
      const x = Math.sin(angle) * radiusX;
      const y = depth * radiusY;

      card.style.setProperty("--x", `${(x * cos - y * sin).toFixed(1)}px`);
      card.style.setProperty("--y", `${(y * cos + x * sin - lift).toFixed(1)}px`);
      card.style.setProperty("--s", ((0.62 + 0.42 * frontness) * (0.45 + 0.55 * (state.spread - 0.3) / 0.7)).toFixed(3));
      card.style.setProperty("--o", (0.55 + 0.45 * frontness).toFixed(2));
      card.style.zIndex = String(depth > 0.12 ? 40 + Math.round(10 * depth) : 5 + Math.round(10 * frontness));

      if (depth > best) { best = depth; frontIndex = i; }
    }
    return frontIndex;
  };

  /* ── The flying pieces ───────────────────────────────────────── */
  const give = (index) => {
    const idx = index;
    const lookIndex = idx % n;
    const card = cards[idx];
    const model = models[lookIndex];
    if (!section || !card || !model || lookIndex === state.worn) return;
    state.worn = lookIndex;
    if (state.still) { setActive(lookIndex); return; }

    const box = section.getBoundingClientRect();
    const target = model.getBoundingClientRect();
    const setImages = [...card.querySelectorAll(".wd-set img")];

    const flights = LOOKS[lookIndex].pieces.map((piece, k) => {
      const source = setImages[k] ?? card;
      const r = source.getBoundingClientRect();
      const x = r.left + r.width / 2 - box.left;
      const y = r.top + r.height / 2 - box.top;
      flyKey += 1;
      return {
        key: `${lookIndex}-${k}-${flyKey}`,
        src: piece.image,
        x,
        y,
        w: r.width,
        dx: target.left + (target.width * piece.spot[0]) / 100 - box.left - x,
        dy: target.top + (target.height * piece.spot[1]) / 100 - box.top - y,
        k,
      };
    });

    paintFly(flights);
    card.classList.add("is-giving");
    state.timers.push(setTimeout(() => setActive(lookIndex), 620));
    state.timers.push(setTimeout(() => {
      flyBox.innerHTML = "";
      card.classList.remove("is-giving");
    }, 1500));
  };

  const paintFly = (flights) => {
    flyBox.innerHTML = "";
    for (const f of flights) {
      const img = document.createElement("img");
      img.src = f.src;
      img.alt = "";
      img.style.left = `${f.x}px`;
      img.style.top = `${f.y}px`;
      img.style.width = `${f.w}px`;
      img.style.setProperty("--dx", `${f.dx.toFixed(1)}px`);
      img.style.setProperty("--dy", `${f.dy.toFixed(1)}px`);
      img.style.setProperty("--k", f.k);
      flyBox.append(img);
    }
  };

  /* ── The tick loop ───────────────────────────────────────────── */
  const tick = () => {
    state.raf = 0;
    let moving = false;

    if (state.open && state.spread < 1) {
      state.spread = Math.min(1, state.spread + (1 - state.spread) * 0.07 + 0.002);
      moving = true;
    }
    if (!state.open) {
      state.rot += 0.012;
      state.target = state.rot;
      moving = true;
    }

    if (state.open && state.pending >= 0) {
      const diff = state.target - state.rot;
      if (Math.abs(diff) > 0.004) {
        state.rot += 0.085 * diff;
      } else {
        state.rot = state.target;
        give(state.pending);
        state.pending = -1;
        state.rest = performance.now() + 1700;
      }
      moving = true;
    } else if (state.open && !state.still) {
      if (!state.hover && performance.now() > state.rest) state.rot += 0.0022;
      state.target = state.rot;
      moving = true;
    }

    const next = layout();
    if (next !== undefined && next !== front) { front = next; }

    if (moving && state.seen) state.raf = requestAnimationFrame(tick);
  };

  const wake = () => {
    if (!state.raf) state.raf = requestAnimationFrame(tick);
  };

  /* ── Turning to a look ───────────────────────────────────────── */
  const turnTo = (index) => {
    if (!state.open) return;
    let delta = (index * step - state.rot) % (2 * Math.PI);
    if (delta > Math.PI) delta -= 2 * Math.PI;
    if (delta < -Math.PI) delta += 2 * Math.PI;
    state.target = state.rot + delta;
    state.pending = index;
    wake();
  };

  /* index +1 walks forward, wrapping through the nearest copy of a look */
  const relTurn = (dir) => {
    const want = ((state.worn + dir) % n + n) % n;
    const off = (i) => Math.abs((((i * step - state.rot) % (2 * Math.PI) + 3 * Math.PI) % (2 * Math.PI)) - Math.PI);
    turnTo(off(want) <= off(want + n) ? want : want + n);
  };

  /* ── Render the caption, pieces and Now wearing ─────────────── */
  const setActive = (lookIndex) => {
    active = lookIndex;
    const look = LOOKS[lookIndex];
    section.style.setProperty("--tone", look.tone);

    const price = look.pieces.reduce((sum, p) => sum + p.price, 0);

    infoBox.innerHTML = "";
    const count = document.createElement("p");
    count.className = "wd-count";
    const c1 = document.createElement("span");
    c1.textContent = pad(lookIndex + 1);
    const c2 = document.createElement("span");
    c2.textContent = `/ ${pad(n)} · ${window.SOLENE.WARDROBE.season}`;
    count.append(c1, document.createTextNode(" "), c2);

    const name = document.createElement("h3");
    name.className = "wd-name";
    const nameSpan = document.createElement("span");
    nameSpan.textContent = `The ${look.name} set`;
    name.append(nameSpan);

    const line = document.createElement("p");
    line.className = "wd-line";
    line.textContent = look.line;

    const priceEl = document.createElement("p");
    priceEl.className = "wd-price";
    priceEl.append(document.createTextNode(`${money(price)} `));
    const piecesSpan = document.createElement("span");
    piecesSpan.textContent = `${look.pieces.length} pieces`;
    priceEl.append(piecesSpan);

    const actions = document.createElement("div");
    actions.className = "wd-actions";
    const addBtn = document.createElement("button");
    addBtn.type = "button";
    addBtn.className = "rw-all wd-add";
    const addSpan = document.createElement("span");
    addSpan.textContent = "Add to bag";
    addBtn.append(addSpan);
    addBtn.addEventListener("click", () => {
      const entries = look.pieces
        .map((p) => ({ p, v: p.variants.find((v) => v.available) ?? p.variants[0] }))
        .filter(({ v }) => v.available);
      window.Bag.add(entries, `${look.name} added to your bag`);
    });

    const nextBtn = document.createElement("button");
    nextBtn.type = "button";
    nextBtn.className = "wd-next";
    nextBtn.innerHTML = `<span>Next</span><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M4 12h15M13 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="1.4"></path></svg>`;
    nextBtn.addEventListener("click", () => relTurn(1));

    actions.append(addBtn, nextBtn);
    infoBox.append(count, name, line, priceEl, actions);

    wearingBox.innerHTML = "";
    const top = document.createElement("p");
    top.className = "wd-wearing-top";
    top.textContent = "Now wearing";
    const list = document.createElement("ul");
    list.setAttribute("role", "list");
    for (const p of look.pieces) {
      const li = document.createElement("li");
      const a = document.createElement("span");
      a.textContent = p.title;
      const b = document.createElement("span");
      b.textContent = money(p.price);
      li.append(a, b);
      list.append(li);
    }
    wearingBox.append(top, list);

    cards.forEach((card, i) => card.classList.toggle("is-on", i % n === lookIndex));
    models.forEach((img, i) => img.classList.toggle("is-on", i === lookIndex));
  };

  /* ── Boot ────────────────────────────────────────────────────── */
  state.still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  setActive(0);
  front = layout() ?? 0;

  const observer = new IntersectionObserver((entries) => {
    state.seen = entries[0].isIntersecting;
    if (!state.seen) return;
    if (!ready) {
      ready = true;
      if (state.still) {
        state.spread = 1;
        loadEl.textContent = pad(100);
        state.open = true;
        state.target = state.rot;
        section.classList.add("is-ready");
        wake();
        return;
      }
      wake();
      const start = performance.now();
      let frame = 0;
      const ease = (now) => {
        const t = Math.min(1, (now - start) / 1400);
        loaded = Math.round((1 - Math.pow(1 - t, 2)) * 100);
        loadEl.textContent = pad(loaded);
        if (t < 1) frame = requestAnimationFrame(ease);
        else {
          state.open = true;
          state.target = state.rot;
          section.classList.add("is-ready");
          wake();
        }
      };
      state.timers.push(0);
      frame = requestAnimationFrame(ease);
      return;
    }
    wake();
  }, { threshold: 0.35 });
  observer.observe(section);

  const resizer = new ResizeObserver(() => layout());
  resizer.observe(section);

  /* ── Keyboard ────────────────────────────────────────────────── */
  section.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { e.preventDefault(); relTurn(1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); relTurn(-1); }
  });

  /* ── Swipe on touch ──────────────────────────────────────────── */
  let swipe = null;
  section.addEventListener("pointerdown", (e) => { swipe = { x: e.clientX, y: e.clientY }; });
  section.addEventListener("pointerup", (e) => {
    const start = swipe;
    swipe = null;
    if (!start || e.pointerType === "mouse") return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (Math.abs(dx) > 50 && Math.abs(dx) > 1.2 * Math.abs(dy)) relTurn(dx < 0 ? 1 : -1);
  });
})();
