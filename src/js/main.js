import { bindCart } from "./cart.js";

const pages = [
  ["Home", "/"],
  ["Shop", "/shop"],
  ["About", "/about"],
  ["Contact", "/contact"],
];

function currentPath() {
  const path = window.location.pathname.replace(/\/+$/, "") || "/";
  if (path === "/index.html") return "/";
  if (path.endsWith(".html")) return path.replace(/\.html$/, "");
  return path;
}

export function renderHeader(active) {
  const file = active || currentPath();
  return `
    <a class="skip-link" href="#main">Skip to content</a>
    <header class="site-header">
      <div class="header-inner">
        <a class="brand" href="/" aria-label="Bluficial home">
          <img src="/images/logo-mark.webp" alt="" width="42" height="42" />
          <div class="brand-name">Blu<span>ficial</span></div>
        </a>
        <nav class="nav" aria-label="Primary">
          ${pages
            .map(
              ([label, href]) =>
                `<a href="${href}" ${file === href ? 'aria-current="page"' : ""}>${label}</a>`
            )
            .join("")}
        </nav>
        <div class="header-cta">
          <button class="cart-toggle" type="button" data-cart-open aria-label="Open cart" aria-expanded="false">
            Cart
            <span class="cart-badge" data-cart-count hidden>0</span>
          </button>
          <a class="btn btn-primary" href="/shop">Shop the drop</a>
          <button class="menu-toggle" type="button" aria-label="Open menu" aria-expanded="false">
            <span></span>
          </button>
        </div>
      </div>
    </header>
    <div class="cart-drawer" data-cart-drawer>
      <div class="cart-backdrop" data-cart-close></div>
      <aside class="cart-panel" role="dialog" aria-modal="true" aria-labelledby="cart-title">
        <header class="cart-head">
          <h2 id="cart-title">Your cart</h2>
          <button class="cart-close" type="button" data-cart-close data-cart-close-btn aria-label="Close cart">Close</button>
        </header>
        <div class="cart-body">
          <p class="cart-empty" data-cart-empty>Your cart is empty. Add a piece from the shop.</p>
          <div class="cart-items" data-cart-items></div>
        </div>
        <footer class="cart-foot">
          <div class="cart-subtotal">
            <span>Subtotal</span>
            <strong data-cart-subtotal>$0.00</strong>
          </div>
          <p>Taxes and shipping are calculated at Shopify Checkout — not on the old Dawn storefront.</p>
          <a class="btn btn-primary" data-cart-checkout href="#">Checkout</a>
        </footer>
      </aside>
    </div>
    <div class="cart-toast" data-cart-toast hidden></div>
  `;
}

export function renderFooter() {
  const year = new Date().getFullYear();
  return `
    <footer class="site-footer">
      <div class="wrap footer-grid">
        <div>
          <div class="brand-name">Blu<span>ficial</span></div>
          <p style="margin-top:12px;max-width:42ch">
            Premium graphic design and apparel. Rooted in royal blue and pure white.
            <em>It’s not Official unless it’s Bluficial.</em>
          </p>
        </div>
        <div class="footer-links">
          <strong>Explore</strong>
          <a href="/shop">Shop</a>
          <a href="/about">About &amp; policy</a>
          <a href="/contact">Custom design</a>
        </div>
        <div class="footer-links">
          <strong>Licensed vendor</strong>
          <span>National Sigma Beta Club Foundation</span>
          <span>Phi Beta Sigma Fraternity, Inc.</span>
          <a href="https://www.greeklicensing.com" target="_blank" rel="noreferrer">Verify licensing</a>
        </div>
      </div>
      <div class="wrap legal">
        © ${year} Bluficial LLC. Phi Beta Sigma® and Sigma Beta Club names and marks are property of their respective owners. Bluficial is an authorized licensed vendor. Artwork and product photography remain the property of Bluficial LLC.
        <p style="margin-top:10px">Built with ❤️ and Vite</p>
      </div>
    </footer>
  `;
}

export function initChrome() {
  const headerMount = document.querySelector("[data-header]");
  const footerMount = document.querySelector("[data-footer]");
  if (headerMount) headerMount.outerHTML = renderHeader();
  if (footerMount) footerMount.outerHTML = renderFooter();

  const toggle = document.querySelector(".menu-toggle");
  toggle?.addEventListener("click", () => {
    const open = document.body.classList.toggle("nav-open");
    toggle.setAttribute("aria-expanded", String(open));
  });

  bindCart();
}

export function initMarquee() {
  const track = document.querySelector("[data-marquee]");
  if (!track) return;
  const phrase =
    '<span>★ <b>It’s not Official unless it’s Bluficial</b></span><span>Royal blue &amp; pure white</span><span>Licensed vendor</span><span>24–48 hour art turnaround</span><span>400 DPI production-ready files</span>';
  track.innerHTML = `${phrase}${phrase}${phrase}${phrase}`;
}
