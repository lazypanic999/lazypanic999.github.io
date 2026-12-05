const Snd = (() => {
  const clips = {
    power: ['power-switch.mp3', 0.35],
    tap: ['key-tap.mp3', 0.25],
    confirm: ['key-confirm.mp3', 0.32],
    drive: ['drive-spin.wav', 0.45],
  };
  const players = new Map();
  let enabled = false;
  let active;
  let lastTap = -Infinity;

  try {
    enabled = localStorage.getItem('snd') === '1';
  } catch {
    // Sound still works when visitors block storage.
  }

  function stop() {
    if (!active) return;
    active.pause();
    active.currentTime = 0;
    active = undefined;
  }

  function play(name) {
    if (!enabled || document.hidden) return;

    const now = performance.now();
    if (name === 'tap' || name === 'confirm') {
      if (now - lastTap < 85) return;
      lastTap = now;
    }

    let player = players.get(name);
    if (!player) {
      const [file, volume] = clips[name];
      player = new Audio('/assets/sounds/' + file);
      player.volume = volume;
      players.set(name, player);
    }
    stop();
    active = player;
    player.play().catch(() => {});
  }

  function toggle() {
    enabled = !enabled;
    try {
      localStorage.setItem('snd', enabled ? '1' : '0');
    } catch {
      // Keep the choice for this page.
    }
    if (enabled) play('power');
    else stop();
    return enabled;
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
  });
  return { get enabled() { return enabled; }, play, toggle };
})();
