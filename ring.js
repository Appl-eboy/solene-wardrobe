/* Solène — 3 · The ring
   Eight looks seen from above stand on an ellipse. Drag it to turn, use the
   arrows, or open one look to read it in depth and buy its pieces. */

(() => {
  const { RING, PIECES, money, pad } = window.SOLENE;
  const looks = RING.looks;
  const n = looks.length;
  const step = (2 * Math.PI) / n;

  const section = document.getElementById("ring");
  const stage = document.getElementById("rg-stage");
  const figureBox = document.getElementById("rg-figures");
  const nearBox = document.getElementById("rg-near");
  const panel = document.getElementById("rg-panel");

  if (!section) return;

  let front = 0;
  let open = -1;
  let sizes = {};
  let hot = -1;

  const state = {
    rot: 0,
    vel: 0,
    target: null,
    touched: false,
    seen: false,
    down: false,
    moved: 0,
    x: 0,
    raf: 0,
    front: 0,
  };

  const figures = [];
  const images = [];

  /* ── Build the figures ───────────────────────────────────────── */
  looks.forEach((look, i) => {
    const fig = document.createElement("div");
    fig.className = `rg-figure${i === 0 ? " is-front" : ""}`;
    fig.style.setProperty("--i", i);
    const shadow = document.createElement("span");
    shadow.className = "rg-shadow";
    const img = document.createElement("img");
    img.src = look.model;
    img.alt = i === 0 ? look.alt : "";
    img.draggable = false;
    fig.append(shadow, img);
    fig.addEventListener("click", () => {
      if (open < 0 && state.moved < 6) openLook(i);
    });
    figureBox.append(fig);
    figures.push(fig);
    images.push(img);
  });

  /* ── Layout: the ellipse ─────────────────────────────────────── */
  const layout = () => {
    if (!section) return;
    const w = section.clientWidth;
    const h = section.clientHeight;
    const narrow = w < 820;
    const rx = w * (narrow ? 0.39 : 0.29);
    const ry = h * (narrow ? 0.17 : 0.26);
    const cx = w / 2;
    const cy = h * (narrow ? 0.46 : 0.55);

    section.style.setProperty("--rx", `${rx}px`);
    section.style.setProperty("--ry", `${ry}px`);
    section.style.setProperty("--cx", `${cx}px`);
    section.style.setProperty("--cy", `${cy}px`);

    let best = -2;
    let frontIndex = 0;

    for (let i = 0; i < n; i += 1) {
      const fig = figures[i];
      if (!fig) continue;
      const angle = state.rot + i * step;
      const cos = Math.cos(angle);
      const frontness = (cos + 1) / 2;
      fig.style.setProperty("--tx", `${(cx + Math.sin(angle) * rx).toFixed(1)}px`);
      fig.style.setProperty("--ty", `${(cy + cos * ry).toFixed(1)}px`);
      fig.style.setProperty("--sc", (0.76 + 0.24 * frontness).toFixed(3));
      fig.style.setProperty("--bl", `${((1 - frontness) * 1.2).toFixed(2)}px`);
      fig.style.zIndex = String(cos > 0 ? 60 + Math.round(30 * cos) : 10 + Math.round((cos + 1) * 20));
      if (cos > best) { best = cos; frontIndex = i; }
    }

    if (frontIndex !== state.front) {
      state.front = frontIndex;
      front = frontIndex;
      renderNear();
      figures.forEach((fig, i) => fig.classList.toggle("is-front", i === frontIndex));
      images.forEach((img, i) => { img.alt = i === frontIndex ? looks[i].alt : ""; });
    }
  };

  /* ── The frame loop ──────────────────────────────────────────── */
  const frame = () => {
    state.raf = 0;
    if (!open) {
      if (state.target !== null) {
        const diff = state.target - state.rot;
        state.rot += 0.1 * diff;
        if (Math.abs(diff) < 0.001) {
          state.rot = state.target;
          state.target = null;
        }
      } else if (!state.down) {
        state.rot += state.vel;
        state.vel *= 0.94;
      }
      layout();
      if ((state.target !== null || state.down || Math.abs(state.vel) > 0.0002) && state.seen) {
        state.raf = requestAnimationFrame(frame);
      }
    }
  };

  const wake = () => {
    if (!state.raf) state.raf = requestAnimationFrame(frame);
  };

  const turnTo = (index) => {
    state.touched = true;
    state.vel = 0;
    let delta = (-index * step - state.rot) % (2 * Math.PI);
    if (delta > Math.PI) delta -= 2 * Math.PI;
    if (delta < -Math.PI) delta += 2 * Math.PI;
    state.target = state.rot + delta;
    wake();
  };

  /* ── Opening a look ──────────────────────────────────────────── */
  const openLook = (index) => {
    turnTo(index);
    hot = -1;
    setTimeout(() => {
      open = index;
      renderPanel();
      section.classList.add("is-open");
      figures.forEach((fig, i) => {
        fig.classList.toggle("is-open", i === index);
        fig.classList.toggle("was-open", i === index);
      });
      paintSpots(index);
    }, 420);
  };

  const close = () => {
    open = -1;
    setTimeout(() => {
      section.classList.remove("is-open");
      figures.forEach((fig) => fig.classList.remove("is-open"));
      panel.setAttribute("aria-hidden", "true");
      panel.inert = true;
      document.querySelectorAll(".rg-spot").forEach((el) => el.remove());
      renderNear();
      wake();
    }, 900);
  };

  /* ── Spots on the open look ──────────────────────────────────── */
  const paintSpots = (index) => {
    const fig = figures[index];
    if (!fig) return;
    const look = looks[index];
    look.pieces.forEach((handle, k) => {
      const piece = PIECES[handle];
      const pos = look.spots[k];
      if (!piece || !pos) return;
      const wrapEl = document.createElement("span");
      wrapEl.className = "rg-spot";
      wrapEl.style.left = `${pos[0]}%`;
      wrapEl.style.top = `${pos[1]}%`;

      const spot = document.createElement("button");
      spot.type = "button";
      spot.className = `rw-spot${hot === k ? " is-hot" : ""}${pos[0] > 55 ? " rw-spot--left" : ""}`;
      spot.style.setProperty("--k", k);
      spot.setAttribute("aria-label", `${piece.title}, ${money(piece.price)}`);
      const dot = document.createElement("i");
      const tag = document.createElement("span");
      tag.className = "rw-tag";
      tag.textContent = `${piece.title} · ${money(piece.price)}`;
      spot.append(dot, tag);
      spot.addEventListener("pointerenter", () => setHot(k));
      spot.addEventListener("pointerleave", () => setHot(-1));
      spot.addEventListener("focus", () => setHot(k));
      spot.addEventListener("blur", () => setHot(-1));
      spot.addEventListener("click", (e) => { e.stopPropagation(); setHot(k); });
      wrapEl.append(spot);
      fig.append(wrapEl);
    });
  };

  const setHot = (k) => {
    hot = k;
    figures.forEach((fig) => {
      fig.querySelectorAll(".rw-spot").forEach((spot, i) => spot.classList.toggle("is-hot", i === k));
    });
    panel.querySelectorAll(".rg-pieces li").forEach((li, i) => li.classList.toggle("is-hot", i === k));
  };

  /* ── The caption under the ring ──────────────────────────────── */
  const renderNear = () => {
    const look = looks[front];
    nearBox.innerHTML = "";
    const count = document.createElement("p");
    count.className = "rg-count";
    const c1 = document.createElement("span");
    c1.textContent = pad(front + 1);
    const c2 = document.createElement("span");
    c2.textContent = `/ ${pad(n)}`;
    count.append(c1, document.createTextNode(" "), c2);

    const name = document.createElement("h3");
    name.className = "rg-name";
    const nameSpan = document.createElement("span");
    nameSpan.textContent = look.name;
    name.append(nameSpan);

    const view = document.createElement("button");
    view.type = "button";
    view.className = "rg-view";
    view.innerHTML = `<span>View the look</span><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M4 12h15M13 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="1.4"></path></svg>`;
    view.addEventListener("click", () => openLook(front));

    nearBox.append(count, name, view);
  };

  /* ── The panel ───────────────────────────────────────────────── */
  const variantOf = (piece) =>
    piece.variants.find((v) => v.id === sizes[piece.handle]) ??
    piece.variants.find((v) => v.available) ??
    piece.variants[0];

  const addPieces = (list, text) => {
    const entries = list.map((p) => ({ p, v: variantOf(p) })).filter(({ v }) => v.available);
    window.Bag.add(entries, text);
  };

  const renderPanel = () => {
    const look = looks[open];
    const list = look.pieces.map((h) => PIECES[h]).filter(Boolean);
    const total = list.reduce((sum, p) => sum + p.price, 0);

    panel.innerHTML = "";
    const inner = document.createElement("div");
    inner.className = "rg-panel-in";

    const count = document.createElement("p");
    count.className = "rg-count";
    const c1 = document.createElement("span");
    c1.textContent = `Look ${pad(open + 1)}`;
    const c2 = document.createElement("span");
    c2.textContent = `/ ${pad(n)}`;
    count.append(c1, document.createTextNode(" "), c2);

    const big = document.createElement("h3");
    big.className = "rg-big";
    const bigSpan = document.createElement("span");
    bigSpan.textContent = look.name;
    big.append(bigSpan);

    const line = document.createElement("p");
    line.className = "rg-line";
    line.textContent = look.line;

    const ul = document.createElement("ul");
    ul.className = "rg-pieces";
    ul.setAttribute("role", "list");
    list.forEach((piece, k) => {
      const v = variantOf(piece);
      const li = document.createElement("li");
      li.style.setProperty("--k", k);
      li.addEventListener("pointerenter", () => setHot(k));
      li.addEventListener("pointerleave", () => setHot(-1));

      const thumb = document.createElement("span");
      thumb.className = "rg-thumb";
      const timg = document.createElement("img");
      timg.src = piece.image;
      timg.alt = "";
      timg.draggable = false;
      thumb.append(timg);

      const what = document.createElement("span");
      what.className = "rg-what";
      const b = document.createElement("b");
      b.textContent = piece.title;
      const price = document.createElement("span");
      price.textContent = money(piece.price);
      if (piece.compareAt && piece.compareAt > piece.price) {
        const s = document.createElement("s");
        s.textContent = money(piece.compareAt);
        price.append(s);
      }
      what.append(b, price);

      li.append(thumb, what);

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
        li.append(label);
      } else {
        const one = document.createElement("span");
        one.className = "rw-one";
        one.textContent = piece.variants[0].title;
        li.append(one);
      }

      const addBtn = document.createElement("button");
      addBtn.type = "button";
      addBtn.className = "rw-add";
      addBtn.setAttribute("aria-label", `Add ${piece.title} to bag`);
      addBtn.textContent = "+";
      addBtn.addEventListener("click", () => addPieces([piece], `${piece.title} added to your bag`));
      li.append(addBtn);

      ul.append(li);
    });

    const addAll = document.createElement("button");
    addAll.type = "button";
    addAll.className = "rw-all rg-all";
    const a1 = document.createElement("span");
    a1.textContent = "Add the look";
    const a2 = document.createElement("span");
    a2.textContent = money(total);
    addAll.append(a1, a2);
    addAll.addEventListener("click", () => addPieces(list, `${look.name} added to your bag`));

    inner.append(count, big, line, ul, addAll);

    const back = document.createElement("button");
    back.type = "button";
    back.className = "rg-close";
    back.innerHTML = `<span>Back to the ring</span><svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" fill="none" stroke="currentColor" stroke-width="1.4"></path></svg>`;
    back.addEventListener("click", close);

    panel.append(inner, back);
    panel.setAttribute("aria-hidden", "false");
    panel.inert = false;
  };

  /* ── Drag to turn ────────────────────────────────────────────── */
  stage.addEventListener("pointerdown", (e) => {
    if (open >= 0 || (e.pointerType === "mouse" && e.button !== 0)) return;
    state.down = true;
    state.moved = 0;
    state.x = e.clientX;
    state.vel = 0;
    state.target = null;
  });

  section.addEventListener("pointermove", (e) => {
    if (!state.down || !section) return;
    const dx = e.clientX - state.x;
    state.x = e.clientX;
    state.moved += Math.abs(dx);
    if (state.moved > 6) {
      state.touched = true;
      section.setAttribute("data-drag", "");
    }
    state.rot += (dx / section.clientWidth) * 3.2;
    wake();
  });

  const release = () => {
    if (!state.down) return;
    state.down = false;
    state.vel = 0;
    section.removeAttribute("data-drag");
  };

  window.addEventListener("pointerup", release);
  window.addEventListener("pointercancel", release);
  window.addEventListener("blur", release);

  stage.addEventListener("keydown", (e) => {
    if (open >= 0) return;
    if (e.key === "ArrowRight") { e.preventDefault(); turnTo((front + 1) % n); }
    if (e.key === "ArrowLeft") { e.preventDefault(); turnTo((front - 1 + n) % n); }
    if (e.key === "Enter") { e.preventDefault(); openLook(front); }
  });

  section.querySelectorAll("[data-turn]").forEach((b) => {
    b.addEventListener("click", () => {
      const d = Number(b.dataset.turn);
      turnTo(((front + d) % n + n) % n);
    });
  });

  document.addEventListener("keydown", (e) => {
    if (open >= 0 && e.key === "Escape") close();
  });

  /* ── Boot ────────────────────────────────────────────────────── */
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) state.touched = true;

  layout();
  renderNear();

  const observer = new IntersectionObserver((entries) => {
    state.seen = entries[0].isIntersecting;
    if (state.seen) {
      section.setAttribute("data-in", "");
      wake();
    }
  }, { threshold: 0.25 });
  observer.observe(section);

  const resizer = new ResizeObserver(() => layout());
  resizer.observe(section);

  /* A slow drift so the ring is never quite still */
  setInterval(() => {
    if (open < 0 && state.seen && state.target === null && !state.down) {
      state.rot += 0.0016;
      wake();
    }
  }, 60);
})();
