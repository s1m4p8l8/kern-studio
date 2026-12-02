/* =========================================================
   Kern Studio — конфігуратор проєкту + квіз
   Режими: start → config (знаю, що хочу) | quiz → result → config
   Ціни свідомо не показуємо (тарифи — наступний етап): лише рівень і терміни.
   ========================================================= */
(() => {
  const root = document.getElementById("builder");
  if (!root || !window.KERN) return;

  const { t } = window.KERN;
  const pick = (o) => o[window.KERN.lang()] || o.uk;

  /* ---------- Дані ---------- */
  const TYPES = [
    { id: "landing", days: 5, pts: 2, service: "site",
      name: { uk: "Лендинг", en: "Landing page" },
      desc: { uk: "Одна сторінка під рекламу, акцію чи продукт", en: "One page for ads, a promo or a product" } },
    { id: "multipage", days: 10, pts: 4, service: "site",
      name: { uk: "Багатосторінковий сайт", en: "Multi-page website" },
      desc: { uk: "Сайт компанії з кількома розділами", en: "A company site with several sections" } },
    { id: "bot", days: 5, pts: 2, service: "bot",
      name: { uk: "Telegram-бот", en: "Telegram bot" },
      desc: { uk: "Заявки, запис і відповіді клієнтам 24/7", en: "Leads, bookings and client replies 24/7" } },
    { id: "design", days: 3, pts: 1, service: "design",
      name: { uk: "Дизайн-пакет", en: "Design pack" },
      desc: { uk: "Банери, соцмережі та візуальний стиль", en: "Banners, social media and visual style" } }
  ];

  const SITE = ["landing", "multipage"];
  const MODULES = [
    { id: "tg-leads", days: 1, pts: 1, for: SITE, service: "bot",
      name: { uk: "Заявки в Telegram", en: "Leads to Telegram" },
      desc: { uk: "Кожна заявка миттєво у вашому месенджері", en: "Every lead lands in your messenger instantly" } },
    { id: "booking", days: 3, pts: 2, for: [...SITE, "bot"], service: "bot",
      name: { uk: "Онлайн-запис", en: "Online booking" },
      desc: { uk: "Клієнт сам обирає дату і час", en: "Clients pick a date and time themselves" } },
    { id: "catalog", days: 4, pts: 2, for: ["multipage"],
      name: { uk: "Каталог товарів / послуг", en: "Product / service catalogue" },
      desc: { uk: "Картки з фото, цінами та фільтрами", en: "Cards with photos, prices and filters" } },
    { id: "blog", days: 3, pts: 1, for: ["multipage"],
      name: { uk: "Блог / новини", en: "Blog / news" },
      desc: { uk: "Статті для SEO та довіри", en: "Articles for SEO and trust" } },
    { id: "multilang", days: 2, pts: 1, for: SITE,
      name: { uk: "Друга мова", en: "Second language" },
      desc: { uk: "Для клієнтів з інших країн", en: "For clients from other countries" } },
    { id: "animations", days: 3, pts: 2, for: SITE,
      name: { uk: "Преміум-анімації", en: "Premium animations" },
      desc: { uk: "Плавні переходи та мікровзаємодії", en: "Smooth transitions and micro-interactions" } },
    { id: "seo", days: 2, pts: 1, for: SITE,
      name: { uk: "SEO-старт", en: "SEO kick-off" },
      desc: { uk: "Структура й налаштування для Google", en: "Structure and setup for Google" } },
    { id: "autoreply", days: 2, pts: 1, for: ["bot"],
      name: { uk: "Автовідповіді / FAQ", en: "Auto-replies / FAQ" },
      desc: { uk: "Бот сам відповідає на часті питання", en: "The bot answers common questions itself" } },
    { id: "payments", days: 3, pts: 2, for: ["bot"],
      name: { uk: "Оплата в боті", en: "Payments in bot" },
      desc: { uk: "Приймання оплати без переходу на сайт", en: "Take payments without leaving the chat" } },
    { id: "crm", days: 2, pts: 2, for: [...SITE, "bot"], service: "bot",
      name: { uk: "Таблиці / CRM", en: "Sheets / CRM" },
      desc: { uk: "Заявки автоматично в Google Sheets чи CRM", en: "Leads go straight to Google Sheets or a CRM" } },
    { id: "brand", days: 4, pts: 2, for: ["design", ...SITE], service: "design",
      name: { uk: "Візуальний стиль", en: "Visual identity" },
      desc: { uk: "Кольори, шрифти та міні-гайд бренду", en: "Colours, fonts and a mini brand guide" } },
    { id: "banners", days: 2, pts: 1, for: ["design", ...SITE], service: "design",
      name: { uk: "Рекламні банери", en: "Ad banners" },
      desc: { uk: "Набір банерів під рекламу", en: "A set of banners for ads" } },
    { id: "social", days: 3, pts: 2, for: ["design", ...SITE], service: "design",
      name: { uk: "Оформлення соцмереж", en: "Social media design" },
      desc: { uk: "Шаблони постів, сторіз, обкладинки", en: "Post, story and cover templates" } }
  ];

  const LEVELS = [
    { min: 0, name: { uk: "Старт", en: "Start" } },
    { min: 4, name: { uk: "Базовий", en: "Core" } },
    { min: 7, name: { uk: "Бізнес", en: "Business" } },
    { min: 10, name: { uk: "Про", en: "Pro" } },
    { min: 14, name: { uk: "Максимум", en: "Max" } }
  ];
  const MAX_PTS = 18;

  const QUESTIONS = [
    { id: "now",
      q: { uk: "Що зараз є у вашого бізнесу онлайн?", en: "What does your business have online now?" },
      opts: [
        { v: "none", uk: "Поки нічого", en: "Nothing yet" },
        { v: "social", uk: "Тільки соцмережі", en: "Only social media" },
        { v: "old", uk: "Застарілий сайт", en: "An outdated website" },
        { v: "weak", uk: "Сайт є, але мало заявок", en: "A site, but few leads" }
      ] },
    { id: "goal",
      q: { uk: "Яка головна ціль?", en: "What is the main goal?" },
      opts: [
        { v: "leads", uk: "Заявки з реклами", en: "Leads from ads" },
        { v: "present", uk: "Показати компанію і послуги", en: "Present the company and services" },
        { v: "automate", uk: "Автоматизувати заявки та запис", en: "Automate leads and bookings" },
        { v: "visual", uk: "Виділитися візуально", en: "Stand out visually" }
      ] },
    { id: "contact",
      q: { uk: "Як клієнти зазвичай звертаються?", en: "How do clients usually reach you?" },
      opts: [
        { v: "call", uk: "Телефонують", en: "They call" },
        { v: "msg", uk: "Пишуть у месенджери", en: "They text in messengers" },
        { v: "book", uk: "Записуються на певний час", en: "They book a time slot" },
        { v: "buy", uk: "Обирають товари", en: "They choose products" }
      ] },
    { id: "geo",
      q: { uk: "Де ваші клієнти?", en: "Where are your clients?" },
      opts: [
        { v: "local", uk: "В Україні", en: "In Ukraine" },
        { v: "world", uk: "В Україні та за кордоном", en: "In Ukraine and abroad" }
      ] },
    { id: "wow",
      q: { uk: "Наскільки важливий «вау»-ефект?", en: "How important is the “wow” effect?" },
      opts: [
        { v: "work", uk: "Головне — щоб працювало", en: "It just has to work" },
        { v: "wow", uk: "Хочу, щоб запам’ятовувалось", en: "I want it to be memorable" }
      ] }
  ];

  const REASONS = {
    landing: { uk: "Ваша ціль — заявки з реклами. Лендинг дає один фокус і максимум конверсії.",
               en: "Your goal is leads from ads. A landing page keeps one focus and maximum conversion." },
    multipage: { uk: "Вам потрібно показати компанію повністю — для цього краще сайт з кількома розділами.",
                 en: "You need to present the whole company — a multi-section site fits best." },
    bot: { uk: "Найбільший виграш для вас — автоматизація: бот прийматиме заявки цілодобово.",
           en: "Automation gives you the biggest win: a bot takes requests around the clock." },
    design: { uk: "Почніть із сильного візуалу — він зробить рекламу й соцмережі впізнаваними.",
              en: "Start with strong visuals — they make your ads and social media recognisable." }
  };

  /* ---------- Кубик «Мені пощастить»: готові приклади під ніші ---------- */
  const PRESETS = [
    { niche: { uk: "Кав’ярня", en: "Café" }, type: "landing", mods: ["booking", "social", "tg-leads"] },
    { niche: { uk: "Стоматологія", en: "Dental clinic" }, type: "multipage", mods: ["booking", "tg-leads", "seo"] },
    { niche: { uk: "Салон краси", en: "Beauty salon" }, type: "landing", mods: ["booking", "social", "animations"] },
    { niche: { uk: "Барбершоп", en: "Barbershop" }, type: "landing", mods: ["booking", "tg-leads", "brand"] },
    { niche: { uk: "Онлайн-школа", en: "Online school" }, type: "bot", mods: ["payments", "autoreply", "crm"] },
    { niche: { uk: "Магазин одягу", en: "Clothing store" }, type: "multipage", mods: ["catalog", "social", "banners"] },
    { niche: { uk: "Фітнес-студія", en: "Fitness studio" }, type: "landing", mods: ["booking", "tg-leads", "banners"] },
    { niche: { uk: "Автосервіс", en: "Car service" }, type: "multipage", mods: ["booking", "tg-leads", "seo"] },
    { niche: { uk: "Ресторан", en: "Restaurant" }, type: "multipage", mods: ["booking", "multilang", "animations"] },
    { niche: { uk: "Агентство нерухомості", en: "Real estate agency" }, type: "multipage", mods: ["catalog", "crm", "multilang"] },
    { niche: { uk: "Квіткова крамниця", en: "Flower shop" }, type: "landing", mods: ["tg-leads", "social", "banners"] },
    { niche: { uk: "Запуск нового бренду", en: "New brand launch" }, type: "design", mods: ["brand", "banners", "social"] }
  ];

  /* ---------- Колесо бонусів (після «Запустити проєкт», один оберт) ---------- */
  // weight — відносний шанс випадіння; усі сектори реально виграшні
  const PRIZES = [
    { id: "d3", weight: 25, label: { uk: "−3%", en: "−3%" }, full: { uk: "Знижка 3% на проєкт", en: "3% off the project" } },
    { id: "consult", weight: 23, label: { uk: "КОНСУЛЬТАЦІЯ", en: "CONSULTATION" }, full: { uk: "Безкоштовна консультація по сайту або рекламі", en: "Free website or ads consultation" } },
    { id: "d5", weight: 22, label: { uk: "−5%", en: "−5%" }, full: { uk: "Знижка 5% на проєкт", en: "5% off the project" } },
    { id: "banner", weight: 12, label: { uk: "БАНЕР", en: "BANNER" }, full: { uk: "Рекламний банер у подарунок", en: "A free ad banner" } },
    { id: "d7", weight: 13, label: { uk: "−7%", en: "−7%" }, full: { uk: "Знижка 7% на проєкт", en: "7% off the project" } },
    { id: "d10", weight: 5, label: { uk: "−10%", en: "−10%" }, full: { uk: "Знижка 10% на проєкт", en: "10% off the project" } }
  ];
  const PRIZE_KEY = "kern-wheel-prize";
  const SPIN_MS = 5200;

  // Демо-режим: ?wheel=reset скидає збережений оберт, ?wheel=demo — ще й одразу відкриває колесо
  const wheelParam = new URLSearchParams(location.search).get("wheel");
  if (wheelParam === "reset" || wheelParam === "demo") {
    try { localStorage.removeItem(PRIZE_KEY); } catch (e) { /* ignore */ }
  }

  const savedPrize = () => {
    try { return byId(PRIZES, localStorage.getItem(PRIZE_KEY)); } catch (e) { return null; }
  };

  /* ---------- Стан ---------- */
  const state = {
    view: "start", type: null, mods: new Set(), q: 0, answers: {}, rec: null,
    niche: null, lastPreset: -1, rolled: false,
    wheelRot: 0, spinning: false, prize: null
  };
  let prevLevel = 0;

  const byId = (list, id) => list.find((x) => x.id === id);
  const availableMods = (typeId) => MODULES.filter((m) => m.for.includes(typeId));

  function calc(typeId, mods) {
    const type = byId(TYPES, typeId);
    if (!type) return { pts: 0, level: 0, days: [0, 0], pct: 0 };
    const chosen = [...mods].map((id) => byId(MODULES, id)).filter(Boolean);
    const pts = type.pts + chosen.reduce((s, m) => s + m.pts, 0);
    // модулі частково робляться паралельно — коефіцієнт 0.7
    const d = type.days + Math.round(chosen.reduce((s, m) => s + m.days, 0) * 0.7);
    let level = 0;
    LEVELS.forEach((l, i) => { if (pts >= l.min) level = i; });
    return { pts, level, days: [d, Math.ceil(d * 1.4)], pct: Math.min(100, Math.round((pts / MAX_PTS) * 100)) };
  }

  /* ---------- Рендер ---------- */
  function render() {
    const focusKey = document.activeElement && root.contains(document.activeElement)
      ? document.activeElement.dataset.focus : null;

    if (state.view === "start") root.innerHTML = viewStart();
    if (state.view === "quiz") root.innerHTML = viewQuiz();
    if (state.view === "result") root.innerHTML = viewResult();
    if (state.view === "config") root.innerHTML = viewConfig();
    if (state.view === "wheel") root.innerHTML = viewWheel();

    if (focusKey) {
      const el = root.querySelector(`[data-focus="${focusKey}"]`);
      if (el) el.focus({ preventScroll: true });
    }
  }

  function viewStart() {
    return `
      <div class="paths">
        <button type="button" class="path" data-go="config" data-focus="go-config">
          <span class="path__tag">${t("build.mode")} 01</span>
          <span class="path__title">${t("build.mode1Title")}</span>
          <span class="path__text">${t("build.mode1Text")}</span>
          <span class="path__arrow" aria-hidden="true">→</span>
        </button>
        <button type="button" class="path" data-go="quiz" data-focus="go-quiz">
          <span class="path__tag">${t("build.mode")} 02</span>
          <span class="path__title">${t("build.mode2Title")}</span>
          <span class="path__text">${t("build.mode2Text")}</span>
          <span class="path__arrow" aria-hidden="true">→</span>
        </button>
      </div>
      <div class="paths__lucky">
        <button type="button" class="link-btn lucky-link" data-lucky data-focus="lucky-start">${DICE} ${t("build.lucky")}</button>
        <span>${t("build.orLucky")}</span>
      </div>`;
  }

  const DICE = `<svg class="dice" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="8" cy="8" r="1.5" fill="currentColor"/><circle cx="16" cy="8" r="1.5" fill="currentColor"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/><circle cx="8" cy="16" r="1.5" fill="currentColor"/><circle cx="16" cy="16" r="1.5" fill="currentColor"/></svg>`;

  function viewQuiz() {
    const q = QUESTIONS[state.q];
    const total = QUESTIONS.length;
    const pct = Math.round((state.q / total) * 100);
    return `
      <div class="quiz">
        <div class="quiz__top">
          <span class="quiz__count">${t("build.question")} ${state.q + 1} / ${total}</span>
          <button type="button" class="link-btn" data-quiz-back data-focus="quiz-back">← ${t("build.back")}</button>
        </div>
        <div class="bar" aria-hidden="true"><span style="width:${pct}%"></span></div>
        <div class="quiz__body" key="${state.q}">
          <h3 class="quiz__q">${pick(q.q)}</h3>
          <div class="quiz__opts">
            ${q.opts.map((o, i) => `
              <button type="button" class="opt opt--answer ${state.answers[q.id] === o.v ? "is-selected" : ""}"
                data-answer="${o.v}" data-focus="ans-${i}">
                <span class="opt__num">${String.fromCharCode(65 + i)}</span>
                <span class="opt__name">${pick(o)}</span>
              </button>`).join("")}
          </div>
        </div>
      </div>`;
  }

  function viewResult() {
    const { type, mods } = state.rec;
    const c = calc(type, mods);
    const ty = byId(TYPES, type);
    return `
      <div class="result">
        <span class="result__tag">${t("build.resultTag")}</span>
        <h3 class="result__title">${pick(ty.name)}</h3>
        <p class="result__reason">${pick(REASONS[type])}</p>
        <ul class="tags">
          ${[...mods].map((id) => `<li>${pick(byId(MODULES, id).name)}</li>`).join("")}
        </ul>
        <dl class="result__stats">
          <div><dt>${t("build.level")}</dt><dd>LV ${c.level + 1} · ${pick(LEVELS[c.level].name)}</dd></div>
          <div><dt>${t("build.term")}</dt><dd>${c.days[0]}–${c.days[1]} ${t("build.days")}</dd></div>
        </dl>
        <div class="result__actions">
          <button type="button" class="btn btn--primary" data-open-rec data-focus="open-rec">${t("build.resultOpen")}</button>
          <button type="button" class="btn btn--ghost" data-go="quiz" data-focus="retry">${t("build.retry")}</button>
        </div>
      </div>`;
  }

  function viewConfig() {
    const c = calc(state.type, state.mods);
    const ty = byId(TYPES, state.type);
    const levelUp = c.level > prevLevel;
    prevLevel = c.level;
    const mods = state.type ? availableMods(state.type) : [];

    return `
      <div class="cfg">
        <div class="cfg__main">
          <div class="lucky">
            <button type="button" class="btn btn--ghost lucky__btn ${state.rolled ? "is-rolling" : ""}" data-lucky data-focus="lucky">
              ${DICE}<span>${t("build.lucky")}</span>
            </button>
            <p class="lucky__text">${state.niche
              ? `${t("build.example")}: <b>${pick(state.niche)}</b>`
              : t("build.luckyHint")}</p>
          </div>
          <div class="cfg__step">
            <span class="cfg__label"><b>01</b> ${t("build.step1")}</span>
            <div class="opts opts--types">
              ${TYPES.map((x) => `
                <button type="button" class="opt ${state.type === x.id ? "is-selected" : ""}"
                  data-type="${x.id}" aria-pressed="${state.type === x.id}" data-focus="type-${x.id}">
                  <span class="opt__name">${pick(x.name)}</span>
                  <span class="opt__desc">${pick(x.desc)}</span>
                </button>`).join("")}
            </div>
          </div>
          <div class="cfg__step">
            <span class="cfg__label"><b>02</b> ${t("build.step2")}</span>
            ${state.type ? `
              <div class="opts opts--mods">
                ${mods.map((m) => {
                  const on = state.mods.has(m.id);
                  return `
                  <button type="button" class="opt opt--mod ${on ? "is-selected" : ""}"
                    data-mod="${m.id}" aria-pressed="${on}" data-focus="mod-${m.id}">
                    <span class="opt__check" aria-hidden="true"></span>
                    <span class="opt__name">${pick(m.name)}</span>
                    <span class="opt__desc">${pick(m.desc)}</span>
                    <span class="opt__meta">+${m.pts} XP</span>
                  </button>`;
                }).join("")}
              </div>` : `<p class="cfg__hint">${t("build.pickType")}</p>`}
          </div>
        </div>

        ${state.type ? `
        <a href="#build-panel" class="cfg__minibar ${levelUp ? "is-up" : ""}" aria-hidden="true" tabindex="-1">
          <span class="cfg__minilv">LV ${c.level + 1}</span>
          <span class="cfg__minibar-bar"><span style="width:${c.pct}%"></span></span>
          <span class="cfg__miniterm">${c.days[0]}–${c.days[1]} ${t("build.days")} ↓</span>
        </a>` : ""}

        <aside class="panel" id="build-panel" aria-label="${t("build.yourBuild")}">
          <div class="panel__head">
            <span>${t("build.yourBuild")}</span>
            ${state.type ? `<button type="button" class="link-btn" data-reset data-focus="reset">${t("build.reset")}</button>` : ""}
          </div>
          <div class="panel__level ${levelUp ? "is-up" : ""}">
            <span class="panel__lv">LV ${state.type ? c.level + 1 : 0}</span>
            <span class="panel__lvname">${state.type ? pick(LEVELS[c.level].name) : t("build.empty")}</span>
          </div>
          <div class="bar" aria-hidden="true"><span style="width:${c.pct}%"></span></div>
          <span class="panel__xp">${c.pts} / ${MAX_PTS} XP</span>
          <dl class="panel__stats">
            <div><dt>${t("build.term")}</dt><dd>${state.type ? `${c.days[0]}–${c.days[1]} ${t("build.days")}` : "—"}</dd></div>
            <div><dt>${t("build.price")}</dt><dd>${t("build.priceAfter")}</dd></div>
          </dl>
          ${ty ? `
            <ul class="panel__list">
              <li><b>${pick(ty.name)}</b></li>
              ${[...state.mods].map((id) => `<li>+ ${pick(byId(MODULES, id).name)}</li>`).join("")}
            </ul>` : ""}
          <button type="button" class="btn btn--primary panel__cta" data-launch data-focus="launch">${t("build.launch")}</button>
          <p class="panel__note" id="build-note" role="status"></p>
          <button type="button" class="link-btn" data-go="start" data-focus="to-start">← ${t("build.back")}</button>
        </aside>
      </div>`;
  }

  /* ---------- Колесо ---------- */
  const SECTOR = 360 / PRIZES.length;

  function wheelSVG() {
    const r = 150;
    const pt = (deg, rad) => {
      const a = (deg * Math.PI) / 180;
      return `${(rad * Math.sin(a)).toFixed(2)} ${(-rad * Math.cos(a)).toFixed(2)}`;
    };
    const sectors = PRIZES.map((p, i) => {
      const c = i * SECTOR;
      const fill = i % 2 === 0 ? "var(--burgundy)" : "var(--black)";
      const big = p.label.uk.includes("%");
      return `
        <path d="M0 0 L${pt(c - SECTOR / 2, r)} A${r} ${r} 0 0 1 ${pt(c + SECTOR / 2, r)} Z" fill="${fill}" stroke="var(--line)" stroke-width="1"/>
        <g transform="rotate(${c})">
          <text x="0" y="${big ? -92 : -96}" text-anchor="middle" dominant-baseline="middle"
            class="wheel__label ${big ? "wheel__label--big" : ""}">${pick(p.label)}</text>
        </g>`;
    }).join("");
    return `
      <svg viewBox="-160 -160 320 320" class="wheel__svg" role="img" aria-label="${t("wheel.title")}">
        <circle r="156" fill="var(--graphite)" stroke="var(--line)"/>
        <g class="wheel__rotor ${state.spinning ? "" : "no-anim"}" style="transform: rotate(${state.wheelRot}deg)">
          ${sectors}
        </g>
        <circle r="34" fill="var(--black)" stroke="var(--line)"/>
        <text x="0" y="1" text-anchor="middle" dominant-baseline="middle" class="wheel__hub">K</text>
      </svg>
      <span class="wheel__pointer" aria-hidden="true"></span>`;
  }

  function viewWheel() {
    const won = state.prize;
    return `
      <div class="wheel-view">
        <div class="wheel">${wheelSVG()}</div>
        <div class="wheel-view__info">
          <span class="result__tag">${t("wheel.tag")}</span>
          <h3 class="result__title">${won ? t("wheel.won") : t("wheel.title")}</h3>
          ${won
            ? `<p class="wheel-view__prize">${pick(won.full)}</p>`
            : `<p class="result__reason">${t("wheel.text")}</p>`}
          <div class="result__actions">
            ${won
              ? `<button type="button" class="btn btn--primary" data-claim data-focus="claim">${t("wheel.claim")}</button>`
              : `<button type="button" class="btn btn--primary" data-spin data-focus="spin" ${state.spinning ? "disabled" : ""}>${t(state.spinning ? "wheel.spinning" : "wheel.spin")}</button>`}
          </div>
          ${!state.spinning && !won ? `<button type="button" class="link-btn" data-go="config" data-focus="wheel-back">← ${t("wheel.backToBuild")}</button>` : ""}
          <p class="wheel-view__note">${t("wheel.note")}</p>
        </div>
      </div>`;
  }

  function pickPrize() {
    const total = PRIZES.reduce((s, p) => s + p.weight, 0);
    let roll = Math.random() * total;
    return PRIZES.find((p) => (roll -= p.weight) < 0) || PRIZES[0];
  }

  function spin() {
    if (state.spinning || state.prize) return;
    const prize = pickPrize();
    const idx = PRIZES.indexOf(prize);
    const jitter = (Math.random() - 0.5) * (SECTOR - 30); // не зупиняємось впритул до межі сектора
    // сектор idx має опинитись під стрілкою (зверху)
    const target = 360 * 6 + ((360 - idx * SECTOR) % 360) + jitter;

    state.spinning = true;
    render();
    const rotor = root.querySelector(".wheel__rotor");
    const ms = window.KERN.reducedMotion() ? 300 : SPIN_MS;
    rotor.style.transition = `transform ${ms}ms cubic-bezier(.12,.6,.08,1)`;
    requestAnimationFrame(() => { rotor.style.transform = `rotate(${target}deg)`; });

    setTimeout(() => {
      state.wheelRot = target % 360;
      state.spinning = false;
      state.prize = prize;
      try { localStorage.setItem(PRIZE_KEY, prize.id); } catch (e) { /* ignore */ }
      render();
      const claim = root.querySelector("[data-claim]");
      if (claim) claim.focus({ preventScroll: true });
    }, ms + 150);
  }

  /* ---------- Кубик ---------- */
  function rollPreset() {
    let i;
    do { i = Math.floor(Math.random() * PRESETS.length); } while (i === state.lastPreset && PRESETS.length > 1);
    const p = PRESETS[i];
    const allowed = new Set(availableMods(p.type).map((m) => m.id));
    state.lastPreset = i;
    state.niche = p.niche;
    state.type = p.type;
    state.mods = new Set(p.mods.filter((m) => allowed.has(m)));
    state.rolled = true;
    state.view = "config";
  }

  /* ---------- Логіка квізу ---------- */
  function recommend(a) {
    let type = { leads: "landing", present: "multipage", automate: "bot", visual: "design" }[a.goal] || "landing";
    if (a.contact === "buy" && type === "landing") type = "multipage";

    const mods = [];
    if (SITE.includes(type)) mods.push("tg-leads");
    if (a.now === "weak" || a.now === "old") mods.push("seo");
    if (a.now === "none") mods.push("brand");
    if (a.contact === "book") mods.push("booking");
    if (a.contact === "buy") mods.push("catalog");
    if (a.contact === "msg" && type === "bot") mods.push("autoreply");
    if (type === "bot") mods.push("crm");
    if (a.geo === "world") mods.push("multilang");
    if (a.wow === "wow") mods.push("animations");
    if (type === "design") mods.push("banners", "social");

    const allowed = new Set(availableMods(type).map((m) => m.id));
    return { type, mods: new Set(mods.filter((m) => allowed.has(m))) };
  }

  /* ---------- Відправка білду в форму ---------- */
  // «Запустити проєкт»: спершу колесо (один оберт на людину), потім — форма
  function launch() {
    if (!state.type) {
      const note = root.querySelector("#build-note");
      if (note) note.textContent = t("build.needType");
      return;
    }
    const already = savedPrize();
    if (already) { state.prize = already; submitBuild(); return; }
    state.view = "wheel";
    render();
    root.scrollIntoView({ behavior: window.KERN.reducedMotion() ? "auto" : "smooth", block: "start" });
    const btn = root.querySelector("[data-spin]");
    if (btn) btn.focus({ preventScroll: true });
  }

  function submitBuild() {
    const c = calc(state.type, state.mods);
    const ty = byId(TYPES, state.type);
    const modNames = [...state.mods].map((id) => pick(byId(MODULES, id).name));

    const lines = [
      t("build.msgHead"),
      state.niche ? `${t("build.example")}: ${pick(state.niche)}` : null,
      `${t("build.type")}: ${pick(ty.name)}`,
      modNames.length ? `${t("build.modules")}: ${modNames.join(", ")}` : null,
      `${t("build.level")}: LV ${c.level + 1} · ${pick(LEVELS[c.level].name)}`,
      `${t("build.term")}: ${c.days[0]}–${c.days[1]} ${t("build.days")}`,
      state.prize ? `${t("build.bonusLine")}: ${pick(state.prize.full)}` : null
    ].filter(Boolean);

    const form = document.getElementById("contact-form");
    form.querySelector('[name="message"]').value = lines.join("\n");

    const services = new Set([ty.service]);
    state.mods.forEach((id) => { const m = byId(MODULES, id); if (m.service) services.add(m.service); });
    form.querySelectorAll('[name="service"]').forEach((cb) => { cb.checked = services.has(cb.value); });

    const status = document.getElementById("form-status");
    status.textContent = state.prize
      ? t("build.launchedBonus").replace("{p}", pick(state.prize.full))
      : t("build.launched");
    status.className = "form__status is-success";

    document.getElementById("contact").scrollIntoView({ behavior: window.KERN.reducedMotion() ? "auto" : "smooth" });
    setTimeout(() => form.querySelector('[name="name"]').focus({ preventScroll: true }), 600);
  }

  /* ---------- Події ---------- */
  root.addEventListener("click", (e) => {
    const el = e.target.closest("button");
    if (!el || !root.contains(el)) return;

    if (el.dataset.go) {
      state.view = el.dataset.go;
      if (state.view === "quiz") { state.q = 0; state.answers = {}; }
      render();
      const first = root.querySelector("button");
      if (first) first.focus({ preventScroll: true });
      return;
    }
    if ("lucky" in el.dataset) {
      rollPreset();
      render();
      const dice = root.querySelector("[data-lucky]");
      if (dice) dice.focus({ preventScroll: true });
      state.rolled = false; // анімація кубика лише на один рендер
      return;
    }
    if ("spin" in el.dataset) { spin(); return; }
    if ("claim" in el.dataset) { state.view = "config"; render(); submitBuild(); return; }

    if (el.dataset.type) {
      if (state.type !== el.dataset.type) state.niche = null;
      state.type = el.dataset.type;
      const allowed = new Set(availableMods(state.type).map((m) => m.id));
      state.mods = new Set([...state.mods].filter((m) => allowed.has(m)));
    } else if (el.dataset.mod) {
      const id = el.dataset.mod;
      state.mods.has(id) ? state.mods.delete(id) : state.mods.add(id);
    } else if ("reset" in el.dataset) {
      state.type = null; state.mods = new Set(); state.niche = null; prevLevel = 0;
    } else if (el.dataset.answer) {
      state.answers[QUESTIONS[state.q].id] = el.dataset.answer;
      if (state.q < QUESTIONS.length - 1) state.q += 1;
      else { state.rec = recommend(state.answers); state.view = "result"; }
      render();
      const first = root.querySelector(".opt, .btn");
      if (first) first.focus({ preventScroll: true });
      return;
    } else if ("quizBack" in el.dataset) {
      if (state.q > 0) state.q -= 1; else state.view = "start";
    } else if ("openRec" in el.dataset) {
      state.type = state.rec.type; state.mods = new Set(state.rec.mods); prevLevel = 0;
      state.view = "config";
    } else if ("launch" in el.dataset) {
      launch();
      return;
    } else {
      return;
    }
    render();
  });

  document.addEventListener("kern:langchange", render);

  if (wheelParam === "demo") {
    // готовий приклад білду + колесо, щоб одразу показати
    rollPreset();
    state.rolled = false;
    state.view = "wheel";
    render();
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    const goToWheel = () => setTimeout(() => root.scrollIntoView({ block: "start" }), 50);
    document.readyState === "complete" ? goToWheel() : window.addEventListener("load", goToWheel);
  } else {
    render();
  }
})();
