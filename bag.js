/* Solène — the bag
   One store shared by the three sections: it counts what is in the bag and
   raises the toast that confirms an add. */

(() => {
  const items = [];
  let toastTimer = null;
  let onChange = null;

  const toastEl = () => document.querySelector(".rw-toast");

  const count = () => items.reduce((n, item) => n + item.qty, 0);

  const render = () => {
    const el = toastEl();
    if (el && el.firstChild) {
      const link = el.querySelector("a");
      if (link) link.textContent = `View bag (${count()})`;
    }
    const bagLabel = document.querySelector(".rw-bag");
    if (bagLabel) {
      bagLabel.setAttribute("aria-label", `Bag, ${count()} items`);
      const badge = bagLabel.querySelector("span");
      if (badge) badge.textContent = count();
    }
    if (onChange) onChange(count());
  };

  const showToast = (text) => {
    const el = toastEl();
    if (!el) return;
    el.innerHTML = "";
    const p = document.createElement("p");
    const span = document.createElement("span");
    span.textContent = text;
    const a = document.createElement("a");
    a.href = "#";
    a.textContent = `View bag (${count()})`;
    p.append(span, a);
    el.append(p);
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.innerHTML = ""; }, 3200);
  };

  /* entries: [{ p: piece, v: variant }] */
  const add = (entries, text) => {
    for (const { p, v } of entries) {
      const found = items.find((item) => item.id === v.id);
      if (found) found.qty += 1;
      else items.push({ id: v.id, title: p.title, size: v.title, qty: 1 });
    }
    render();
    showToast(text);
  };

  window.Bag = {
    add,
    count,
    subscribe(fn) { onChange = fn; },
  };

  document.addEventListener("DOMContentLoaded", render);
})();
