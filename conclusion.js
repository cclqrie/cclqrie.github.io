(() => {
  const $ = (s) => document.querySelector(s);

  const avatarEl = $("#avatar");
  const whoNameEl = $("#whoName");
  const whoUserEl = $("#whoUser");

  const scoreNumEl = $("#scoreNum");
  const scoreBarEl = $("#scoreBar");
  const gradeTextEl = $("#gradeText");

  const soundToggle = $("#soundToggle");
  const replayBtn = $("#replayBtn");
  const restartBtn = $("#restartBtn");

  const stepDots = Array.from(document.querySelectorAll("[data-stepdot]"));
  const panels = Array.from(document.querySelectorAll(".panel"));

  let active = 0;

  function loadProfile() {
    try {
      const raw = localStorage.getItem("dr_profile");
      if (raw) return JSON.parse(raw);
    } catch {}
    return {};
  }

  function getNameFromStorage(profile) {
    const candidates = [
      profile.displayName,
      localStorage.getItem("dr_user_name"),
      localStorage.getItem("displayName"),
      localStorage.getItem("name")
    ];
    for (const v of candidates) {
      const s = (v || "").toString().trim();
      if (s) return s;
    }
    return "you";
  }

  function getUsernameFromStorage(profile) {
    const candidates = [
      profile.username,
      localStorage.getItem("dr_user_handle"),
      localStorage.getItem("username")
    ];
    for (const v of candidates) {
      const s = (v || "").toString().trim().replace(/^@+/, "");
      if (s) return s;
    }
    return "—";
  }

  function getAvatarDataUrl() {
    try {
      return localStorage.getItem("dr_avatar_dataurl") || "";
    } catch {
      return "";
    }
  }

  function loadResult() {
    try {
      const raw = localStorage.getItem("dr_result");
      if (!raw) return null;
      const obj = JSON.parse(raw);
      if (typeof obj?.score === "number") return obj;
    } catch {}
    return null;
  }

  let soundOn = true;
  let audioCtx = null;

  function ensureAudio() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      audioCtx = new Ctx();
    }
    if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
    return audioCtx;
  }

  function beep({ freq = 440, dur = 0.08, type = "sine", gain = 0.04 } = {}) {
    if (!soundOn) return;
    const ctx = ensureAudio();
    if (!ctx) return;

    const o = ctx.createOscillator();
    const g = ctx.createGain();

    o.type = type;
    o.frequency.value = freq;

    g.gain.value = 0.0001;

    o.connect(g);
    g.connect(ctx.destination);

    const t = ctx.currentTime;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gain, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    o.start(t);
    o.stop(t + dur + 0.02);
  }

  function whoosh() {
    if (!soundOn) return;
    const ctx = ensureAudio();
    if (!ctx) return;

    const bufferSize = ctx.sampleRate * 0.12;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }

    const src = ctx.createBufferSource();
    const g = ctx.createGain();
    g.gain.value = 0.02;

    src.buffer = buffer;
    src.connect(g);
    g.connect(ctx.destination);
    src.start();
  }

  function clicky() {
    beep({ freq: 680, dur: 0.04, type: "square", gain: 0.03 });
  }

  function setActivePanel(idx) {
    active = Math.max(0, Math.min(panels.length - 1, idx));
    panels.forEach((p, i) => p.classList.toggle("active", i === active));
    stepDots.forEach((d, i) => d.classList.toggle("active", i === active));
    whoosh();
  }

  function bindNav() {
    $("#next0")?.addEventListener("click", () => { clicky(); setActivePanel(1); });
    $("#back1")?.addEventListener("click", () => { clicky(); setActivePanel(0); });
    $("#next1")?.addEventListener("click", () => { clicky(); setActivePanel(2); });
    $("#back2")?.addEventListener("click", () => { clicky(); setActivePanel(1); });
    $("#next2")?.addEventListener("click", () => { clicky(); setActivePanel(3); });
    $("#back3")?.addEventListener("click", () => { clicky(); setActivePanel(2); });

    replayBtn?.addEventListener("click", () => {
      clicky();
      window.location.href = "app.html";
    });

    restartBtn?.addEventListener("click", () => {
      clicky();
      try { localStorage.removeItem("dr_result"); } catch {}
      window.location.href = "app.html";
    });

    window.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") setActivePanel(active + 1);
      if (e.key === "ArrowLeft") setActivePanel(active - 1);
    });
  }

  function bindSoundToggle() {
    const setLabel = () => {
      if (!soundToggle) return;
      soundToggle.classList.toggle("on", soundOn);
      const span = soundToggle.querySelector("span");
      if (span) span.textContent = `sound: ${soundOn ? "on" : "off"}`;
    };

    const toggle = () => {
      soundOn = !soundOn;
      setLabel();
      clicky();
    };

    soundToggle?.addEventListener("click", toggle);
    soundToggle?.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") toggle();
    });

    setLabel();
  }

  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }

  function scoreToGrade(score) {
    if (score >= 85) return { tag: "excellent", note: "strong boundaries. keep doing this." };
    if (score >= 70) return { tag: "good", note: "mostly safe. tighten up on “proof” requests." };
    if (score >= 50) return { tag: "mixed", note: "you shared a few identifying pieces. practise refusing earlier." };
    return { tag: "risky", note: "too much detail leaked. practise short refusal scripts + blocking fast." };
  }

  async function animateScore(targetScore) {
    const target = clamp(Math.round(targetScore), 0, 100);

    let current = 0;
    const steps = 46;
    const step = target / steps;

    for (let i = 0; i <= steps; i++) {
      current = Math.round(step * i);
      if (scoreNumEl) scoreNumEl.textContent = String(current);
      if (i % 8 === 0) beep({ freq: 420 + i * 6, dur: 0.03, type: "sine", gain: 0.02 });
      await new Promise(r => setTimeout(r, 18));
    }

    requestAnimationFrame(() => {
      if (scoreBarEl) scoreBarEl.style.width = `${target}%`;
    });

    const g = scoreToGrade(target);
    if (gradeTextEl) {
      gradeTextEl.textContent = `${g.tag} — ${g.note}`;
    }

    beep({ freq: 880, dur: 0.06, type: "triangle", gain: 0.035 });
    beep({ freq: 660, dur: 0.08, type: "sine", gain: 0.03 });
  }

  function boot() {
    const profile = loadProfile();
    const displayName = getNameFromStorage(profile);
    const username = getUsernameFromStorage(profile);

    if (whoNameEl) whoNameEl.textContent = displayName.toLowerCase();
    if (whoUserEl) whoUserEl.textContent = username !== "—" ? `@${username}` : "@—";

    const avatar = getAvatarDataUrl();
    if (avatarEl) {
      avatarEl.innerHTML = avatar ? `<img src="${avatar}" alt="avatar" />` : "";
    }

    const r = loadResult();
    const score = typeof r?.score === "number" ? r.score : 72;

    setActivePanel(0);

    bindNav();
    bindSoundToggle();

    animateScore(score);
  }

  document.addEventListener("DOMContentLoaded", boot);
})();