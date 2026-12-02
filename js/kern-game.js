/* =========================================================
   Kern Studio — міні-гра «Kern it»
   Гравець вирівнює відстані між літерами; крайні літери зафіксовані.
   Еталонні позиції вимірюються з реального тексту (з кернінгом шрифту).
   Усі позиції зберігаються в em, тому гра коректно масштабується.
   ========================================================= */
(() => {
  const stage = document.getElementById("game-stage");
  if (!stage || !window.KERN) return;

  const { t } = window.KERN;
  const roundEl = document.getElementById("game-round");
  const scoreEl = document.getElementById("game-score");
  const actionsEl = document.getElementById("game-actions");

  const WORDS = { uk: ["KERN", "ДИЗАЙН", "ТОЧНІСТЬ"], en: ["KERN", "DESIGN", "PRECISE"] };
  const TOLERANCE_EM = 0.2;   // середня похибка, за якої точність = 0%
  const MAX_FS = 128;
  const TRACK_EM = 0.06;

  const game = { phase: "intro", round: 0, scores: [], words: [], letters: [], widthEm: 0, fs: 64, lastScore: null };

  /* ---------- Вимірювання еталонних позицій ---------- */
  function measure(word) {
    const probe = document.createElement("span");
    probe.className = "game__probe";
    probe.textContent = word;
    stage.appendChild(probe);
    const base = probe.getBoundingClientRect();
    const size = parseFloat(getComputedStyle(probe).fontSize);
    const range = document.createRange();
    const node = probe.firstChild;
    const chars = Array.from(word);
    let offset = 0;
    const positions = chars.map((ch) => {
      range.setStart(node, offset);
      range.setEnd(node, offset + ch.length);
      const r = range.getBoundingClientRect();
      offset += ch.length;
      return { ch, x: (r.left - base.left) / size, w: r.width / size };
    });
    probe.remove();
    // Inter Tight 900 дуже щільний — додаємо легкий трекінг, щоб літери не злипались
    positions.forEach((p, i) => { p.x += i * TRACK_EM; });
    const last = positions[positions.length - 1];
    return { positions, widthEm: last.x + last.w };
  }

  /* ---------- Раунд ---------- */
  function startRound() {
    const word = game.words[game.round];
    const { positions, widthEm } = measure(word);
    game.widthEm = widthEm;
    const lastIdx = positions.length - 1;

    // Перемішуємо інтервали: кожен крок між літерами множимо на 0.7–1.35,
    // потім нормалізуємо, щоб крайні літери лишились на місці. Порядок літер зберігається.
    const scrambled = () => {
      const steps = positions.slice(1).map((p, i) => (p.x - positions[i].x) * (0.86 + Math.random() * 0.4));
      const k = (positions[lastIdx].x - positions[0].x) / steps.reduce((a, b) => a + b, 0);
      let x = positions[0].x;
      return positions.map((p, i) => (i === 0 ? x : (x += steps[i - 1] * k)));
    };
    let pos = scrambled();
    for (let tries = 0; tries < 20; tries++) {
      const err = pos.slice(1, -1).reduce((s, x, i) => s + Math.abs(x - positions[i + 1].x), 0) / Math.max(1, lastIdx - 1);
      if (err > 0.045) break; // не стартуємо з майже правильного слова
      pos = scrambled();
    }

    game.letters = positions.map((p, i) => ({
      ch: p.ch, correct: p.x, pos: pos[i], fixed: i === 0 || i === lastIdx
    }));

    game.phase = "play";
    game.lastScore = null;
    build();
  }

  // літера не може налізти на сусідів більше ніж на 30% їхнього реального кроку
  function minMax(i) {
    const L = game.letters;
    return [
      L[i - 1].pos + (L[i].correct - L[i - 1].correct) * 0.7,
      L[i + 1].pos - (L[i + 1].correct - L[i].correct) * 0.7
    ];
  }

  /* ---------- Рендер сцени ---------- */
  function layout() {
    const w = stage.clientWidth;
    game.fs = Math.min(MAX_FS, Math.floor((w * 0.86) / Math.max(game.widthEm, 1)));
    stage.style.setProperty("--fs", `${game.fs}px`);
    stage.style.height = `${Math.round(game.fs * 1.45)}px`;
    const origin = (w - game.widthEm * game.fs) / 2;
    stage.querySelectorAll("[data-i]").forEach((el) => {
      const L = game.letters[+el.dataset.i];
      const x = el.classList.contains("game__ghost") ? L.correct : L.pos;
      el.style.transform = `translateX(${origin + x * game.fs}px)`;
    });
  }

  function build() {
    stage.innerHTML = '<span class="game__baseline" aria-hidden="true"></span>';
    if (game.phase === "intro" || game.phase === "done") {
      stage.innerHTML += `<div class="game__screen">${screenHTML()}</div>`;
      stage.style.height = "";
      renderUI();
      return;
    }
    game.letters.forEach((L, i) => {
      const el = document.createElement("span");
      el.className = "game__letter" + (L.fixed ? " is-fixed" : "");
      el.textContent = L.ch;
      el.dataset.i = i;
      if (!L.fixed) {
        el.tabIndex = 0;
        el.setAttribute("role", "slider");
        el.setAttribute("aria-label", `${t("game.letter")} ${L.ch}`);
        el.setAttribute("aria-valuemin", "0");
        el.setAttribute("aria-valuemax", "100");
        el.setAttribute("aria-valuenow", "50");
      }
      stage.appendChild(el);
      if (game.phase === "checked") {
        const ghost = document.createElement("span");
        ghost.className = "game__ghost";
        ghost.textContent = L.ch;
        ghost.dataset.i = i;
        ghost.setAttribute("aria-hidden", "true");
        stage.appendChild(ghost);
      }
    });
    stage.classList.toggle("is-checked", game.phase === "checked");
    layout();
    renderUI();
  }

  function screenHTML() {
    if (game.phase === "intro") {
      return `<p class="game__big">KERN&nbsp;IT</p><p class="game__intro">${t("game.intro")}</p>`;
    }
    const total = Math.round(game.scores.reduce((a, b) => a + b, 0) / game.scores.length);
    const rank = total >= 95 ? "r1" : total >= 80 ? "r2" : total >= 60 ? "r3" : "r4";
    return `<p class="game__label">${t("game.total")}</p>
            <p class="game__big">${total}%</p>
            <p class="game__intro">${t("game." + rank)}</p>`;
  }

  function renderUI() {
    const n = game.words.length || 3;
    roundEl.textContent = game.phase === "play" || game.phase === "checked"
      ? `${t("game.round")} ${game.round + 1} / ${n}` : "";
    scoreEl.textContent = game.lastScore !== null ? `${t("game.score")}: ${game.lastScore}%` : "";

    let html = "";
    if (game.phase === "intro") html = `<button type="button" class="btn btn--primary" data-act="start">${t("game.start")}</button>`;
    if (game.phase === "play") html = `<button type="button" class="btn btn--primary" data-act="check">${t("game.check")}</button>`;
    if (game.phase === "checked") {
      const last = game.round === game.words.length - 1;
      html = `<button type="button" class="btn btn--primary" data-act="${last ? "finish" : "next"}">${t(last ? "game.finish" : "game.next")}</button>`;
    }
    if (game.phase === "done") {
      html = `<a href="#contact" class="btn btn--primary">${t("game.cta")}</a>
              <button type="button" class="btn btn--ghost" data-act="start">${t("game.again")}</button>
              <button type="button" class="btn btn--ghost" data-act="share">${t("game.share")}</button>`;
    }
    actionsEl.innerHTML = html;
  }

  /* ---------- Підрахунок ---------- */
  function check() {
    const movable = game.letters.filter((L) => !L.fixed);
    const avgErr = movable.reduce((s, L) => s + Math.abs(L.pos - L.correct), 0) / movable.length;
    const score = Math.round(100 * Math.max(0, 1 - avgErr / TOLERANCE_EM));
    game.scores.push(score);
    game.lastScore = score;
    game.phase = "checked";
    build();
  }

  function newGame() {
    game.words = WORDS[window.KERN.lang()] || WORDS.uk;
    game.round = 0;
    game.scores = [];
    startRound();
  }

  /* ---------- Взаємодія ---------- */
  function moveLetter(i, pos) {
    const [min, max] = minMax(i);
    game.letters[i].pos = Math.min(max, Math.max(min, pos));
    const el = stage.querySelector(`.game__letter[data-i="${i}"]`);
    const origin = (stage.clientWidth - game.widthEm * game.fs) / 2;
    el.style.transform = `translateX(${origin + game.letters[i].pos * game.fs}px)`;
    el.setAttribute("aria-valuenow", String(Math.round(((game.letters[i].pos - min) / (max - min)) * 100)));
  }

  let drag = null;
  stage.addEventListener("pointerdown", (e) => {
    const el = e.target.closest(".game__letter");
    if (!el || el.classList.contains("is-fixed") || game.phase !== "play") return;
    e.preventDefault();
    el.setPointerCapture(e.pointerId);
    el.classList.add("is-dragging");
    drag = { el, i: +el.dataset.i, startX: e.clientX, startPos: game.letters[+el.dataset.i].pos };
  });
  stage.addEventListener("pointermove", (e) => {
    if (!drag) return;
    moveLetter(drag.i, drag.startPos + (e.clientX - drag.startX) / game.fs);
  });
  const endDrag = () => { if (drag) { drag.el.classList.remove("is-dragging"); drag = null; } };
  stage.addEventListener("pointerup", endDrag);
  stage.addEventListener("pointercancel", endDrag);

  stage.addEventListener("keydown", (e) => {
    const el = e.target.closest(".game__letter");
    if (!el || el.classList.contains("is-fixed") || game.phase !== "play") return;
    const step = (e.shiftKey ? 10 : 1) / game.fs; // 1px або 10px
    const i = +el.dataset.i;
    if (e.key === "ArrowLeft") { e.preventDefault(); moveLetter(i, game.letters[i].pos - step); }
    if (e.key === "ArrowRight") { e.preventDefault(); moveLetter(i, game.letters[i].pos + step); }
    if (e.key === "Enter") { e.preventDefault(); check(); }
  });

  actionsEl.addEventListener("click", async (e) => {
    const btn = e.target.closest("[data-act]");
    if (!btn) return;
    const act = btn.dataset.act;
    if (act === "start") newGame();
    if (act === "check") check();
    if (act === "next") { game.round += 1; startRound(); }
    if (act === "finish") { game.phase = "done"; build(); }
    if (act === "share") {
      const total = Math.round(game.scores.reduce((a, b) => a + b, 0) / game.scores.length);
      const text = t("game.shareText").replace("{n}", total);
      const url = location.href.split("#")[0] + "#game";
      try {
        if (navigator.share) await navigator.share({ title: "Kern it", text, url });
        else { await navigator.clipboard.writeText(`${text} ${url}`); btn.textContent = t("game.copied"); }
      } catch (err) { /* користувач скасував */ }
      return;
    }
    const focusTarget = game.phase === "play"
      ? stage.querySelector(".game__letter:not(.is-fixed)")
      : actionsEl.querySelector(".btn");
    if (focusTarget) focusTarget.focus({ preventScroll: true });
  });

  if ("ResizeObserver" in window) {
    new ResizeObserver(() => { if (game.phase === "play" || game.phase === "checked") layout(); }).observe(stage);
  }

  // мова змінилась: оновлюємо підписи; нове слово — лише в новій грі
  document.addEventListener("kern:langchange", () => {
    if (game.phase === "intro" || game.phase === "done") build(); else renderUI();
  });

  const init = () => build();
  (document.fonts && document.fonts.ready) ? document.fonts.ready.then(init) : init();
})();
