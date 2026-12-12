// State, HUD, rounds, scoring, input
(function () {
'use strict';
// ==================== PERSISTENCE & STATE ====================
const STORAGE_KEY = 'party_blitz_16_bests_v1';
const state = {
    duration: 100, // Defaults to 100s as requested
    bests: {},
    mode: 'solo', // 'solo' | 'shuffle' | 'passplay'
    currentGameIdx: 0,
    shuffleHitsInGame: 0,
    phase: 'hub', // 'hub' | 'playing' | 'modal'
    score: 0,
    streak: 0,
    maxStreak: 0,
    solved: 0,
    attempts: 0,
    timeLeft: 100,
    maxTime: 100,
    lastSecondTick: 6,
    rafId: null,
    lastTs: 0,
    locked: false,
    roundToken: 0,
    activePuzzle: null,
    // Pass & Play state
    ppCount: 2,
    ppPlayers: [],
    ppTurnIdx: 0,
    ppGameMode: 'shuffle'
};

try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    if (saved && typeof saved === 'object') state.bests = saved;
} catch (_) {}

const getBestKey = (gameId, dur) => `${gameId}_${dur}`;
const getBest = (gameId, dur) => state.bests[getBestKey(gameId, dur)] || 0;
const saveBest = (gameId, dur, val) => {
    const k = getBestKey(gameId, dur);
    if (val > (state.bests[k] || 0)) {
        state.bests[k] = val;
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state.bests)); } catch (_) {}
        return true;
    }
    return false;
};

// ==================== DOM REFERENCES ====================
const dom = {
    viewHub: document.getElementById('view-hub'),
    viewPlay: document.getElementById('view-play'),
    gamesGrid: document.getElementById('games-grid'),
    durPills: document.querySelectorAll('.dur-pill'),
    btnMuteHub: document.getElementById('btn-mute-hub'),
    btnMutePlay: document.getElementById('btn-mute-play'),
    btnStartShuffle: document.getElementById('btn-start-shuffle'),
    btnOpenPassplay: document.getElementById('btn-open-passplay'),
    btnBackHub: document.getElementById('btn-back-hub'),
    hudGameName: document.getElementById('hud-game-name'),
    hudModeBadge: document.getElementById('hud-mode-badge'),
    hudBest: document.getElementById('hud-best'),
    hudStreak: document.getElementById('hud-streak'),
    hudMult: document.getElementById('hud-mult'),
    hudScore: document.getElementById('hud-score'),
    hudPrompt: document.getElementById('hud-prompt'),
    hudClock: document.getElementById('hud-clock'),
    timerFill: document.getElementById('timer-fill'),
    arena: document.getElementById('arena'),
    shuffleBanner: document.getElementById('shuffle-banner'),
    stage: document.getElementById('stage'),
    pads: [0, 1, 2, 3].map(i => ({
        btn: document.getElementById(`pad-${i}`),
        main: document.getElementById(`pad-${i}-main`),
        sub: document.getElementById(`pad-${i}-sub`)
    })),
    // Modals
    modalPassplay: document.getElementById('modal-passplay'),
    ppCountRow: document.getElementById('pp-count-row'),
    ppInputs: document.getElementById('pp-inputs'),
    ppGameSelect: document.getElementById('pp-game-select'),
    btnLaunchPp: document.getElementById('btn-launch-pp'),
    btnClosePp: document.getElementById('btn-close-pp'),
    modalHandoff: document.getElementById('modal-handoff'),
    hoProgress: document.getElementById('ho-progress'),
    hoPlayerName: document.getElementById('ho-player-name'),
    hoDesc: document.getElementById('ho-desc'),
    hoStandings: document.getElementById('ho-standings'),
    btnReadyTurn: document.getElementById('btn-ready-turn'),
    modalResults: document.getElementById('modal-results'),
    resBadge: document.getElementById('res-badge'),
    resTitle: document.getElementById('res-title'),
    resNewBest: document.getElementById('res-new-best'),
    resSoloStats: document.getElementById('res-solo-stats'),
    resScore: document.getElementById('res-score'),
    resBest: document.getElementById('res-best'),
    resAcc: document.getElementById('res-acc'),
    resStreak: document.getElementById('res-streak'),
    resSolved: document.getElementById('res-solved'),
    resPodium: document.getElementById('res-podium'),
    btnResHub: document.getElementById('btn-res-hub'),
    btnResAgain: document.getElementById('btn-res-again'),
    confettiLayer: document.getElementById('confetti-layer')
};

// ==================== HUB RENDERING ====================
function renderHub() {
    dom.durPills.forEach(p => {
        p.classList.toggle('active', parseInt(p.dataset.dur, 10) === state.duration);
    });

    dom.gamesGrid.innerHTML = GAMES.map((g, idx) => {
        const best = getBest(g.id, state.duration);
        return `
            <button type="button" class="game-card" data-gidx="${idx}">
                <div class="gc-top">
                    <span class="gc-icon">${g.icon}</span>
                    <span class="gc-num">#${String(idx + 1).padStart(2, '0')}</span>
                </div>
                <div>
                    <div class="gc-title">${g.name}</div>
                    <div class="gc-desc">${g.desc}</div>
                </div>
                <div class="gc-best mono">Best (${state.duration}s): ${best.toLocaleString()}</div>
            </button>
        `;
    }).join('');

    dom.gamesGrid.querySelectorAll('.game-card').forEach(card => {
        card.addEventListener('click', () => {
            const idx = parseInt(card.dataset.gidx, 10);
            startSoloGame(idx);
        });
    });
}

// Populate Pass & Play Select Options
GAMES.forEach((g, idx) => {
    const opt = document.createElement('option');
    opt.value = String(idx);
    opt.textContent = `${g.icon} #${idx + 1} ${g.name}`;
    dom.ppGameSelect.appendChild(opt);
});

function renderPassPlayInputs() {
    const existing = Array.from(dom.ppInputs.querySelectorAll('input')).map(inp => inp.value);
    let html = '';
    for (let i = 0; i < state.ppCount; i++) {
        const val = existing[i] || `Player ${i + 1}`;
        html += `<input type="text" class="player-input" maxlength="16" value="${val}" placeholder="Player ${i + 1}">`;
    }
    dom.ppInputs.innerHTML = html;
}
renderPassPlayInputs();

// ==================== GAMEPLAY ENGINE ====================
function cleanupPuzzle() {
    if (state.activePuzzle && typeof state.activePuzzle.onCleanup === 'function') {
        try { state.activePuzzle.onCleanup(); } catch (_) {}
    }
    state.activePuzzle = null;
}

function setPadsLocked(locked) {
    state.locked = locked;
    dom.pads.forEach(p => { p.btn.disabled = locked; });
}

function configurePads(buttons) {
    dom.pads.forEach((p, idx) => {
        const cfg = buttons[idx] || { main: '-', sub: '' };
        p.btn.className = 'pad-btn' + (cfg.tone ? ` ${cfg.tone}` : '');
        p.main.innerHTML = cfg.main;
        p.sub.textContent = cfg.sub || '';
    });
}

function spawnPuzzle(showShuffleAnnounce = false) {
    cleanupPuzzle();
    state.roundToken++;
    const token = state.roundToken;

    const game = GAMES[state.currentGameIdx];
    dom.hudGameName.textContent = `${game.icon} ${game.name}`;

    const bestKeyId = state.mode === 'shuffle' ? 'party_shuffle' : game.id;
    dom.hudBest.textContent = getBest(bestKeyId, state.duration).toLocaleString();

    const puzzle = game.generate({
        solved: state.solved,
        streak: state.streak
    });
    state.activePuzzle = puzzle;

    dom.hudPrompt.textContent = puzzle.prompt;
    configurePads(puzzle.buttons);
    setPadsLocked(false);

    // Re-trigger stage animation
    const nextStage = document.createElement('div');
    nextStage.id = 'stage';
    nextStage.className = 'stage-content';
    nextStage.innerHTML = puzzle.html;
    dom.stage.replaceWith(nextStage);
    dom.stage = nextStage;

    if (showShuffleAnnounce) {
        dom.shuffleBanner.textContent = `NEXT GAME: ${game.icon} ${game.name.toUpperCase()}!`;
        dom.shuffleBanner.classList.remove('hidden');
        setTimeout(() => {
            if (state.roundToken === token) dom.shuffleBanner.classList.add('hidden');
        }, 1500);
    } else {
        dom.shuffleBanner.classList.add('hidden');
    }

    if (typeof puzzle.onMount === 'function') {
        puzzle.onMount({
            isAlive: () => state.phase === 'playing' && state.roundToken === token,
            setLocked: (val) => {
                if (state.roundToken === token) setPadsLocked(val);
            },
            setPrompt: (txt) => {
                if (state.roundToken === token) dom.hudPrompt.textContent = txt;
            }
        });
    }
}

function showCallout(text, isGood) {
    const el = document.createElement('div');
    el.className = `callout ${isGood ? 'good' : 'bad'}`;
    el.textContent = text;
    dom.arena.appendChild(el);
    setTimeout(() => el.remove(), 580);
}

function handlePadPress(idx) {
    if (state.phase !== 'playing' || state.locked || !state.activePuzzle) return;

    const puzzle = state.activePuzzle;

    // Early tap check (e.g., Neon Reflex before light turns on)
    if (typeof puzzle.beforeJudge === 'function') {
        const status = puzzle.beforeJudge(idx);
        if (status === 'early') {
            triggerMiss(idx, 'TOO EARLY! -1.5s');
            return;
        }
    }

    // Multi-step puzzles (e.g., Simon Flash)
    if (puzzle.multiStep && typeof puzzle.onStep === 'function') {
        const res = puzzle.onStep(idx, {
            isAlive: () => state.phase === 'playing'
        });
        if (res === 'continue') {
            flashPad(idx, 'hit');
            return;
        }
        if (res === 'miss') {
            triggerMiss(idx);
            return;
        }
        if (res === 'complete') {
            triggerHit(idx);
            return;
        }
    }

    // Standard 1-of-4 judgement
    if (idx === puzzle.correctIdx) {
        triggerHit(idx);
    } else {
        triggerMiss(idx);
    }
}

function flashPad(idx, cls) {
    const pad = dom.pads[idx];
    if (!pad) return;
    pad.btn.classList.add('pressed', cls);
    setTimeout(() => pad.btn.classList.remove('pressed', cls), 140);
}

function triggerHit(idx) {
    state.attempts++;
    state.solved++;
    state.streak++;
    if (state.streak > state.maxStreak) state.maxStreak = state.streak;

    const mult = Math.min(5, 1 + Math.floor(state.streak / 4));
    const pts = 100 * mult;
    state.score += pts;

    let label = `+${pts}`;
    if (state.streak % 5 === 0) {
        state.timeLeft = Math.min(state.maxTime, state.timeLeft + 1.0);
        label = `+${pts} • +1.0s`;
        sfx.bonus();
    } else {
        sfx.hit(state.streak);
    }

    flashPad(idx, 'hit');
    dom.arena.classList.add('flash-good');
    setTimeout(() => dom.arena.classList.remove('flash-good'), 140);
    showCallout(label, true);
    updatePlayHUD();

    // In Party Shuffle, switch to a different mini-game every 3 solved puzzles
    let switched = false;
    if (state.mode === 'shuffle') {
        state.shuffleHitsInGame++;
        if (state.shuffleHitsInGame >= 3) {
            state.shuffleHitsInGame = 0;
            let nextIdx = randInt(0, GAMES.length - 1);
            if (nextIdx === state.currentGameIdx) nextIdx = (nextIdx + 1) % GAMES.length;
            state.currentGameIdx = nextIdx;
            switched = true;
        }
    }

    spawnPuzzle(switched);
}

function triggerMiss(idx, customMsg = null) {
    state.attempts++;
    state.streak = 0;
    state.timeLeft = Math.max(0, state.timeLeft - 1.5);

    sfx.miss();
    flashPad(idx, 'miss');
    dom.arena.classList.remove('flash-bad');
    void dom.arena.offsetWidth;
    dom.arena.classList.add('flash-bad');

    showCallout(customMsg || '-1.5s', false);
    updatePlayHUD();

    if (state.timeLeft <= 0) {
        dom.arena.classList.remove('flash-bad');
        finishRound();
        return;
    }

    let extraDelay = 120;
    if (state.activePuzzle && typeof state.activePuzzle.onMiss === 'function') {
        extraDelay = state.activePuzzle.onMiss() || 220;
    }

    setPadsLocked(true);
    const token = state.roundToken;
    setTimeout(() => {
        dom.arena.classList.remove('flash-bad');
        if (state.phase === 'playing' && state.roundToken === token) {
            let switched = false;
            if (state.mode === 'shuffle') {
                state.shuffleHitsInGame = 0;
                let nextIdx = randInt(0, GAMES.length - 1);
                if (nextIdx === state.currentGameIdx) nextIdx = (nextIdx + 1) % GAMES.length;
                state.currentGameIdx = nextIdx;
                switched = true;
            }
            spawnPuzzle(switched);
        }
    }, extraDelay);
}

function updatePlayHUD() {
    dom.hudScore.textContent = state.score.toLocaleString();
    dom.hudStreak.textContent = state.streak;
    const mult = Math.min(5, 1 + Math.floor(state.streak / 4));
    dom.hudMult.textContent = `${mult}x`;

    const t = Math.max(0, state.timeLeft);
    dom.hudClock.textContent = `${t.toFixed(1)}s`;
    const pct = Math.max(0, Math.min(100, (t / state.maxTime) * 100));
    dom.timerFill.style.width = `${pct}%`;

    if (pct <= 20) {
        dom.timerFill.className = 'timer-fill danger';
        dom.hudClock.className = 'timer-clock danger mono';
    } else if (pct <= 45) {
        dom.timerFill.className = 'timer-fill warn';
        dom.hudClock.className = 'timer-clock warn mono';
    } else {
        dom.timerFill.className = 'timer-fill';
        dom.hudClock.className = 'timer-clock mono';
    }
}

function loop(now) {
    if (state.phase !== 'playing') return;
    const dt = (now - state.lastTs) / 1000;
    state.lastTs = now;
    state.timeLeft -= dt;

    if (state.timeLeft <= 5 && state.timeLeft > 0) {
        const sec = Math.ceil(state.timeLeft);
        if (sec < state.lastSecondTick) {
            state.lastSecondTick = sec;
            sfx.tick();
        }
    }

    if (state.timeLeft <= 0) {
        state.timeLeft = 0;
        updatePlayHUD();
        finishRound();
        return;
    }

    updatePlayHUD();
    state.rafId = requestAnimationFrame(loop);
}

function beginTimedSession({ mode, gameIdx, badgeText, badgeClass }) {
    sfx.ensure();
    if (state.rafId) cancelAnimationFrame(state.rafId);

    state.mode = mode;
    state.currentGameIdx = gameIdx;
    state.shuffleHitsInGame = 0;
    state.phase = 'playing';
    state.score = 0;
    state.streak = 0;
    state.maxStreak = 0;
    state.solved = 0;
    state.attempts = 0;
    state.timeLeft = state.duration;
    state.maxTime = state.duration;
    state.lastSecondTick = 6;

    dom.hudModeBadge.textContent = badgeText;
    dom.hudModeBadge.className = `pill ${badgeClass || ''}`;

    dom.viewHub.classList.add('hidden');
    dom.modalResults.classList.add('hidden');
    dom.modalHandoff.classList.add('hidden');
    dom.viewPlay.classList.remove('hidden');

    updatePlayHUD();
    spawnPuzzle(mode === 'shuffle');

    state.lastTs = performance.now();
    state.rafId = requestAnimationFrame(loop);
}

function startSoloGame(gameIdx) {
    beginTimedSession({
        mode: 'solo',
        gameIdx,
        badgeText: `${state.duration}s Solo`,
        badgeClass: ''
    });
}

function startShuffleGame() {
    beginTimedSession({
        mode: 'shuffle',
        gameIdx: randInt(0, GAMES.length - 1),
        badgeText: `${state.duration}s Party Shuffle`,
        badgeClass: 'violet'
    });
}

// ==================== PASS & PLAY FLOW ====================
function setupPassPlayTournament() {
    const inputs = Array.from(dom.ppInputs.querySelectorAll('input'));
    state.ppPlayers = inputs.map((inp, i) => ({
        name: inp.value.trim() || `Player ${i + 1}`,
        score: 0,
        solved: 0
    }));
    state.ppTurnIdx = 0;
    state.ppGameMode = dom.ppGameSelect.value;

    dom.modalPassplay.classList.add('hidden');
    showPassPlayHandoff();
}

function showPassPlayHandoff() {
    state.phase = 'modal';
    const p = state.ppPlayers[state.ppTurnIdx];
    const total = state.ppPlayers.length;

    dom.hoProgress.textContent = `Player ${state.ppTurnIdx + 1} of ${total}`;
    dom.hoPlayerName.textContent = `${p.name}'s Turn!`;

    const modeLabel = state.ppGameMode === 'shuffle'
        ? 'Party Shuffle'
        : GAMES[parseInt(state.ppGameMode, 10)].name;
    dom.hoDesc.textContent = `Pass the device to ${p.name}. Mode: ${modeLabel} (${state.duration}s).`;

    if (state.ppTurnIdx > 0) {
        const completed = state.ppPlayers.slice(0, state.ppTurnIdx).sort((a, b) => b.score - a.score);
        dom.hoStandings.innerHTML = completed.map((pl, idx) => `
            <div class="podium-row ${idx === 0 ? 'rank-1' : ''}">
                <span>#${idx + 1} ${pl.name}</span>
                <span class="mono" style="color:var(--neon-cyan);">${pl.score.toLocaleString()} pts</span>
            </div>
        `).join('');
        dom.hoStandings.classList.remove('hidden');
    } else {
        dom.hoStandings.classList.add('hidden');
    }

    dom.viewHub.classList.add('hidden');
    dom.viewPlay.classList.remove('hidden');
    dom.modalHandoff.classList.remove('hidden');
}

function startCurrentPassPlayTurn() {
    const p = state.ppPlayers[state.ppTurnIdx];
    const isShuffle = state.ppGameMode === 'shuffle';
    const gameIdx = isShuffle ? randInt(0, GAMES.length - 1) : parseInt(state.ppGameMode, 10);

    beginTimedSession({
        mode: isShuffle ? 'shuffle' : 'solo',
        gameIdx,
        badgeText: `👥 ${p.name} (${state.duration}s)`,
        badgeClass: 'amber'
    });
    // Mark active tournament session
    state.isTournamentTurn = true;
}

// ==================== ROUND COMPLETION & CONFETTI ====================
function spawnConfetti() {
    dom.confettiLayer.innerHTML = '';
    const colors = ['#38bdf8', '#a855f7', '#22c55e', '#f59e0b', '#f43f5e'];
    for (let i = 0; i < 45; i++) {
        const piece = document.createElement('div');
        piece.className = 'confetti-piece';
        piece.style.left = `${randInt(2, 98)}%`;
        piece.style.backgroundColor = pick(colors);
        piece.style.animationDuration = `${(Math.random() * 1.4 + 1.4).toFixed(2)}s`;
        piece.style.animationDelay = `${(Math.random() * 0.4).toFixed(2)}s`;
        dom.confettiLayer.appendChild(piece);
    }
    setTimeout(() => { dom.confettiLayer.innerHTML = ''; }, 3200);
}

function finishRound() {
    cleanupPuzzle();
    state.phase = 'modal';
    if (state.rafId) cancelAnimationFrame(state.rafId);

    // Handle Pass & Play Tournament turn progression
    if (state.isTournamentTurn) {
        state.isTournamentTurn = false;
        const currPlayer = state.ppPlayers[state.ppTurnIdx];
        currPlayer.score = state.score;
        currPlayer.solved = state.solved;
        state.ppTurnIdx++;

        if (state.ppTurnIdx < state.ppPlayers.length) {
            showPassPlayHandoff();
            return;
        }

        // All players finished -> Show Final Podium!
        const ranked = state.ppPlayers.slice().sort((a, b) => b.score - a.score);
        const medals = ['👑', '🥈', '🥉', '4️⃣', '5️⃣', '6️⃣'];

        dom.resBadge.textContent = `👥 Pass & Play (${state.duration}s)`;
        dom.resTitle.textContent = `${ranked[0].name} Wins!`;
        dom.resNewBest.classList.add('hidden');
        dom.resSoloStats.classList.add('hidden');
        dom.resPodium.classList.remove('hidden');

        dom.resPodium.innerHTML = ranked.map((pl, i) => `
            <div class="podium-row ${i === 0 ? 'rank-1' : ''}">
                <span>${medals[i]} ${pl.name} <small style="color:var(--text-muted);font-weight:600;">(${pl.solved} solved)</small></span>
                <span class="mono" style="color:${i === 0 ? '#fcd34d' : 'var(--neon-cyan)'};">${pl.score.toLocaleString()}</span>
            </div>
        `).join('');

        sfx.fanfare();
        spawnConfetti();
        dom.modalResults.classList.remove('hidden');
        return;
    }

    // Solo or Party Shuffle summary
    const bestKeyId = state.mode === 'shuffle' ? 'party_shuffle' : GAMES[state.currentGameIdx].id;
    const isNewBest = state.score > 0 && saveBest(bestKeyId, state.duration, state.score);
    const bestVal = getBest(bestKeyId, state.duration);
    const acc = state.attempts > 0 ? Math.round((state.solved / state.attempts) * 100) : 0;

    dom.resBadge.textContent = state.mode === 'shuffle'
        ? `🎉 Party Shuffle (${state.duration}s)`
        : `${GAMES[state.currentGameIdx].icon} ${GAMES[state.currentGameIdx].name} (${state.duration}s)`;
    dom.resTitle.textContent = 'Time Up!';
    dom.resNewBest.classList.toggle('hidden', !isNewBest);

    dom.resSoloStats.classList.remove('hidden');
    dom.resPodium.classList.add('hidden');

    dom.resScore.textContent = state.score.toLocaleString();
    dom.resBest.textContent = bestVal.toLocaleString();
    dom.resAcc.textContent = `${acc}%`;
    dom.resStreak.textContent = state.maxStreak;
    dom.resSolved.textContent = state.solved;

    if (isNewBest) {
        sfx.fanfare();
        spawnConfetti();
    }

    dom.modalResults.classList.remove('hidden');
}

function returnToHub() {
    cleanupPuzzle();
    if (state.rafId) cancelAnimationFrame(state.rafId);
    state.phase = 'hub';
    state.isTournamentTurn = false;
    dom.modalResults.classList.add('hidden');
    dom.modalHandoff.classList.add('hidden');
    dom.modalPassplay.classList.add('hidden');
    dom.viewPlay.classList.add('hidden');
    dom.viewHub.classList.remove('hidden');
    renderHub();
}

// ==================== EVENT LISTENERS ====================
// Timer Pills (30s / 60s / 100s)
dom.durPills.forEach(pill => {
    pill.addEventListener('click', () => {
        state.duration = parseInt(pill.dataset.dur, 10);
        dom.durPills.forEach(p => {
            p.classList.toggle('active', parseInt(p.dataset.dur, 10) === state.duration);
        });
        if (state.phase === 'hub') renderHub();
    });
});

// Mute toggles
function toggleMute() {
    sfx.muted = !sfx.muted;
    const icon = sfx.muted ? '🔇' : '🔊';
    dom.btnMuteHub.textContent = icon;
    dom.btnMutePlay.textContent = icon;
}
dom.btnMuteHub.addEventListener('click', toggleMute);
dom.btnMutePlay.addEventListener('click', toggleMute);

// Hub Party Actions
dom.btnStartShuffle.addEventListener('click', startShuffleGame);
dom.btnOpenPassplay.addEventListener('click', () => {
    dom.modalPassplay.classList.remove('hidden');
});
dom.btnClosePp.addEventListener('click', () => {
    dom.modalPassplay.classList.add('hidden');
});

dom.ppCountRow.querySelectorAll('.cnt-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        state.ppCount = parseInt(btn.dataset.cnt, 10);
        dom.ppCountRow.querySelectorAll('.cnt-btn').forEach(b => b.classList.toggle('active', b === btn));
        renderPassPlayInputs();
    });
});

dom.btnLaunchPp.addEventListener('click', setupPassPlayTournament);
dom.btnReadyTurn.addEventListener('click', startCurrentPassPlayTurn);
dom.btnBackHub.addEventListener('click', returnToHub);
dom.btnResHub.addEventListener('click', returnToHub);

dom.btnResAgain.addEventListener('click', () => {
    dom.modalResults.classList.add('hidden');
    if (!dom.resPodium.classList.contains('hidden')) {
        state.ppTurnIdx = 0;
        state.ppPlayers.forEach(p => { p.score = 0; p.solved = 0; });
        showPassPlayHandoff();
    } else if (state.mode === 'shuffle') {
        startShuffleGame();
    } else {
        startSoloGame(state.currentGameIdx);
    }
});

// Unified 4-Button Pad Touch & Mouse Controls
dom.pads.forEach(({ btn }, idx) => {
    let lastPtr = 0;
    btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        lastPtr = performance.now();
        handlePadPress(idx);
    });
    btn.addEventListener('click', (e) => {
        e.preventDefault();
        if (performance.now() - lastPtr > 120) {
            handlePadPress(idx);
        }
    });
});

// Keyboard Support (1-4, Q/W/E/R, Arrow Keys)
window.addEventListener('keydown', (e) => {
    if (state.phase !== 'playing') return;
    const map = {
        Digit1: 0, KeyQ: 0, ArrowLeft: 0,
        Digit2: 1, KeyW: 1, ArrowUp: 1,
        Digit3: 2, KeyS: 2, ArrowDown: 2,
        Digit4: 3, KeyE: 3, ArrowRight: 3
    };
    if (e.code in map) {
        e.preventDefault();
        handlePadPress(map[e.code]);
    }
});

renderHub();
})();
