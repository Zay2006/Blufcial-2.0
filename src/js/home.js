import { featuredProducts, formatPrice, loadCatalog, shopifyImage } from "./store.js";
import { initChrome, initMarquee } from "./main.js";
import { observeReveal } from "./motion.js";

function productCard(product) {
  const img = shopifyImage(product.images[0], 560);
  return `
    <article class="product-card" data-reveal>
      <a class="thumb" href="/shop?product=${encodeURIComponent(product.handle)}">
        <img src="${img}" alt="${product.title}" loading="lazy" decoding="async" width="560" height="605" />
      </a>
      <div class="body">
        <span class="chip">${product.type}</span>
        <h3><a href="/shop?product=${encodeURIComponent(product.handle)}">${product.title}</a></h3>
        <div class="price">${formatPrice(product)}</div>
      </div>
    </article>
  `;
}

initChrome();
initMarquee();

const featured = document.querySelector("[data-featured]");
if (featured) {
  featured.innerHTML = "<p>Loading the current drop…</p>";
  loadCatalog().then(({ products }) => {
    featured.innerHTML = featuredProducts(products).map(productCard).join("");
    observeReveal(featured);
  });
}
