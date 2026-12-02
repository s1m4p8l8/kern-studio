/* =========================================================
   Kern Studio — main script
   ========================================================= */

/* ---------- Налаштування: заміни на свої дані ---------- */
const CONFIG = {
  telegram: "veiloron00",            // username без @
  email: "nisyaknoga@gmail.com",
  // Endpoint для форми (наприклад, Formspree або власний Telegram-бот).
  // Поки порожній — форма відкриває поштовий клієнт із готовим листом.
  formEndpoint: ""
};

document.documentElement.classList.add("js");

const I18N = window.KERN_I18N;
const LANG_KEY = "kern-lang";
let currentLang = "uk";

/* ---------- i18n ---------- */
function t(key) {
  return (I18N[currentLang] && I18N[currentLang][key]) || I18N.uk[key] || key;
}

function applyLang(lang) {
  currentLang = I18N[lang] ? lang : "uk";
  document.documentElement.lang = currentLang;

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    el.placeholder = t(el.dataset.i18nPlaceholder);
  });

  document.title = t("meta.title");
  const desc = document.querySelector('meta[name="description"]');
  if (desc) desc.content = t("meta.description");

  document.querySelectorAll(".lang__btn").forEach((btn) => {
    btn.setAttribute("aria-pressed", String(btn.dataset.lang === currentLang));
  });

  try { localStorage.setItem(LANG_KEY, currentLang); } catch (e) { /* private mode */ }

  // повідомляємо інтерактивні модулі (конфігуратор, гра) про зміну мови
  document.dispatchEvent(new CustomEvent("kern:langchange", { detail: { lang: currentLang } }));
}

// Спільний API для модулів сторінки
window.KERN = {
  t: (key) => t(key),
  lang: () => currentLang,
  reducedMotion: () => window.matchMedia("(prefers-reduced-motion: reduce)").matches
};

function detectLang() {
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved) return saved;
  } catch (e) { /* ignore */ }
  const nav = (navigator.language || "uk").toLowerCase();
  return nav.startsWith("uk") || nav.startsWith("ru") ? "uk" : "en";
}

document.querySelectorAll(".lang__btn").forEach((btn) => {
  btn.addEventListener("click", () => applyLang(btn.dataset.lang));
});
applyLang(detectLang());

/* ---------- Contacts from CONFIG ---------- */
document.querySelectorAll('[data-contact="telegram"]').forEach((a) => {
  a.href = `https://t.me/${CONFIG.telegram}`;
  a.target = "_blank";
  a.rel = "noopener";
  a.textContent = `@${CONFIG.telegram}`;
});
document.querySelectorAll('[data-contact="email"]').forEach((a) => {
  a.href = `mailto:${CONFIG.email}`;
  a.textContent = CONFIG.email;
});

/* ---------- Header: scroll state ---------- */
const header = document.getElementById("header");
const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 10);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

/* ---------- Mobile menu ---------- */
const burger = document.getElementById("burger");
const nav = document.getElementById("nav");

function setMenu(open) {
  burger.setAttribute("aria-expanded", String(open));
  nav.classList.toggle("is-open", open);
  header.classList.toggle("menu-open", open);
  document.body.style.overflow = open ? "hidden" : "";
}

burger.addEventListener("click", () => setMenu(burger.getAttribute("aria-expanded") !== "true"));
nav.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });
window.matchMedia("(min-width: 961px)").addEventListener("change", (e) => { if (e.matches) setMenu(false); });

/* ---------- Reveal on scroll ---------- */
const revealEls = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      // легкий каскад для елементів у одному ряду
      const siblings = Array.from(el.parentElement.children).filter((c) => c.classList.contains("reveal"));
      el.style.transitionDelay = `${Math.min(siblings.indexOf(el), 5) * 70}ms`;
      el.classList.add("is-visible");
      io.unobserve(el);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  revealEls.forEach((el) => io.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add("is-visible"));
}

/* ---------- FAQ: one open at a time ---------- */
const faqItems = document.querySelectorAll(".faq__item");
faqItems.forEach((item) => {
  item.addEventListener("toggle", () => {
    if (item.open) faqItems.forEach((other) => { if (other !== item) other.open = false; });
  });
});

/* ---------- Contact form ---------- */
const form = document.getElementById("contact-form");
const statusEl = document.getElementById("form-status");

function setStatus(key, type) {
  statusEl.textContent = key ? t(key) : "";
  statusEl.className = "form__status" + (type ? ` is-${type}` : "");
}

function validateField(input) {
  const field = input.closest(".field");
  const valid = input.value.trim().length > 0;
  field.classList.toggle("is-invalid", !valid);
  return valid;
}

form.querySelectorAll("input[required]").forEach((input) => {
  input.addEventListener("input", () => {
    if (input.closest(".field").classList.contains("is-invalid")) validateField(input);
  });
});

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  setStatus("");

  const required = Array.from(form.querySelectorAll("input[required]"));
  const results = required.map(validateField);
  if (results.includes(false)) {
    required[results.indexOf(false)].focus();
    return;
  }

  const data = new FormData(form);
  const services = data.getAll("service").map((v) => {
    const map = { site: "form.svc1", design: "form.svc2", bot: "form.svc3", other: "form.svc4" };
    return t(map[v]);
  });
  const payload = {
    name: data.get("name").trim(),
    contact: data.get("contact").trim(),
    services: services.join(", "),
    message: (data.get("message") || "").trim(),
    lang: currentLang
  };

  const submitBtn = form.querySelector(".form__submit");

  // Без endpoint — відкриваємо пошту з готовим листом
  if (!CONFIG.formEndpoint) {
    const body = [
      `${t("form.name")}: ${payload.name}`,
      `${t("form.contact")}: ${payload.contact}`,
      `${t("form.service")}: ${payload.services || "—"}`,
      "",
      payload.message
    ].join("\n");
    window.location.href = `mailto:${CONFIG.email}?subject=${encodeURIComponent(t("form.subject"))}&body=${encodeURIComponent(body)}`;
    setStatus("form.mailto", "success");
    return;
  }

  submitBtn.disabled = true;
  submitBtn.textContent = t("form.sending");
  try {
    const res = await fetch(CONFIG.formEndpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error(res.status);
    form.reset();
    setStatus("form.success", "success");
  } catch (err) {
    setStatus("form.error", "error");
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = t("form.submit");
  }
});

/* ---------- Footer year ---------- */
document.getElementById("year").textContent = new Date().getFullYear();
