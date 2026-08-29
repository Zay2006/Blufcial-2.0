import { bindCart } from "./cart.js";
import { footerHTML, headerHTML } from "../chrome.js";
import { initMotion } from "./motion.js";

function currentPath() {
  const path = window.location.pathname.replace(/\/+$/, "") || "/";
  if (path === "/index.html") return "/";
  if (path.endsWith(".html")) return path.replace(/\.html$/, "");
  return path;
}

export function initChrome() {
  const headerMount = document.querySelector("[data-header]");
  const footerMount = document.querySelector("[data-footer]");
  if (headerMount) headerMount.outerHTML = headerHTML(currentPath());
  if (footerMount) footerMount.outerHTML = footerHTML();

  const path = currentPath();
  document.querySelectorAll(".nav a").forEach((link) => {
    if (link.getAttribute("href") === path) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });

  const year = document.querySelector("[data-year]");
  if (year) year.textContent = String(new Date().getFullYear());

  const toggle = document.querySelector(".menu-toggle");
  toggle?.addEventListener("click", () => {
    const open = document.body.classList.toggle("nav-open");
    toggle.setAttribute("aria-expanded", String(open));
  });

  bindCart();
  initMotion();
}

export function initMarquee() {
  const track = document.querySelector("[data-marquee]");
  if (!track) return;
  const phrase =
    '<span>★ <b>It’s not Official unless it’s Bluficial</b></span><span>Royal blue &amp; pure white</span><span>Licensed vendor</span><span>24–48 hour art turnaround</span><span>400 DPI production-ready files</span>';
  track.innerHTML = `${phrase}${phrase}${phrase}${phrase}`;
}
