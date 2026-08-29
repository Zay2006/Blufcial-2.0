import {
  collections,
  featuredProducts,
  filterProducts,
  formatPrice,
  getProduct,
  loadCatalog,
  matchVariant,
  picksFrom,
  shopifyImage,
} from "./store.js";
import { addItem, openCart, toast } from "./cart.js";
import { initChrome } from "./main.js";
import { observeReveal } from "./motion.js";

initChrome();

const params = new URLSearchParams(window.location.search);
let catalog = [];
let liveCatalog = false;
let activeCollection = params.get("collection") || "all";
let activeCategory = params.get("category") || "all";
let activeHandle = params.get("product") || "";
let query = params.get("q") || "";

const grid = document.querySelector("[data-grid]");
const detail = document.querySelector("[data-detail]");
const search = document.querySelector("[data-search]");
const filters = document.querySelector("[data-filters]");
const count = document.querySelector("[data-count]");
const liveStatus = document.querySelector("[data-live]");

const collectionFilters = [
  ["all", "All"],
  ...collections.map((c) => [c.id, c.title]),
];

const categoryFilters = [
  ["all", "All types"],
  ["apparel", "Apparel"],
  ["hats", "Hats"],
  ["outerwear", "Outerwear"],
  ["accessories", "Accessories"],
];

function optionFields(product) {
  return (product.options || [])
    .map(
      (opt) => `
        <label>
          ${opt.name}
          <select data-option="${opt.name}">
            ${opt.values.map((value) => `<option value="${value}">${value}</option>`).join("")}
          </select>
        </label>
      `
    )
    .join("");
}

function currentVariant(product) {
  return matchVariant(product, picksFrom(detail));
}

function updateBuyState(product) {
  const variant = currentVariant(product);
  const price = detail.querySelector("[data-price]");
  const note = detail.querySelector("[data-variant-note]");
  const button = detail.querySelector("[data-add-cart]");
  const canBuy = Boolean(variant?.id) && variant.available;
  if (price) {
    price.textContent = variant ? `$${Number(variant.price).toFixed(2)}` : formatPrice(product);
  }
  if (button) button.disabled = !canBuy;
  if (!note) return;
  if (!product.variants?.length) {
    note.textContent = liveCatalog
      ? "This item isn’t set up with Shopify variants yet."
      : "Live catalog unreachable — refresh to add this piece to cart.";
    note.classList.add("is-error");
    return;
  }
  if (!variant) {
    note.textContent = "That combination isn’t available.";
    note.classList.add("is-error");
    return;
  }
  if (!variant.available) {
    note.textContent = "This size is sold out.";
    note.classList.add("is-error");
    return;
  }
  note.textContent = variant.title ? `Selected: ${variant.title}` : "Ready to add.";
  note.classList.remove("is-error");
}

function renderFilters() {
  filters.innerHTML = `
    <span class="chip">Line</span>
    ${collectionFilters
      .map(
        ([id, label]) =>
          `<button class="filter ${activeCollection === id ? "is-active" : ""}" type="button" data-collection="${id}" aria-pressed="${activeCollection === id}">${label}</button>`
      )
      .join("")}
    <span class="chip">Type</span>
    ${categoryFilters
      .map(
        ([id, label]) =>
          `<button class="filter ${activeCategory === id ? "is-active" : ""}" type="button" data-category="${id}" aria-pressed="${activeCategory === id}">${label}</button>`
      )
      .join("")}
  `;
}

function renderGrid() {
  const list = filterProducts(catalog, {
    collection: activeCollection,
    category: activeCategory,
    query,
  });
  count.textContent = `${list.length} piece${list.length === 1 ? "" : "s"}`;
  grid.innerHTML = list
    .map((product) => {
      const selected = product.handle === activeHandle ? ' style="outline:1px solid #7eb0ff"' : "";
      return `
        <article class="product-card" data-reveal${selected}>
          <button class="thumb" type="button" data-open="${product.handle}" aria-label="View ${product.title}">
            <img src="${shopifyImage(product.images[0], 560)}" alt="${product.title}" loading="lazy" decoding="async" width="560" height="605" />
          </button>
          <div class="body">
            <span class="chip">${product.type}</span>
            <h3><button type="button" data-open="${product.handle}">${product.title}</button></h3>
            <div class="price">${formatPrice(product)}</div>
          </div>
        </article>
      `;
    })
    .join("");
}

function renderDetail(handle) {
  const product = getProduct(catalog, handle) || catalog[0];
  if (!product) {
    detail.innerHTML = "<div class='pad'><p>Loading the catalog…</p></div>";
    return;
  }
  activeHandle = product.handle;
  const img = shopifyImage(product.images[0], 800);
  const extra = product.priceMax
    ? `<p>Larger sizes may be priced higher — the selected size sets the price.</p>`
    : "";
  detail.innerHTML = `
    <img src="${img}" alt="${product.title}" width="800" height="800" decoding="async" />
    <div class="pad">
      <span class="chip">${product.collection.replaceAll("-", " ")}</span>
      <h2 style="font-size:2.1rem">${product.title}</h2>
      <div class="price" data-price>${formatPrice(product)}</div>
      <p>${product.description || "Premium Bluficial apparel."}</p>
      ${extra}
      <form class="buy-form" data-add-form>
        ${optionFields(product)}
        <label>
          Quantity
          <input data-qty type="number" min="1" max="99" value="1" />
        </label>
        <p class="variant-note" data-variant-note></p>
        <div class="hero-actions">
          <button class="btn btn-primary" type="submit" data-add-cart>Add to cart</button>
          <a class="btn btn-ghost" href="/contact">Request a custom version</a>
        </div>
      </form>
    </div>
  `;
  updateBuyState(product);
  detail.classList.remove("is-swap");
  void detail.offsetWidth;
  detail.classList.add("is-swap");
}

function syncUrl() {
  const next = new URL(window.location.href);
  const setOrDelete = (key, value, fallback) => {
    if (!value || value === fallback) next.searchParams.delete(key);
    else next.searchParams.set(key, value);
  };
  setOrDelete("collection", activeCollection, "all");
  setOrDelete("category", activeCategory, "all");
  setOrDelete("q", query, "");
  setOrDelete("product", activeHandle, catalog[0]?.handle);
  history.replaceState({}, "", next);
}

function bindShop() {
  renderFilters();
  if (search) search.value = query;
  renderDetail(activeHandle);
  renderGrid();
  observeReveal(grid);
  syncUrl();
}

filters.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  if (button.dataset.collection) activeCollection = button.dataset.collection;
  if (button.dataset.category) activeCategory = button.dataset.category;
  renderFilters();
  renderGrid();
  observeReveal(grid);
  syncUrl();
});

grid.addEventListener("click", (event) => {
  const open = event.target.closest("[data-open]");
  if (!open) return;
  renderDetail(open.dataset.open);
  renderGrid();
  observeReveal(grid);
  syncUrl();
  detail.scrollIntoView({ behavior: "smooth", block: "nearest" });
});

search?.addEventListener("input", (event) => {
  query = event.target.value;
  renderGrid();
  observeReveal(grid);
  syncUrl();
});

detail.addEventListener("change", () => {
  const product = getProduct(catalog, activeHandle);
  if (product) updateBuyState(product);
});

detail.addEventListener("submit", (event) => {
  const form = event.target.closest("[data-add-form]");
  if (!form) return;
  event.preventDefault();
  const product = getProduct(catalog, activeHandle);
  if (!product) return;
  const variant = currentVariant(product);
  if (!variant?.id || !variant.available) {
    updateBuyState(product);
    return;
  }
  const quantity = Number(form.querySelector("[data-qty]")?.value || 1);
  addItem({
    variantId: variant.id,
    handle: product.handle,
    title: product.title,
    variantTitle: variant.title,
    image: variant.image || product.images[0],
    price: variant.price,
    quantity,
  });
  toast("Added to cart");
  openCart();
});

loadCatalog().then((loaded) => {
  catalog = loaded.products;
  liveCatalog = loaded.live;
  if (liveStatus) {
    liveStatus.textContent = loaded.live
      ? "Live catalog · cart stays on this site · checkout on Shopify"
      : "Showing saved catalog (live store unreachable — cart needs live variants)";
  }
  if (!activeHandle) activeHandle = catalog[0]?.handle || "";
  bindShop();
});
