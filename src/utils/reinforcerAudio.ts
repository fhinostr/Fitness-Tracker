// Conditioned-reinforcer tactile audio & mobile haptic cues

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  try {
    if (!sharedAudioCtx) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      sharedAudioCtx = new Ctx();
    }
    if (sharedAudioCtx.state === 'suspended') {
      sharedAudioCtx.resume().catch(() => {});
    }
    return sharedAudioCtx;
  } catch {
    return null;
  }
}

export function triggerHaptic(pattern: number | number[] = 18) {
  try {
    if ('vibrate' in navigator) {
      navigator.vibrate(pattern);
    }
  } catch {
    // Ignore on unsupported devices
  }
}

/**
 * Crisp 2-note conditioned-reinforcer ping on every completed set
 */
export function playSetReinforcerPing(enabled: boolean) {
  triggerHaptic(15);
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const notes = [659.25, 880]; // E5 -> A5
  notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.065);
    gain.gain.setValueAtTime(0.09, ctx.currentTime + idx * 0.065);
    gain.gain.exponentialRampToValueAtTime(
      0.001,
      ctx.currentTime + idx * 0.065 + 0.16
    );
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime + idx * 0.065);
    osc.stop(ctx.currentTime + idx * 0.065 + 0.18);
  });
}

/**
 * Bright 3-note chord arpeggio when an entire exercise is verified
 */
export function playExerciseVerifiedChord(enabled: boolean) {
  triggerHaptic([20, 30, 30]);
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const notes = [523.25, 659.25, 783.99, 1046.5]; // C5 E5 G5 C6
  notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const start = ctx.currentTime + idx * 0.06;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.095, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.24);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 0.26);
  });
}

/**
 * Celebratory major fanfare when completing a full day quest, unlocking a badge, or leveling up!
 */
export function playLevelUpFanfare(enabled: boolean) {
  triggerHaptic([30, 40, 30, 40, 60]);
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5]; // C5 E5 G5 C6 E6
  notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    const start = ctx.currentTime + idx * 0.085;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.11, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.36);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 0.38);
  });
}
