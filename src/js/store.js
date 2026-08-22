import { collections, formatPrice, products as fallbackProducts, shopifyImage } from "./catalog.js";

export { collections, formatPrice, shopifyImage };

const COLLECTION_SOURCES = [
  { id: "phi-beta-sigma", handle: "something-greek-ish" },
  { id: "sigma-beta-club", handle: "in-time-for-the-holiday" },
  { id: "bluficial", handle: "ideas-and-more" },
];

function stripHtml(html) {
  return String(html || "")
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<\/p>/gi, " ")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function categoryFor(raw) {
  const type = String(raw.product_type || "").toLowerCase();
  const blob = `${raw.handle} ${type} ${raw.title || ""}`.toLowerCase();
  if (type === "hat" || /hat|visor|cap/.test(blob)) return "hats";
  if (/lanyard/.test(blob)) return "accessories";
  if (/tracksuit|sweater/.test(blob)) return "outerwear";
  return "apparel";
}

export function normalizeProduct(raw, collection = "bluficial", featured = false) {
  const variants = raw.variants || [];
  const prices = [...new Set(variants.map((v) => Number(v.price)).filter((n) => !Number.isNaN(n)))].sort(
    (a, b) => a - b
  );
  const colors = [];
  const sizes = [];
  for (const opt of raw.options || []) {
    const name = String(opt.name || "").toLowerCase();
    const values = (opt.values || []).filter((v) => v && v !== "Default Title");
    if (name === "color") colors.push(...values);
    if (name === "size") sizes.push(...values);
  }
  const min = prices[0] ?? 0;
  const max = prices[prices.length - 1] ?? min;
  return {
    title: raw.title,
    handle: raw.handle,
    type: raw.product_type || "Apparel",
    collection,
    category: categoryFor(raw),
    price: min.toFixed(2),
    priceMax: max !== min ? max.toFixed(2) : null,
    colors,
    sizes,
    images: (raw.images || []).map((img) => img.src).filter(Boolean),
    description: stripHtml(raw.body_html),
    featured,
    available: variants.some((v) => v.available !== false),
    variantId: variants[0]?.id ?? null,
    shopify: `https://bluficial.com/products/${raw.handle}`,
  };
}

export function filterProducts(list, { collection, category, query } = {}) {
  const q = (query || "").trim().toLowerCase();
  return list.filter((p) => {
    if (collection && collection !== "all" && p.collection !== collection) return false;
    if (category && category !== "all" && p.category !== category) return false;
    if (!q) return true;
    return (
      p.title.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q) ||
      p.type.toLowerCase().includes(q)
    );
  });
}

export function getProduct(list, handle) {
  return list.find((p) => p.handle === handle);
}

export function featuredProducts(list) {
  const featured = list.filter((p) => p.featured);
  return featured.length ? featured : list.slice(0, 6);
}

export async function loadCatalog() {
  try {
    const [allRes, ...collectionRes] = await Promise.all([
      fetch("/store/products.json?limit=250"),
      ...COLLECTION_SOURCES.map((c) => fetch(`/store/collections/${c.handle}/products.json?limit=250`)),
    ]);
    if (!allRes.ok) throw new Error(`products ${allRes.status}`);
    const all = await allRes.json();
    const membership = new Map();
    await Promise.all(
      collectionRes.map(async (res, index) => {
        if (!res.ok) return;
        const data = await res.json();
        const id = COLLECTION_SOURCES[index].id;
        for (const product of data.products || []) {
          if (!membership.has(product.handle)) membership.set(product.handle, id);
        }
      })
    );
    const list = (all.products || []).map((raw, index) =>
      normalizeProduct(raw, membership.get(raw.handle) || "bluficial", index < 6)
    );
    if (!list.length) throw new Error("empty catalog");
    return { products: list, live: true };
  } catch {
    return { products: fallbackProducts, live: false };
  }
}
