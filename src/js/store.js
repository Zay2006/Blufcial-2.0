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

export function selectableOptions(options = []) {
  return options
    .map((opt) => ({
      name: opt.name,
      values: (opt.values || []).filter((value) => value && value !== "Default Title"),
    }))
    .filter((opt) => opt.name && opt.name !== "Title" && opt.values.length);
}

function normalizeVariant(raw, rawOptions) {
  const selected = {};
  rawOptions.forEach((opt, index) => {
    const slot = opt.position || index + 1;
    if (opt.name && opt.name !== "Title") {
      selected[opt.name] = raw[`option${slot}`];
    }
  });
  return {
    id: raw.id,
    title: raw.title === "Default Title" ? "" : raw.title,
    price: String(raw.price),
    compareAt: raw.compare_at_price,
    available: raw.available !== false,
    options: selected,
    image: raw.featured_image?.src || null,
  };
}

export function matchVariant(product, picks = {}) {
  const variants = product.variants || [];
  if (!variants.length) return null;
  const options = product.options || [];
  if (!options.length) return variants.find((variant) => variant.available) || variants[0];
  return (
    variants.find((variant) =>
      options.every((opt) => {
        const pick = picks[opt.name];
        if (!pick) return true;
        return String(variant.options[opt.name]) === String(pick);
      })
    ) || null
  );
}

export function picksFrom(root) {
  const picks = {};
  root?.querySelectorAll("[data-option]").forEach((el) => {
    picks[el.dataset.option] = el.value;
  });
  return picks;
}

export function normalizeProduct(raw, collection = "bluficial", featured = false) {
  const rawOptions = raw.options || [];
  const options = selectableOptions(rawOptions);
  const variants = (raw.variants || []).map((variant) => normalizeVariant(variant, rawOptions));
  const prices = [...new Set(variants.map((v) => Number(v.price)).filter((n) => !Number.isNaN(n)))].sort(
    (a, b) => a - b
  );
  const colors = [];
  const sizes = [];
  for (const opt of options) {
    const name = String(opt.name || "").toLowerCase();
    if (name === "color") colors.push(...opt.values);
    if (name === "size") sizes.push(...opt.values);
  }
  const min = prices[0] ?? 0;
  const max = prices[prices.length - 1] ?? min;
  const firstAvailable = variants.find((variant) => variant.available) || variants[0];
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
    options,
    variants,
    images: (raw.images || []).map((img) => img.src).filter(Boolean),
    description: stripHtml(raw.body_html),
    featured,
    available: variants.some((v) => v.available),
    variantId: firstAvailable?.id ?? null,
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
    return {
      products: fallbackProducts.map((product) => ({
        ...product,
        options: product.options || [],
        variants: product.variants || [],
        available: product.available ?? true,
        variantId: product.variantId ?? null,
      })),
      live: false,
    };
  }
}
