window.PICS = (() => {
  const url = u => u, ready = Promise.resolve();

  const near = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target;
    near.unobserve(el);
    if (el.dataset.src) el.src = url(el.dataset.src);
    else if (el.dataset.bg) {
      const u = el.dataset.bg, small = url(u), test = new Image();
      const put = src => { el.style.backgroundImage = `url("${src}")`; };
      test.onload = () => put(small);
      test.onerror = () => put(u);
      test.src = small;
    }
  }), { rootMargin: "500px" });

  const watch = root => {
    if (root.matches?.("img[data-src]:not([src]),[data-bg]")) near.observe(root);
    root.querySelectorAll?.("img[data-src]:not([src]),[data-bg]").forEach(el => near.observe(el));
  };
  new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(watch))).observe(document.documentElement, { childList: true, subtree: true });

  const fail = img => {
    const u = img.dataset.src;
    if (!u || img.getAttribute("src") === u) return false;
    img.setAttribute("src", u);
    return true;
  };
  addEventListener("error", e => { if (e.target.tagName === "IMG" && !e.target.hasAttribute("onerror")) fail(e.target); }, true);
  return { url, ready, fail };
})();
