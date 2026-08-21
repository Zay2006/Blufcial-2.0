import "../css/styles.css";
import { initChrome } from "./main.js";

initChrome();

const form = document.querySelector("[data-contact-form]");
const status = document.querySelector("[data-form-status]");

form?.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(form);
  const name = String(data.get("name") || "").trim();
  const email = String(data.get("email") || "").trim();
  const need = String(data.get("need") || "").trim();
  const message = String(data.get("message") || "").trim();

  if (!name || !email || !message) {
    status.textContent = "Please add your name, email, and a short project note.";
    return;
  }

  const subject = encodeURIComponent(`Bluficial inquiry: ${need || "Custom work"}`);
  const body = encodeURIComponent(
    `Name: ${name}\nEmail: ${email}\nNeed: ${need}\n\n${message}`
  );

  status.textContent =
    "Opening a message draft. You can also reach the live store contact form on bluficial.com.";
  window.location.href = `mailto:hello@bluficial.com?subject=${subject}&body=${body}`;
  form.reset();
});
