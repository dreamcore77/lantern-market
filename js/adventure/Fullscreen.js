export function setupFullscreen(
  viewport,
  dialog,
  button,
  canvas,
  resetInput,
  notify,
) {
  // Dialogs must belong to the fullscreen element to remain visible above it.
  viewport.append(dialog);
  const active = () =>
    document.fullscreenElement === viewport ||
    viewport.classList.contains("expanded-game");
  function sync() {
    const on = active();
    button.textContent = on ? "⤢ Exit" : "⤢ Fullscreen";
    button.setAttribute("aria-pressed", String(on));
    button.setAttribute(
      "aria-label",
      on ? "Exit fullscreen" : "Enter fullscreen",
    );
    resetInput();
    if (!dialog.open) canvas.focus({ preventScroll: true });
  }
  function fallback(on) {
    viewport.classList.toggle("expanded-game", on);
    document.body.classList.toggle("game-expanded", on);
    sync();
  }
  button.addEventListener("click", async () => {
    resetInput();
    try {
      if (document.fullscreenElement === viewport)
        await document.exitFullscreen();
      else if (viewport.classList.contains("expanded-game")) fallback(false);
      else if (viewport.requestFullscreen && document.fullscreenEnabled) {
        try {
          await viewport.requestFullscreen();
        } catch {
          fallback(true);
          notify("Expanded view · use Exit to return.");
        }
      } else fallback(true);
    } catch {
      notify(
        "Could not change fullscreen. Try your browser's fullscreen control.",
      );
    }
    sync();
  });
  document.addEventListener("fullscreenchange", sync);
  // Native Escape is handled by the browser; fallback Escape only closes this view.
  document.addEventListener(
    "keydown",
    (e) => {
      if (
        e.code === "Escape" &&
        viewport.classList.contains("expanded-game") &&
        !dialog.open
      ) {
        e.preventDefault();
        e.stopImmediatePropagation();
        fallback(false);
      }
    },
    true,
  );
}
