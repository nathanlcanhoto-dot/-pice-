import confetti from 'canvas-confetti';
import { getAppSettings } from './appSettings';

let sharedAudioCtx: AudioContext | null = null;

// Master volume ceiling: 50%
const MASTER_VOLUME = 0.5;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;
    if (!sharedAudioCtx) {
      sharedAudioCtx = new AudioCtx();
    }
    if (sharedAudioCtx.state === 'suspended') {
      void sharedAudioCtx.resume();
    }
    return sharedAudioCtx;
  } catch {
    return null;
  }
}

export function triggerVibration(pattern: number | number[]): boolean {
  const settings = getAppSettings();
  if (!settings.vibrationEnabled) return false;
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') {
    return false;
  }
  try {
    navigator.vibrate(pattern);
    return true;
  } catch {
    return false;
  }
}

function canPlayCategory(
  category: 'general' | 'boss' | 'victory' | 'damage'
): boolean {
  const settings = getAppSettings();
  if (!settings.soundsEnabled) return false;
  if (category === 'boss') return settings.bossSoundsEnabled;
  if (category === 'victory') return settings.victorySoundsEnabled;
  if (category === 'damage') return settings.damageSoundsEnabled;
  return true;
}

function createNoiseBuffer(ctx: AudioContext, durationSec: number): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const length = Math.max(1, Math.floor(sampleRate * durationSec));
  const buffer = ctx.createBuffer(1, length, sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  return buffer;
}

/**
 * Som suave de "ding" ao concluir uma missão.
 */
export function playMissionDing(): void {
  if (!canPlayCategory('general')) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.exponentialRampToValueAtTime(1318.5, now + 0.08);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.14 * MASTER_VOLUME, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.24);
  } catch {
    // Ignore audio restriction errors
  }
}

/**
 * Atacar Boss: soco "POW" grave curto.
 */
export function playBossAttackHit(): void {
  if (!canPlayCategory('boss')) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;

    // Low impact punch
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(175, now);
    osc.frequency.exponentialRampToValueAtTime(46, now + 0.14);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.32 * MASTER_VOLUME, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.17);

    // Punch transient noise snap
    const noise = ctx.createBufferSource();
    noise.buffer = createNoiseBuffer(ctx, 0.09);
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(900, now);
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.22 * MASTER_VOLUME, now);
    nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);

    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 0.09);
  } catch {
    // Ignore
  }
}

/**
 * Crítico #40: Explosão + sino de vitória + vibração forte 1x.
 */
export function playBossCritExplosion(): void {
  triggerVibration(220);
  if (!canPlayCategory('boss') && !canPlayCategory('victory')) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;

    // Boom explosion
    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = 'sawtooth';
    sub.frequency.setValueAtTime(140, now);
    sub.frequency.exponentialRampToValueAtTime(34, now + 0.35);

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.setValueAtTime(420, now);

    subGain.gain.setValueAtTime(0.35 * MASTER_VOLUME, now);
    subGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);

    sub.connect(lowpass);
    lowpass.connect(subGain);
    subGain.connect(ctx.destination);
    sub.start(now);
    sub.stop(now + 0.4);

    // Noise blast
    const noise = ctx.createBufferSource();
    noise.buffer = createNoiseBuffer(ctx, 0.25);
    const nFilter = ctx.createBiquadFilter();
    nFilter.type = 'bandpass';
    nFilter.frequency.setValueAtTime(650, now);
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.28 * MASTER_VOLUME, now);
    nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
    noise.connect(nFilter);
    nFilter.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 0.25);

    // Victory bell overtone
    [1046.5, 1318.5, 1567.98].forEach((freq, idx) => {
      const start = now + 0.09 + idx * 0.05;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      g.gain.setValueAtTime(0.001, start);
      g.gain.linearRampToValueAtTime(0.18 * MASTER_VOLUME, start + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, start + 0.42);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.44);
    });
  } catch {
    // Ignore
  }
}

/**
 * Clicar no Boss: rugido baixinho.
 */
export function playBossClickGrowl(): void {
  if (!canPlayCategory('boss')) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(96, now);
    osc.frequency.linearRampToValueAtTime(64, now + 0.24);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(280, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.14 * MASTER_VOLUME, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.28);
  } catch {
    // Ignore
  }
}

/**
 * Boss te atacar / Dano / Quebrar streak: rugido grave + som dano + vibra 2x longa.
 */
export function playBossCounterattackSound(): void {
  triggerVibration([240, 100, 240]);
  if (!canPlayCategory('damage')) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(110, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.48);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(360, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.3 * MASTER_VOLUME, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.5);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.52);

    // Low defeat accent
    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = 'triangle';
    sub.frequency.setValueAtTime(146.83, now + 0.16);
    sub.frequency.linearRampToValueAtTime(98, now + 0.45);
    subGain.gain.setValueAtTime(0.22 * MASTER_VOLUME, now + 0.16);
    subGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.48);
    sub.connect(subGain);
    subGain.connect(ctx.destination);
    sub.start(now + 0.16);
    sub.stop(now + 0.5);
  } catch {
    // Ignore
  }
}

/**
 * Quebrou streak: som grave derrota + vibra 2x longa.
 */
export function playStreakBrokenSound(): void {
  triggerVibration([240, 100, 240]);
  if (!canPlayCategory('damage')) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const notes = [220, 185, 146.83];
    notes.forEach((freq, idx) => {
      const start = now + idx * 0.13;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.22 * MASTER_VOLUME, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.3);
    });
  } catch {
    // Ignore
  }
}

/**
 * Matou Boss: explosão + sino + fanfarra vitória + vibra longa 1x.
 */
export function playBossDeathFanfare(): void {
  triggerVibration(320);
  if (!canPlayCategory('victory') && !canPlayCategory('boss')) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    // Explosion thump
    const boom = ctx.createOscillator();
    const bGain = ctx.createGain();
    boom.type = 'sine';
    boom.frequency.setValueAtTime(130, now);
    boom.frequency.exponentialRampToValueAtTime(36, now + 0.28);
    bGain.gain.setValueAtTime(0.32 * MASTER_VOLUME, now);
    bGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.3);
    boom.connect(bGain);
    bGain.connect(ctx.destination);
    boom.start(now);
    boom.stop(now + 0.32);

    // Victory fanfare C5 - E5 - G5 - C6
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      const start = now + 0.12 + idx * 0.095;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);
      g.gain.setValueAtTime(0.001, start);
      g.gain.linearRampToValueAtTime(0.22 * MASTER_VOLUME, start + 0.02);
      g.gain.exponentialRampToValueAtTime(
        0.0001,
        start + (idx === notes.length - 1 ? 0.65 : 0.28)
      );
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + (idx === notes.length - 1 ? 0.68 : 0.3));
    });
  } catch {
    // Ignore
  }
}

/**
 * Subiu Nível: fanfarra + vibra 3x curta.
 */
export function playLevelUpFanfare(): void {
  triggerVibration([70, 50, 70, 50, 70]);
  if (!canPlayCategory('victory')) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((freq, idx) => {
      const start = now + idx * 0.085;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);
      g.gain.setValueAtTime(0.001, start);
      g.gain.linearRampToValueAtTime(0.2 * MASTER_VOLUME, start + 0.02);
      g.gain.exponentialRampToValueAtTime(
        0.0001,
        start + (idx === notes.length - 1 ? 0.55 : 0.25)
      );
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + (idx === notes.length - 1 ? 0.58 : 0.27));
    });
  } catch {
    // Ignore
  }
}

/**
 * Novo Recorde: sino + vibra 1x curta.
 */
export function playNewRecordBell(): void {
  triggerVibration(80);
  if (!canPlayCategory('victory')) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    [880, 1318.51].forEach((freq, idx) => {
      const start = now + idx * 0.07;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      g.gain.setValueAtTime(0.001, start);
      g.gain.linearRampToValueAtTime(0.2 * MASTER_VOLUME, start + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, start + 0.45);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.48);
    });
  } catch {
    // Ignore
  }
}

/**
 * Som curto e brilhante para conquista/título desbloqueado.
 */
export function playAchievementChime(): void {
  if (!canPlayCategory('victory')) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const notes = [659.25, 880, 1174.66];
    const now = ctx.currentTime;
    notes.forEach((freq, idx) => {
      const start = now + idx * 0.07;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.16 * MASTER_VOLUME, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.3);
    });
  } catch {
    // Ignore audio errors
  }
}

/**
 * Teste manual de som na tela de Perfil.
 */
export function playTestSound(): boolean {
  const settings = getAppSettings();
  if (!settings.soundsEnabled) return false;
  const ctx = getAudioContext();
  if (!ctx) return false;

  try {
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, idx) => {
      const start = now + idx * 0.07;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.18 * MASTER_VOLUME, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.27);
    });
    return true;
  } catch {
    return false;
  }
}

/**
 * Confete pequeno para Novo Recorde.
 */
export function fireSmallRecordConfetti(): void {
  try {
    confetti({
      particleCount: 38,
      spread: 60,
      origin: { y: 0.62 },
      colors: ['#FBBF24', '#438DFF', '#34D399', '#EAF1FF'],
      zIndex: 9999,
      disableForReducedMotion: true,
    });
  } catch {
    // Ignore
  }
}

/**
 * Confete dourado em toda a tela (Missão #40 desbloqueada / Vitória Boss / Título).
 */
export function fireGoldConfetti(): void {
  try {
    const colors = ['#FBBF24', '#FDE68A', '#F59E0B', '#FFFBEB'];
    confetti({
      particleCount: 80,
      spread: 85,
      origin: { y: 0.6 },
      colors,
      zIndex: 9999,
      disableForReducedMotion: true,
    });
    setTimeout(() => {
      confetti({
        particleCount: 55,
        angle: 60,
        spread: 60,
        origin: { x: 0.05, y: 0.65 },
        colors,
        zIndex: 9999,
        disableForReducedMotion: true,
      });
      confetti({
        particleCount: 55,
        angle: 120,
        spread: 60,
        origin: { x: 0.95, y: 0.65 },
        colors,
        zIndex: 9999,
        disableForReducedMotion: true,
      });
    }, 180);
  } catch {
    // Ignore canvas errors in headless environments
  }
}

/**
 * Chuva de confete para celebração de LEVEL UP (2 segundos).
 */
export function fireLevelUpConfetti(): () => void {
  let stopped = false;
  try {
    const colors = ['#438DFF', '#82B6FF', '#FBBF24', '#FDE68A', '#EAF1FF'];
    const end = Date.now() + 1900;

    const frame = () => {
      if (stopped) return;
      confetti({
        particleCount: 4,
        angle: 60,
        spread: 58,
        origin: { x: 0, y: 0.55 },
        colors,
        zIndex: 9999,
        disableForReducedMotion: true,
      });
      confetti({
        particleCount: 4,
        angle: 120,
        spread: 58,
        origin: { x: 1, y: 0.55 },
        colors,
        zIndex: 9999,
        disableForReducedMotion: true,
      });
      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    };
    frame();
  } catch {
    // Ignore
  }
  return () => {
    stopped = true;
  };
}
