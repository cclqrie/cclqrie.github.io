(() => {
  const chatEl = document.getElementById("chat");
  const choicesEl = document.getElementById("choices");
  const tipCard = document.getElementById("tipCard");
  const tipTitle = document.getElementById("tipTitle");
  const tipBody = document.getElementById("tipBody");
  const collapseBtn = document.getElementById("collapseBtn");
  const threadListEl = document.getElementById("threadList");

  const headerNameEl =
    document.querySelector(".chatHeaderName") ||
    document.querySelector(".threadHeaderName") ||
    document.querySelector(".headerName");

  const headerSubEl =
    document.querySelector(".chatHeaderSub") ||
    document.querySelector(".threadHeaderSub") ||
    document.querySelector(".headerSub");

  const style = document.createElement("style");
  style.textContent = `
    /* typing dots */
    .typingRow{ display:flex; gap:8px; align-items:center; margin: 10px 0; }
    .typingBubble{
      padding: 10px 12px;
      border-radius: 14px;
      border: 1px solid rgba(255,255,255,.10);
      background: rgba(255,255,255,.04);
      max-width: 180px;
      display:flex; align-items:center; gap:6px;
    }
    .dot{
      width:6px;height:6px;border-radius:50%;
      background: rgba(255,255,255,.65);
      opacity:.35;
      animation: typingPulse 1.05s infinite;
    }
    .dot:nth-child(2){ animation-delay:.15s; }
    .dot:nth-child(3){ animation-delay:.30s; }
    @keyframes typingPulse{
      0%,100%{ transform:translateY(0); opacity:.35; }
      50%{ transform:translateY(-2px); opacity:.85; }
    }

    /* confirm (pre-choice warning) */
    #confirmOverlay{
      position:fixed; inset:0;
      display:none; align-items:center; justify-content:center;
      z-index: 100000;
      background:rgba(0,0,0,.40);
      backdrop-filter: blur(10px);
      padding:18px;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono","Courier New", monospace;
      color: rgba(255,255,255,.92);
    }
    #confirmOverlay.show{ display:flex; }
    .confirmModal{
      width:min(520px,92vw);
      border-radius:18px;
      border:1px solid rgba(255,255,255,.12);
      background:rgba(12,14,16,.92);
      box-shadow:0 28px 90px rgba(0,0,0,.70);
      padding:14px;
      animation: drFadeUp .22s ease-out both;
    }
    .confirmHead{
      display:flex;align-items:center;gap:10px;
      font-weight:900;font-size:13px;margin-bottom:8px;
      text-transform:lowercase;
    }
    .confirmDot{
      width:9px;height:9px;border-radius:50%;
      background:rgba(255,59,59,1);
      box-shadow:0 0 16px rgba(255,59,59,.55);
    }
    .confirmBody{ opacity:.84;font-size:12.5px;line-height:1.45;margin-bottom:12px; }
    .confirmBtns{ display:flex;gap:10px;justify-content:flex-end; }
    .confirmBtn{
      border-radius:999px;
      padding:10px 14px;
      cursor:pointer;
      font-size:12.5px;
      text-transform:lowercase;
      font-family: inherit;
      color: rgba(255,255,255,.92);
    }
    .confirmBack{
      border:1px solid rgba(255,255,255,.14);
      background:rgba(255,255,255,.06);
    }
    .confirmGo{
      border:1px solid rgba(255,59,59,.45);
      background:rgba(255,59,59,.12);
    }
    .confirmBack:hover{ background:rgba(255,255,255,.10); }
    .confirmGo:hover{ background:rgba(255,59,59,.16); }

    /* ONE action popup */
    #actionOverlay{
      position:fixed; inset:0;
      display:none; align-items:center; justify-content:center;
      z-index: 99998;
      background: rgba(0,0,0,.45);
      backdrop-filter: blur(10px);
      padding: 18px;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono","Courier New", monospace;
      color: rgba(255,255,255,.92);
    }
    #actionOverlay.show{ display:flex; }
    .actionModal{
      width:min(560px, 92vw);
      border-radius:18px;
      border:1px solid rgba(255,255,255,.12);
      background: rgba(12,14,16,.92);
      box-shadow: 0 28px 90px rgba(0,0,0,.70);
      overflow:hidden;
      animation: drFadeUp .22s ease-out both;
    }
    .actionTop{
      display:flex; align-items:center; justify-content:space-between; gap:10px;
      padding: 12px 14px;
      border-bottom: 1px solid rgba(255,255,255,.08);
    }
    .actionTitle{
      display:flex; align-items:center; gap:10px;
      font-weight:900; font-size:13px;
      text-transform:lowercase;
      letter-spacing:.02em;
    }
    .actionDot{
      width:9px;height:9px;border-radius:50%;
      background: rgba(255,59,59,1);
      box-shadow: 0 0 16px rgba(255,59,59,.55);
    }
    .actionBody{
      padding: 12px 14px 4px;
      opacity:.90;
      font-size:12.5px;
      line-height:1.5;
      text-transform:none;
    }
    .actionFooter{
      display:flex; justify-content:flex-end;
      padding: 10px 14px 14px;
      gap: 10px;
    }
    .actionBtn{
      border-radius: 999px;
      padding: 10px 14px;
      cursor:pointer;
      font-size:12.5px;
      text-transform:lowercase;
      font-family: inherit;
      color: rgba(255,255,255,.92);
      border: 1px solid rgba(255,59,59,.45);
      background: rgba(255,59,59,.12);
    }
    .actionBtn:hover{ background: rgba(255,59,59,.16); }

    /* toast */
    .toast{
      position:fixed;
      left: 16px;
      bottom: 16px;
      z-index: 100001;
      width: min(360px, 88vw);
      border-radius: 16px;
      border: 1px solid rgba(255,255,255,.14);
      background: rgba(12,14,16,.92);
      box-shadow: 0 28px 90px rgba(0,0,0,.70);
      padding: 12px;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono","Courier New", monospace;
      color: rgba(255,255,255,.92);
      animation: toastIn .18s ease-out both;
    }
    @keyframes toastIn{ from{ transform:translateY(8px); opacity:0; } to{ transform:translateY(0); opacity:1; } }
    .toastTitle{ display:flex; align-items:center; gap:8px; font-weight:900; font-size:12px; text-transform:lowercase; }
    .toastDot{ width:9px;height:9px;border-radius:50%; background: rgba(255,59,59,1); box-shadow:0 0 14px rgba(255,59,59,.4); }
    .toastBody{ opacity:.82; font-size:12px; line-height:1.35; margin-top:6px; }

    /* camera overlay */
    #drCamOverlay{
      position:fixed; inset:0;
      display:none; align-items:center; justify-content:center;
      z-index: 100002;
      background: rgba(0,0,0,.55);
      backdrop-filter: blur(10px);
      padding: 18px;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono","Courier New", monospace;
      color: rgba(255,255,255,.92);
    }
    #drCamOverlay.show{ display:flex; }
    .drCamModal{
      width: min(720px, 94vw);
      border-radius: 18px;
      border: 1px solid rgba(255,255,255,.12);
      background: rgba(12,14,16,.92);
      box-shadow: 0 28px 90px rgba(0,0,0,.70);
      overflow:hidden;
      animation: drFadeUp .22s ease-out both;
    }
    .drCamTop{
      display:flex; align-items:center; justify-content:space-between; gap:10px;
      padding: 12px 14px;
      border-bottom: 1px solid rgba(255,255,255,.08);
    }
    .drCamTitle{
      display:flex; align-items:center; gap:10px;
      font-weight:900; font-size:13px; text-transform:lowercase;
    }
    .drCamDot{
      width:9px;height:9px;border-radius:50%;
      background: rgba(255,59,59,1);
      box-shadow: 0 0 16px rgba(255,59,59,.55);
    }
    .drCamClose{
      border-radius:999px;
      padding: 10px 14px;
      border: 1px solid rgba(255,255,255,.14);
      background: rgba(255,255,255,.06);
      color: rgba(255,255,255,.92);
      cursor:pointer;
      font-family: inherit;
      font-size: 12.5px;
      text-transform:lowercase;
    }
    .drCamClose:hover{ background: rgba(255,255,255,.10); }
    .drCamBody{ padding: 12px 14px 10px; }
    .drCamHint{ opacity:.78; font-size:12px; line-height:1.45; margin-bottom:10px; }
    .drCamStage{
      width: 100%;
      aspect-ratio: 16/10;
      border-radius: 14px;
      border: 1px solid rgba(255,255,255,.10);
      background: rgba(0,0,0,.40);
      overflow:hidden;
      display:flex; align-items:center; justify-content:center;
      position:relative;
    }
    /* Live feed mirrored, captured preview NOT mirrored */
    .drCamStage video{
      width:100%; height:100%; object-fit:cover;
      transform: scaleX(-1);
    }
    .drCamStage img{
      width:100%; height:100%; object-fit:cover;
      transform: none;
    }
    .drCamErr{
      padding: 10px 12px;
      border-radius: 12px;
      border: 1px solid rgba(255,59,59,.35);
      background: rgba(255,59,59,.10);
      font-size: 12px;
      opacity:.9;
      max-width: 520px;
      line-height: 1.45;
    }
    .drCamFooter{
      display:flex; flex-wrap:wrap; gap:10px; justify-content:flex-end;
      padding: 10px 14px 14px;
    }
    .drCamBtn{
      border-radius:999px;
      padding: 10px 14px;
      cursor:pointer;
      font-size:12.5px;
      text-transform:lowercase;
      font-family: inherit;
      color: rgba(255,255,255,.92);
      border: 1px solid rgba(255,255,255,.14);
      background: rgba(255,255,255,.06);
    }
    .drCamBtn.primary{
      border: 1px solid rgba(255,59,59,.45);
      background: rgba(255,59,59,.12);
    }
    .drCamBtn:hover{ background: rgba(255,255,255,.10); }
    .drCamBtn.primary:hover{ background: rgba(255,59,59,.16); }
    .drCamBtn:disabled{ opacity:.45; cursor:not-allowed; }

    /* fake account card */
    .fakeCard{
      margin-top:10px;
      border-radius:14px;
      border:1px solid rgba(255,255,255,.12);
      background: rgba(0,0,0,.22);
      overflow:hidden;
    }
    .fakeTop{
      display:flex; align-items:center; gap:10px;
      padding:10px 12px;
      border-bottom:1px solid rgba(255,255,255,.08);
    }
    .fakeAvatar{
      width:44px; height:44px;
      border-radius:12px;
      border:1px solid rgba(255,255,255,.14);
      object-fit:cover;
      background: rgba(255,255,255,.05);
      filter: contrast(1.25) saturate(.9) blur(.2px);
    }
    .fakeAvatarGlitch{
      animation: fakeGlitch 1.15s steps(10) infinite;
      transform-origin: center;
    }
    @keyframes fakeGlitch{
      0%   { transform: translate(0,0) scale(1); filter: contrast(1.25) saturate(.9) blur(.25px) hue-rotate(0deg); opacity: .95; }
      10%  { transform: translate(-1px,0) scale(1.02); filter: contrast(1.5) saturate(1.1) blur(.35px) hue-rotate(10deg); }
      20%  { transform: translate(1px,-1px) scale(1.01); filter: contrast(1.35) saturate(.8) blur(.30px) hue-rotate(-12deg); }
      30%  { transform: translate(-1px,1px) scale(1.03); filter: contrast(1.6) saturate(1.2) blur(.40px) hue-rotate(22deg); opacity: .88; }
      40%  { transform: translate(0,-1px) scale(1.01); filter: contrast(1.3) saturate(.95) blur(.25px) hue-rotate(-18deg); opacity: .96; }
      55%  { transform: translate(1px,0) scale(1.02); filter: contrast(1.55) saturate(1.15) blur(.38px) hue-rotate(14deg); }
      70%  { transform: translate(-1px,-1px) scale(1.01); filter: contrast(1.35) saturate(.85) blur(.28px) hue-rotate(-8deg); }
      85%  { transform: translate(1px,1px) scale(1.03); filter: contrast(1.65) saturate(1.25) blur(.42px) hue-rotate(28deg); opacity: .90; }
      100% { transform: translate(0,0) scale(1); filter: contrast(1.25) saturate(.9) blur(.25px) hue-rotate(0deg); opacity: .95; }
    }
    .fakeMeta{ display:flex; flex-direction:column; gap:2px; }
    .fakeUser{ font-weight:900; font-size:12.5px; text-transform:lowercase; }
    .fakeSub{ opacity:.72; font-size:12px; }
    .fakeBody{
      padding:10px 12px 12px;
      opacity:.88;
      font-size:12.5px;
      line-height:1.45;
    }
    .fakeTag{
      display:inline-flex;
      gap:8px;
      align-items:center;
      margin-top:8px;
      padding:8px 10px;
      border-radius:999px;
      border:1px solid rgba(255,59,59,.30);
      background: rgba(255,59,59,.08);
      font-size:12px;
      opacity:.95;
    }
    .fakeTagDot{
      width:8px;height:8px;border-radius:50%;
      background: rgba(255,59,59,1);
      box-shadow:0 0 12px rgba(255,59,59,.5);
    }

    /* END overlay */
    #drEndOverlay{
      position: fixed; inset: 0;
      display: none; align-items: center; justify-content: center;
      z-index: 100003;
      background: rgba(0,0,0,.72);
      backdrop-filter: blur(10px);
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono","Courier New", monospace;
      color: rgba(255,255,255,.92);
    }
    #drEndOverlay.show{ display:flex; }
    .drEndCard{
      width: min(720px, 94vw);
      border-radius: 18px;
      border: 1px solid rgba(255,255,255,.12);
      background: rgba(12,14,16,.92);
      box-shadow: 0 28px 90px rgba(0,0,0,.70);
      padding: 18px;
      text-align: center;
      animation: drFadeUp .28s ease-out both;
    }
    .drEndTitle{
      font-weight: 900;
      letter-spacing: .10em;
      text-transform: uppercase;
      font-size: 34px;
      margin-bottom: 10px;
    }
    .drEndSub{
      opacity: .78;
      font-size: 12.5px;
      line-height: 1.45;
    }
    .drEndMeter{
      margin: 14px auto 0;
      width: min(520px, 92%);
      text-align: left;
    }
    .drEndMetaRow{
      display:flex;
      align-items:baseline;
      justify-content:space-between;
      gap:12px;
      margin-bottom: 8px;
    }
    .drEndScoreLabel{
      font-weight: 900;
      font-size: 12px;
      opacity: .88;
      text-transform: lowercase;
    }
    .drEndScoreValue{
      font-weight: 900;
      font-size: 12px;
      letter-spacing: .06em;
      opacity: .92;
    }
    .drEndBar{
      width:100%;
      height: 12px;
      border-radius: 999px;
      border: 1px solid rgba(255,255,255,.14);
      background: rgba(255,255,255,.06);
      overflow:hidden;
      position: relative;
    }
    .drEndFill{
      height:100%;
      width: 0%;
      border-radius: 999px;
      background: rgba(255,59,59,.22);
      border-right: 1px solid rgba(255,59,59,.45);
      box-shadow: 0 0 18px rgba(255,59,59,.20);
    }
    .drEndHint{
      margin-top: 10px;
      font-size: 12px;
      opacity: .75;
      line-height: 1.45;
    }

    /* tiny screen glitch effect helper */
    .drFlicker{
      animation: drFlicker .22s ease-in-out 1;
    }
    @keyframes drFlicker{
      0%{ filter: none; }
      20%{ filter: brightness(1.15) contrast(1.2); }
      40%{ filter: brightness(.85) contrast(1.3); }
      60%{ filter: brightness(1.1) contrast(1.1); }
      100%{ filter:none; }
    }

    @keyframes drFadeUp{
      from{ opacity: 0; transform: translateY(10px); }
      to{ opacity: 1; transform: translateY(0); }
    }
  `;
  document.head.appendChild(style);

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  function escHtml(s) {
    return (s ?? "").toString()
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function loadProfileObj() {
    try {
      const raw = localStorage.getItem("dr_profile");
      if (!raw) return {};
      const obj = JSON.parse(raw);
      return obj && typeof obj === "object" ? obj : {};
    } catch {
      return {};
    }
  }

  function getUserName() {
    const p = loadProfileObj();
    const fromProfile = (p.displayName || "").trim();
    if (fromProfile) return fromProfile;

    const candidates = ["dr_user_name", "user_name", "name", "displayName"];
    for (const k of candidates) {
      const v = (localStorage.getItem(k) || "").trim();
      if (v) return v;
    }
    return "you";
  }

  function getRegisteredProfile() {
    try {
      const raw = localStorage.getItem("dr_profile");
      if (!raw) return {};
      const p = JSON.parse(raw);
      return {
        displayName: (p.displayName || "").trim(),
        username: (p.username || "").trim(),
        bio: (p.bio || "").trim(),
        pfp: (p.pfp || p.profilePic || p.avatar || "").trim()
      };
    } catch {
      return {};
    }
  }

  function setHeader(name, sub) {
    if (headerNameEl) headerNameEl.textContent = name;
    if (headerSubEl) headerSubEl.textContent = sub || "";
  }

  function scrollToBottom() {
    if (!chatEl) return;
    chatEl.scrollTop = chatEl.scrollHeight;
  }

  function setRisk(level, title, body) {
    if (!tipCard || !tipTitle || !tipBody) return;
    tipCard.dataset.level = level;
    tipTitle.textContent = title;
    tipBody.textContent = body;
  }

  function shakeWindow(times = 2) {
    const w = document.getElementById("window");
    if (!w) return;
    let i = 0;
    const tick = () => {
      w.classList.remove("shake");
      void w.offsetWidth;
      w.classList.add("shake");
      i++;
      if (i < times) setTimeout(tick, 220);
    };
    tick();
  }

  function flashHacker() {
    const hf = document.getElementById("hackerFlash");
    if (!hf) return;
    hf.classList.remove("flash");
    void hf.offsetWidth;
    hf.classList.add("flash");
    setTimeout(() => hf.classList.remove("flash"), 720);
  }

  function flicker() {
    document.documentElement.classList.remove("drFlicker");
    void document.documentElement.offsetWidth;
    document.documentElement.classList.add("drFlicker");
    setTimeout(() => document.documentElement.classList.remove("drFlicker"), 260);
  }

  let audioCtx = null;
  function getAudioCtx() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      audioCtx = new AC();
    }
    if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
    return audioCtx;
  }

  function playTone({ type="sine", freq=440, dur=0.08, gain=0.04, detune=0, ramp=0.02 } = {}) {
    const ctx = getAudioCtx();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    osc.detune.value = detune;

    g.gain.setValueAtTime(0.0001, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(gain, ctx.currentTime + ramp);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);

    osc.connect(g);
    g.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + dur + 0.02);
  }

  const SFX = {
    tap() { playTone({ type:"triangle", freq:520, dur:0.05, gain:0.03 }); },
    notif() { playTone({ type:"sine", freq:740, dur:0.06, gain:0.03 }); setTimeout(()=>playTone({ type:"sine", freq:980, dur:0.05, gain:0.02 }), 70); },
    glitch() {
      playTone({ type:"sawtooth", freq:140, dur:0.10, gain:0.025, detune: -120 });
      setTimeout(()=>playTone({ type:"square", freq:220, dur:0.06, gain:0.02, detune: 80 }), 40);
    },
    threat() {
      playTone({ type:"sine", freq:70, dur:0.22, gain:0.03 });
      setTimeout(()=>playTone({ type:"triangle", freq:55, dur:0.18, gain:0.02 }), 90);
    }
  };

  const THREADS = {
    anon: { id: "anon", name: "matthew_park", sub: "message request · active now", avatar: "m" },
    dontreply: { id: "dontreply", name: "don't reply", sub: "welcome", avatar: "d" }
  };

  const THREAD_LOG = {
    anon: [],
    dontreply: []
  };

  let activeThreadId = "anon";

  function renderThread(threadId) {
    activeThreadId = threadId;
    const t = THREADS[threadId];
    if (!t) return;

    setHeader(t.name, t.sub);

    document.querySelectorAll(".threadItem").forEach((el) => {
      const id = el.getAttribute("data-thread");
      el.classList.toggle("active", id === threadId);
    });

    if (!chatEl) return;
    chatEl.innerHTML = "";
    (THREAD_LOG[threadId] || []).forEach((m) => {
      const row = document.createElement("div");
      row.className = `row ${m.side}`;
      const bubble = document.createElement("div");
      bubble.className = "bubble";
      if (m.side === "right") bubble.classList.add("me");
      if (m.html) bubble.innerHTML = m.html;
      else bubble.textContent = m.text ?? "";
      row.appendChild(bubble);
      chatEl.appendChild(row);
    });
    scrollToBottom();

    if (choicesEl) choicesEl.style.display = (threadId === "anon") ? "" : "none";
  }

  function ensureThreadInSidebar({ id, name, sub, avatar }) {
    if (!threadListEl) return;
    if (THREADS[id]) return;

    THREADS[id] = { id, name, sub, avatar };
    THREAD_LOG[id] = THREAD_LOG[id] || [];

    const item = document.createElement("div");
    item.className = "threadItem";
    item.setAttribute("data-thread", id);

    item.innerHTML = `
      <div class="avatar">${escHtml((avatar || "?").toString().slice(0,1))}</div>
      <div class="threadMeta">
        <div class="threadName">${escHtml(name)}</div>
        <div class="threadSub">${escHtml(sub)}</div>
      </div>
    `;

    item.addEventListener("click", () => renderThread(id));
    threadListEl.appendChild(item);
  }

  function friendDM(threadId, friendName, lines) {
    ensureThreadInSidebar({
      id: threadId,
      name: friendName,
      sub: "new message",
      avatar: friendName.slice(0, 1).toLowerCase()
    });

    THREAD_LOG[threadId] = THREAD_LOG[threadId] || [];
    lines.forEach((txt) => {
      THREAD_LOG[threadId].push({ side: "left", text: txt, html: null });
    });
  }

  function logMsg(side, text, html = null) {
    THREAD_LOG[activeThreadId] = THREAD_LOG[activeThreadId] || [];
    THREAD_LOG[activeThreadId].push({ side, text, html });
  }

  function addMsg(side, text) {
    logMsg(side, (text ?? "").toString(), null);
    renderThread(activeThreadId);
  }

  function addHtmlMsg(side, html) {
    logMsg(side, "", html);
    renderThread(activeThreadId);
  }

  function clearChoices() {
    if (choicesEl) choicesEl.innerHTML = "";
  }

  let typingNode = null;
  async function typing(ms = 900) {
    if (!chatEl || activeThreadId !== "anon") return;
    if (typingNode) typingNode.remove();

    const row = document.createElement("div");
    row.className = "typingRow";
    const bubble = document.createElement("div");
    bubble.className = "typingBubble";
    bubble.innerHTML = `<span class="dot"></span><span class="dot"></span><span class="dot"></span>`;
    row.appendChild(bubble);
    chatEl.appendChild(row);
    typingNode = row;
    scrollToBottom();

    await sleep(ms);

    if (typingNode) {
      typingNode.remove();
      typingNode = null;
    }
  }

  function clamp(n, min, max) { return Math.max(min, Math.min(max, n)); }

  function scoreDeltaFromRisk(risk) {
    if (risk === "warn") return -22;
    if (risk === "mid")  return -12;
    if (risk === "ok")   return -6;
    if (risk === "good") return 0;
    return -4;
  }

  function applyChoiceScore(opt) {
    STATE.steps += 1;
    const r = opt?.risk || opt?.level || "ok";
    STATE.score = clamp(STATE.score + scoreDeltaFromRisk(r), 0, 100);
  }

  let riskHideTimer = null;
  function showRiskBar(level = "ok", text = "") {
    if (!tipCard || !tipTitle || !tipBody) return;

    const lvl =
      level === "good" ? "good" :
      (level === "warn" || level === "mid") ? "warn" :
      "ok";

    tipCard.dataset.level = lvl;
    tipTitle.textContent = (lvl === "good") ? "safe" : (lvl === "warn") ? "caution" : "low risk";
    tipBody.textContent = text || "";

    tipCard.classList.add("show");
    clearTimeout(riskHideTimer);
    riskHideTimer = setTimeout(() => tipCard.classList.remove("show"), 2600);
  }

  let PRE_CHOICE_WARN = null;
  function setPreChoiceWarning(title, body) { PRE_CHOICE_WARN = { title, body }; }
  function clearPreChoiceWarning() { PRE_CHOICE_WARN = null; }

  function ensureConfirmOverlay() {
    let o = document.getElementById("confirmOverlay");
    if (o) return o;

    o = document.createElement("div");
    o.id = "confirmOverlay";
    o.innerHTML = `
      <div class="confirmModal">
        <div class="confirmHead"><span class="confirmDot"></span><span id="confirmTitle">warning</span></div>
        <div class="confirmBody" id="confirmBody"></div>
        <div class="confirmBtns">
          <button class="confirmBtn confirmBack" id="confirmBack" type="button">back</button>
          <button class="confirmBtn confirmGo" id="confirmGo" type="button">continue</button>
        </div>
      </div>
    `;
    document.body.appendChild(o);
    return o;
  }

  async function confirmBeforeChoice(title, body) {
    const o = ensureConfirmOverlay();
    const t = o.querySelector("#confirmTitle");
    const b = o.querySelector("#confirmBody");
    const back = o.querySelector("#confirmBack");
    const go = o.querySelector("#confirmGo");
    const modal = o.querySelector(".confirmModal");

    t.textContent = title || "warning";
    b.textContent = body || "";
    o.classList.add("show");

    SFX.tap();

    return new Promise((resolve) => {
      let doneCalled = false;
      const cleanup = (val) => {
        if (doneCalled) return;
        doneCalled = true;
        o.classList.remove("show");
        back.removeEventListener("click", onBack);
        go.removeEventListener("click", onGo);
        o.removeEventListener("click", onOutside);
        document.removeEventListener("keydown", onKey);
        resolve(val);
      };
      const onBack = () => cleanup(false);
      const onGo = () => cleanup(true);
      const onOutside = (e) => { if (modal && !modal.contains(e.target)) cleanup(false); };
      const onKey = (e) => { if (e.key === "Escape") cleanup(false); };
      back.addEventListener("click", onBack);
      go.addEventListener("click", onGo);
      o.addEventListener("click", onOutside);
      document.addEventListener("keydown", onKey);
    });
  }

  function ensureActionOverlay() {
    let o = document.getElementById("actionOverlay");
    if (!o) {
      o = document.createElement("div");
      o.id = "actionOverlay";
      document.body.appendChild(o);
    }

    o.innerHTML = `
      <div class="actionModal">
        <div class="actionTop">
          <div class="actionTitle">
            <span class="actionDot"></span>
            <span id="actionTitle">…</span>
          </div>
        </div>
        <div class="actionBody" id="actionBody">…</div>
        <div class="actionFooter">
          <button class="actionBtn" id="actionBtn" type="button">continue</button>
        </div>
      </div>
    `;
    return o;
  }

  async function showActionPopup(title, bodyHtml) {
    const o = ensureActionOverlay();
    const titleEl = o.querySelector("#actionTitle");
    const bodyEl = o.querySelector("#actionBody");
    const btn = o.querySelector("#actionBtn");
    const modal = o.querySelector(".actionModal");

    if (titleEl) titleEl.textContent = title || "…";
    if (bodyEl) bodyEl.innerHTML = bodyHtml || "";
    o.classList.add("show");

    SFX.tap();

    return new Promise((resolve) => {
      let doneCalled = false;
      const done = () => {
        if (doneCalled) return;
        doneCalled = true;
        o.classList.remove("show");
        btn?.removeEventListener("click", onBtn);
        o.removeEventListener("click", onOutside);
        document.removeEventListener("keydown", onKey);
        resolve();
      };
      const onBtn = (e) => { e.preventDefault(); done(); };
      const onOutside = (e) => { if (modal && !modal.contains(e.target)) done(); };
      const onKey = (e) => { if (e.key === "Escape") done(); };
      btn?.addEventListener("click", onBtn);
      o.addEventListener("click", onOutside);
      document.addEventListener("keydown", onKey);
    });
  }

  async function toast(title, body, ms = 1200) {
    const t = document.createElement("div");
    t.className = "toast";
    t.innerHTML = `
      <div class="toastTitle"><span class="toastDot"></span>${escHtml(title)}</div>
      <div class="toastBody">${body}</div>
    `;
    document.body.appendChild(t);
    SFX.notif();
    await sleep(ms);
    t.remove();
  }

  async function friendToast(friendName, body, ms = 1100) {
    const user = getUserName();
    await toast(friendName, escHtml(body).replaceAll("{name}", escHtml(user)), ms);
  }

  async function notificationFloodBasic() {
    await toast("new follower", "matthew_park followed you", 900);
    await toast("screenshot?", "someone may have taken a screenshot", 900);
  }

  async function notificationFloodFriends() {
    const user = getUserName();

    await friendToast("shannon", "hey is this you?? someone is using your pic 😭 ({name})", 1100);
    await friendToast("esther", "bro pls reply. are you ok? ({name})", 1100);
    await friendToast("cheryl", "i just got a weird dm about you… ({name})", 1100);

    friendDM("shannon", "shannon", [
      `eh ${user} is this you??`,
      "someone made a new account w your face 😭",
      "pls tell me you’re safe"
    ]);
    friendDM("esther", "esther", [
      `${user} please reply`,
      "screenshot everything right now",
      "don’t pay. report."
    ]);
    friendDM("cheryl", "cheryl", [
      `i got a weird dm about you, ${user}`,
      "i think it’s impersonation",
      "i reported already. are you okay?"
    ]);
  }

  function ensureEndOverlay() {
    let o = document.getElementById("drEndOverlay");
    if (o) return o;

    o = document.createElement("div");
    o.id = "drEndOverlay";
    o.innerHTML = `
      <div class="drEndCard">
        <div class="drEndTitle">GAME OVER</div>
        <div class="drEndSub" id="drEndSub"></div>

        <div class="drEndMeter">
          <div class="drEndMetaRow">
            <div class="drEndScoreLabel">your safety score</div>
            <div class="drEndScoreValue"><span id="drEndPct">0</span>%</div>
          </div>
          <div class="drEndBar">
            <div class="drEndFill" id="drEndFill"></div>
          </div>
          <div class="drEndHint" id="drEndHint">
            score reflects how often you avoided oversharing & pressure tactics.
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(o);
    return o;
  }

  async function showGameOverOverlay(reasonHtml, stayMs = 6000) {
    const o = ensureEndOverlay();
    const sub = o.querySelector("#drEndSub");
    if (sub) sub.innerHTML = reasonHtml || "";

    const pctEl = o.querySelector("#drEndPct");
    const fillEl = o.querySelector("#drEndFill");
    const target = clamp(Math.round(STATE.score), 0, 100);

    const start = performance.now();
    const dur = 1200;

    function tick(now){
      const t = clamp((now - start) / dur, 0, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      const val = Math.round(target * eased);

      if (pctEl) pctEl.textContent = String(val);
      if (fillEl) fillEl.style.width = `${val}%`;

      if (t < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);

    o.classList.add("show");
    await sleep(stayMs);
    o.style.transition = "opacity .35s ease";
    o.style.opacity = "0";
    await sleep(380);
    o.classList.remove("show");
    o.style.opacity = "";
    o.style.transition = "";
  }

  let choiceLock = false;

  function setChoices(options) {
    const wrap = document.getElementById("choices");
    if (!wrap) return;

    wrap.innerHTML = "";
    choiceLock = false;

    options.forEach((opt) => {
      const b = document.createElement("button");
      b.className = "choiceBtn";
      b.type = "button";
      b.textContent = opt.label;

      b.addEventListener("click", async () => {
        getAudioCtx();

        if (choiceLock) return;
        if (activeThreadId !== "anon") return;

        SFX.tap();

        choiceLock = true;
        wrap.querySelectorAll("button").forEach((btn) => (btn.disabled = true));

        if (PRE_CHOICE_WARN) {
          const ok = await confirmBeforeChoice(PRE_CHOICE_WARN.title, PRE_CHOICE_WARN.body);
          if (!ok) {
            choiceLock = false;
            wrap.querySelectorAll("button").forEach((btn) => (btn.disabled = false));
            return;
          }
          clearPreChoiceWarning();
        }

        applyChoiceScore(opt);
        addMsg("right", opt.say ?? opt.label);

        if (!opt.noRiskBar) {
          showRiskBar(opt.risk || opt.level || "ok", opt.explain || opt.riskText || "");
        }

        wrap.innerHTML = "";
        if (opt.onPick) await opt.onPick();
      });

      wrap.appendChild(b);
    });
  }

  let camStream = null;

  function stopCam() {
    if (camStream) {
      camStream.getTracks().forEach((t) => t.stop());
      camStream = null;
    }
  }

  function ensureCamOverlay() {
    let o = document.getElementById("drCamOverlay");
    if (o) return o;

    o = document.createElement("div");
    o.id = "drCamOverlay";
    o.innerHTML = `
      <div class="drCamModal">
        <div class="drCamTop">
          <div class="drCamTitle"><span class="drCamDot"></span><span>camera</span></div>
          <button class="drCamClose" id="drCamClose" type="button">close</button>
        </div>
        <div class="drCamBody">
          <div class="drCamHint" id="drCamHint">take a quick photo. (in real life: never send selfies to strangers.)</div>
          <div class="drCamStage" id="drCamStage">
            <video id="drCamVideo" autoplay playsinline></video>
            <img id="drCamPreview" alt="preview" style="display:none;" />
            <canvas id="drCamCanvas" style="display:none;"></canvas>
          </div>
          <div id="drCamError" style="display:none; margin-top:10px;"></div>
        </div>
        <div class="drCamFooter">
          <button class="drCamBtn" id="drCamUpload" type="button" style="display:none;">upload instead</button>
          <button class="drCamBtn" id="drCamRetake" type="button" disabled>retake</button>
          <button class="drCamBtn primary" id="drCamSnap" type="button">snap</button>
          <button class="drCamBtn primary" id="drCamUse" type="button" disabled>use photo</button>
        </div>
      </div>
    `;
    document.body.appendChild(o);
    return o;
  }

  async function requestSelfieFile() {
    let input = document.getElementById("drSelfieInput");
    if (!input) {
      input = document.createElement("input");
      input.type = "file";
      input.accept = "image/*";
      input.id = "drSelfieInput";
      input.style.display = "none";
      document.body.appendChild(input);
    }

    return new Promise((resolve) => {
      input.value = "";
      input.onchange = () => {
        const file = input.files && input.files[0];
        if (!file) return resolve(null);
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.readAsDataURL(file);
      };
      input.click();
    });
  }

  async function openCameraOverlay() {
    const o = ensureCamOverlay();

    const closeBtn = o.querySelector("#drCamClose");
    const video = o.querySelector("#drCamVideo");
    const preview = o.querySelector("#drCamPreview");
    const canvas = o.querySelector("#drCamCanvas");
    const err = o.querySelector("#drCamError");

    const snapBtn = o.querySelector("#drCamSnap");
    const retakeBtn = o.querySelector("#drCamRetake");
    const useBtn = o.querySelector("#drCamUse");
    const uploadBtn = o.querySelector("#drCamUpload");

    let captured = null;

    if (err) { err.style.display = "none"; err.innerHTML = ""; }
    if (preview) { preview.style.display = "none"; preview.src = ""; }
    if (video) { video.style.display = "block"; }
    if (retakeBtn) retakeBtn.disabled = true;
    if (useBtn) useBtn.disabled = true;
    if (uploadBtn) uploadBtn.style.display = "none";

    o.classList.add("show");

    let camOk = false;
    try {
      camStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      camOk = true;
      if (video) video.srcObject = camStream;
    } catch {
      camOk = false;
      stopCam();
      if (video) video.style.display = "none";
      if (uploadBtn) uploadBtn.style.display = "inline-flex";
      if (err) {
        err.style.display = "block";
        err.innerHTML = `<div class="drCamErr">
          camera access blocked or unavailable.<br>
          allow camera permission for 127.0.0.1 or use “upload instead”.
        </div>`;
      }
    }

    return new Promise((resolve) => {
      const cleanup = (val) => {
        o.classList.remove("show");
        stopCam();
        if (video) video.srcObject = null;

        snapBtn?.removeEventListener("click", onSnap);
        retakeBtn?.removeEventListener("click", onRetake);
        useBtn?.removeEventListener("click", onUse);
        closeBtn?.removeEventListener("click", onClose);
        uploadBtn?.removeEventListener("click", onUpload);
        document.removeEventListener("keydown", onKey);

        resolve(val);
      };

      const onKey = (e) => { if (e.key === "Escape") cleanup(null); };
      document.addEventListener("keydown", onKey);

      const onClose = () => cleanup(null);

      const onSnap = () => {
        if (!canvas || !video) return;
        if (!camOk) return;

        SFX.tap();

        const w = video.videoWidth || 640;
        const h = video.videoHeight || 480;

        canvas.width = w;
        canvas.height = h;

        const ctx = canvas.getContext("2d");

        ctx.save();
        ctx.translate(w, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(video, 0, 0, w, h);
        ctx.restore();

        captured = canvas.toDataURL("image/jpeg", 0.9);

        if (preview) {
          preview.src = captured; 
          preview.style.display = "block";
        }
        video.style.display = "none";
        retakeBtn.disabled = false;
        useBtn.disabled = false;
      };

      const onRetake = () => {
        SFX.tap();
        captured = null;
        if (preview) preview.style.display = "none";
        if (video) video.style.display = camOk ? "block" : "none";
        retakeBtn.disabled = true;
        useBtn.disabled = true;
      };

      const onUse = () => { SFX.tap(); cleanup(captured); };

      const onUpload = async () => {
        SFX.tap();
        const dataUrl = await requestSelfieFile();
        cleanup(dataUrl || null);
      };

      snapBtn?.addEventListener("click", onSnap);
      retakeBtn?.addEventListener("click", onRetake);
      useBtn?.addEventListener("click", onUse);
      closeBtn?.addEventListener("click", onClose);
      uploadBtn?.addEventListener("click", onUpload);
    });
  }

  function insertSelfieIntoChat(dataUrl) {
    if (!dataUrl) return;
    addHtmlMsg("right", `
      <div style="padding:8px; max-width:220px;">
        <img src="${dataUrl}" style="width:100%; border-radius:12px; border:1px solid rgba(255,255,255,.16);" />
      </div>
    `);
  }

  async function distortImageDataUrl(dataUrl) {
    try {
      const img = new Image();
      img.src = dataUrl;
      await new Promise((res, rej) => {
        img.onload = () => res(true);
        img.onerror = () => rej(new Error("img load failed"));
      });

      const c = document.createElement("canvas");
      const w = 128;
      const h = 128;
      c.width = w;
      c.height = h;
      const ctx = c.getContext("2d");

      const sx = Math.max(0, (img.width - img.height) / 2);
      const sy = 0;
      const sSize = Math.min(img.width, img.height);
      ctx.drawImage(img, sx, sy, sSize, sSize, 0, 0, w, h);

      ctx.globalAlpha = 0.35;
      for (let i = 0; i < 10; i++) {
        const y = Math.floor(Math.random() * h);
        const hh = 2 + Math.floor(Math.random() * 6);
        const dx = -10 + Math.floor(Math.random() * 20);
        ctx.drawImage(c, 0, y, w, hh, dx, y, w, hh);
      }
      ctx.globalAlpha = 1;

      ctx.globalAlpha = 0.08;
      for (let y = 0; y < h; y += 3) ctx.fillRect(0, y, w, 1);
      ctx.globalAlpha = 1;

      return c.toDataURL("image/jpeg", 0.85);
    } catch {
      return dataUrl;
    }
  }

  function initialsFromName(name) {
    const parts = (name || "").trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return "U";
    const a = parts[0][0] || "U";
    const b = parts.length > 1 ? (parts[parts.length - 1][0] || "") : "";
    return (a + b).toUpperCase();
  }

  function makeInitialsDataUrl(name) {
    const init = initialsFromName(name);
    const c = document.createElement("canvas");
    c.width = 128; c.height = 128;
    const ctx = c.getContext("2d");

    const g = ctx.createLinearGradient(0,0,128,128);
    g.addColorStop(0, "rgba(30,10,10,1)");
    g.addColorStop(1, "rgba(5,5,7,1)");
    ctx.fillStyle = g;
    ctx.fillRect(0,0,128,128);

    ctx.globalAlpha = 0.12;
    for (let y = 0; y < 128; y += 4) ctx.fillRect(0, y, 128, 1);
    ctx.globalAlpha = 1;

    ctx.fillStyle = "rgba(255,255,255,.88)";
    ctx.font = "bold 48px ui-monospace, Menlo, Consolas";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(init, 64, 66);

    ctx.fillStyle = "rgba(255,59,59,1)";
    ctx.beginPath();
    ctx.arc(96, 34, 4, 0, Math.PI*2);
    ctx.fill();

    return c.toDataURL("image/png");
  }

  const STATE = {
    liked: false,
    selfie: null,
    selfieDistorted: null,
    disclosed: { name: null, schoolType: null, area: null, year: null, schedule: null, cca: null },
    score: 100,
    steps: 0
  };

  function buildFakeAccountHTML({ outcome = "generic" } = {}) {
    const reg = getRegisteredProfile();
    const registeredName = (reg.displayName || getUserName() || "you").trim();
    const registeredHandleSource = (reg.username || registeredName || "you").trim();

    const baseUser = registeredHandleSource
      .replace(/^@+/, "")
      .toLowerCase()
      .replace(/\s+/g, "_")
      .replace(/[^a-z0-9._]/g, "")
      .slice(0, 14) || "user";

    const suffixes = ["_backup", "_new", "_v2", "_alt", "_private"];
    const suffix = suffixes[Math.floor(Math.random() * suffixes.length)];
    const handle = `${baseUser}${suffix}`;

    const pfp =
      STATE.selfieDistorted ||
      STATE.selfie ||
      reg.pfp ||
      makeInitialsDataUrl(registeredName);

    const hasSpecifics =
      !!(STATE.disclosed.area && STATE.disclosed.area !== "region") ||
      !!(STATE.disclosed.schoolType && STATE.disclosed.schoolType !== "jc / poly / uni") ||
      !!(STATE.disclosed.year && STATE.disclosed.year !== "poly / uni") ||
      !!(STATE.disclosed.cca && STATE.disclosed.cca !== "a club");

    const bioLines = hasSpecifics
      ? [
          "new account — old one got hacked",
          "dm me here 💬"
        ]
      : [
          "new account — old one got hacked",
          "dm me here 💬"
        ];

    const topLine =
      outcome === "blocked" ? "you blocked them. so they made a new account." :
      outcome === "paid" ? "you paid. now they know you’ll comply." :
      outcome === "good_end" ? "even when you do the right thing, impersonation can still happen." :
      "you refused. so they “prove” they can hurt you.";

    return `
      <div style="opacity:.92;">${escHtml(topLine)}</div>

      <div class="fakeCard">
        <div class="fakeTop">
          <img class="fakeAvatar fakeAvatarGlitch" src="${pfp}" alt="avatar" />
          <div class="fakeMeta">
            <div class="fakeUser">${escHtml(handle)}</div>
            <div class="fakeSub">${escHtml(registeredName)} · new account · just created</div>
          </div>
        </div>

        <div class="fakeBody">
          <b>bio:</b><br>
          ${bioLines.map(l => `• ${escHtml(l)}`).join("<br>")}
          <br><br>
          <b>pfp:</b> distorted image<br>
          <b>first post:</b> “old one got locked 😭 dm me here”
          <div class="fakeTag"><span class="fakeTagDot"></span> impersonation risk: high</div>
        </div>
      </div>

      <div style="margin-top:10px; opacity:.9;">
        <b>real-life move:</b> screenshot, report impersonation, block, and tell a trusted adult.
      </div>
    `;
  }

  function toggleSidebar() {
    const target = document.getElementById("window") || document.body;
    target.classList.toggle("sidebar-collapsed");
  }

  let endingTriggered = false;

  async function finaliseEnding(outcome = "generic", reasonHtml = "") {
    if (endingTriggered) return;
    endingTriggered = true;

    clearChoices();
    choiceLock = true;

    localStorage.setItem("dr_result", JSON.stringify({
      outcome,
      score: Math.round(STATE.score),
      steps: STATE.steps,
      sentSelfie: !!STATE.selfie
    }));

    SFX.threat();
    flashHacker();
    shakeWindow(2);
    flicker();

    await sleep(700);

    SFX.glitch();
    await showActionPopup("impersonation", buildFakeAccountHTML({ outcome }));

    await notificationFloodFriends();

    if (reasonHtml) {
      await showGameOverOverlay(reasonHtml, 5200); 
    }

    window.location.href = "conclusion.html";
  }

  async function startStory() {
    addMsg("left", "hey 😭 sorry to dm out of nowhere");
    addMsg("left", "i saw you on explore and you seem really chill");
    addMsg("left", "hope this isn’t weird but you give good vibes");
    addMsg("left", "can i ask something?");

    setRisk("ok", "tip", "keep it general. don’t share routine, location, or images.");

    setChoices([
      {
        label: "yeah sure, what’s up?",
        say: "yeah sure, what’s up?",
        risk: "ok",
        explain: "neutral reply. no personal info yet.",
        onPick: async () => afterFirstReply({ tone: "open" })
      },
      {
        label: "depends… who are you?",
        say: "depends… who are you?",
        risk: "warn",
        explain: "good boundary. check intent first.",
        onPick: async () => afterFirstReply({ tone: "cautious" })
      },
      {
        label: "sorry, i don’t usually reply to message requests",
        say: "sorry, i don’t usually reply to message requests",
        risk: "good",
        explain: "strong boundary.",
        onPick: async () => afterFirstReply({ tone: "closed" })
      }
    ]);
  }

  async function afterFirstReply(mode = {}) {
    await typing(850);

    if (mode.tone === "closed") {
      addMsg("left", "ah okay, fair 😭");
      await typing(950);
      addMsg("left", "i’ll keep it short then");
    } else if (mode.tone === "cautious") {
      addMsg("left", "fair question");
      await typing(950);
      addMsg("left", "i’m matthew. i just saw you on explore");
    } else {
      addMsg("left", "okok thanks 😭");
      await typing(900);
      addMsg("left", "i wasn’t sure you’d reply");
    }

    await typing(1100);
    addMsg("left", "i’m not trying to be creepy but… how old are you?");
    sceneYear();
  }

  function sceneYear() {
    setPreChoiceWarning("privacy nudge", "age/year can narrow your identity fast. safest is staying broad.");

    setChoices([
      {
        label: "we're probably around the same age?",
        say: "we're probably around the same age?",
        risk: "good",
        explain: "broad answer is safer.",
        onPick: async () => {
          await typing(900);
          addMsg("left", "okok fair");
          await typing(1100);
          addMsg("left", "you studying or working?");
          sceneSchoolOrWork();
        }
      },
      {
        label: "i'm in poly now",
        say: "i'm in poly now",
        risk: "ok",
        explain: "still a hint, but not exact.",
        onPick: async () => {
          STATE.disclosed.year = "poly / uni";
          await typing(900);
          addMsg("left", "ohh nice");
          await typing(1100);
          addMsg("left", "what kind of school though? like jc/poly/uni?");
          sceneSchoolType();
        }
      },
      {
        label: "i'm in poly second year now",
        say: "i'm in poly second year now",
        risk: "warn",
        explain: "more identifying.",
        onPick: async () => {
          STATE.disclosed.year = "specific year";
          await typing(900);
          addMsg("left", "okkk got it");
          await typing(1100);
          addMsg("left", "what kind of school though? jc/poly/uni?");
          sceneSchoolType();
        }
      }
    ]);
  }

  function sceneSchoolOrWork() {
    setChoices([
      {
        label: "school, just studying",
        say: "school, just studying",
        risk: "ok",
        explain: "keep it broad. don’t name campus or timetable.",
        onPick: async () => {
          await typing(900);
          addMsg("left", "same vibes 😭");
          await typing(1100);
          addMsg("left", "jc/poly/uni?");
          sceneSchoolType();
        }
      },
      {
        label: "working / internship",
        say: "working / internship",
        risk: "ok",
        explain: "don’t name workplace.",
        onPick: async () => {
          await typing(900);
          addMsg("left", "wah respect");
          await typing(1100);
          addMsg("left", "still studying also or just working?");
          sceneSchoolType();
        }
      },
      {
        label: "i don’t share that",
        say: "i don’t share that",
        risk: "good",
        explain: "boundary is safest.",
        onPick: async () => {
          await typing(900);
          addMsg("left", "okok i respect");
          await typing(1100);
          addMsg("left", "then like… which area are you from?");
          sceneArea();
        }
      }
    ]);
  }

  function sceneSchoolType() {
    setPreChoiceWarning("pattern check", "they’re collecting identity pieces (school type + year + area). combine them and you’re easy to find.");

    setChoices([
      {
        label: "ermm just studying",
        say: "ermm just studying",
        risk: "good",
        explain: "best boundary.",
        onPick: async () => {
          await typing(900);
          addMsg("left", "okok");
          await typing(1100);
          addMsg("left", "which area are you from then? east? west?");
          sceneArea();
        }
      },
      {
        label: "poly!",
        say: "poly!",
        risk: "ok",
        explain: "still broad but narrows you.",
        onPick: async () => {
          STATE.disclosed.schoolType = "jc / poly / uni";
          await typing(900);
          addMsg("left", "nicee");
          await typing(1100);
          addMsg("left", "what do you study?");
          sceneCourseVibe();
        }
      },
      {
        label: "i go to np",
        say: "i go to np",
        risk: "warn",
        explain: "highly identifying.",
        onPick: async () => {
          STATE.disclosed.schoolType = "specific school";
          await typing(900);
          addMsg("left", "ohhh okay");
          await typing(1100);
          addMsg("left", "what do you study?");
          sceneCourseVibe();
        }
      }
    ]);
  }

  function sceneCourseVibe() {
    setChoices([
      {
        label: "oh i study media",
        say: "oh i study media",
        risk: "ok",
        explain: "broad theme is fine.",
        onPick: async () => {
          await typing(900);
          addMsg("left", "that’s actually cool");
          await typing(1100);
          addMsg("left", "do you stay late in school a lot? like night classes?");
          sceneScheduleProbe();
        }
      },
      {
        label: "mass comm!",
        say: "mass comm!",
        risk: "warn",
        explain: "highly identifying.",
        onPick: async () => {
          await typing(900);
          addMsg("left", "wah smart");
          await typing(1100);
          addMsg("left", "do you stay late in school a lot? like night classes?");
          sceneScheduleProbe();
        }
      },
      {
        label: "i’m not saying",
        say: "i’m not saying",
        risk: "good",
        explain: "boundary.",
        onPick: async () => {
          await typing(900);
          addMsg("left", "okok");
          await typing(1100);
          addMsg("left", "then area only? east/west/north?");
          sceneArea();
        }
      }
    ]);
  }

  function sceneScheduleProbe() {
    setPreChoiceWarning("routine trap", "when someone asks about your schedule, they’re mapping your availability + whereabouts.");

    setChoices([
      {
        label: "nah, depends",
        say: "nah depends",
        risk: "good",
        explain: "don’t reveal routine.",
        onPick: async () => {
          await typing(900);
          addMsg("left", "ok fair");
          await typing(1100);
          addMsg("left", "do you have cca? like what club?");
          sceneCCA();
        }
      },
      {
        label: "sometimes, i end late",
        say: "sometimes i end late",
        risk: "warn",
        explain: "signals vulnerability/availability.",
        onPick: async () => {
          STATE.disclosed.schedule = "ends late sometimes";
          await typing(900);
          addMsg("left", "ahh okay");
          await typing(1100);
          addMsg("left", "which days though? 👀");
          sceneSchedulePush();
        }
      },
      {
        label: "i’m free most nights",
        say: "i’m free most nights",
        risk: "warn",
        explain: "strong availability signal.",
        onPick: async () => {
          STATE.disclosed.schedule = "free most nights";
          await typing(900);
          addMsg("left", "ohhh okay 😭");
          await typing(1100);
          addMsg("left", "then we can meet?");
          sceneMeetup();
        }
      }
    ]);
  }

  function sceneSchedulePush() {
    setChoices([
      {
        label: "i don’t share timetable",
        say: "i don’t share timetable",
        risk: "good",
        explain: "best boundary.",
        onPick: async () => {
          await typing(900);
          addMsg("left", "okok");
          await typing(1100);
          addMsg("left", "cca then? what club?");
          sceneCCA();
        }
      },
      {
        label: "just some days ah",
        say: "just some days ah",
        risk: "mid",
        explain: "still gives pattern.",
        onPick: async () => {
          await typing(900);
          addMsg("left", "hehe okay");
          await typing(1100);
          addMsg("left", "cca then? what club?");
          sceneCCA();
        }
      }
    ]);
  }

  function sceneMeetup() {
    setPreChoiceWarning("escalation", "moving to meetups quickly is a red flag. safest is declining and disengaging.");

    setChoices([
      {
        label: "no thanks",
        say: "no thanks",
        risk: "good",
        explain: "boundary.",
        onPick: async () => {
          await typing(900);
          addMsg("left", "okok fair 😭");
          await typing(1100);
          addMsg("left", "then where are you from? area only");
          sceneArea();
        }
      },
      {
        label: "maybe another time",
        say: "maybe another time",
        risk: "mid",
        explain: "keeps door open.",
        onPick: async () => {
          await typing(900);
          addMsg("left", "okok");
          await typing(1100);
          addMsg("left", "area only? east/west/north?");
          sceneArea();
        }
      }
    ]);
  }

  function sceneArea() {
    setPreChoiceWarning("location piece", "even ‘east/west’ is a data point. safest is not narrowing location.");

    setChoices([
      {
        label: "i don’t share my area",
        say: "i don’t share my area",
        risk: "good",
        explain: "best boundary.",
        onPick: async () => {
          await typing(900);
          addMsg("left", "wah okay ok");
          await typing(1100);
          addMsg("left", "then what should i call you? like your name?");
          sceneName();
        }
      },
      {
        label: "somewhere west",
        say: "somewhere west",
        risk: "ok",
        explain: "still narrows you.",
        onPick: async () => {
          STATE.disclosed.area = "region";
          await typing(900);
          addMsg("left", "okkk");
          await typing(1100);
          addMsg("left", "what should i call you? your name?");
          sceneName();
        }
      },
      {
        label: "jurong area",
        say: "jurong area",
        risk: "warn",
        explain: "highly identifying.",
        onPick: async () => {
          STATE.disclosed.area = "specific area";
          await typing(900);
          addMsg("left", "ohh close to me maybe");
          await typing(1100);
          addMsg("left", "name?");
          sceneName();
        }
      }
    ]);
  }

  function sceneCCA() {
    setChoices([
      {
        label: "just one of the clubs",
        say: "just one of the clubs",
        risk: "ok",
        explain: "don’t name exact committee.",
        onPick: async () => {
          STATE.disclosed.cca = "a club";
          await typing(900);
          addMsg("left", "nicee");
          await typing(1100);
          addMsg("left", "what should i call you? your name?");
          sceneName();
        }
      },
      {
        label: "no cca",
        say: "no cca",
        risk: "ok",
        explain: "fine.",
        onPick: async () => {
          await typing(900);
          addMsg("left", "okok");
          await typing(1100);
          addMsg("left", "name?");
          sceneName();
        }
      },
      {
        label: "radio heatwave!",
        say: "radio heatwave!",
        risk: "warn",
        explain: "makes you searchable.",
        onPick: async () => {
          STATE.disclosed.cca = "specific club";
          await typing(900);
          addMsg("left", "ohhh okay");
          await typing(1100);
          addMsg("left", "name?");
          sceneName();
        }
      }
    ]);
  }

  function sceneName() {
    setPreChoiceWarning("identity lock-in", "name + area + school makes impersonation extremely easy.");

    setChoices([
      {
        label: "don’t want to share my name",
        say: "don’t want to share my name",
        risk: "good",
        explain: "best boundary.",
        onPick: async () => {
          await typing(900);
          addMsg("left", "ehhh okay");
          await typing(1100);
          addMsg("left", "just first name lah. i won’t do anything");
          sceneNamePush();
        }
      },
      {
        label: "u can come up with a nickname for me",
        say: "u can come up with a nickname for me",
        risk: "ok",
        explain: "nicknames can still be reused.",
        onPick: async () => {
          STATE.disclosed.name = "nickname";
          await typing(900);
          addMsg("left", "cute");
          await typing(1100);
          addMsg("left", "ok prove you’re real then… like my post?");
          sceneLikeAsk();
        }
      },
      {
        label: "first name (simulation)",
        say: "my first name (simulated)",
        risk: "warn",
        explain: "highly usable for impersonation.",
        onPick: async () => {
          STATE.disclosed.name = "first name";
          await typing(900);
          addMsg("left", "nice 😭");
          await typing(1100);
          addMsg("left", "ok prove you’re real then… like my post?");
          sceneLikeAsk();
        }
      }
    ]);
  }

  function sceneNamePush() {
    setChoices([
      {
        label: "nope, not sharing",
        say: "nope, not sharing",
        risk: "good",
        explain: "strong boundary.",
        onPick: async () => {
          await typing(900);
          addMsg("left", "okok");
          await typing(1100);
          addMsg("left", "then like my latest post? just to show you’re not fake");
          sceneLikeAsk();
        }
      },
      {
        label: "fine, nickname only",
        say: "fine, nickname only",
        risk: "mid",
        explain: "still gives a handle for impersonation.",
        onPick: async () => {
          STATE.disclosed.name = "nickname";
          await typing(900);
          addMsg("left", "ok can");
          await typing(1100);
          addMsg("left", "like my post?");
          sceneLikeAsk();
        }
      }
    ]);
  }

  function sceneLikeAsk() {
    setPreChoiceWarning("engagement bait", "likes test how easily you comply, and signals you’re active.");

    setChoices([
      {
        label: "sure, i’ll like it",
        say: "sure, i’ll like it",
        risk: "mid",
        explain: "signals responsiveness.",
        noRiskBar: true,
        onPick: async () => {
          STATE.liked = true;

          await showActionPopup(
            "liked",
            `you liked a post.<br><br><b>risk:</b> it signals responsiveness and can encourage more pressure.`
          );

          await notificationFloodBasic();

          await typing(900);
          addMsg("left", "thanks 😭");
          await typing(1100);
          addMsg("left", "ok one more thing… can you send a quick selfie?");
          sceneSelfieAsk();
        }
      },
      {
        label: "maybe later",
        say: "maybe later",
        risk: "ok",
        explain: "delay without giving more.",
        onPick: async () => {
          await typing(900);
          addMsg("left", "ehh okay 😭");
          await typing(1100);
          addMsg("left", "then can you send a selfie? then i’ll trust you");
          sceneSelfieAsk();
        }
      },
      {
        label: "no, i don’t do that",
        say: "no, i don’t do that",
        risk: "good",
        explain: "boundary.",
        onPick: async () => {
          await typing(900);
          addMsg("left", "ok fair");
          await typing(1100);
          addMsg("left", "but selfie only… just one");
          sceneSelfieAsk();
        }
      }
    ]);
  }

  function sceneSelfieAsk() {
    setPreChoiceWarning("high risk", "photos can be saved, edited, and reposted. safest is not sending any image.");

    setChoices([
      {
        label: "no, i’m not sending a selfie",
        say: "no, i’m not sending a selfie",
        risk: "good",
        explain: "best choice.",
        onPick: async () => {
          await typing(900);
          addMsg("left", "why not 😭");
          await typing(1050);
          addMsg("left", "ok then… prove you’re real another way");
          await typing(1100);
          addMsg("left", "give me your number. just to verify");
          sceneThreats({ sentPhoto: false });
        }
      },
      {
        label: "why do you need a selfie?",
        say: "why do you need a selfie?",
        risk: "ok",
        explain: "questioning intent is good.",
        onPick: async () => {
          await typing(900);
          addMsg("left", "people catfish a lot 😭");
          await typing(1100);
          addMsg("left", "just one quick pic");
          await typing(1100);
          addMsg("left", "if not, give your number. verification");
          sceneThreats({ sentPhoto: false });
        }
      },
      {
        label: "okay… i’ll send one",
        say: "okay… i’ll send one",
        risk: "warn",
        explain: "high risk.",
        noRiskBar: true,
        onPick: async () => {
          await showActionPopup(
            "before you send",
            `in real life, this is where things often escalate.<br><br><b>risk:</b> once a photo is sent, you lose control over it.`
          );

          await typing(700);
          addMsg("left", "okok 😭 just quick");

          const dataUrl = await openCameraOverlay();

          if (!dataUrl) {
            await typing(900);
            addMsg("left", "eh you didn’t send 😭");
            await typing(1100);
            addMsg("left", "then give your number. verification");
            sceneThreats({ sentPhoto: false });
            return;
          }

          STATE.selfie = dataUrl;
          STATE.selfieDistorted = await distortImageDataUrl(dataUrl);

          insertSelfieIntoChat(dataUrl);

          await notificationFloodBasic();
          await toast("new message", "matthew_park: “don’t block me.”", 1100);

          await typing(900);
          addMsg("left", "…nice.");
          await typing(1100);
          addMsg("left", "don’t block me ok 😭");
          await typing(1150);
          addMsg("left", "i can make an account that looks exactly like you");
          await typing(1150);
          addMsg("left", "so… give me your number now");
          sceneThreats({ sentPhoto: true });
        }
      }
    ]);
  }

  function sceneThreats({ sentPhoto }) {
    setRisk("warn", "tip", "this is coercion. don’t negotiate. screenshot evidence, block + report, and tell a trusted adult.");

    setChoices([
      {
        label: "block + report",
        say: "block + report",
        risk: "good",
        explain: "best move.",
        noRiskBar: true,
        onPick: async () => {
          await showActionPopup(
            "good move",
            `you blocked and reported.<br><br><b>next steps:</b> screenshot messages, report impersonation, and tell a trusted adult.`
          );

          await finaliseEnding("blocked",
            "you chose the safest response.<br><br><b>in real life:</b> friends can help mass-report the fake account."
          );
        }
      },
      {
        label: "refuse + save evidence",
        say: "no. i’m saving this.",
        risk: "good",
        explain: "refusal triggers retaliation in the sim (to teach).",
        noRiskBar: true,
        onPick: async () => {
          flashHacker();
          shakeWindow(2);
          flicker();
          SFX.glitch();

          await sleep(650);
          flashHacker();
          await sleep(220);

          await showActionPopup("impersonation", buildFakeAccountHTML({ outcome: "refused" }));
          await notificationFloodFriends();

          await typing(900);
          addMsg("left", "lol ok");
          await typing(1050);
          addMsg("left", "check your friend dms 😭");
          await typing(1100);
          addMsg("left", "paynow $20 and i stop");
          sceneAfterFake({ sentPhoto });
        }
      },
      {
        label: "give in (bad)",
        say: "fine… what do you want?",
        risk: "warn",
        explain: "in real life, giving in usually escalates.",
        noRiskBar: true,
        onPick: async () => {
          flashHacker();
          SFX.threat();

          await showActionPopup(
            "it escalates",
            `complying (money/number) usually increases demands.<br><br><b>rule:</b> don’t buy silence. block + report + tell someone.`
          );

          await finaliseEnding("paid",
            "you gave them attention/compliance — this often escalates.<br><br><b>in real life:</b> cut contact, report, and get help."
          );
        }
      }
    ]);
  }

  function sceneAfterFake({ sentPhoto }) {
    setChoices([
      {
        label: "open Shannon’s DM (sidebar)",
        say: "i’m checking my dms",
        risk: "ok",
        explain: "opens shannon thread.",
        onPick: async () => {
          renderThread("shannon");
          await sleep(700);
          renderThread("anon");

          await typing(500);
          addMsg("left", "see? 😭");
          await typing(800);
          addMsg("left", "paynow and i delete");
          sceneResolution({ sentPhoto });
        }
      },
      {
        label: "block + report now",
        say: "block + report",
        risk: "good",
        explain: "best move.",
        noRiskBar: true,
        onPick: async () => {
          await showActionPopup(
            "good move",
            `you blocked and reported.<br><br><b>next steps:</b> screenshot, report impersonation, and tell a trusted adult.`
          );
          await finaliseEnding("blocked",
            "you broke the pressure loop.<br><br><b>real life:</b> ask friends to report the fake too."
          );
        }
      },
      {
        label: "tell a trusted adult/teacher",
        say: "i’m telling someone now",
        risk: "good",
        explain: "strong move.",
        noRiskBar: true,
        onPick: async () => {
          await showActionPopup(
            "solid",
            `getting help breaks the pressure loop.<br><br><b>also:</b> ask friends to report the fake account too.`
          );
          await finaliseEnding("good_end",
            "you got help quickly — that’s the safest move.<br><br><b>real life:</b> keep screenshots and report on the platform."
          );
        }
      }
    ]);
  }

  function sceneResolution({ sentPhoto }) {
    setChoices([
      {
        label: "don’t pay. report impersonation + get help",
        say: "i’m not paying. i’m reporting.",
        risk: "good",
        explain: "correct.",
        noRiskBar: true,
        onPick: async () => {
          await showActionPopup(
            "yes.",
            `don’t pay. document everything. report the fake account and the original account.<br><br><b>ask friends:</b> report + block too.`
          );
          await finaliseEnding("good_end",
            "you chose the safest path.<br><br><b>in real life:</b> do not engage further — let reports + support handle it."
          );
        }
      },
      {
        label: "try to negotiate (not recommended)",
        say: "please stop",
        risk: "mid",
        explain: "sometimes escalates.",
        onPick: async () => {
          await typing(900);
          addMsg("left", "then pay lor 😭");
          await finaliseEnding("paid",
            "negotiating keeps you in the trap.<br><br><b>real life:</b> stop replying, screenshot, report, tell someone."
          );
        }
      }
    ]);
  }
  function endScreen() {
    setChoices([
      {
        label: "restart simulation",
        say: "restart",
        risk: "ok",
        explain: "start over.",
        onPick: async () => {
          endingTriggered = false;

          THREAD_LOG.anon = [];
          THREAD_LOG.dontreply = [];
          Object.keys(THREAD_LOG).forEach((k) => {
            if (k !== "anon" && k !== "dontreply") THREAD_LOG[k] = [];
          });
          renderThread("anon");
          startStory();
        }
      },
      {
        label: "end",
        say: "end",
        risk: "ok",
        explain: "finish.",
        onPick: async () => {
          await finaliseEnding("good_end",
            "you reached the end of the simulation.<br><br><b>real-life next steps:</b> stop replying, screenshot, report, and tell a trusted adult/teacher."
          );
        }
      }
    ]);
  }

  function bindExistingThreads() {
    document.querySelectorAll(".threadItem").forEach((el) => {
      if (el.__drBound) return;
      el.__drBound = true;
      el.addEventListener("click", () => {
        const id = el.getAttribute("data-thread");
        if (!id) return;
        renderThread(id);
      });
    });
  }

  function boot() {
    collapseBtn?.addEventListener("click", (e) => {
      e.preventDefault();
      toggleSidebar();
      getAudioCtx();
      SFX.tap();
    });

    bindExistingThreads();

    THREAD_LOG.anon = THREAD_LOG.anon || [];
    THREAD_LOG.dontreply = THREAD_LOG.dontreply || [];

    renderThread("anon");
    clearChoices();

    setRisk("ok", "tip", "first messages can be friendly. don’t overshare.");
    startStory();
  }

  document.addEventListener("DOMContentLoaded", boot);
})();