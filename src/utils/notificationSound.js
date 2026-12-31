// Centralized Notification Sound Service using supplied audio files only.
// Handles deduplication, autoplay restrictions, polling suppression, and missing file safety.

export const SOUND_FILES = {
  success: '/sounds/success.wav',
  failure: '/sounds/failure.wav',
};

const SOUND_TYPE_TO_KEY = {
  success: 'success',
  payment: 'success',
  registration: 'success',
  subscription: 'success',
  failure: 'failure',
  rejected: 'failure',
  alert: 'failure',
};

const STORAGE_PREFS_KEY = 'levoralead_sa_sound_prefs';

let isUnlocked = false;
let isPlaying = false;
let lastPlayedAt = 0;
const playedEventIds = new Set();
const audioCache = new Map();
const missingFiles = new Set();

// Unlock audio playback gracefully on the first real user gesture anywhere in the app
if (typeof window !== 'undefined') {
  const handleFirstInteraction = () => {
    isUnlocked = true;
    window.removeEventListener('pointerdown', handleFirstInteraction, true);
    window.removeEventListener('keydown', handleFirstInteraction, true);
  };
  window.addEventListener('pointerdown', handleFirstInteraction, { capture: true, passive: true });
  window.addEventListener('keydown', handleFirstInteraction, { capture: true, passive: true });
}

const DEFAULT_PREFS = {
  soundEnabled: true,
  volume: 0.7,
};

export const getSoundPreferences = () => {
  if (typeof window === 'undefined') return DEFAULT_PREFS;
  try {
    const raw = localStorage.getItem(STORAGE_PREFS_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw);
    return {
      soundEnabled: parsed.soundEnabled !== false,
      volume: typeof parsed.volume === 'number' ? Math.max(0, Math.min(1, parsed.volume)) : 0.7,
    };
  } catch {
    return DEFAULT_PREFS;
  }
};

const getAudioElement = (key) => {
  if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;
  const src = SOUND_FILES[key] || SOUND_FILES.success;
  if (missingFiles.has(src)) return null;

  if (!audioCache.has(src)) {
    const audio = new Audio(src);
    audio.preload = 'auto';
    audio.addEventListener('error', () => {
      missingFiles.add(src);
    });
    audioCache.set(src, audio);
  }
  return audioCache.get(src);
};

export const isAudioPlaybackUnlocked = () => isUnlocked;

export const unlockAudioPlayback = async () => {
  if (typeof window === 'undefined') return false;
  isUnlocked = true;
  return true;
};

export const resetPlayedSoundEvents = () => {
  playedEventIds.clear();
};

export const playNotificationSound = async ({
  soundType = 'success',
  volume = null,
  eventId = null,
  forcePreview = false,
} = {}) => {
  if (soundType === 'none') return false;

  const prefs = getSoundPreferences();
  if (!forcePreview && !prefs.soundEnabled) return false;

  const now = Date.now();
  if (!forcePreview && now - lastPlayedAt < 350) {
    return false;
  }

  if (!forcePreview && eventId) {
    const keyId = String(eventId);
    if (playedEventIds.has(keyId)) return false;
    playedEventIds.add(keyId);
    if (playedEventIds.size > 400) {
      const first = playedEventIds.values().next().value;
      playedEventIds.delete(first);
    }
  }

  if (!forcePreview && !isUnlocked) {
    return false;
  }

  if (isPlaying && !forcePreview) return false;

  const fileKey = SOUND_TYPE_TO_KEY[soundType] || 'success';
  const audio = getAudioElement(fileKey);
  if (!audio) return false;

  const safeVolume =
    volume !== null && volume !== undefined
      ? Math.max(0, Math.min(1, Number(volume)))
      : prefs.volume;

  try {
    isPlaying = true;
    lastPlayedAt = now;
    audio.pause();
    audio.currentTime = 0;
    audio.volume = safeVolume;
    audio.onended = () => {
      isPlaying = false;
    };
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.then === 'function') {
      await playPromise;
    }
    return true;
  } catch {
    isPlaying = false;
    return false;
  }
};

export const playSuccessSound = (options = {}) => {
  isUnlocked = true;
  return playNotificationSound({ ...options, soundType: 'success' });
};

export const playFailureSound = (options = {}) => {
  isUnlocked = true;
  return playNotificationSound({ ...options, soundType: 'failure' });
};
