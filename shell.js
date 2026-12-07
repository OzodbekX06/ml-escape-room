/* Game shell. Plain JS, zero external dependencies, works on file:// and HTTP. */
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

  var I18N = {
    en: {
      docTitle: "ML Escape Room",
      brand: "ML Escape Room",
      brandSub: "Interactive ML Puzzles",
      navDemo: "Example room",
      navCheck: "Check rooms",
      navRestart: "Restart",
      themeToLight: "Light",
      themeToDark: "Dark",
      heroBadge: "Diagnostic Vault",
      readyPill: function (r, total) { return r + " / " + total + " ready"; },
      startLead: "Solve each machine learning puzzle room to reveal its exit code. Enter the code under the room to unlock the next door.",
      how1: "Solve the ML puzzle inside the room",
      how2: "Reveal the exit code word",
      how3: "Type the code below to unlock the next room",
      roomsHeading: "Escape Sequence",
      startBtn: "Start Escape",
      continueBtn: "Continue Escape",
      seeResultBtn: "View Summary",
      noteNone: "No room is ready yet. Open the Example room to see how a finished room works.",
      noteReady: function (r, total) {
        return r === total
          ? "All " + total + " rooms are ready to play."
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
      lockSubReady: "Code unlocked! Enter the code shown above to open the next door.",
      codePlaceholder: "ENTER CODE",
      openDoorBtn: "Open door",
      errEmptyCode: "Type the code word first.",
      errWrongCode: "That code does not open the door. Check the room again.",
      msgDoorNext: "Door opened! Welcome to the next room.",
      msgRoomSolved: "Room solved! Enter the code word shown above to open the door.",
      endBadge: "All Doors Unlocked",
      endTitle: "You escaped!",
      endLead: function (n, skipped) {
        var s = "You solved " + n + " room" + (n === 1 ? "" : "s") + ".";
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
      docTitle: "ML Escape Room",
      brand: "ML Escape Room",
      brandSub: "Интерактивные ML-задачи",
      navDemo: "Пример комнаты",
      navCheck: "Проверка комнат",
      navRestart: "Сброс",
      themeToLight: "Светлая",
      themeToDark: "Тёмная",
      heroBadge: "Лаборатория ML",
      readyPill: function (r, total) { return r + " / " + total + " готово"; },
      startLead: "Решите ML-головоломку в каждой комнате, чтобы получить кодовое слово. Введите код под комнатой, чтобы открыть следующую дверь.",
      how1: "Решите ML-задачу внутри комнаты",
      how2: "Получите кодовое слово выхода",
      how3: "Введите код ниже, чтобы открыть следующую дверь",
      roomsHeading: "Маршрут комнат",
      startBtn: "Начать игру",
      continueBtn: "Продолжить",
      seeResultBtn: "Итоги игры",
      noteNone: "Пока ни одна комната не готова. Откройте пример комнаты, чтобы увидеть формат.",
      noteReady: function (r, total) {
        return r === total
          ? "Все " + total + " комнаты готовы к прохождению."
          : "Готово комнат: " + r + " из " + total + ". Незавершённые комнаты пропускаются.";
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
      lockSubReady: "Код получен! Введите его ниже, чтобы открыть следующую дверь.",
      codePlaceholder: "ВВЕДИТЕ КОД",
      openDoorBtn: "Открыть дверь",
      errEmptyCode: "Сначала введите кодовое слово.",
      errWrongCode: "Этот код не подходит. Проверьте ответ в комнате.",
      msgDoorNext: "Дверь открыта! Добро пожаловать в следующую комнату.",
      msgRoomSolved: "Комната решена! Введите показанный код, чтобы открыть дверь.",
      endBadge: "Все двери открыты",
      endTitle: "Вы выбрались!",
      endLead: function (n, skipped) {
        var s = "Решено комнат: " + n + ".";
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
      docTitle: "ML Escape Room",
      brand: "ML Escape Room",
      brandSub: "Interaktiv ML topishmoqlar",
      navDemo: "Namuna xona",
      navCheck: "Xonalarni tekshirish",
      navRestart: "Qaytadan",
      themeToLight: "Yorug‘",
      themeToDark: "Qorong‘i",
      heroBadge: "ML Diagnostika",
      readyPill: function (r, total) { return r + " / " + total + " tayyor"; },
      startLead: "Har bir xonadagi mashinaviy o‘qitish topishmog‘ini yechib chiqish kodini oling. Keyingi eshikni ochish uchun kodni xona ostiga kiriting.",
      how1: "Xona ichidagi ML topishmoqni yeching",
      how2: "Chiqish kod so‘zini oling",
      how3: "Keyingi xonani ochish uchun kodni kiriting",
      roomsHeading: "Xonalar ketma-ketligi",
      startBtn: "Boshlash",
      continueBtn: "Davom ettirish",
      seeResultBtn: "Natijani ko‘rish",
      noteNone: "Hali tayyor xona yo‘q. Namuna xonani ochib ko‘rishingiz mumkin.",
      noteReady: function (r, total) {
        return r === total
          ? "Barcha " + total + " ta xona o‘ynashga tayyor."
          : total + " ta xonadan " + r + " tasi tayyor. Qurilayotgan xonalar o‘tkazib yuboriladi.";
      },
      tagSolved: "✓ Yechildi",
      tagCurrent: "● Joriy",
      tagLocked: "Qulflangan",
      tagNoCode: "Qurilmoqda (kod yo‘q)",
      tagTodo: "Qurilmoqda",
      authorBy: function (a) { return "Muallif: " + a; },
      roomWord: "Xona",
      ofWord: "/",
      lockLabel: "Eshik kodi",
      lockSub: "Yuqoridagi topishmoqni yeching va chiqqan kod so‘zini shu yerga kiriting.",
      lockSubReady: "Kod tayyor! Keyingi eshikni ochish uchun yuqoridagi kodni kiriting.",
      codePlaceholder: "KODNI KIRITING",
      openDoorBtn: "Eshikni ochish",
      errEmptyCode: "Avval kod so‘zini kiriting.",
      errWrongCode: "Bu kod eshikni ochmadi. Xonadagi kodni qayta tekshiring.",
      msgDoorNext: "Eshik ochildi! Keyingi xonaga xush kelibsiz.",
      msgRoomSolved: "Xona yechildi! Eshikni ochish uchun yuqoridagi kodni kiriting.",
      endBadge: "Barcha eshiklar ochildi",
      endTitle: "Siz chiqdingiz!",
      endLead: function (n, skipped) {
        var s = n + " ta xona muvaffaqiyatli yechildi.";
        if (skipped.length) { s += " Hali qurilmoqda: " + skipped.join(", ") + "."; }
        return s;
      },
      endRestart: "Qayta o‘ynash",
      endCheck: "Xonalar tekshiruvi",
      summaryHeading: "ML dars xulosalari",
      factLabel: "Xulosa",
      lessonLabel: "Dars",
      confirmRestart: function (name) { return "\"" + name + "\" jamoasi natijalarini tozalab qaytadan boshlaysizmi?"; }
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
    openRoom(slot);
    $("room-heading").focus();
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
      if (nxt) {
        save();
        openRoom(nxt);
        setMsgKey("msgDoorNext", "good");
        window.scrollTo(0, 0);
        try { $("room-heading").focus({ preventScroll: true }); } catch (err) { $("room-heading").focus(); }
      } else {
        state.done = true;
        save();
        renderEnd();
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
