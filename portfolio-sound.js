const Snd = (() => {
  const clips = {
    power: ['power-switch.mp3', 0.35],
    tap: ['key-tap.mp3', 0.25],
    confirm: ['key-confirm.mp3', 0.32],
    drive: ['drive-spin.wav', 0.45],
    stamp: ['stamp.mp3', 0.4],
    latch: ['latch.wav', 0.47],
    relay: ['relay.wav', 0.44],
    shutter: ['shutter.mp3', 0.31],
    page: ['page.mp3', 0.36],
    bell: ['bell.mp3', 0.31],
    c4: ['kalimba-c4.wav', 0.23],
    e4: ['kalimba-e4.wav', 0.22],
    g4: ['kalimba-g4.wav', 0.19],
    c5: ['kalimba-c5.wav', 0.17],
  };
  const phrase = ['c4', 'e4', 'g4', 'c5', 'g4', 'e4', 'c4', 'g4'];
  const players = new Map();
  let enabled = false;
  let ready = false;
  let active;
  let lastTap = -Infinity;
  let lastMotion = -Infinity;
  let lastNote = -Infinity;
  let noteIndex = 0;
  let travel = 0;

  try {
    enabled = localStorage.getItem('snd') === '1';
  } catch {
    // Sound still works when visitors block storage.
  }

  function stopAll() {
    players.forEach(player => {
      player.pause();
      player.currentTime = 0;
    });
    active = undefined;
  }

  function sample(name) {
    let player = players.get(name);
    if (!player) {
      const [file, volume] = clips[name];
      player = new Audio('/assets/sounds/' + file);
      player.volume = volume;
      players.set(name, player);
    }
    player.currentTime = 0;
    player.play().catch(() => {});
    return player;
  }

  function preview(name) {
    if (document.hidden) return;
    active?.pause();
    active = sample(name);
  }

  function play(name) {
    if (!enabled) return;
    if (name === 'tap' || name === 'confirm') {
      const now = performance.now();
      if (now - lastTap < 85) return;
      lastTap = now;
    }
    preview(name);
  }

  function trace(distance) {
    if (!enabled || !ready || document.hidden || distance <= 0) return;
    const now = performance.now();
    if (now - lastMotion > 460) {
      travel = 0;
      noteIndex = 0;
    }
    lastMotion = now;
    travel += distance;
    if (travel < 34 || now - lastNote < 175) return;

    travel = 0;
    lastNote = now;
    sample(phrase[noteIndex]);
    noteIndex = (noteIndex + 1) % phrase.length;
  }

  function toggle() {
    enabled = !enabled;
    ready = true;
    try {
      localStorage.setItem('snd', enabled ? '1' : '0');
    } catch {
      // Keep the choice for this page.
    }
    if (enabled) play('power');
    else stopAll();
    return enabled;
  }

  const allowPlayback = () => { ready = true; };
  document.addEventListener('pointerdown', allowPlayback, { capture: true, once: true });
  document.addEventListener('keydown', allowPlayback, { capture: true, once: true });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopAll();
  });
  return { get enabled() { return enabled; }, play, preview, trace, toggle };
})();
