const PAGES = [
  ["Home", "/"],
  ["Shop", "/shop"],
  ["About", "/about"],
  ["Contact", "/contact"],
];

export function activePathFromFile(file = "") {
  const name = String(file).replace(/\\/g, "/");
  if (name.endsWith("/shop.html") || name.endsWith("shop.html")) return "/shop";
  if (name.endsWith("/about.html") || name.endsWith("about.html")) return "/about";
  if (name.endsWith("/contact.html") || name.endsWith("contact.html")) return "/contact";
  return "/";
}

export function headerHTML(active = "/") {
  return `
    <a class="skip-link" href="#main">Skip to content</a>
    <header class="site-header">
      <div class="header-inner">
        <a class="brand" href="/" aria-label="Bluficial home">
          <img src="/images/logo-mark.webp" alt="" width="42" height="42" />
          <div class="brand-name">Blu<span>ficial</span></div>
        </a>
        <nav class="nav" aria-label="Primary">
          ${PAGES.map(
            ([label, href]) =>
              `<a href="${href}" ${active === href ? 'aria-current="page"' : ""}>${label}</a>`
          ).join("")}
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

export function footerHTML(year = new Date().getFullYear()) {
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
          <a class="footer-title" href="/shop">Explore</a>
          <a href="/shop">Shop</a>
          <a href="/about">About &amp; policy</a>
          <a href="/contact">Custom design</a>
        </div>
        <div class="footer-links">
          <strong class="footer-title">Licensed vendor</strong>
          <span>National Sigma Beta Club Foundation</span>
          <span>Phi Beta Sigma Fraternity, Inc.</span>
          <a href="https://www.greeklicensing.com" target="_blank" rel="noreferrer">Verify licensing</a>
        </div>
      </div>
      <div class="wrap legal">
        © <span data-year>${year}</span> Bluficial LLC. Phi Beta Sigma® and Sigma Beta Club names and marks are property of their respective owners. Bluficial is an authorized licensed vendor. Artwork and product photography remain the property of Bluficial LLC.
        <p style="margin-top:10px">Built with ❤️ and Vite</p>
      </div>
    </footer>
  `;
}
