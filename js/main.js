import { Adventure } from "./adventure/Adventure.js";
import { WorldRenderer } from "./three/WorldRenderer.js";
import { attachLook, lookKeys } from "./three/Camera.js";
import { AdventureInterface } from "./adventure/AdventureInterface.js";
import { SaveSystem } from "./adventure/SaveSystem.js";
import { keys, setupInput } from "./core/Input.js";
import { setupFullscreen } from "./adventure/Fullscreen.js";
import { Audio } from "./core/Audio.js";

const canvas = document.querySelector("#gameCanvas");
if (!(canvas instanceof HTMLCanvasElement))
  throw new Error("The game canvas could not be found.");
export const game = new Adventure();
let storage = null;
try {
  storage = window.localStorage;
} catch {}
export const saves = new SaveSystem(storage);
const saved = saves.load();
if (saved) game.restore(saved);
let renderer;
try {
  renderer = new WorldRenderer(canvas, document.querySelector("#miniMap"));
} catch (error) {
  document.querySelector(".game-page").innerHTML =
    '<section class="graphics-error"><h1>Lantern Market needs WebGL 2</h1><p>Open the game in Chrome or Edge with graphics acceleration enabled, then reload. Your existing save is safe.</p><button onclick="location.reload()">Try again</button></section>';
  throw error;
}
const releaseLook = attachLook(canvas, game);
const ui = new AdventureInterface(),
  audio = new Audio(),
  dialog = document.querySelector("#adventureDialog");
let previousTime = null,
  saveClock = 0,
  started = Boolean(saved),
  pausedBeforeDialog = false,
  resultAnnounced = false,
  deathAnnounced = false;
const resetInput = setupInput({
  onReset: () => {
    previousTime = null;
    releaseLook();
  },
  onInteract: () => {
    const result = game.act();
    if (result?.panel === "craft") show("craft");
    else if (result) {
      if (result.ok) audio.play(result.effect);
      persist();
      checkCompletion();
    }
  },
  onPause: () => {
    if (game.dead) return;
    if (!dialog.open && document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
      return;
    }
    if (dialog.open) {
      if (ui.screenName === "welcome") show("intro");
      else closeScreen();
    } else togglePause();
  },
  onInventory: () => {
    if (!dialog.open) ui.focusInventory();
  },
  onDebug: () => {
    if (!dialog.open) game.debug = !game.debug;
  },
});
setupFullscreen(
  document.querySelector("#gameViewport"),
  dialog,
  document.querySelector("#fullscreenButton"),
  canvas,
  resetInput,
  (text) => {
    game.notice = { text, ttl: 6 };
    ui.update(game, saves.status);
  },
);
function persist() {
  saves.save(game);
  ui.update(game, saves.status);
}
function show(name, options = {}) {
  if (!dialog.open) pausedBeforeDialog = game.paused;
  game.paused = true;
  resetInput();
  ui.screen(name, game, options);
  if (!dialog.open) dialog.showModal();
  if (name === "help") {
    const heading = document.querySelector("#dialogTitle");
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
    dialog.scrollTop = 0;
  }
  if (name === "result") resultAnnounced = true;
  ui.update(game, saves.status);
}
function closeScreen() {
  if (game.dead) {
    show("gameover");
    return;
  }
  if (!started) {
    started = true;
    pausedBeforeDialog = false;
  }
  if (dialog.open) dialog.close();
  game.paused = pausedBeforeDialog;
  game.openCraft = false;
  resetInput();
  persist();
  canvas.focus({ preventScroll: true });
}
function togglePause() {
  if (game.dead) return;
  game.paused = !game.paused;
  resetInput();
  ui.update(game, saves.status);
  if (game.paused) document.querySelector("#resumeButton").focus();
  else canvas.focus({ preventScroll: true });
  persist();
}
function startLevel(index) {
  if (!game.startLevel(index)) return;
  started = true;
  resultAnnounced = false;
  deathAnnounced = false;
  pausedBeforeDialog = false;
  persist();
  show("intro");
}
function checkDeath() {
  if (game.dead && !deathAnnounced) {
    deathAnnounced = true;
    persist();
    show("gameover");
  }
}
function checkCompletion() {
  if (!game.dead && game.completed && !resultAnnounced && !dialog.open) {
    persist();
    audio.play("light");
    show("result");
  }
}
dialog.addEventListener("cancel", (event) => {
  event.preventDefault();
  if (game.dead) return;
  if (ui.screenName === "welcome") show("intro");
  else closeScreen();
});
dialog.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button || button.disabled) return;
  const { action, id, level } = button.dataset;
  if (action === "play" || action === "resume") {
    if (!started && ui.screenName !== "intro") show("intro");
    else closeScreen();
  } else if (["intro", "journey", "shop"].includes(action)) show(action);
  else if (action === "select-level") {
    const index = Number(level);
    if (index <= game.profile.unlocked) show("select", { index });
  } else if (action === "start-level") startLevel(Number(level));
  else if (action === "next") startLevel(game.levelIndex + 1);
  else if (action === "buy") {
    if (game.buyUpgrade(id)) {
      audio.play("deposit");
      persist();
    }
    show("shop");
  } else if (action === "craft-one" || action === "unpack") {
    const result = action === "craft-one" ? game.craft(id) : game.unpack(id);
    if (result.ok) audio.play("deposit");
    persist();
    show("craft", { message: result.message });
  }
});
document
  .querySelector("#journeyButton")
  .addEventListener("click", () => show("journey"));
document
  .querySelector("#upgradeButton")
  .addEventListener("click", () => show("shop"));
document
  .querySelector("#helpButton")
  .addEventListener("click", () => show("help"));
document
  .querySelector("#restartButton")
  .addEventListener("click", () => show("replay"));
document
  .querySelector("#continueButton")
  .addEventListener("click", () => show("result"));
document.querySelector("#pauseButton").addEventListener("click", togglePause);
document.querySelector("#resumeButton").addEventListener("click", togglePause);
document
  .querySelector("#soundButton")
  .addEventListener("click", async (event) => {
    const button = event.currentTarget;
    button.disabled = true;
    const enabled = await audio.toggle();
    button.disabled = false;
    button.textContent = enabled ? "Sound on" : "Sound off";
    button.setAttribute("aria-pressed", String(enabled));
  });
window.addEventListener("blur", () => {
  if (started && !game.paused && !dialog.open) togglePause();
});
window.addEventListener("pagehide", () => {
  if (started) saves.save(game);
});
document.addEventListener("visibilitychange", () => {
  if (started && document.hidden) saves.save(game);
});
function frame(now) {
  const elapsed = previousTime === null ? 0 : (now - previousTime) / 1000;
  previousTime = now;
  const dt = Math.max(0, Math.min(elapsed, 0.05));
  lookKeys(game, keys, dt);
  // A fresh arrival can look around before taking the first step.
  const walking =
    keys.KeyW ||
    keys.KeyA ||
    keys.KeyS ||
    keys.KeyD ||
    keys.ArrowUp ||
    keys.ArrowDown ||
    keys.ArrowLeft ||
    keys.ArrowRight;
  if (!game.paused)
    game.update(walking || game.time > 0 ? dt : 0, {
      ...keys,
      cameraYaw: game.view.yaw,
    });
  checkDeath();
  renderer.draw(game);
  ui.update(game, saves.status);
  if (started && !game.paused) {
    saveClock += dt;
    if (saveClock >= 4) {
      saveClock = 0;
      saves.save(game);
    }
    checkCompletion();
  }
  requestAnimationFrame(frame);
}
if (game.dead) {
  deathAnnounced = true;
  show("gameover");
} else show("welcome", { resume: Boolean(saved) });
renderer.draw(game);
requestAnimationFrame(frame);
