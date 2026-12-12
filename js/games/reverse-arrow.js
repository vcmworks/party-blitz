GAMES.push({
    category: 'Reflex',
    id: 'reverse_arrow',
    name: 'Reverse Arrow',
    icon: '🔄',
    desc: 'CYAN = Same direction • RED = Opposite!',
    generate() {
        const shownIdx = randInt(0, 3);
        const shownDir = DIR_ORDER[shownIdx];
        const isReverse = Math.random() < 0.52;
        const oppMap = { left: 3, right: 0, up: 2, down: 1 };
        const correctIdx = isReverse ? oppMap[shownDir] : shownIdx;
        const color = isReverse ? '#f43f5e' : '#38bdf8';

        return {
            prompt: isReverse ? 'RED ARROW → Tap OPPOSITE!' : 'CYAN ARROW → Tap SAME!',
            html: `
                <div class="rev-badge ${isReverse ? 'opp' : 'same'}">${isReverse ? 'OPPOSITE DIRECTION' : 'SAME DIRECTION'}</div>
                <svg width="110" height="110" viewBox="0 0 24 24" style="transform:rotate(${DIR_ROT[shownDir]}deg);filter:drop-shadow(0 6px 20px ${color}66);">
                    <path d="M12 2.5L21 11.5H15.5V21.5H8.5V11.5H3L12 2.5Z" fill="${color}"/>
                </svg>
            `,
            buttons: DIR_LABELS,
            correctIdx
        };
    }
});
