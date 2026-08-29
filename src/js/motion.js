let observer;

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function targets(root) {
  const list = [];
  if (root instanceof Element && root.matches("[data-reveal]")) list.push(root);
  if (root.querySelectorAll) list.push(...root.querySelectorAll("[data-reveal]"));
  return list;
}

export function observeReveal(root = document) {
  if (prefersReducedMotion() || !observer) return;
  for (const el of targets(root)) {
    if (el.dataset.revealed) continue;
    el.dataset.revealed = "1";
    const below = el.getBoundingClientRect().top > window.innerHeight * 0.88;
    if (below) {
      el.classList.add("will-reveal");
      observer.observe(el);
    } else {
      el.classList.add("is-in");
    }
  }
}

export function initMotion() {
  if (prefersReducedMotion()) {
    document.documentElement.classList.add("motion-reduce");
    return;
  }

  observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("is-in");
        observer.unobserve(entry.target);
      }
    },
    { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
  );

  document.documentElement.classList.add("motion-ready");
  observeReveal(document);
}
