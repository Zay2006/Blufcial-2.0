import "../css/styles.css";
import {
  collections,
  featuredProducts,
  filterProducts,
  formatPrice,
  getProduct,
  loadCatalog,
  shopifyImage,
} from "./store.js";
import { initChrome } from "./main.js";

initChrome();

const params = new URLSearchParams(window.location.search);
let catalog = [];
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
        <article class="product-card"${selected}>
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
    ? `<p>Larger sizes may be priced at $${Number(product.priceMax).toFixed(2)}.</p>`
    : "";
  detail.innerHTML = `
    <img src="${img}" alt="${product.title}" width="800" height="800" decoding="async" />
    <div class="pad">
      <span class="chip">${product.collection.replaceAll("-", " ")}</span>
      <h2 style="font-size:2.1rem">${product.title}</h2>
      <div class="price">${formatPrice(product)}</div>
      <p>${product.description || "Premium Bluficial apparel."}</p>
      ${product.colors?.length ? `<p>Colors: ${product.colors.join(", ")}</p>` : ""}
      ${product.sizes?.length ? `<p>Sizes: ${product.sizes.join(", ")}</p>` : ""}
      ${extra}
      <div class="hero-actions">
        <a class="btn btn-primary" href="${product.shopify}" target="_blank" rel="noreferrer">Buy on Bluficial</a>
        <a class="btn btn-ghost" href="/contact">Request a custom version</a>
      </div>
    </div>
  `;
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
  syncUrl();
}

filters.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  if (button.dataset.collection) activeCollection = button.dataset.collection;
  if (button.dataset.category) activeCategory = button.dataset.category;
  renderFilters();
  renderGrid();
  syncUrl();
});

grid.addEventListener("click", (event) => {
  const open = event.target.closest("[data-open]");
  if (!open) return;
  renderDetail(open.dataset.open);
  renderGrid();
  syncUrl();
  detail.scrollIntoView({ behavior: "smooth", block: "nearest" });
});

search?.addEventListener("input", (event) => {
  query = event.target.value;
  renderGrid();
  syncUrl();
});

loadCatalog().then((loaded) => {
  catalog = loaded.products;
  if (liveStatus) {
    liveStatus.textContent = loaded.live
      ? "Live catalog from the Bluficial store"
      : "Showing saved catalog (live store unreachable)";
  }
  if (!activeHandle) activeHandle = catalog[0]?.handle || "";
  bindShop();
});
