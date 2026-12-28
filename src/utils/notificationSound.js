// Premium, pleasant synthesized notification chimes using Web Audio API.
// Zero external file dependencies, prevents overlapping audio, and respects browser autoplay restrictions.

let audioCtx = null;
let isUnlocked = false;
let isPlaying = false;
const playedEventIds = new Set();

const getAudioContext = () => {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  return audioCtx;
};

export const isAudioPlaybackUnlocked = () => {
  const ctx = getAudioContext();
  if (!ctx) return false;
  return isUnlocked && ctx.state === 'running';
};

export const unlockAudioPlayback = async () => {
  const ctx = getAudioContext();
  if (!ctx) return false;
  try {
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }
    if (ctx.state === 'running') {
      isUnlocked = true;
      return true;
    }
  } catch {
    return false;
  }
  return false;
};

const playToneSequence = async (notes, volume = 0.7) => {
  if (isPlaying) return false;
  const ctx = getAudioContext();
  if (!ctx) return false;

  if (ctx.state === 'suspended') {
    try {
      await ctx.resume();
    } catch {
      return false;
    }
  }

  if (ctx.state !== 'running') {
    return false;
  }

  isUnlocked = true;
  isPlaying = true;

  const safeVol = Math.max(0.02, Math.min(1, Number(volume) || 0.7)) * 0.18;
  const startBase = ctx.currentTime + 0.02;
  let maxEnd = startBase;

  notes.forEach(({ freq, delay = 0, duration = 0.28, type = 'sine' }) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, startBase + delay);

    gain.gain.setValueAtTime(0.0001, startBase + delay);
    gain.gain.exponentialRampToValueAtTime(safeVol, startBase + delay + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, startBase + delay + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(startBase + delay);
    osc.stop(startBase + delay + duration + 0.03);

    if (startBase + delay + duration + 0.05 > maxEnd) {
      maxEnd = startBase + delay + duration + 0.05;
    }
  });

  const totalMs = Math.max(250, Math.round((maxEnd - ctx.currentTime) * 1000));
  setTimeout(() => {
    isPlaying = false;
  }, totalMs);

  return true;
};

const CHIMES = {
  // Warm, crisp two-note luxury chime for payment requests
  payment: [
    { freq: 587.33, delay: 0, duration: 0.26, type: 'triangle' }, // D5
    { freq: 880.0, delay: 0.11, duration: 0.36, type: 'sine' }, // A5
    { freq: 1174.66, delay: 0.21, duration: 0.42, type: 'sine' }, // D6
  ],
  // Soft ascending chime for new owner registration
  registration: [
    { freq: 523.25, delay: 0, duration: 0.24, type: 'sine' }, // C5
    { freq: 659.25, delay: 0.1, duration: 0.34, type: 'sine' }, // E5
  ],
  // Clean single-pulse chime for system/subscription alerts
  alert: [
    { freq: 698.46, delay: 0, duration: 0.25, type: 'sine' }, // F5
    { freq: 587.33, delay: 0.13, duration: 0.3, type: 'sine' }, // D5
  ],
};

export const playNotificationSound = async ({
  soundType = 'alert',
  volume = 0.7,
  eventId = null,
  forcePreview = false,
} = {}) => {
  if (soundType === 'none') return false;
  if (!forcePreview && eventId) {
    if (playedEventIds.has(eventId)) return false;
    playedEventIds.add(eventId);
    if (playedEventIds.size > 300) {
      const first = playedEventIds.values().next().value;
      playedEventIds.delete(first);
    }
  }

  if (!forcePreview && !isAudioPlaybackUnlocked()) {
    return false;
  }

  const seq = CHIMES[soundType] || CHIMES.alert;
  return playToneSequence(seq, volume);
};
