// chat-ui.js (non-module)
// shared UI helpers + sidebar persistence for all chat pages
// exposes: window.createChatUI(opts)

(function () {
  const LS_PROFILE = "dr_profile";
  const LS_AVATAR = "dr_avatar_dataurl";
  const LS_SIDEBAR_STATE = "dr_sidebar_state"; // { mode: "open"|"collapsed"|"hidden" }

  const $ = (sel) => document.querySelector(sel);

  function safeJSONParse(raw, fallback) {
    try { return JSON.parse(raw); } catch { return fallback; }
  }

  function loadProfile() {
    return safeJSONParse(localStorage.getItem(LS_PROFILE) || "{}", {});
  }

  function getDisplayName() {
    const p = loadProfile();
    return (p.displayName || "clarie").toString();
  }

  function getAvatarDataUrl() {
    try { return localStorage.getItem(LS_AVATAR) || ""; } catch { return ""; }
  }

  function sleep(ms) {
    return new Promise((r) => setTimeout(r, ms));
  }

  // slower + human-ish typing:
  // short messages faster, long messages slower, punctuation adds pauses
  function typingDelayForText(text) {
    const t = (text || "").toString();
    const len = t.length;

    const base = 900;                 // baseline pause per message
    const perChar = 55;               // slower than typical
    const variable = Math.min(3400, len * perChar);

    const punctuationBonus = (t.match(/[.,!?…]/g) || []).length * 140;
    const jitter = 220 + Math.random() * 320;

    return base + variable + punctuationBonus + jitter;
  }

  function loadSidebarMode() {
    const saved = safeJSONParse(localStorage.getItem(LS_SIDEBAR_STATE) || "{}", {});
    const mode = saved.mode;
    return (mode === "open" || mode === "collapsed" || mode === "hidden") ? mode : "open";
  }

  function saveSidebarMode(mode) {
    localStorage.setItem(LS_SIDEBAR_STATE, JSON.stringify({ mode }));
  }

  function applySidebarMode(windowEl, mode) {
    if (!windowEl) return;
    windowEl.classList.remove("sidebar-collapsed", "sidebar-hidden");
    if (mode === "collapsed") windowEl.classList.add("sidebar-collapsed");
    if (mode === "hidden") windowEl.classList.add("sidebar-hidden");
  }

  function scrollToBottom(chatEl, smooth = true) {
    if (!chatEl) return;
    requestAnimationFrame(() => {
      chatEl.scrollTo({
        top: chatEl.scrollHeight,
        behavior: smooth ? "smooth" : "auto"
      });
    });
  }

  function addRow(chatEl, side, text) {
    if (!chatEl) return null;

    const row = document.createElement("div");
    row.className = `row ${side}`;

    const bubble = document.createElement("div");
    bubble.className = "bubble";
    if (side === "right") bubble.classList.add("me");
    bubble.textContent = text;

    row.appendChild(bubble);
    chatEl.appendChild(row);
    scrollToBottom(chatEl, true);

    return row;
  }

  function addTyping(chatEl, side = "left") {
    if (!chatEl) return null;

    const row = document.createElement("div");
    row.className = `row ${side}`;

    const bubble = document.createElement("div");
    bubble.className = "bubble";
    if (side === "right") bubble.classList.add("me");

    const typing = document.createElement("div");
    typing.className = "typing";
    typing.innerHTML = `<span></span><span></span><span></span>`;

    bubble.appendChild(typing);
    row.appendChild(bubble);
    chatEl.appendChild(row);

    scrollToBottom(chatEl, true);
    return row;
  }

  async function incoming(chatEl, text) {
    const typingRow = addTyping(chatEl, "left");
    await sleep(typingDelayForText(text));
    typingRow && typingRow.remove();
    addRow(chatEl, "left", text);
  }

  function clearChoices() {
    const choicesEl = $("#choices");
    if (choicesEl) choicesEl.innerHTML = "";
  }

  function waitForChoice(options) {
    return new Promise((resolve) => {
      const choicesEl = $("#choices");
      if (!choicesEl) return resolve(null);

      choicesEl.innerHTML = "";

      (options || []).slice(0, 3).forEach((opt) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "choiceBtn";
        btn.textContent = opt.label;

        btn.addEventListener("click", () => resolve(opt));
        choicesEl.appendChild(btn);
      });

      // ensure the newest message + options area stays visible
      const activeChat = $("#chatAnon") || $("#chat");
      scrollToBottom(activeChat, false);
    });
  }

  function showTip(level, title, body) {
    const tipCard = $("#tipCard");
    const tipTitle = $("#tipTitle");
    const tipBody = $("#tipBody");

    if (!tipCard || !tipTitle || !tipBody) return;

    tipCard.classList.remove("good", "ok", "bad");
    if (level === "good") tipCard.classList.add("good");
    if (level === "ok") tipCard.classList.add("ok");
    if (level === "bad") tipCard.classList.add("bad");

    tipTitle.textContent = title || "tip";
    tipBody.textContent = body || "";

    tipCard.classList.add("show");
    window.clearTimeout(tipCard.__t);
    tipCard.__t = window.setTimeout(() => tipCard.classList.remove("show"), 2400);
  }

  function setSuspense(mode) {
    const hackerBg = $("#hackerBg");
    if (!hackerBg) return;

    hackerBg.classList.remove("active", "strong");
    if (mode === "off") { hackerBg.style.opacity = "0"; return; }

    hackerBg.style.opacity = "1";
    if (mode === "on") hackerBg.classList.add("active");
    if (mode === "suspense") hackerBg.classList.add("strong");
  }

  function bindSidebarPersistence() {
    const windowEl = $("#window");
    const toggleSideBtn = $("#toggleSideBtn");
    const collapseBtn = $("#collapseBtn");

    if (!windowEl) return;

    // apply saved state at load
    applySidebarMode(windowEl, loadSidebarMode());

    // ☰ toggles hidden <-> open
    toggleSideBtn && toggleSideBtn.addEventListener("click", () => {
      const current = loadSidebarMode();
      const next = (current === "hidden") ? "open" : "hidden";
      saveSidebarMode(next);
      applySidebarMode(windowEl, next);
    });

    // ⟷ toggles collapsed <-> open
    collapseBtn && collapseBtn.addEventListener("click", () => {
      const current = loadSidebarMode();
      const next = (current === "collapsed") ? "open" : "collapsed";
      saveSidebarMode(next);
      applySidebarMode(windowEl, next);
    });
  }

  // MAIN factory
  function createChatUI(opts) {
    opts = opts || {};

    const backBtn = $("#backBtn");
    if (backBtn && opts.backHref) {
      backBtn.addEventListener("click", () => (window.location.href = opts.backHref));
    }

    // sidebar state across pages
    bindSidebarPersistence();

    // set footer hint if present
    const footerHint = $("#footerHint");
    if (footerHint && opts.footerTip) footerHint.textContent = opts.footerTip;

    return {
      // profile
      getDisplayName,
      getAvatarDataUrl,

      // chat helpers
      sleep,
      addRow,
      incoming,

      // choices + tips
      clearChoices,
      waitForChoice,
      showTip,

      // suspense
      setSuspense
    };
  }

  // expose globally (NO modules)
  window.createChatUI = createChatUI;
})();
