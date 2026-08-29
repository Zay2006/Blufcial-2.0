import { shopifyImage } from "./catalog.js";

const STORAGE_KEY = "bluficial-cart-v1";
const CART_EVENT = "bluficial:cart";
const CHECKOUT_ORIGIN = "https://bluficial.com";

function money(value) {
  return `$${Number(value || 0).toFixed(2)}`;
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function readCart() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(parsed) ? parsed.filter((item) => item?.variantId) : [];
  } catch {
    return [];
  }
}

function writeCart(items) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  window.dispatchEvent(new CustomEvent(CART_EVENT, { detail: items }));
}

export function getCart() {
  return readCart();
}

export function cartCount(items = readCart()) {
  return items.reduce((sum, item) => sum + Number(item.quantity || 0), 0);
}

export function cartSubtotal(items = readCart()) {
  return items.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 0), 0);
}

export function addItem(incoming) {
  const variantId = String(incoming.variantId);
  const quantity = Math.max(1, Math.min(99, Number(incoming.quantity) || 1));
  const items = readCart();
  const existing = items.find((item) => String(item.variantId) === variantId);
  if (existing) {
    existing.quantity = Math.min(99, existing.quantity + quantity);
  } else {
    items.push({
      variantId,
      handle: incoming.handle,
      title: incoming.title,
      variantTitle: incoming.variantTitle || "",
      image: incoming.image || "",
      price: String(incoming.price),
      quantity,
    });
  }
  writeCart(items);
  return items;
}

export function setQuantity(variantId, quantity) {
  const nextQty = Math.max(0, Math.min(99, Number(quantity) || 0));
  let items = readCart();
  if (nextQty < 1) {
    items = items.filter((item) => String(item.variantId) !== String(variantId));
  } else {
    items = items.map((item) =>
      String(item.variantId) === String(variantId) ? { ...item, quantity: nextQty } : item
    );
  }
  writeCart(items);
  return items;
}

export function removeItem(variantId) {
  const items = readCart().filter((item) => String(item.variantId) !== String(variantId));
  writeCart(items);
  return items;
}

export function checkoutUrl(items = readCart()) {
  const parts = items
    .filter((item) => item.variantId && item.quantity > 0)
    .map((item) => `${item.variantId}:${item.quantity}`);
  if (!parts.length) return "";
  return `${CHECKOUT_ORIGIN}/cart/${parts.join(",")}?checkout`;
}

export function isCartOpen() {
  return document.body.classList.contains("cart-open");
}

export function openCart() {
  document.body.classList.remove("nav-open");
  document.body.classList.add("cart-open");
  document.querySelector("[data-cart-open]")?.setAttribute("aria-expanded", "true");
  paintCart();
  document.querySelector("[data-cart-close-btn]")?.focus();
}

export function closeCart() {
  document.body.classList.remove("cart-open");
  document.querySelector("[data-cart-open]")?.setAttribute("aria-expanded", "false");
}

function replay(el, className) {
  if (!el) return;
  el.classList.remove(className);
  void el.offsetWidth;
  el.classList.add(className);
}

export function toast(message) {
  const el = document.querySelector("[data-cart-toast]");
  if (!el) return;
  el.textContent = message;
  el.hidden = false;
  replay(el, "is-show");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => {
    el.hidden = true;
    el.classList.remove("is-show");
  }, 2200);
}

let badgeReady = false;

function paintBadge() {
  const count = cartCount();
  document.querySelectorAll("[data-cart-count]").forEach((badge) => {
    badge.textContent = String(count);
    badge.hidden = count < 1;
    if (badgeReady && count > 0) replay(badge, "is-pop");
  });
  badgeReady = true;
}

function paintCart() {
  paintBadge();
  const list = document.querySelector("[data-cart-items]");
  const subtotal = document.querySelector("[data-cart-subtotal]");
  const checkout = document.querySelector("[data-cart-checkout]");
  const empty = document.querySelector("[data-cart-empty]");
  if (!list) return;

  const items = readCart();
  if (empty) empty.hidden = items.length > 0;
  list.innerHTML = items
    .map((item) => {
      const variant = item.variantTitle ? `<span class="cart-variant">${escapeHtml(item.variantTitle)}</span>` : "";
      const img = item.image
        ? `<img src="${escapeHtml(shopifyImage(item.image, 160))}" alt="" width="72" height="72" />`
        : `<div class="cart-thumb-fallback"></div>`;
      return `
        <article class="cart-item" data-cart-item="${escapeHtml(item.variantId)}">
          <a class="cart-thumb" href="/shop?product=${encodeURIComponent(item.handle || "")}">${img}</a>
          <div class="cart-item-body">
            <h3>${escapeHtml(item.title)}</h3>
            ${variant}
            <div class="cart-item-meta">
              <span>${money(item.price)}</span>
              <div class="qty-control">
                <button type="button" data-qty-delta="-1" data-variant="${escapeHtml(item.variantId)}" aria-label="Decrease quantity">−</button>
                <input type="number" min="1" max="99" value="${item.quantity}" data-qty-input data-variant="${escapeHtml(item.variantId)}" aria-label="Quantity" />
                <button type="button" data-qty-delta="1" data-variant="${escapeHtml(item.variantId)}" aria-label="Increase quantity">+</button>
              </div>
            </div>
            <button class="cart-remove" type="button" data-remove-item="${escapeHtml(item.variantId)}">Remove</button>
          </div>
        </article>
      `;
    })
    .join("");

  if (subtotal) subtotal.textContent = money(cartSubtotal(items));
  if (checkout) {
    const url = checkoutUrl(items);
    checkout.href = url || "#";
    checkout.setAttribute("aria-disabled", items.length ? "false" : "true");
    checkout.classList.toggle("is-disabled", !items.length);
  }
}

export function bindCart() {
  paintCart();

  document.addEventListener("click", (event) => {
    if (event.target.closest("[data-cart-open]")) {
      event.preventDefault();
      isCartOpen() ? closeCart() : openCart();
      return;
    }
    if (event.target.closest("[data-cart-close]")) {
      event.preventDefault();
      closeCart();
      return;
    }
    const deltaBtn = event.target.closest("[data-qty-delta]");
    if (deltaBtn) {
      const variantId = deltaBtn.dataset.variant;
      const item = readCart().find((entry) => String(entry.variantId) === String(variantId));
      if (!item) return;
      setQuantity(variantId, item.quantity + Number(deltaBtn.dataset.qtyDelta));
      return;
    }
    const remove = event.target.closest("[data-remove-item]");
    if (remove) {
      removeItem(remove.dataset.removeItem);
    }
  });

  document.addEventListener("change", (event) => {
    const input = event.target.closest("[data-qty-input]");
    if (!input) return;
    setQuantity(input.dataset.variant, input.value);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && isCartOpen()) closeCart();
  });

  const checkout = document.querySelector("[data-cart-checkout]");
  checkout?.addEventListener("click", (event) => {
    if (!checkoutUrl()) {
      event.preventDefault();
    }
  });

  window.addEventListener(CART_EVENT, paintCart);
}
