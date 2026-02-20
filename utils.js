/* =========================
   DON'T REPLY — utils.js
   ========================= */

export const STORAGE = {
  PROFILE: "dr_profile_v1",
  PROGRESS: "dr_progress_v1"
};

export function qs(sel, root = document){ return root.querySelector(sel); }
export function qsa(sel, root = document){ return Array.from(root.querySelectorAll(sel)); }

export function on(el, evt, fn){
  if (!el) return;
  el.addEventListener(evt, fn);
}

export function saveJSON(key, value){
  localStorage.setItem(key, JSON.stringify(value));
}
export function loadJSON(key, fallback = null){
  try{
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  }catch(e){
    return fallback;
  }
}

export function goto(page){
  window.location.href = page;
}

export function resetAll(){
  localStorage.removeItem(STORAGE.PROFILE);
  localStorage.removeItem(STORAGE.PROGRESS);
}

export function toast(msg){
  const t = qs("#toast");
  if(!t) return;
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(()=> t.classList.remove("show"), 1600);
}

export function sleep(ms){ return new Promise(r => setTimeout(r, ms)); }

/* Typewriter helper (for later chat pages) */
export async function typeLines(el, lines, {min=18, max=42, pause=420} = {}){
  for(const line of lines){
    await typeOneLine(el, line, {min, max});
    el.appendChild(document.createElement("br"));
    await sleep(pause);
  }
}

export async function typeOneLine(el, text, {min=18, max=42} = {}){
  for(const ch of text){
    el.append(ch);
    const jitter = Math.floor(Math.random() * (max - min + 1)) + min;
    await sleep(jitter);
  }
}
