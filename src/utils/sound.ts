let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return null;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = 'sine',
  volume = 0.14,
  startOffset = 0,
  endFreq?: number
) {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
  }
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(volume, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export const soundFX = {
  lockIn(enabled: boolean) {
    if (!enabled) return;
    playTone(580, 0.08, 'triangle', 0.12, 0, 760);
  },
  correct(enabled: boolean) {
    if (!enabled) return;
    playTone(523.25, 0.14, 'triangle', 0.15, 0);
    playTone(659.25, 0.14, 'triangle', 0.15, 0.09);
    playTone(783.99, 0.24, 'triangle', 0.16, 0.18);
  },
  wrong(enabled: boolean) {
    if (!enabled) return;
    playTone(300, 0.16, 'sine', 0.11, 0, 220);
    playTone(230, 0.22, 'sine', 0.09, 0.12, 180);
  },
  tick(enabled: boolean) {
    if (!enabled) return;
    playTone(880, 0.045, 'sine', 0.06, 0);
  },
  startGame(enabled: boolean) {
    if (!enabled) return;
    playTone(392, 0.11, 'triangle', 0.14, 0);
    playTone(523.25, 0.11, 'triangle', 0.14, 0.1);
    playTone(659.25, 0.11, 'triangle', 0.14, 0.2);
    playTone(783.99, 0.28, 'triangle', 0.16, 0.3);
  },
  roundComplete(enabled: boolean) {
    if (!enabled) return;
    playTone(659.25, 0.1, 'triangle', 0.12, 0);
    playTone(880, 0.22, 'triangle', 0.12, 0.09);
  },
  victory(enabled: boolean) {
    if (!enabled) return;
    const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
    const times = [0, 0.12, 0.24, 0.38, 0.56, 0.68];
    const durs = [0.11, 0.11, 0.13, 0.16, 0.11, 0.42];
    notes.forEach((n, i) => playTone(n, durs[i], 'triangle', 0.15, times[i]));
  },
  openGift(enabled: boolean) {
    if (!enabled) return;
    playTone(440, 0.12, 'triangle', 0.13, 0, 880);
    playTone(554.37, 0.12, 'triangle', 0.13, 0.11, 1108.73);
    playTone(659.25, 0.16, 'triangle', 0.14, 0.22, 1318.5);
    playTone(1046.5, 0.38, 'triangle', 0.16, 0.34);
  },
};
