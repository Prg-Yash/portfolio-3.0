// Keep taps that begin and end between animation frames. Read at 120 Hz,
// independently of screen refresh, and allow simultaneous fingers and keys.
export function controls() {
  const held = new Map(),
    pulse = new Map();
  let pressed = false;
  function press(id, action) {
    if (action === "jump") {
      if (![...held.values()].includes(action)) pressed = true;
    } else {
      if (action === "left" || action === "right")
        pulse.delete(action === "left" ? "right" : "left");
      pulse.set(action, action === "down" ? 12 : 8);
    }
    held.set(id, action);
  }
  function sample() {
    const active = new Set(held.values());
    for (const [key, count] of pulse) {
      active.add(key);
      if (count === 1) pulse.delete(key);
      else pulse.set(key, count - 1);
    }
    const input = {
      move: Number(active.has("right")) - Number(active.has("left")),
      down: active.has("down"),
      jump: active.has("jump"),
      jumpPressed: pressed,
    };
    pressed = false;
    return input;
  }
  return {
    press,
    sample,
    release: (id) => held.delete(id),
    clear() {
      held.clear();
      pulse.clear();
      pressed = false;
    },
  };
}
