export const keys = Object.fromEntries(
  [
    "ArrowUp",
    "ArrowDown",
    "ArrowLeft",
    "ArrowRight",
    "KeyW",
    "KeyA",
    "KeyS",
    "KeyD",
    "KeyJ",
    "KeyL",
    "KeyU",
    "KeyK",
    "ShiftLeft",
    "ShiftRight",
  ].map((k) => [k, false]),
);
export function setupInput({
  onReset,
  onInteract,
  onPause,
  onInventory,
  onDebug,
}) {
  const heldActions = new Set();
  const actions = {
    KeyE: onInteract,
    Escape: onPause,
    KeyI: onInventory,
    F3: onDebug,
  };
  function resetInput() {
    for (const key of Object.keys(keys)) keys[key] = false;
    heldActions.clear();
    onReset();
  }
  window.addEventListener("keydown", (event) => {
    if (
      /INPUT|TEXTAREA|SELECT/.test(event.target?.tagName) ||
      event.target?.isContentEditable ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey
    )
      return;
    if (Object.hasOwn(keys, event.code)) {
      event.preventDefault();
      keys[event.code] = true;
    } else if (Object.hasOwn(actions, event.code)) {
      event.preventDefault();
      if (!heldActions.has(event.code) && !event.repeat)
        actions[event.code]?.();
      heldActions.add(event.code);
    }
  });
  window.addEventListener("keyup", (event) => {
    if (Object.hasOwn(keys, event.code)) keys[event.code] = false;
    heldActions.delete(event.code);
  });
  window.addEventListener("blur", resetInput);
  document.addEventListener("visibilitychange", resetInput);
  return resetInput;
}
