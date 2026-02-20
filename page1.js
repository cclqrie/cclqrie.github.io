const $ = (sel) => document.querySelector(sel);

const openCameraBtn = $("#openCameraBtn");
const chooseFileBtn = $("#chooseFileBtn");
const removeBtn = $("#removeBtn");
const fileInput = $("#fileInput");

const avatarBox = $("#avatarBox");
const photoStatus = $("#photoStatus");

const backBtn = $("#backBtn");
const saveBtn = $("#saveBtn");
const toastEl = $("#toast");

const cameraModal = $("#cameraModal");
const camCloseBtn = $("#camCloseBtn");
const videoEl = $("#camVideo");
const snapshotImg = $("#camSnapshot");
const canvasEl = $("#camCanvas");
const takePhotoBtn = $("#takePhotoBtn");
const retakeBtn = $("#retakeBtn");
const useAsPfpBtn = $("#useAsPfpBtn");

const previewOverlay = $("#previewOverlay");
const previewOkBtn = $("#previewOkBtn");
const previewAvatar = $("#previewAvatar");
const previewName = $("#previewName");
const previewUser = $("#previewUser");
const previewBio = $("#previewBio");

const LS_KEY = "dr_profile";
const LS_AVATAR = "dr_avatar_dataurl";

const LS_USER_NAME = "dr_user_name";
const LS_USER_USERNAME = "dr_user_username";
const LS_USER_BIO = "dr_user_bio";
const LS_USER_PFP = "dr_user_pfp";

let stream = null;
let hasSnapshot = false;
let lastSnapshotDataUrl = "";

function toast(msg) {
  if (!toastEl) return;
  toastEl.textContent = String(msg || "").toLowerCase();
  toastEl.classList.add("show");
  window.clearTimeout(toastEl.__t);
  toastEl.__t = window.setTimeout(() => toastEl.classList.remove("show"), 1400);
}

function loadProfile() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return {};
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

function saveProfile(partial) {
  const current = loadProfile();
  const merged = { ...current, ...partial };
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(merged));
  } catch {}
  return merged;
}

function syncCanonicalProfileKeys({ displayName, username, bio }) {
  try {
    localStorage.setItem(LS_USER_NAME, displayName || "you");
    localStorage.setItem(LS_USER_USERNAME, username || "");
    localStorage.setItem(LS_USER_BIO, bio || "");

    const avatar = localStorage.getItem(LS_AVATAR) || "";
    if (avatar) localStorage.setItem(LS_USER_PFP, avatar);
    else localStorage.removeItem(LS_USER_PFP);
  } catch {}
}

function setAvatar(dataUrl) {
  avatarBox.innerHTML = "";
  if (dataUrl) {
    const img = document.createElement("img");
    img.src = dataUrl;
    img.alt = "profile photo";
    avatarBox.appendChild(img);
    photoStatus.textContent = "photo saved ✨";
    removeBtn.style.display = "inline-block";
  } else {
    avatarBox.innerHTML = `<span style="font-size:11px; opacity:.65;">add a photo</span>`;
    photoStatus.textContent = "no photo yet.";
    removeBtn.style.display = "none";
  }

  try {
    if (dataUrl) localStorage.setItem(LS_AVATAR, dataUrl);
    else localStorage.removeItem(LS_AVATAR);
  } catch {}

  try {
    if (dataUrl) localStorage.setItem(LS_USER_PFP, dataUrl);
    else localStorage.removeItem(LS_USER_PFP);
  } catch {}
}

function initFromStorage() {
  const profile = loadProfile();

  if ($("#displayName") && profile.displayName) $("#displayName").value = profile.displayName;
  if ($("#username") && profile.username) $("#username").value = profile.username;
  if ($("#bio") && profile.bio) $("#bio").value = profile.bio;

  try {
    const savedAvatar = localStorage.getItem(LS_AVATAR);
    if (savedAvatar) setAvatar(savedAvatar);
  } catch {}

  if (profile.displayName || profile.username || profile.bio) {
    syncCanonicalProfileKeys({
      displayName: profile.displayName || "",
      username: profile.username || "",
      bio: profile.bio || ""
    });
  } else {
    try {
      const n = localStorage.getItem(LS_USER_NAME);
      if (n && $("#displayName") && !$("#displayName").value) $("#displayName").value = n;
    } catch {}
  }
}

function normaliseUsername(raw) {
  return (raw || "")
    .trim()
    .replace(/^@+/, "")
    .replace(/\s+/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9._]/g, "");
}

function wireFriendlyInputs() {
  const usernameEl = $("#username");
  usernameEl?.addEventListener("input", () => {
    const clean = normaliseUsername(usernameEl.value);
    if (usernameEl.value !== clean) usernameEl.value = clean;
  });
}

function openModal() {
  cameraModal.classList.add("open");
  cameraModal.setAttribute("aria-hidden", "false");
}

function closeModal() {
  cameraModal.classList.remove("open");
  cameraModal.setAttribute("aria-hidden", "true");

  if (stream) {
    stream.getTracks().forEach((t) => t.stop());
    stream = null;
  }
  if (videoEl) {
    videoEl.pause();
    videoEl.srcObject = null;
  }
}

function setControlsState() {
  retakeBtn.disabled = !hasSnapshot;
  useAsPfpBtn.disabled = !hasSnapshot;
}

async function openCamera() {
  hasSnapshot = false;
  lastSnapshotDataUrl = "";
  snapshotImg.style.display = "none";
  snapshotImg.src = "";
  videoEl.style.display = "block";
  setControlsState();

  openModal();

  try {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      toast("camera not supported.");
      return;
    }

    stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "user" },
      audio: false
    });

    videoEl.srcObject = stream;
    await videoEl.play();
  } catch (err) {
    console.error(err);
    toast("camera blocked — check permissions.");
  }
}

function takeSnapshot() {
  if (!videoEl || !canvasEl) return;
  if (!videoEl.videoWidth || !videoEl.videoHeight) {
    toast("camera loading…");
    return;
  }

  const vw = videoEl.videoWidth;
  const vh = videoEl.videoHeight;

  const side = Math.min(vw, vh);
  const sx = Math.floor((vw - side) / 2);
  const sy = Math.floor((vh - side) / 2);

  const size = 720;
  canvasEl.width = size;
  canvasEl.height = size;

  const ctx = canvasEl.getContext("2d");

  ctx.save();
  ctx.translate(size, 0);
  ctx.scale(-1, 1);
  ctx.drawImage(videoEl, sx, sy, side, side, 0, 0, size, size);
  ctx.restore();

  const dataUrl = canvasEl.toDataURL("image/png");
  lastSnapshotDataUrl = dataUrl;
  hasSnapshot = true;

  snapshotImg.src = dataUrl;
  snapshotImg.style.display = "block";
  videoEl.style.display = "none";

  toast("captured ✨");
  setControlsState();
}

function retake() {
  hasSnapshot = false;
  lastSnapshotDataUrl = "";

  snapshotImg.style.display = "none";
  snapshotImg.src = "";
  videoEl.style.display = "block";

  setControlsState();
  toast("retake ready.");
}

function useAsPfp() {
  if (!hasSnapshot || !lastSnapshotDataUrl) return;
  setAvatar(lastSnapshotDataUrl);
  toast("photo saved.");
  closeModal();
}

function openFilePicker() {
  fileInput?.click();
}

function handleFileChange() {
  const file = fileInput.files && fileInput.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = () => {
      const w = img.width, h = img.height;
      const side = Math.min(w, h);
      const sx = Math.floor((w - side) / 2);
      const sy = Math.floor((h - side) / 2);

      const size = 720;
      const c = document.createElement("canvas");
      c.width = size; c.height = size;
      const ctx = c.getContext("2d");
      ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);
      const dataUrl = c.toDataURL("image/png");

      setAvatar(dataUrl);
      toast("photo uploaded.");
      fileInput.value = "";
    };
    img.src = reader.result;
  };
  reader.readAsDataURL(file);
}

function openPreview(profile) {
  const avatar = (() => {
    try { return localStorage.getItem(LS_AVATAR) || ""; } catch { return ""; }
  })();

  previewAvatar.innerHTML = avatar ? `<img src="${avatar}" alt="avatar" />` : "";
  previewName.textContent = (profile.displayName || "—").toLowerCase();
  previewUser.textContent = profile.username ? `@${profile.username}` : "@—";
  previewBio.textContent = profile.bio || "";

  previewOverlay.classList.add("open");
  previewOverlay.setAttribute("aria-hidden", "false");
}

function closePreview() {
  previewOverlay.classList.remove("open");
  previewOverlay.setAttribute("aria-hidden", "true");
}

function handleBack() {
  window.location.href = "start.html";
}

function validateInputs(displayName, username) {
  if (!displayName || !username) {
    toast("add a name + username 😊");
    return false;
  }
  if (username.length < 3) {
    toast("username too short (3+).");
    return false;
  }
  return true;
}

function handleSaveContinue() {
  const displayName = ($("#displayName")?.value || "").trim();
  const username = normaliseUsername($("#username")?.value || "");
  const bio = ($("#bio")?.value || "").trim();

  if ($("#username")) $("#username").value = username;

  if (!validateInputs(displayName, username)) return;

  const merged = saveProfile({ displayName, username, bio });

  syncCanonicalProfileKeys({ displayName, username, bio });

  toast("saved ✅");
  openPreview(merged);
}

function continueNext() {
  window.location.href = "inbox.html";
}

function boot() {
  initFromStorage();
  wireFriendlyInputs();

  openCameraBtn?.addEventListener("click", openCamera);
  camCloseBtn?.addEventListener("click", closeModal);

  cameraModal?.addEventListener("click", (e) => {
    if (e.target === cameraModal) closeModal();
  });

  window.addEventListener("keydown", (e) => {
    if (cameraModal?.classList.contains("open") && e.key === "Escape") closeModal();
    if (previewOverlay?.classList.contains("open") && e.key === "Escape") closePreview();
  });

  takePhotoBtn?.addEventListener("click", takeSnapshot);
  retakeBtn?.addEventListener("click", retake);
  useAsPfpBtn?.addEventListener("click", useAsPfp);

  chooseFileBtn?.addEventListener("click", openFilePicker);
  fileInput?.addEventListener("change", handleFileChange);

  removeBtn?.addEventListener("click", () => {
    setAvatar("");
    toast("photo removed.");
  });

  backBtn?.addEventListener("click", handleBack);
  saveBtn?.addEventListener("click", handleSaveContinue);

  previewOkBtn?.addEventListener("click", () => {
    closePreview();
    continueNext();
  });

  previewOverlay?.addEventListener("click", (e) => {
    if (e.target === previewOverlay) {
      closePreview();
      continueNext();
    }
  });
}

boot();