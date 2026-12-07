/* Winter Edition Game Shell — ENG / RU / UZB i18n, Dark/Light themes, Snowfall, Fireworks & 3D Door transitions.
 * Plain JS, zero external dependencies, works on file://, localhost, and GitHub Pages.
 */
(function () {
  "use strict";

  var registry = {};
  window.registerRoom = function (room) {
    if (room && room.slot) { registry[room.slot] = room; }
  };

  var TEAM = window.TEAM || { name: "Team name", slots: [] };
  var slots = Array.isArray(TEAM.slots) ? TEAM.slots : [];
  var STORE_KEY = "ml-escape-room:" + (TEAM.name || "team");
  var LANG_KEY = "ml-escape:lang";
  var THEME_KEY = "ml-escape:theme";
  var CODE_RE = /^[A-Z0-9]{4,12}$/;
  var REDUCED_MOTION = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var I18N = {
    en: {
      docTitle: "ML Escape Room · Winter Edition",
      brand: "ML Escape Room",
      brandSub: "Winter Edition · Interactive ML",
      navDemo: "Example room",
      navCheck: "Check rooms",
      navRestart: "Restart",
      themeToLight: "Light",
      themeToDark: "Dark",
      heroBadge: "❄ Winter ML Vault · AI-M6",
      readyPill: function (r, total) { return r + " / " + total + " ready"; },
      startLead: "Solve each winter ML chamber to earn its exit code. Enter the code below to unlock the next frosty door.",
      how1: "Solve the ML puzzle inside the winter chamber",
      how2: "Reveal the exit code word",
      how3: "Enter the code below to unlock the frosty door",
      roomsHeading: "Escape Sequence",
      startBtn: "Enter the Vault",
      continueBtn: "Continue Escape",
      seeResultBtn: "View Summary",
      noteNone: "No room is ready yet. Open the Example room to see how a finished room works.",
      noteReady: function (r, total) {
        return r === total
          ? "All " + total + " winter chambers are ready to play."
          : r + " of " + total + " rooms ready. Rooms under construction are skipped.";
      },
      tagSolved: "✓ Solved",
      tagCurrent: "● Current",
      tagLocked: "Locked",
      tagNoCode: "Under construction (no code)",
      tagTodo: "Under construction",
      authorBy: function (a) { return "Author: " + a; },
      roomWord: "Room",
      ofWord: "of",
      lockLabel: "Door code word",
      lockSub: "Solve the puzzle above, then enter the code word shown in the exit box.",
      lockSubReady: "Chamber solved! Enter the code shown above to unlock the vault door.",
      codePlaceholder: "ENTER CODE",
      openDoorBtn: "Unlock door",
      errEmptyCode: "Type the code word first.",
      errWrongCode: "That code does not open the door. Check the room again.",
      msgDoorNext: "Door unlocked! Stepping into the next winter chamber.",
      msgRoomSolved: "Chamber solved! Enter the code word shown above to open the door.",
      doorOpening: "Door unlocking...",
      doorEscaped: "Final gate opening!",
      endBadge: "✨❄ Escape Complete",
      endTitle: "You escaped!",
      endLead: function (n, skipped) {
        var s = "You unlocked all " + n + " winter chamber" + (n === 1 ? "" : "s") + ".";
        if (skipped.length) { s += " Still under construction: " + skipped.join(", ") + "."; }
        return s;
      },
      endRestart: "Play again",
      endCheck: "View room check",
      summaryHeading: "ML Lessons Recap",
      factLabel: "Takeaway",
      lessonLabel: "Lesson",
      confirmRestart: function (name) { return "Clear progress for \"" + name + "\" and start over?"; }
    },
    ru: {
      docTitle: "ML Escape Room · Зимний выпуск",
      brand: "ML Escape Room",
      brandSub: "Winter Edition · Задачи ML",
      navDemo: "Демо-комната",
      navCheck: "Проверка комнат",
      navRestart: "Сначала",
      themeToLight: "Светлая",
      themeToDark: "Тёмная",
      heroBadge: "❄ Зимний ML-квест · AI-M6",
      readyPill: function (r, total) { return r + " / " + total + " готово"; },
      startLead: "Решите ML-головоломку в каждом зимнем зале, чтобы получить кодовое слово. Введите код ниже, чтобы открыть следующую ледяную дверь.",
      how1: "Решите ML-задачу внутри зимней комнаты",
      how2: "Получите кодовое слово выхода",
      how3: "Введите код ниже и откройте следующую дверь",
      roomsHeading: "Маршрут комнат",
      startBtn: "Войти в квест",
      continueBtn: "Продолжить",
      seeResultBtn: "Итог",
      noteNone: "Пока нет готовых комнат. Откройте демо-комнату, чтобы посмотреть пример.",
      noteReady: function (r, total) {
        return r === total
          ? "Все " + total + " зимние комнаты готовы к прохождению."
          : "Готово комнат: " + r + " из " + total + ". Неготовые комнаты пропускаются.";
      },
      tagSolved: "✓ Решено",
      tagCurrent: "● Текущая",
      tagLocked: "Закрыта",
      tagNoCode: "В разработке (нет кода)",
      tagTodo: "В разработке",
      authorBy: function (a) { return "Автор: " + a; },
      roomWord: "Комната",
      ofWord: "из",
      lockLabel: "Кодовое слово двери",
      lockSub: "Решите задачу выше и введите полученный код в это поле.",
      lockSubReady: "Комната пройдена! Введите показанный код ниже, чтобы открыть дверь.",
      codePlaceholder: "ВВЕДИТЕ КОД",
      openDoorBtn: "Открыть дверь",
      errEmptyCode: "Сначала введите кодовое слово.",
      errWrongCode: "Этот код не открывает дверь. Проверьте ответ в комнате.",
      msgDoorNext: "Дверь открыта! Добро пожаловать в следующую комнату.",
      msgRoomSolved: "Комната пройдена! Введите показанный код, чтобы открыть дверь.",
      doorOpening: "Дверь открывается...",
      doorEscaped: "Финальные ворота открываются!",
      endBadge: "✨❄ Побег завершён",
      endTitle: "Вы выбрались!",
      endLead: function (n, skipped) {
        var s = "Открыто зимних комнат: " + n + ".";
        if (skipped.length) { s += " Ещё в разработке: " + skipped.join(", ") + "."; }
        return s;
      },
      endRestart: "Играть снова",
      endCheck: "Проверка комнат",
      summaryHeading: "Пройденные ML-выводы",
      factLabel: "Вывод",
      lessonLabel: "Урок",
      confirmRestart: function (name) { return "Сбросить прогресс команды \"" + name + "\" и начать заново?"; }
    },
    uz: {
      docTitle: "ML Escape Room · Qishki nashr",
      brand: "ML Escape Room",
      brandSub: "Qishki nashr · Interaktiv ML",
      navDemo: "Namuna xona",
      navCheck: "Xonalarni tekshirish",
      navRestart: "Qaytadan",
      themeToLight: "Yorug‘",
      themeToDark: "Qorong‘i",
      heroBadge: "❄ Qishki ML Laboratoriya · AI-M6",
      readyPill: function (r, total) { return r + " / " + total + " tayyor"; },
      startLead: "Har bir qishki xonadagi ML topishmog‘ini yechib kod so‘zini oling. Keyingi muzli eshikni ochish uchun kodni xona ostiga kiriting.",
      how1: "Qishki xona ichidagi ML topishmoqni yeching",
      how2: "Chiqish kod so‘zini oling",
      how3: "Keyingi eshikni ochish uchun kodni kiriting",
      roomsHeading: "Xonalar ketma-ketligi",
      startBtn: "Boshlash",
      continueBtn: "Davom etish",
      seeResultBtn: "Natijani ko‘rish",
      noteNone: "Hozircha tayyor xona yo‘q. Namuna xonani ochib ko‘rishingiz mumkin.",
      noteReady: function (r, total) {
        return r === total
          ? "Barcha " + total + " ta qishki xona o‘ynashga tayyor."
          : total + " ta xonadan " + r + " tasi tayyor. Tayyor bo‘lmaganlari o‘tkazib yuboriladi.";
      },
      tagSolved: "✓ Yechildi",
      tagCurrent: "● Joriy",
      tagLocked: "Yopiq",
      tagNoCode: "Tayyorlanmoqda (kod yo‘q)",
      tagTodo: "Tayyorlanmoqda",
      authorBy: function (a) { return "Muallif: " + a; },
      roomWord: "Xona",
      ofWord: "/",
      lockLabel: "Eshik kod so‘zi",
      lockSub: "Yuqoridagi topishmoqni yeching va chiqqan kod so‘zini shu yerga kiriting.",
      lockSubReady: "Xona yechildi! Eshikni ochish uchun yuqoridagi kodni kiriting.",
      codePlaceholder: "KODNI KIRITING",
      openDoorBtn: "Eshikni ochish",
      errEmptyCode: "Avval kod so‘zini kiriting.",
      errWrongCode: "Bu kod eshikni ochmaydi. Xonani qayta tekshiring.",
      msgDoorNext: "Eshik ochildi! Keyingi xonaga o‘tildi.",
      msgRoomSolved: "Xona yechildi! Eshikni ochish uchun ko‘rsatilgan kodni pastga kiriting.",
      doorOpening: "Eshik ochilmoqda...",
      doorEscaped: "Yakuniy darvoza ochilmoqda!",
      endBadge: "✨❄ Qishki kvest yechildi",
      endTitle: "Siz chiqib ketdingiz!",
      endLead: function (n, skipped) {
        var s = "Siz barcha " + n + " ta qishki xonani ochdingiz.";
        if (skipped.length) { s += " Hali tayyor emas: " + skipped.join(", ") + "."; }
        return s;
      },
      endRestart: "Qayta o‘ynash",
      endCheck: "Xonalar tekshiruvi",
      summaryHeading: "ML dars xulosalari",
      factLabel: "Xulosa",
      lessonLabel: "Dars",
      confirmRestart: function (name) { return "\"" + name + "\" jamoasi natijasini tozalab, boshidan boshlaysizmi?"; }
    }
  };

  var SUN_SVG = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>';
  var MOON_SVG = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>';

  var lang = "en";
  var theme = document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
  var roomSolvedPending = false;
  var lockMsgState = { key: null, cls: "" };

  try {
    var savedLang = window.localStorage.getItem(LANG_KEY);
    if (savedLang && I18N[savedLang]) { lang = savedLang; }
  } catch (e) {}

  function $(id) { return document.getElementById(id); }
  function normalize(s) { return String(s || "").replace(/\s+/g, "").toUpperCase(); }
  function el(tag, text, cls) {
    var n = document.createElement(tag);
    if (text) { n.textContent = text; }
    if (cls) { n.className = cls; }
    return n;
  }

  // ---------- Winter Snowfall, Fireworks & 3D Door ----------
  function initSnow() {
    var canvas = $("snow-canvas");
    if (!canvas || REDUCED_MOTION) { return; }
    var ctx = canvas.getContext("2d");
    var flakes = [];
    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener("resize", resize);
    for (var i = 0; i < 65; i++) {
      flakes.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: 1.2 + Math.random() * 2.5,
        vy: 0.45 + Math.random() * 0.9,
        vx: (Math.random() - 0.5) * 0.45,
        a: 0.25 + Math.random() * 0.55
      });
    }
    function tick() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      var rgb = theme === "light" ? "56, 139, 224" : "232, 246, 255";
      for (var j = 0; j < flakes.length; j++) {
        var f = flakes[j];
        f.y += f.vy;
        f.x += f.vx + Math.sin(f.y * 0.015) * 0.25;
        if (f.y > canvas.height + 6) { f.y = -6; f.x = Math.random() * canvas.width; }
        if (f.x > canvas.width + 6) { f.x = -6; }
        if (f.x < -6) { f.x = canvas.width + 6; }
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(" + rgb + ", " + f.a + ")";
        ctx.fill();
      }
      window.requestAnimationFrame(tick);
    }
    window.requestAnimationFrame(tick);
  }

  var fwSparks = [];
  var fwRunning = false;
  function stepFw(ctx, canvas) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (var i = fwSparks.length - 1; i >= 0; i--) {
      var s = fwSparks[i];
      s.x += s.vx;
      s.y += s.vy;
      s.vy += 0.06;
      s.vx *= 0.985;
      s.life -= s.decay;
      if (s.life <= 0) { fwSparks.splice(i, 1); continue; }
      ctx.globalAlpha = Math.max(0, s.life);
      ctx.beginPath();
      ctx.arc(s.x, s.y, 2.3, 0, Math.PI * 2);
      ctx.fillStyle = s.color;
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (fwSparks.length > 0) {
      window.requestAnimationFrame(function () { stepFw(ctx, canvas); });
    } else {
      fwRunning = false;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  function launchFireworks(bursts) {
    var canvas = $("fw-canvas");
    if (!canvas || REDUCED_MOTION) { return; }
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    var ctx = canvas.getContext("2d");
    var colors = ["#ffd166", "#8be0ff", "#6ef3c5", "#ffffff", "#ff9ca8"];
    var count = bursts || 3;
    for (var b = 0; b < count; b++) {
      (function (delay) {
        window.setTimeout(function () {
          var cx = canvas.width * (0.22 + Math.random() * 0.56);
          var cy = canvas.height * (0.18 + Math.random() * 0.34);
          var col = colors[Math.floor(Math.random() * colors.length)];
          for (var i = 0; i < 42; i++) {
            var ang = (Math.PI * 2 * i) / 42 + (Math.random() - 0.5) * 0.15;
            var spd = 2.2 + Math.random() * 4.4;
            fwSparks.push({
              x: cx, y: cy,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd,
              life: 1,
              decay: 0.014 + Math.random() * 0.012,
              color: Math.random() > 0.35 ? col : "#ffffff"
            });
          }
          if (!fwRunning) {
            fwRunning = true;
            stepFw(ctx, canvas);
          }
        }, delay * 210);
      })(b);
    }
  }

  function playDoorTransition(caption, cb) {
    if (REDUCED_MOTION) { cb(); return; }
    var ov = $("shell-door");
    $("shell-door-msg").textContent = caption;
    ov.hidden = false;
    ov.classList.remove("opening", "entering");
    void ov.offsetWidth;
    ov.classList.add("opening");
    window.setTimeout(function () { ov.classList.add("entering"); }, 340);
    window.setTimeout(function () {
      ov.hidden = true;
      ov.classList.remove("opening", "entering");
      cb();
    }, 900);
  }

  // ---------- Registry & State ----------
  function kind(slot) {
    var r = registry[slot];
    if (!r) { return "missing"; }
    if (r.status !== "ready") { return "todo"; }
    return CODE_RE.test(normalize(r.code)) ? "ready" : "nocode";
  }
  function label(slot) {
    var r = registry[slot];
    return r && r.title ? r.title : slot;
  }
  function readySlots() { return slots.filter(function (s) { return kind(s) === "ready"; }); }

  var state = { started: false, done: false, current: null, solved: [] };
  function load() {
    try {
      var raw = window.localStorage.getItem(STORE_KEY);
      if (raw) {
        var s = JSON.parse(raw);
        if (s && Array.isArray(s.solved)) { state = s; }
      }
    } catch (e) {}
  }
  function save() {
    try { window.localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) {}
  }
  function clearSaved() {
    try { window.localStorage.removeItem(STORE_KEY); } catch (e) {}
  }

  var screens = ["screen-start", "screen-game", "screen-end"];
  function activeScreen() {
    for (var i = 0; i < screens.length; i++) {
      if (!$(screens[i]).hidden) { return screens[i]; }
    }
    return "screen-start";
  }
  function show(id) {
    screens.forEach(function (s) { $(s).hidden = (s !== id); });
  }

  function tagFor(slot) {
    var L = I18N[lang];
    var k = kind(slot);
    if (state.solved.indexOf(slot) !== -1) { return [L.tagSolved, "pill pill-good", "solved"]; }
    if (k === "ready") {
      var isNow = slot === state.current && state.started && !state.done;
      return [isNow ? L.tagCurrent : L.tagLocked, isNow ? "pill pill-accent" : "pill", isNow ? "now" : "locked"];
    }
    if (k === "nocode") { return [L.tagNoCode, "pill pill-bad", "skip"]; }
    return [L.tagTodo, "pill pill-bad", "skip"];
  }

  function syncFrameSettings() {
    var frame = $("room-frame");
    if (!frame || !frame.contentWindow) { return; }
    try {
      frame.contentWindow.postMessage({ type: "ml-theme", theme: theme }, "*");
      frame.contentWindow.postMessage({ type: "ml-lang", lang: lang }, "*");
    } catch (e) {}
  }

  function applyChromeI18n() {
    var L = I18N[lang];
    document.documentElement.lang = lang;
    document.title = L.docTitle;
    $("ui-brand").textContent = L.brand;
    $("ui-brand-sub").textContent = L.brandSub;
    $("ui-nav-demo").textContent = L.navDemo;
    $("ui-nav-check").textContent = L.navCheck;
    $("restart").textContent = L.navRestart;
    $("theme-icon").innerHTML = theme === "dark" ? SUN_SVG : MOON_SVG;
    $("ui-theme-label").textContent = theme === "dark" ? L.themeToLight : L.themeToDark;
    $("theme-toggle").setAttribute("aria-pressed", theme === "light" ? "true" : "false");

    var langBtns = document.querySelectorAll(".seg-btn[data-lang]");
    for (var i = 0; i < langBtns.length; i++) {
      langBtns[i].setAttribute("aria-pressed", langBtns[i].getAttribute("data-lang") === lang ? "true" : "false");
    }

    $("ui-hero-badge").textContent = L.heroBadge;
    $("ui-start-lead").textContent = L.startLead;
    $("ui-how-1").textContent = L.how1;
    $("ui-how-2").textContent = L.how2;
    $("ui-how-3").textContent = L.how3;
    $("ui-rooms-heading").textContent = L.roomsHeading;

    $("ui-lock-label").textContent = L.lockLabel;
    $("ui-lock-sub").textContent = roomSolvedPending ? L.lockSubReady : L.lockSub;
    $("code-input").setAttribute("placeholder", L.codePlaceholder);
    $("ui-open-door").textContent = L.openDoorBtn;

    $("ui-end-badge").textContent = L.endBadge;
    $("ui-end-title").textContent = L.endTitle;
    $("end-restart").textContent = L.endRestart;
    $("end-check").textContent = L.endCheck;
    $("ui-summary-heading").textContent = L.summaryHeading;

    if (lockMsgState.key && L[lockMsgState.key]) {
      setMsgRaw(L[lockMsgState.key], lockMsgState.cls);
    }
  }

  function renderStart() {
    var L = I18N[lang];
    $("team-name").textContent = TEAM.name || "Team name";
    var list = $("room-list");
    list.textContent = "";
    slots.forEach(function (slot, i) {
      var r = registry[slot] || {};
      var t = tagFor(slot);
      var li = el("li", "", "room-card");
      if (kind(slot) === "ready") { li.classList.add("is-ready"); }
      if (t[2] === "solved") { li.classList.add("is-solved"); }
      if (t[2] === "now") { li.classList.add("is-current"); }

      var top = el("div", "", "room-card-top");
      top.appendChild(el("span", "ROOM " + String(i + 1).padStart(2, "0"), "room-num"));
      top.appendChild(el("span", t[0], t[1]));
      li.appendChild(top);

      li.appendChild(el("h3", label(slot), "room-card-title"));
      if (r.topic) {
        li.appendChild(el("p", r.topic, "room-card-meta"));
      }

      var foot = el("div", "", "room-card-foot");
      foot.appendChild(el("span", r.lesson ? r.lesson : "—"));
      foot.appendChild(el("span", r.author ? L.authorBy(r.author) : ""));
      li.appendChild(foot);

      list.appendChild(li);
    });

    var ready = readySlots().length;
    $("start-ready-pill").textContent = L.readyPill(ready, slots.length);
    var btn = $("start");
    var note = $("start-note");
    if (ready === 0) {
      note.textContent = L.noteNone;
      btn.textContent = L.startBtn;
      btn.disabled = true;
    } else {
      btn.disabled = false;
      btn.textContent = state.started && !state.done ? L.continueBtn : (state.done ? L.seeResultBtn : L.startBtn);
      note.textContent = L.noteReady(ready, slots.length);
    }
    show("screen-start");
  }

  function renderProgress() {
    var L = I18N[lang];
    var box = $("progress");
    box.textContent = "";
    slots.forEach(function (slot, idx) {
      var t = tagFor(slot);
      var cls = "prog-step";
      if (t[2] === "solved") { cls += " solved"; }
      else if (t[2] === "now") { cls += " now"; }
      else if (t[2] === "skip") { cls += " skip"; }
      box.appendChild(el("span", (idx + 1) + ". " + label(slot) + " · " + t[0], cls));
    });

    if (state.current) {
      var n = slots.indexOf(state.current) + 1;
      var r = registry[state.current];
      $("room-step-pill").textContent = L.roomWord + " " + n + " " + L.ofWord + " " + slots.length;
      if (r && r.lesson) {
        $("room-lesson-pill").textContent = r.lesson + (r.topic ? " · " + r.topic : "");
        $("room-lesson-pill").hidden = false;
      } else {
        $("room-lesson-pill").hidden = true;
      }
      $("room-heading").textContent = label(state.current);
    }
  }

  function openRoom(slot) {
    state.current = slot;
    roomSolvedPending = false;
    save();
    var frame = $("room-frame");
    frame.style.height = "";
    frame.src = "rooms/" + slot + "/index.html";
    frame.title = label(slot);
    var lock = $("lock");
    lock.classList.remove("glow", "shake");
    $("code-input").value = "";
    $("ui-lock-sub").textContent = I18N[lang].lockSub;
    setMsgKey(null, "");
    renderProgress();
    show("screen-game");
  }

  function setMsgRaw(text, cls) {
    var m = $("lock-msg");
    m.textContent = text;
    m.className = "lock-msg" + (cls ? " " + cls : "");
  }
  function setMsgKey(key, cls) {
    lockMsgState = { key: key, cls: cls || "" };
    setMsgRaw(key && I18N[lang][key] ? I18N[lang][key] : "", cls || "");
  }

  function nextUnsolved() {
    var r = readySlots();
    for (var i = 0; i < r.length; i++) {
      if (state.solved.indexOf(r[i]) === -1) { return r[i]; }
    }
    return null;
  }

  function renderEnd() {
    var L = I18N[lang];
    var ul = $("summary");
    ul.textContent = "";
    var skipped = [];
    slots.forEach(function (slot) {
      var r = registry[slot];
      if (state.solved.indexOf(slot) !== -1 && r) {
        var li = el("li");
        var top = el("div", "", "summary-top");
        top.appendChild(el("h3", r.title + (r.topic ? " — " + r.topic : "")));
        if (r.lesson) { top.appendChild(el("span", L.lessonLabel + ": " + r.lesson, "pill pill-info")); }
        li.appendChild(top);
        if (r.fact) { li.appendChild(el("p", L.factLabel + ": " + r.fact)); }
        ul.appendChild(li);
      } else if (kind(slot) !== "ready") {
        skipped.push(label(slot));
      }
    });
    $("end-lead").textContent = L.endLead(state.solved.length, skipped);
    show("screen-end");
    $("main").focus();
  }

  function setLanguage(next, broadcast) {
    if (!I18N[next] || next === lang) { return; }
    lang = next;
    try { window.localStorage.setItem(LANG_KEY, next); } catch (e) {}
    applyChromeI18n();
    var screen = activeScreen();
    if (screen === "screen-start") { renderStart(); }
    else if (screen === "screen-game") { renderProgress(); }
    else if (screen === "screen-end") { renderEnd(); }
    if (broadcast) { syncFrameSettings(); }
  }

  function toggleTheme() {
    theme = theme === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", theme);
    try { window.localStorage.setItem(THEME_KEY, theme); } catch (e) {}
    applyChromeI18n();
    syncFrameSettings();
  }

  function onStart() {
    if (state.done) { renderEnd(); return; }
    state.started = true;
    var slot = state.current && kind(state.current) === "ready" && state.solved.indexOf(state.current) === -1
      ? state.current : nextUnsolved();
    if (!slot) { state.done = true; save(); renderEnd(); return; }
    playDoorTransition(I18N[lang].doorOpening, function () {
      openRoom(slot);
      window.scrollTo(0, 0);
      try { $("room-heading").focus({ preventScroll: true }); } catch (err) { $("room-heading").focus(); }
    });
  }

  function onSubmit(e) {
    e.preventDefault();
    var slot = state.current;
    var r = registry[slot];
    if (!r) { return; }
    var typed = normalize($("code-input").value);
    if (!typed) { setMsgKey("errEmptyCode", "bad"); return; }
    if (typed === normalize(r.code)) {
      if (state.solved.indexOf(slot) === -1) { state.solved.push(slot); }
      var nxt = nextUnsolved();
      launchFireworks(nxt ? 3 : 6);
      if (nxt) {
        save();
        playDoorTransition(I18N[lang].doorOpening, function () {
          openRoom(nxt);
          setMsgKey("msgDoorNext", "good");
          window.scrollTo(0, 0);
          try { $("room-heading").focus({ preventScroll: true }); } catch (err) { $("room-heading").focus(); }
        });
      } else {
        state.done = true;
        save();
        playDoorTransition(I18N[lang].doorEscaped, function () {
          renderEnd();
        });
      }
    } else {
      setMsgKey("errWrongCode", "bad");
      var lock = $("lock");
      lock.classList.remove("shake");
      void lock.offsetWidth;
      lock.classList.add("shake");
      $("code-input").select();
    }
  }

  function onMessage(e) {
    var frame = $("room-frame");
    if (!e.data || e.source !== frame.contentWindow) { return; }
    if (e.data.type === "room-solved") {
      roomSolvedPending = true;
      $("lock").classList.add("glow");
      $("ui-lock-sub").textContent = I18N[lang].lockSubReady;
      setMsgKey("msgRoomSolved", "good");
      launchFireworks(4);
      $("code-input").focus();
    } else if (e.data.type === "ml-height" && typeof e.data.height === "number") {
      var h = Math.max(460, Math.min(2800, Math.ceil(e.data.height) + 8));
      frame.style.height = h + "px";
    } else if (e.data.type === "ml-lang" && I18N[e.data.lang]) {
      setLanguage(e.data.lang, false);
    } else if (e.data.type === "ml-theme" && (e.data.theme === "dark" || e.data.theme === "light")) {
      if (e.data.theme !== theme) {
        theme = e.data.theme;
        document.documentElement.setAttribute("data-theme", theme);
        try { window.localStorage.setItem(THEME_KEY, theme); } catch (err) {}
        applyChromeI18n();
      }
    }
  }

  function onRestart() {
    if (!window.confirm(I18N[lang].confirmRestart(TEAM.name || "team"))) { return; }
    clearSaved();
    state = { started: false, done: false, current: null, solved: [] };
    roomSolvedPending = false;
    $("room-frame").removeAttribute("src");
    renderStart();
    $("main").focus();
  }

  function init() {
    initSnow();
    load();
    state.solved = state.solved.filter(function (s) { return kind(s) === "ready"; });
    applyChromeI18n();

    $("start").addEventListener("click", onStart);
    $("lock").addEventListener("submit", onSubmit);
    $("restart").addEventListener("click", onRestart);
    $("end-restart").addEventListener("click", onRestart);
    $("theme-toggle").addEventListener("click", toggleTheme);
    $("room-frame").addEventListener("load", syncFrameSettings);

    document.addEventListener("click", function (e) {
      var btn = e.target.closest ? e.target.closest(".seg-btn[data-lang]") : null;
      if (btn) { setLanguage(btn.getAttribute("data-lang"), true); }
    });

    window.addEventListener("message", onMessage);

    if (state.started && !state.done && state.current && kind(state.current) === "ready") {
      openRoom(state.current);
    } else {
      renderStart();
    }
  }

  function loadRooms() {
    var pending = slots.length;
    if (pending === 0) { init(); return; }
    slots.forEach(function (slot) {
      var s = document.createElement("script");
      s.src = "rooms/" + slot + "/room.js";
      function finish() { pending -= 1; if (pending === 0) { init(); } }
      s.onload = finish;
      s.onerror = finish;
      document.head.appendChild(s);
    });
  }

  loadRooms();
})();
