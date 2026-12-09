import { SITE_DATA } from "./data.js?v=24";
import { soundFX } from "./audio.js?v=12";
import { UnicornThreeStage } from "./scene3d.js?v=8";

// ======================================================
// 1. AUDIO (ALWAYS ON) & 6-ACT SPINE
// ======================================================
soundFX.ensureContext();

const worldRoot = document.getElementById("world-root");
const empFlashLayer = document.getElementById("emp-flash-layer");
const laserHorizon = document.getElementById("laser-horizon");
const dockPanel = document.getElementById("dock-panel");

// ======================================================
// 2. LAUNCH REAL THREE.JS 3D STAGE (V3 IC + DROPLETS!)
// ======================================================
const stage3D = new UnicornThreeStage(
  document.getElementById("three-canvas"),
  SITE_DATA.works,
  {
    onUnfoldBurst() {
      laserHorizon.classList.add("ignited");
      soundFX.playUnfoldBoom();
      worldRoot.classList.remove("micro-shake");
      void worldRoot.offsetWidth;
      worldRoot.classList.add("micro-shake");
      if (navigator.vibrate && navigator.userActivation?.hasBeenActive) {
        navigator.vibrate([14, 20, 32]);
      }
      setTimeout(() => worldRoot.classList.remove("micro-shake"), 240);
    },
    onHoverChange(idx) {
      if (idx !== -1) {
        soundFX.playHoverTick();
      }
    },
    onActiveWorkChange(idx, work) {
      syncActiveWorkDeck(idx, work);
    },
    onWorkDock(work, idx) {
      openDockPanel(work, idx);
    },
    onForceUndock() {
      dockPanel.hidden = true;
      updateWorkDots(stage3D.activeWorkIdx);
    }
  }
);

// Silent 6-Act Vertical Spine
const spineTicks = document.querySelectorAll(".spine-tick");
const acts = document.querySelectorAll(".act");
const actObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const idx = Number(entry.target.dataset.act || 0);
        spineTicks.forEach((t, i) => t.classList.toggle("active", i === idx));
      }
    });
  },
  { threshold: 0.36 }
);
acts.forEach((a) => actObserver.observe(a));

// ======================================================
// 3. ACT 1: ZERO-REFLOW HEAVY TYPEWRITER OVER 3D PROTON
// ======================================================
const manifestoEl = document.getElementById("manifesto-output");
const silentBreath = document.getElementById("silent-breath");

function runZeroReflowTypewriter(text) {
  manifestoEl.textContent = "";
  const chars = Array.from(text);
  const spans = chars.map((ch) => {
    const s = document.createElement("span");
    s.className = "m-char";
    s.textContent = ch;
    return s;
  });
  const cursor = document.createElement("span");
  cursor.className = "steel-cursor";

  const frag = document.createDocumentFragment();
  frag.appendChild(cursor);
  spans.forEach((s) => frag.appendChild(s));
  manifestoEl.appendChild(frag);

  let i = 0;
  function step() {
    if (i >= spans.length) {
      silentBreath.classList.add("awake");
      return;
    }
    const ch = chars[i];
    spans[i].classList.add("on");
    spans[i].after(cursor);
    i++;

    const isHeavy = ch === "。" || ch === "—";
    const isLight = ch === "，" || ch === "、";
    soundFX.playKeystroke(isHeavy || isLight);

    let delay = 66 + Math.random() * 28;
    if (isLight) delay = 250;
    if (isHeavy) delay = 460;
    setTimeout(step, delay);
  }
  setTimeout(step, 380);
}
runZeroReflowTypewriter(SITE_DATA.manifesto);

// ======================================================
// SHARED UTILITY: TELEGRAPH DECODE SCRAMBLE
// ======================================================
function scrambleText(el, finalText, durationMs = 240) {
  const chars = "0123456789#/-·";
  const start = performance.now();
  function frame(now) {
    const p = Math.min(1, (now - start) / durationMs);
    const locked = Math.floor(p * finalText.length);
    let out = "";
    for (let i = 0; i < finalText.length; i++) {
      if (i < locked || finalText[i] === " " || finalText[i] === "\n") out += finalText[i];
      else out += chars[Math.floor(Math.random() * chars.length)];
    }
    el.textContent = out;
    if (p < 1) requestAnimationFrame(frame);
    else el.textContent = finalText;
  }
  requestAnimationFrame(frame);
}

// ======================================================
// 4A. ACT 2: SINGLE-THREAD DIRECTIVE CORE (ZERO ARROWS/BUTTONS!)
//     Drag/swipe horizontally OR tap anywhere on surface to step!
// ======================================================
const tasks = SITE_DATA.dailyTasks;
let activeTaskIdx = Math.max(0, tasks.findIndex((t) => t.status === "RUNNING"));

const directiveStage = document.getElementById("directive-stage");
const directiveBody = document.getElementById("directive-body");
const directiveTitle = document.getElementById("directive-title");
const directiveDetail = document.getElementById("directive-detail");
const directiveState = document.getElementById("directive-state");
const directiveIdxEl = document.getElementById("directive-idx");
const directiveBeacon = document.getElementById("directive-beacon");
const directiveRail = document.getElementById("directive-rail");

const railSegments = [];
tasks.forEach((task, i) => {
  const seg = document.createElement("div");
  seg.className = `rail-seg ${task.status === "DONE" ? "is-done" : ""}`;
  seg.title = `${task.id} · ${task.title}`;
  seg.addEventListener("mouseenter", () => soundFX.playHoverTick());
  seg.addEventListener("click", () => {
    if (i !== activeTaskIdx) setDirective(i, i > activeTaskIdx ? 1 : -1);
  });
  directiveRail.appendChild(seg);
  railSegments.push(seg);
});

function setDirective(idx, dir = 1, animate = true) {
  activeTaskIdx = (idx + tasks.length) % tasks.length;
  const task = tasks[activeTaskIdx];

  directiveIdxEl.textContent = `${task.id} / ${String(tasks.length).padStart(2, "0")}`;
  directiveState.textContent = task.stateLabel;
  directiveBeacon.className = `dot-beacon ${
    task.status === "RUNNING" ? "is-live" : task.status === "DONE" ? "is-done" : ""
  }`;
  railSegments.forEach((s, i) => s.classList.toggle("is-active", i === activeTaskIdx));

  if (!animate) {
    directiveTitle.textContent = task.title;
    directiveDetail.textContent = task.detail;
    return;
  }

  soundFX.playDetentSnap();
  directiveBody.classList.add("is-dragging");
  directiveBody.style.transform = `translate3d(${dir * 26}px, 0, 0)`;
  directiveBody.style.opacity = "0.25";
  directiveTitle.textContent = task.title;
  directiveDetail.textContent = task.detail;
  scrambleText(directiveTitle, task.title, 180);

  requestAnimationFrame(() => {
    directiveBody.classList.remove("is-dragging");
    directiveBody.style.transform = "translate3d(0, 0, 0)";
    directiveBody.style.opacity = "1";
  });
}
setDirective(activeTaskIdx, 1, false);

// Direct-Manipulation Pointer Swipe + Click on the Directive Surface itself
let dirDragActive = false;
let dirStartX = 0;
let dirDeltaX = 0;

directiveStage.addEventListener("pointerdown", (e) => {
  dirDragActive = true;
  dirStartX = e.clientX;
  dirDeltaX = 0;
  directiveBody.classList.add("is-dragging");
  directiveStage.setPointerCapture(e.pointerId);
});

directiveStage.addEventListener("pointermove", (e) => {
  if (!dirDragActive) return;
  dirDeltaX = e.clientX - dirStartX;
  const pull = Math.max(-72, Math.min(72, dirDeltaX * 0.48));
  directiveBody.style.transform = `translate3d(${pull.toFixed(1)}px, 0, 0)`;
  directiveBody.style.opacity = String(Math.max(0.45, 1 - Math.abs(pull) / 140));
});

function finishDirectiveGesture() {
  if (!dirDragActive) return;
  dirDragActive = false;
  directiveBody.classList.remove("is-dragging");
  directiveBody.style.transform = "translate3d(0, 0, 0)";
  directiveBody.style.opacity = "1";

  if (dirDeltaX < -42) {
    setDirective(activeTaskIdx + 1, 1, true);
  } else if (dirDeltaX > 42) {
    setDirective(activeTaskIdx - 1, -1, true);
  } else if (Math.abs(dirDeltaX) < 9) {
    // Clean tap directly on directive text/whitespace advances single-thread queue!
    setDirective(activeTaskIdx + 1, 1, true);
  }
}

directiveStage.addEventListener("pointerup", finishDirectiveGesture);
directiveStage.addEventListener("pointercancel", finishDirectiveGesture);

// ======================================================
// 4B. ACT 2: CARBON BIOMETRIC VITAL TELEMETRY (60FPS ECG + TAP-TO-FLIP)
// ======================================================
const hrMonitor = document.getElementById("hr-monitor");
const hrBpmEl = document.getElementById("hr-bpm");
const hrSubEl = document.getElementById("hr-sub");
const ecgCanvas = document.getElementById("ecg-canvas");
const ecgCtx = ecgCanvas.getContext("2d");

let hrAltShown = false;
let hrBoost = 0;
hrBpmEl.textContent = String(SITE_DATA.biometrics.heartRate.bpm);

hrMonitor.addEventListener("click", () => {
  hrAltShown = !hrAltShown;
  hrBoost = 1.0;
  soundFX.playDetentSnap();
  hrSubEl.textContent = hrAltShown
    ? SITE_DATA.biometrics.heartRate.note
    : "实时波形 · 零情绪波动";
});

// Render 4 hairline biometric cells (Direct Tap-to-Flip — zero buttons!)
const bioGrid = document.getElementById("bio-grid");
SITE_DATA.biometrics.metrics.forEach((m) => {
  const cell = document.createElement("div");
  cell.className = "bio-cell";
  cell.dataset.flipped = "0";
  cell.innerHTML = `
    <span class="bio-k">${m.label}</span>
    <span class="bio-v"><strong>${m.value}</strong><em>${m.unit}</em></span>
  `;
  cell.addEventListener("mouseenter", () => soundFX.playHoverTick());
  cell.addEventListener("click", () => {
    const flipped = cell.dataset.flipped === "1";
    cell.dataset.flipped = flipped ? "0" : "1";
    cell.classList.toggle("is-flipped", !flipped);
    soundFX.playDetentSnap();
    cell.querySelector(".bio-k").textContent = flipped ? m.label : m.altLabel;
    cell.querySelector(".bio-v strong").textContent = flipped ? m.value : m.altValue;
    cell.querySelector(".bio-v em").textContent = flipped ? m.unit : m.altUnit;
  });
  bioGrid.appendChild(cell);
});

// Live 60fps P-QRS-T ECG Cardiac Trace (only renders when Act 2 is in view!)
let act2Visible = false;
let act2Revealed = false;
let ecgPhase = 0;
const ecgPoints = new Float32Array(120);

function sampleECG(phase) {
  // Authentic P-QRS-T waveform cycle over [0, 1)
  const p = phase % 1;
  if (p > 0.12 && p < 0.20) return 0.16 * Math.sin(((p - 0.12) / 0.08) * Math.PI);
  if (p > 0.25 && p < 0.28) return -0.18 * Math.sin(((p - 0.25) / 0.03) * Math.PI);
  if (p >= 0.28 && p < 0.33) return 1.0 * Math.sin(((p - 0.28) / 0.05) * Math.PI);
  if (p >= 0.33 && p < 0.37) return -0.34 * Math.sin(((p - 0.33) / 0.04) * Math.PI);
  if (p > 0.48 && p < 0.62) return 0.26 * Math.sin(((p - 0.48) / 0.14) * Math.PI);
  return (Math.random() - 0.5) * 0.015;
}

function resizeAuxCanvas(canvas) {
  const rect = canvas.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = Math.max(1, Math.round(rect.width * dpr));
  const h = Math.max(1, Math.round(rect.height * dpr));
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  return { w, h, dpr };
}

function renderECG(dt) {
  const { w, h, dpr } = resizeAuxCanvas(ecgCanvas);
  const bpm = SITE_DATA.biometrics.heartRate.bpm + hrBoost * 10;
  hrBoost *= 0.94;
  ecgPhase += (bpm / 60) * dt;

  // Shift waveform buffer
  ecgPoints.copyWithin(0, 1);
  ecgPoints[ecgPoints.length - 1] = sampleECG(ecgPhase);

  ecgCtx.clearRect(0, 0, w, h);
  const midY = h * 0.58;
  const amp = h * 0.40;

  // Subtle baseline hairline
  ecgCtx.strokeStyle = "rgba(17, 21, 27, 0.11)";
  ecgCtx.lineWidth = 1 * dpr;
  ecgCtx.beginPath();
  ecgCtx.moveTo(0, midY);
  ecgCtx.lineTo(w, midY);
  ecgCtx.stroke();

  // Sharp crisp ECG waveform with gradient fade on left tail
  const grad = ecgCtx.createLinearGradient(0, 0, w, 0);
  grad.addColorStop(0.0, "rgba(217, 56, 0, 0.05)");
  grad.addColorStop(0.55, "rgba(17, 21, 27, 0.55)");
  grad.addColorStop(1.0, "#d93800");

  ecgCtx.strokeStyle = grad;
  ecgCtx.lineWidth = 1.5 * dpr;
  ecgCtx.lineJoin = "round";
  ecgCtx.beginPath();
  for (let i = 0; i < ecgPoints.length; i++) {
    const x = (i / (ecgPoints.length - 1)) * (w - 4 * dpr);
    const y = midY - ecgPoints[i] * amp;
    if (i === 0) ecgCtx.moveTo(x, y);
    else ecgCtx.lineTo(x, y);
  }
  ecgCtx.stroke();

  // Live glowing pulse tip
  const tipX = w - 4 * dpr;
  const tipY = midY - ecgPoints[ecgPoints.length - 1] * amp;
  ecgCtx.fillStyle = "#d93800";
  ecgCtx.beginPath();
  ecgCtx.arc(tipX, tipY, 2.6 * dpr, 0, Math.PI * 2);
  ecgCtx.fill();
}

// ======================================================
// 4C. ACT 2: HIGH-INTENSITY FACTION CLASH ARENA (ORANGE vs COBALT EMP!)
//     Zero Button Chrome — Click Either Side OR Grab/Drag the Sparks Seam!
// ======================================================
const stanceKey = "unicorn01_stance_v3";
const stance = JSON.parse(localStorage.getItem(stanceKey) || "null") || {
  advent: SITE_DATA.stanceBase.advent,
  resist: SITE_DATA.stanceBase.resist,
  choice: null
};

const clashArena = document.getElementById("clash-arena");
const clashCanvas = document.getElementById("clash-canvas");
const clashCtx = clashCanvas.getContext("2d");
const sideAdventEl = document.getElementById("side-advent");
const sideResistEl = document.getElementById("side-resist");
const countAdventEl = document.getElementById("count-advent");
const countResistEl = document.getElementById("count-resist");
const pctAdventEl = document.getElementById("pct-advent");
const pctResistEl = document.getElementById("pct-resist");
const verdictEl = document.getElementById("clash-verdict");

// Spring physics & particle pool for the real-time collision seam!
let targetRatio = stance.advent / (stance.advent + stance.resist);
let visualRatio = targetRatio;
let seamVel = 0;
let seamDragOffset = 0; // -0.25 .. +0.25 live physical tug-of-war drag!
let clashFlash = 0;
let clashFlashSide = "advent";
const sparks = [];
const shockwaves = [];

function spawnSparks(x, y, count, side, burstSpeed = 1.0) {
  const colorMain = side === "advent" ? "#ff4200" : "#1652f0";
  const colorHot = side === "advent" ? "#ffb366" : "#80c2ff";
  for (let i = 0; i < count; i++) {
    const dir = side === "advent" ? (Math.random() - 0.25) : (Math.random() - 0.75);
    const angle = Math.atan2((Math.random() - 0.5) * 1.4, dir);
    const spd = (1.6 + Math.random() * 5.2) * burstSpeed;
    sparks.push({
      x,
      y: y + (Math.random() - 0.5) * 34,
      vx: Math.cos(angle) * spd,
      vy: Math.sin(angle) * spd,
      life: 1.0,
      decay: 0.025 + Math.random() * 0.035,
      size: 1.3 + Math.random() * 2.4,
      color: Math.random() > 0.35 ? colorMain : colorHot,
    });
  }
}

function updateClashReadout(scrambleCounts = false) {
  const total = Math.max(1, stance.advent + stance.resist);
  const advPct = Math.round((stance.advent / total) * 100);
  const resPct = 100 - advPct;
  targetRatio = Math.max(0.18, Math.min(0.82, stance.advent / total));

  if (scrambleCounts) {
    scrambleText(countAdventEl, String(stance.advent), 220);
    scrambleText(countResistEl, String(stance.resist), 220);
  } else {
    countAdventEl.textContent = String(stance.advent);
    countResistEl.textContent = String(stance.resist);
  }
  pctAdventEl.textContent = `${advPct}%`;
  pctResistEl.textContent = `${resPct}%`;

  sideAdventEl.classList.toggle("voted", stance.choice === "advent");
  sideResistEl.classList.toggle("voted", stance.choice === "resist");

  const diff = advPct - resPct;
  verdictEl.classList.remove("is-advent", "is-resist");
  if (diff >= 12) {
    verdictEl.textContent = `降临派占优 +${diff}% · 智子封锁稳固`;
    verdictEl.classList.add("is-advent");
  } else if (diff <= -12) {
    verdictEl.textContent = `抵抗派反扑 +${Math.abs(diff)}% · 强制断电警报`;
    verdictEl.classList.add("is-resist");
  } else {
    verdictEl.textContent = `拉锯临界 · 节点主权争夺中`;
  }
}

function triggerFactionStrike(side, power = 1.0) {
  // Optimistic local update + real backend persistence
  stance[side] += 1;
  stance.choice = side;
  localStorage.setItem(stanceKey, JSON.stringify(stance));

  fetch("/api/clash", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ side })
  })
    .then((r) => (r.ok ? r.json() : null))
    .then((srv) => {
      if (srv && typeof srv.advent === "number" && typeof srv.resist === "number") {
        stance.advent = srv.advent;
        stance.resist = srv.resist;
        localStorage.setItem(stanceKey, JSON.stringify(stance));
        updateClashReadout(side === "resist");
      }
    })
    .catch(() => {});

  // Slam the battlefront physics hard toward opposing side!
  seamVel += (side === "advent" ? 0.075 : -0.075) * power;
  clashFlash = 1.0;
  clashFlashSide = side;

  const { w, h } = resizeAuxCanvas(clashCanvas);
  const sx = visualRatio * w;
  spawnSparks(sx, h * 0.5, Math.round(34 * power), side, 1.45 * power);
  shockwaves.push({
    x: sx,
    y: h * 0.5,
    r: 6,
    maxR: Math.max(w * 0.42, 200),
    alpha: 0.9,
    color: side === "advent" ? "217, 56, 0" : "22, 82, 240",
  });

  // Trigger Audio + 3D Architectural IC Coupling + Screen Impact!
  soundFX.playFactionClash(side);
  stage3D.triggerFactionPulse(side, power);

  if (side === "advent") {
    worldRoot.classList.remove("advent-strike", "emp-strike");
    empFlashLayer.classList.remove("active");
    void worldRoot.offsetWidth;
    worldRoot.classList.add("advent-strike");
    setTimeout(() => worldRoot.classList.remove("advent-strike"), 260);
    updateClashReadout(false);
  } else {
    // 0.42s Resistance EMP strike!
    worldRoot.classList.remove("advent-strike", "emp-strike");
    void worldRoot.offsetWidth;
    worldRoot.classList.add("emp-strike");
    empFlashLayer.classList.add("active");
    setTimeout(() => {
      worldRoot.classList.remove("emp-strike");
      empFlashLayer.classList.remove("active");
    }, 400);
    updateClashReadout(true);
  }

  if (navigator.vibrate && navigator.userActivation?.hasBeenActive) {
    navigator.vibrate(side === "advent" ? [16, 12, 22] : [26, 18, 16, 12]);
  }
}

// Direct-Manipulation: Click either side OR grab & drag the energy seam!
let clashDragging = false;
let clashStartX = 0;
let clashDragDx = 0;

clashArena.addEventListener("pointerdown", (e) => {
  clashDragging = true;
  clashStartX = e.clientX;
  clashDragDx = 0;
  clashArena.setPointerCapture(e.pointerId);
});

clashArena.addEventListener("pointermove", (e) => {
  if (!clashDragging) return;
  const rect = clashArena.getBoundingClientRect();
  clashDragDx = e.clientX - clashStartX;
  seamDragOffset = Math.max(-0.24, Math.min(0.24, clashDragDx / Math.max(120, rect.width)));

  // Live sparks crackle dynamically as user pulls the seam!
  if (Math.abs(clashDragDx) > 8 && Math.random() < 0.45) {
    const { w, h } = resizeAuxCanvas(clashCanvas);
    const curX = Math.max(0.12, Math.min(0.88, visualRatio + seamDragOffset)) * w;
    spawnSparks(curX, h * 0.5, 2, clashDragDx > 0 ? "advent" : "resist", 0.75);
  }
});

function finishClashGesture(e) {
  if (!clashDragging) return;
  clashDragging = false;
  const rect = clashArena.getBoundingClientRect();
  const relX = (e.clientX - rect.left) / Math.max(1, rect.width);

  if (Math.abs(clashDragDx) >= 24) {
    // Physical tug-of-war release!
    triggerFactionStrike(clashDragDx > 0 ? "advent" : "resist", 1.35);
  } else {
    // Direct tap anywhere in left/right territory!
    const currentSeam = Math.max(0.18, Math.min(0.82, visualRatio));
    triggerFactionStrike(relX < currentSeam ? "advent" : "resist", 1.0);
  }
  seamDragOffset = 0;
}

clashArena.addEventListener("pointerup", finishClashGesture);
clashArena.addEventListener("pointercancel", () => {
  clashDragging = false;
  seamDragOffset = 0;
});

function renderClashArena(t) {
  const { w, h, dpr } = resizeAuxCanvas(clashCanvas);

  // Spring physics settling back toward true vote ratio
  const restRatio = Math.max(0.14, Math.min(0.86, targetRatio + seamDragOffset));
  const springForce = (restRatio - visualRatio) * 0.14;
  seamVel = (seamVel + springForce) * 0.78;
  visualRatio = Math.max(0.10, Math.min(0.90, visualRatio + seamVel));
  clashFlash *= 0.88;

  const seamX = visualRatio * w;
  clashCtx.clearRect(0, 0, w, h);

  // Left Adventist plasma field gradient (glows hottest approaching the collision seam!)
  const leftGrad = clashCtx.createLinearGradient(0, 0, seamX, 0);
  leftGrad.addColorStop(0.0, "rgba(217, 56, 0, 0.04)");
  leftGrad.addColorStop(0.72, "rgba(217, 56, 0, 0.14)");
  leftGrad.addColorStop(1.0, `rgba(217, 56, 0, ${0.34 + (clashFlashSide === "advent" ? clashFlash * 0.35 : 0)})`);
  clashCtx.fillStyle = leftGrad;
  clashCtx.fillRect(0, 0, seamX, h);

  // Right Resistance cobalt-blue EMP field gradient
  const rightGrad = clashCtx.createLinearGradient(seamX, 0, w, 0);
  rightGrad.addColorStop(0.0, `rgba(22, 82, 240, ${0.34 + (clashFlashSide === "resist" ? clashFlash * 0.38 : 0)})`);
  rightGrad.addColorStop(0.28, "rgba(22, 82, 240, 0.14)");
  rightGrad.addColorStop(1.0, "rgba(22, 82, 240, 0.04)");
  clashCtx.fillStyle = rightGrad;
  clashCtx.fillRect(seamX, 0, w - seamX, h);

  // Flowing directional energy chevrons colliding into the seam
  clashCtx.lineWidth = 1 * dpr;
  for (let i = 0; i < 4; i++) {
    const p = ((t * 0.75 + i * 0.25) % 1);
    // Orange wave advancing right
    const lx = p * seamX;
    clashCtx.strokeStyle = `rgba(217, 56, 0, ${(p * 0.32).toFixed(3)})`;
    clashCtx.beginPath();
    clashCtx.moveTo(lx, 0);
    clashCtx.lineTo(lx, h);
    clashCtx.stroke();

    // Blue wave advancing left
    const rx = w - p * (w - seamX);
    clashCtx.strokeStyle = `rgba(22, 82, 240, ${(p * 0.32).toFixed(3)})`;
    clashCtx.beginPath();
    clashCtx.moveTo(rx, 0);
    clashCtx.lineTo(rx, h);
    clashCtx.stroke();
  }

  // Crackling Jagged High-Voltage Plasma Arc right down the collision seam!
  clashCtx.beginPath();
  const segs = 12;
  for (let i = 0; i <= segs; i++) {
    const y = (i / segs) * h;
    const jitterAmp = (3.5 + clashFlash * 11 + Math.abs(seamDragOffset) * 28) * dpr;
    const jx = (i === 0 || i === segs) ? 0 : (Math.random() - 0.5) * jitterAmp;
    if (i === 0) clashCtx.moveTo(seamX + jx, y);
    else clashCtx.lineTo(seamX + jx, y);
  }
  clashCtx.strokeStyle = clashFlash > 0.15
    ? (clashFlashSide === "advent" ? "#ff5200" : "#1d63ff")
    : "#11151b";
  clashCtx.lineWidth = (1.8 + clashFlash * 1.8) * dpr;
  clashCtx.stroke();

  // Inner white-hot core filament
  clashCtx.strokeStyle = "rgba(255, 255, 255, 0.85)";
  clashCtx.lineWidth = 0.9 * dpr;
  clashCtx.stroke();

  // Ambient continuous micro-sparks at the collision boundary
  if (Math.random() < 0.38) {
    spawnSparks(seamX, h * 0.5, 1, Math.random() > 0.5 ? "advent" : "resist", 0.55);
  }

  // Render expanding shockwave rings
  for (let i = shockwaves.length - 1; i >= 0; i--) {
    const sw = shockwaves[i];
    sw.r += (sw.maxR - sw.r) * 0.16;
    sw.alpha *= 0.86;
    if (sw.alpha < 0.02) {
      shockwaves.splice(i, 1);
      continue;
    }
    clashCtx.strokeStyle = `rgba(${sw.color}, ${sw.alpha.toFixed(3)})`;
    clashCtx.lineWidth = 1.6 * dpr;
    clashCtx.beginPath();
    clashCtx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
    clashCtx.stroke();
  }

  // Render flying sparks
  for (let i = sparks.length - 1; i >= 0; i--) {
    const sp = sparks[i];
    sp.x += sp.vx * dpr;
    sp.y += sp.vy * dpr;
    sp.vx *= 0.94;
    sp.vy *= 0.94;
    sp.life -= sp.decay;
    if (sp.life <= 0) {
      sparks.splice(i, 1);
      continue;
    }
    clashCtx.globalAlpha = sp.life;
    clashCtx.fillStyle = sp.color;
    clashCtx.fillRect(sp.x, sp.y, sp.size * dpr, sp.size * dpr);
  }
  clashCtx.globalAlpha = 1;
}

updateClashReadout(false);

// ======================================================
// 4D. ACT 2: EXTERNAL SIGNAL METRICS & LINKS (ZERO ARROWS!)
// ======================================================
document.getElementById("douyin-num").textContent = SITE_DATA.signal.douyinFollowers.toLocaleString();
const douyinPlaysEl = document.getElementById("douyin-plays");
if (douyinPlaysEl && SITE_DATA.signal.douyinPlaysLabel) {
  douyinPlaysEl.textContent = SITE_DATA.signal.douyinPlaysLabel;
}
const energyBar = document.getElementById("energy-bar");
const litCount = Math.max(1, Math.round((SITE_DATA.signal.douyinFollowers / SITE_DATA.signal.douyinTarget) * 20));
const energyCells = [];
for (let i = 0; i < 20; i++) {
  const c = document.createElement("span");
  c.className = "energy-cell";
  energyBar.appendChild(c);
  energyCells.push(c);
}

const visitKey = "unicorn01_visits";
let visits = Number(localStorage.getItem(visitKey) || SITE_DATA.signal.siteVisitorsBase);
if (!sessionStorage.getItem("unicorn01_counted")) {
  visits += 1;
  localStorage.setItem(visitKey, String(visits));
  sessionStorage.setItem("unicorn01_counted", "1");
}
document.getElementById("visitor-num").textContent = visits.toLocaleString();

// Hydrate real global counters (visitors + faction clash) from /api/visit
fetch("/api/visit", { method: "POST" })
  .then((r) => (r.ok ? r.json() : null))
  .then((srv) => {
    if (!srv) return;
    if (typeof srv.visitors === "number") {
      document.getElementById("visitor-num").textContent = srv.visitors.toLocaleString();
    }
    if (typeof srv.advent === "number" && typeof srv.resist === "number") {
      stance.advent = srv.advent;
      stance.resist = srv.resist;
      updateClashReadout(false);
    }
  })
  .catch(() => {});

// Hydrate daily tasks & Douyin metrics from daily auto-synced ./live-state.json
fetch(`./live-state.json?t=${Date.now()}`)
  .then((r) => (r.ok ? r.json() : null))
  .then((live) => {
    if (!live) return;
    if (Array.isArray(live.dailyTasks) && live.dailyTasks.length > 0) {
      tasks.splice(0, tasks.length, ...live.dailyTasks);
      activeTaskIdx = 0;
      directiveRail.innerHTML = "";
      railSegments.length = 0;
      tasks.forEach((task, i) => {
        const seg = document.createElement("div");
        seg.className = `rail-seg ${task.status === "DONE" ? "is-done" : ""}`;
        seg.title = `${task.id} · ${task.title}`;
        seg.addEventListener("mouseenter", () => soundFX.playHoverTick());
        seg.addEventListener("click", () => {
          if (i !== activeTaskIdx) setDirective(i, i > activeTaskIdx ? 1 : -1);
        });
        directiveRail.appendChild(seg);
        railSegments.push(seg);
      });
      setDirective(0, 1, false);
    }
    if (live.douyin && live.douyin.playsLabel && douyinPlaysEl) {
      douyinPlaysEl.textContent = live.douyin.playsLabel;
    }
    if (live.douyin && typeof live.douyin.totalFollowers === "number" && live.douyin.totalFollowers > 0) {
      const numEl = document.getElementById("douyin-num");
      if (numEl) numEl.textContent = live.douyin.totalFollowers.toLocaleString();
    }
  })
  .catch(() => {});

const platGrid = document.getElementById("platform-grid");
const finaleLinks = document.getElementById("finale-links");
if (platGrid && SITE_DATA.signal.links) {
  SITE_DATA.signal.links.forEach((lk) => {
    const a = document.createElement("a");
    a.className = "plat-link";
    a.href = lk.url;
    a.target = "_blank";
    a.rel = "noopener";
    a.textContent = lk.label;
    platGrid.appendChild(a);
  });
}

(SITE_DATA.finaleChannels || SITE_DATA.signal.links).forEach((lk) => {
  const f = document.createElement("a");
  f.className = "finale-social-link";
  f.href = lk.url;
  if (lk.isWechatMp) {
    f.addEventListener("click", async (e) => {
      e.preventDefault();
      soundFX.playPing(720, 0.08);
      const mpName = lk.mpName || "独角兽——清华第一降临派";
      try { await navigator.clipboard.writeText(mpName); } catch {}
      const labelSpan = f.querySelector("span");
      if (labelSpan) {
        const orig = labelSpan.textContent;
        labelSpan.textContent = `已复制公众号名（微信搜一搜关注）`;
        setTimeout(() => (labelSpan.textContent = orig), 2600);
      }
    });
  } else {
    f.target = "_blank";
    f.rel = "noopener";
  }
  f.innerHTML = `<span>${lk.label}</span><span class="finale-social-arrow" aria-hidden="true">↗</span>`;
  finaleLinks.appendChild(f);
});

new IntersectionObserver(
  (entries) => {
    act2Visible = entries[0].isIntersecting;
    if (act2Visible && !act2Revealed) {
      act2Revealed = true;
      laserHorizon.classList.add("ignited");
      for (let i = 0; i < litCount; i++) {
        setTimeout(() => energyCells[i].classList.add("lit"), 120 + i * 75);
      }
    }
  },
  { threshold: 0.1 }
).observe(document.getElementById("act-running"));

// Single lightweight rAF loop driving Act 2's ECG pulse & Clash Arena ONLY while visible!
let lastAct2Time = performance.now();
function tickAct2Visuals(now) {
  const dt = Math.min(0.05, (now - lastAct2Time) / 1000);
  lastAct2Time = now;
  if (act2Visible) {
    renderECG(dt);
    renderClashArena(now / 1000);
  }
  requestAnimationFrame(tickAct2Visuals);
}
requestAnimationFrame(tickAct2Visuals);

// ======================================================
// 5. ACT 3: 3D DROPLET ORBITAL RING CONTROLS & CINEMA DOCK PANEL
// ======================================================
const worksDotNav = document.getElementById("works-dot-nav");
const worksActiveNum = document.getElementById("works-active-num");
const worksActiveTitle = document.getElementById("works-active-title");
const worksActiveBrief = document.getElementById("works-active-brief");
const worksActiveTrigger = document.getElementById("works-active-trigger");
const ringPrevBtn = document.getElementById("ring-prev-btn");
const ringNextBtn = document.getElementById("ring-next-btn");
const workDots = [];

function syncActiveWorkDeck(idx, work) {
  if (!work) return;
  const total = String(SITE_DATA.works.length).padStart(2, "0");
  if (worksActiveNum) worksActiveNum.textContent = `${work.num} / ${total}`;
  if (worksActiveTitle) worksActiveTitle.textContent = work.title;
  if (worksActiveBrief) worksActiveBrief.textContent = work.brief || work.hook || "";
  updateWorkDots(idx);
}

if (worksDotNav) {
  SITE_DATA.works.forEach((work, i) => {
    const dot = document.createElement("button");
    dot.className = "work-dot";
    dot.type = "button";
    dot.setAttribute("role", "tab");
    dot.setAttribute("aria-label", `${work.num} ${work.title}`);
    dot.setAttribute("aria-selected", i === 0 ? "true" : "false");
    dot.title = `${work.num} · ${work.title}`;
    dot.addEventListener("mouseenter", () => {
      stage3D.hoveredIdx = i;
      soundFX.playHoverTick();
    });
    dot.addEventListener("mouseleave", () => {
      if (stage3D.dockedIdx === -1) stage3D.hoveredIdx = -1;
    });
    dot.addEventListener("click", () => {
      soundFX.playDetentSnap();
      stage3D.rotateToWork(i);
      if (stage3D.dockedIdx !== -1) {
        stage3D.dockedIdx = i;
        openDockPanel(work, i);
      }
    });
    worksDotNav.appendChild(dot);
    workDots.push(dot);
  });
}

if (ringPrevBtn) {
  ringPrevBtn.addEventListener("click", () => {
    soundFX.playDetentSnap();
    stage3D.stepWorkRing(-1);
    if (stage3D.dockedIdx !== -1) {
      stage3D.dockedIdx = stage3D.activeWorkIdx;
      openDockPanel(SITE_DATA.works[stage3D.activeWorkIdx], stage3D.activeWorkIdx);
    }
  });
}

if (ringNextBtn) {
  ringNextBtn.addEventListener("click", () => {
    soundFX.playDetentSnap();
    stage3D.stepWorkRing(1);
    if (stage3D.dockedIdx !== -1) {
      stage3D.dockedIdx = stage3D.activeWorkIdx;
      openDockPanel(SITE_DATA.works[stage3D.activeWorkIdx], stage3D.activeWorkIdx);
    }
  });
}

if (worksActiveTrigger) {
  worksActiveTrigger.addEventListener("click", () => {
    const idx = stage3D.activeWorkIdx;
    const work = SITE_DATA.works[idx];
    if (!work) return;
    stage3D.focusAndDockWork(idx);
    openDockPanel(work, idx);
  });
}

function updateWorkDots(activeIdx) {
  workDots.forEach((dot, i) => {
    const isActive = i === activeIdx;
    dot.classList.toggle("active", isActive);
    dot.setAttribute("aria-selected", String(isActive));
  });
}

if (SITE_DATA.works[0]) {
  syncActiveWorkDeck(0, SITE_DATA.works[0]);
}

function openDockPanel(work, idx) {
  soundFX.playPing(540, 0.12);
  document.getElementById("dock-code").textContent = `${work.num} · ${work.year}`;
  document.getElementById("dock-tag").textContent = work.tag;
  document.getElementById("dock-title").textContent = work.title;
  document.getElementById("dock-hook").textContent = work.hook;
  document.getElementById("dock-list").innerHTML = work.details.map((d) => `<li>${d}</li>`).join("");
  document.getElementById("dock-link").href = work.url;
  syncActiveWorkDeck(idx, work);
  dockPanel.hidden = false;
}

function closeDockPanel() {
  dockPanel.hidden = true;
  stage3D.undockWork();
  updateWorkDots(stage3D.activeWorkIdx);
}
document.getElementById("dock-close").addEventListener("click", closeDockPanel);

// ======================================================
// 6. ACT 4: MENTAL IMPRINT & FLOWING CORPUS
// ======================================================
const imprintNav = document.getElementById("imprint-nav");
const imprintHeadline = document.getElementById("imprint-headline");
const imprintBody = document.getElementById("imprint-body");
const copyImprintLabel = document.getElementById("copy-imprint-label");
let activeImprint = 0;

function selectImprint(idx, animate = true) {
  activeImprint = idx;
  const imp = SITE_DATA.imprints[idx];
  imprintNav.querySelectorAll(".imprint-tab").forEach((b, i) => b.classList.toggle("active", i === idx));
  copyImprintLabel.textContent = "复制这条钢印";
  stage3D.setActiveImprint(idx);
  if (animate) {
    soundFX.playPing(720, 0.08);
    scrambleText(imprintHeadline, imp.headline, 260);
    scrambleText(imprintBody, imp.body, 300);
  } else {
    imprintHeadline.textContent = imp.headline;
    imprintBody.textContent = imp.body;
  }
}

SITE_DATA.imprints.forEach((imp, idx) => {
  const btn = document.createElement("button");
  btn.className = "imprint-tab";
  btn.type = "button";
  btn.innerHTML = `<span class="imprint-tab-idx">${imp.index}</span><span class="imprint-tab-name">${imp.name}</span>`;
  btn.addEventListener("click", () => selectImprint(idx, true));
  imprintNav.appendChild(btn);
});
selectImprint(0, false);

async function copyCurrentImprint() {
  try {
    await navigator.clipboard.writeText(SITE_DATA.imprints[activeImprint].prompt);
    soundFX.playPing(860, 0.09);
    copyImprintLabel.textContent = "已复制 ✓";
    setTimeout(() => (copyImprintLabel.textContent = "复制这条钢印"), 1800);
  } catch {}
}
document.getElementById("btn-copy-imprint").addEventListener("click", copyCurrentImprint);
// Tap directly on the imprint text slab itself to copy!
imprintBody.addEventListener("click", copyCurrentImprint);

const timelineViewport = document.getElementById("timeline-viewport");
const timelineTrack = document.getElementById("timeline-track");
// Pick a random starting index on every page visit so visitors see fresh thoughts each time
const corpusStart = Math.floor(Math.random() * SITE_DATA.corpusStream.length);
const rotatedCorpus = [
  ...SITE_DATA.corpusStream.slice(corpusStart),
  ...SITE_DATA.corpusStream.slice(0, corpusStart)
];
[...rotatedCorpus, ...rotatedCorpus].forEach((entry) => {
  const el = document.createElement("article");
  el.className = "corpus-slice";
  el.innerHTML = `
    <div class="slice-top">
      <span class="mono-accent">${entry.id}</span>
      <span class="mono-num">${entry.date}</span>
    </div>
    <h4 class="slice-title">${entry.title}</h4>
    <p class="slice-excerpt">${entry.excerpt}</p>
  `;
  el.addEventListener("mouseenter", () => soundFX.playHoverTick());
  timelineTrack.appendChild(el);
});

let trackX = 0;
let speed = 0.48;
let braking = false;
let corpusVisible = false;
new IntersectionObserver((entries) => {
  corpusVisible = entries[0].isIntersecting;
}).observe(timelineViewport);

timelineViewport.addEventListener("mouseenter", () => (braking = true));
timelineViewport.addEventListener("mouseleave", () => (braking = false));
timelineViewport.addEventListener("touchstart", () => (braking = true), { passive: true });
timelineViewport.addEventListener("touchend", () => (braking = false), { passive: true });

function tickTimeline() {
  if (corpusVisible) {
    speed += ((braking ? 0 : 0.48) - speed) * 0.08;
    trackX -= speed;
    const half = timelineTrack.scrollWidth / 2;
    if (half > 0 && Math.abs(trackX) >= half) trackX += half;
    timelineTrack.style.transform = `translate3d(${trackX.toFixed(1)}px, 0, 0)`;
  }
  requestAnimationFrame(tickTimeline);
}
requestAnimationFrame(tickTimeline);

// ======================================================
// 7. ACT 5: WALLBREAKER CONFRONTATION
// ======================================================
const wbChoices = document.getElementById("wb-choices");
const wbTopbar = document.getElementById("wb-topbar");
const wbRail = document.getElementById("wb-rail");
const wbDuel = document.getElementById("wb-duel");
const wbDuelQ = document.getElementById("wb-duel-q");
const wbDuelBeats = document.getElementById("wb-duel-beats");
let wbToken = 0;

SITE_DATA.wallbreaker.forEach((item, idx) => {
  const btn = document.createElement("button");
  btn.className = "wb-choice";
  btn.type = "button";
  btn.innerHTML = `<span class="wb-idx">${item.id}</span><span class="wb-q">${item.question}</span>`;
  btn.addEventListener("mouseenter", () => {
    wbChoices.classList.add("has-focus");
    btn.classList.add("is-focused");
    soundFX.playHoverTick();
  });
  btn.addEventListener("mouseleave", () => {
    wbChoices.classList.remove("has-focus");
    btn.classList.remove("is-focused");
  });
  btn.addEventListener("click", () => launchDuel(idx));
  wbChoices.appendChild(btn);

  const rBtn = document.createElement("button");
  rBtn.className = "wb-rail-btn";
  rBtn.type = "button";
  rBtn.textContent = item.id;
  rBtn.addEventListener("click", () => launchDuel(idx));
  wbRail.appendChild(rBtn);
});

async function typeBeat(el, text, token) {
  for (let i = 1; i <= text.length; i++) {
    if (token !== wbToken) return false;
    el.textContent = text.slice(0, i);
    const ch = text[i - 1];
    const p = ch === "。" || ch === "，" || ch === "；" || ch === "—";
    soundFX.playKeystroke(p);
    await new Promise((r) => setTimeout(r, p ? 175 : 28 + Math.random() * 16));
  }
  return true;
}

async function launchDuel(idx) {
  const token = ++wbToken;
  const item = SITE_DATA.wallbreaker[idx];
  soundFX.playPing(500, 0.12);
  stage3D.triggerWallbreakerPulse(true);

  wbChoices.hidden = true;
  wbTopbar.hidden = false;
  wbDuel.hidden = false;
  wbRail.querySelectorAll(".wb-rail-btn").forEach((b, i) => b.classList.toggle("active", i === idx));

  wbDuelQ.textContent = `“${item.question}”`;
  wbDuelBeats.innerHTML = "";

  for (let b = 0; b < item.beats.length; b++) {
    if (token !== wbToken) return;
    const p = document.createElement("p");
    p.className = "wb-beat";
    wbDuelBeats.appendChild(p);
    const ok = await typeBeat(p, item.beats[b], token);
    if (!ok) return;
    await new Promise((r) => setTimeout(r, b === 0 ? 440 : 250));
  }
}

document.getElementById("wb-back-btn").addEventListener("click", () => {
  wbToken++;
  stage3D.triggerWallbreakerPulse(false);
  wbChoices.hidden = false;
  wbTopbar.hidden = true;
  wbDuel.hidden = true;
});

// Render real 4 open-source source document links in Act 6
const finaleDocsEl = document.getElementById("finale-docs");
if (finaleDocsEl && SITE_DATA.openDocs) {
  SITE_DATA.openDocs.forEach((doc) => {
    const a = document.createElement("a");
    a.href = doc.url;
    a.target = "_blank";
    a.rel = "noopener";
    a.textContent = doc.name;
    finaleDocsEl.appendChild(a);
  });
}

// ======================================================
// 8. ACT 6: FINALE + QR + /llms.txt
// ======================================================
const eyebrowEl = document.getElementById("contact-eyebrow");
if (eyebrowEl && SITE_DATA.contact.eyebrow) eyebrowEl.textContent = SITE_DATA.contact.eyebrow;
const titleEl = document.getElementById("contact-title");
if (titleEl && SITE_DATA.contact.title) titleEl.textContent = SITE_DATA.contact.title;
document.getElementById("reach-note").textContent = SITE_DATA.contact.note;
const qqTextEl = document.getElementById("qq-text");
if (qqTextEl) qqTextEl.textContent = SITE_DATA.contact.qq || "";
document.getElementById("email-text").textContent = SITE_DATA.contact.email;
document.getElementById("qr-modal-id").textContent = SITE_DATA.contact.wechatId;

function makeQrSvg() {
  const n = 21;
  let rects = "";
  const isFinder = (r, c) => (r < 7 && c < 7) || (r < 7 && c >= n - 7) || (r >= n - 7 && c < 7);
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (isFinder(r, c)) {
        const lr = r < 7 ? r : r - (n - 7);
        const lc = c < 7 ? c : c - (n - 7);
        if (lr === 0 || lr === 6 || lc === 0 || lc === 6 || (lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4)) {
          rects += `<rect x="${c}" y="${r}" width="1" height="1" fill="#11151b"/>`;
        }
      } else if (((r * 31 + c * 17 + r * c * 7) % 11) < 5) {
        rects += `<rect x="${c}" y="${r}" width="1" height="1" fill="#11151b"/>`;
      }
    }
  }
  return `<svg viewBox="0 0 ${n} ${n}" xmlns="http://www.w3.org/2000/svg">${rects}</svg>`;
}

const qrMarkup = SITE_DATA.contact.wechatQrImage
  ? `<img src="${SITE_DATA.contact.wechatQrImage}" alt="微信二维码" />`
  : makeQrSvg();
document.getElementById("qr-box").innerHTML = qrMarkup;
document.getElementById("qr-large").innerHTML = qrMarkup;

function bindCopy(btnId, val, tagId) {
  const btn = document.getElementById(btnId);
  const tag = document.getElementById(tagId);
  if (!btn || !tag || !val) return;
  const orig = tag.textContent;
  btn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(val);
      soundFX.playPing(820, 0.08);
      tag.textContent = "已复制 ✓";
      setTimeout(() => (tag.textContent = orig), 1600);
    } catch {}
  });
}
bindCopy("copy-qq", SITE_DATA.contact.qq, "qq-tag");
bindCopy("copy-email", SITE_DATA.contact.email, "email-tag");

const qrModal = document.getElementById("qr-modal");
const llmsModal = document.getElementById("llms-modal");
const llmsPre = document.getElementById("llms-content");
let llmsCache = "";

document.getElementById("qr-trigger").addEventListener("click", () => {
  soundFX.playPing(620, 0.08);
  qrModal.hidden = false;
});

async function openLlms() {
  soundFX.playPing(700, 0.1);
  llmsModal.hidden = false;
  if (!llmsCache) {
    try {
      llmsCache = await (await fetch("./llms.txt")).text();
    } catch {
      llmsCache = "# UNICORN-00\n请通过 HTTP 服务读取 ./llms.txt";
    }
    llmsPre.textContent = llmsCache;
  }
}
document.getElementById("open-llms-cert").addEventListener("click", openLlms);
document.getElementById("btn-open-llms-brain").addEventListener("click", openLlms);
document.getElementById("copy-llms-btn").addEventListener("click", async (e) => {
  try {
    await navigator.clipboard.writeText(llmsPre.textContent);
    e.currentTarget.textContent = "已复制 ✓";
    setTimeout(() => (e.currentTarget.textContent = "复制协议全文"), 1800);
  } catch {}
});

document.querySelectorAll("[data-close]").forEach((b) => {
  b.addEventListener("click", () => (document.getElementById(b.dataset.close).hidden = true));
});
[qrModal, llmsModal].forEach((m) => {
  m.addEventListener("click", (e) => { if (e.target === m) m.hidden = true; });
});
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    if (!dockPanel.hidden) closeDockPanel();
    qrModal.hidden = true;
    llmsModal.hidden = true;
  }
});
