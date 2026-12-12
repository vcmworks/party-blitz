'use strict';
// Shared sound + random helpers
// ==================== SOUND SYNTHESIZER (WEB AUDIO API) ====================
const sfx = {
    ctx: null,
    muted: false,
    ensure() {
        if (this.muted) return null;
        if (!this.ctx) {
            const AC = window.AudioContext || window.webkitAudioContext;
            if (AC) {
                try { this.ctx = new AC(); } catch (_) {}
            }
        }
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume().catch(() => {});
        }
        return this.ctx;
    },
    tone(freq, type, dur, vol = 0.13, delay = 0, slideTo = null) {
        const ctx = this.ensure();
        if (!ctx) return;
        try {
            const t = ctx.currentTime + delay;
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = type;
            osc.frequency.setValueAtTime(freq, t);
            if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
            gain.gain.setValueAtTime(vol, t);
            gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(t);
            osc.stop(t + dur + 0.01);
        } catch (_) {}
    },
    hit(streak) {
        const boost = Math.min(streak, 12) * 18;
        this.tone(520 + boost, 'triangle', 0.1, 0.14, 0, 780 + boost);
    },
    bonus() {
        this.tone(587.33, 'sine', 0.13, 0.14, 0);
        this.tone(880, 'sine', 0.16, 0.14, 0.06);
    },
    miss() {
        this.tone(165, 'sawtooth', 0.19, 0.14, 0, 98);
    },
    tick() {
        this.tone(880, 'sine', 0.04, 0.06, 0);
    },
    fanfare() {
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
            this.tone(f, 'triangle', 0.22, 0.15, i * 0.08);
        });
    },
    simonNote(idx) {
        const freqs = [329.63, 440, 554.37, 659.25];
        this.tone(freqs[idx % 4], 'sine', 0.18, 0.15, 0);
    }
};

// ==================== HELPERS ====================
const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const shuffle = (arr) => {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
};

const DIR_ORDER = ['left', 'up', 'down', 'right'];
const DIR_LABELS = [
    { main: '◀', sub: 'LEFT' },
    { main: '▲', sub: 'UP' },
    { main: '▼', sub: 'DOWN' },
    { main: '▶', sub: 'RIGHT' }
];
const DIR_ROT = { up: 0, right: 90, down: 180, left: 270 };

// ==================== 16 MINI-GAME DEFINITIONS ====================

const GAMES = [];
