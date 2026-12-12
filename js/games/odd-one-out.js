GAMES.push({
    category: 'Puzzle',
    id: 'odd_one_out',
    name: 'Odd One Out',
    icon: '🔍',
    desc: 'Spot which quadrant hides the different icon',
    generate() {
        const shapes = [
            {
                base: `<circle cx="12" cy="12" r="8" fill="none" stroke="#38bdf8" stroke-width="3"/><circle cx="12" cy="12" r="2.5" fill="#38bdf8"/>`,
                odd: `<circle cx="12" cy="12" r="8" fill="none" stroke="#38bdf8" stroke-width="3"/>`
            },
            {
                base: `<polygon points="12,3 21,19 3,19" fill="#a855f7"/>`,
                odd: `<polygon points="12,21 21,5 3,5" fill="#a855f7"/>`
            },
            {
                base: `<rect x="5" y="5" width="14" height="14" rx="3" fill="#22c55e"/>`,
                odd: `<rect x="5" y="5" width="14" height="14" rx="7" fill="#22c55e"/>`
            },
            {
                base: `<path d="M12 3l2.6 5.5 6 .8-4.3 4.2 1 6-5.3-2.8-5.3 2.8 1-6L3.4 9.3l6-.8z" fill="#f59e0b"/>`,
                odd: `<path d="M12 3l2.6 5.5 6 .8-4.3 4.2 1 6-5.3-2.8-5.3 2.8 1-6L3.4 9.3l6-.8z" fill="none" stroke="#f59e0b" stroke-width="2.2"/>`
            }
        ];
        const chosen = pick(shapes);
        const oddR = randInt(0, 3);
        const oddC = randInt(0, 3);
        // Quadrants: 0=Top-Left, 1=Top-Right, 2=Bot-Left, 3=Bot-Right
        const quadIdx = (oddR >= 2 ? 2 : 0) + (oddC >= 2 ? 1 : 0);

        let cells = '';
        for (let r = 0; r < 4; r++) {
            for (let c = 0; c < 4; c++) {
                const isOdd = r === oddR && c === oddC;
                cells += `<div ${isOdd ? 'id="odd-target-cell"' : ''} class="odd-cell">
                    <svg width="30" height="30" viewBox="0 0 24 24">${isOdd ? chosen.odd : chosen.base}</svg>
                </div>`;
            }
        }

        return {
            prompt: 'Which quadrant has the ODD symbol?',
            html: `<div class="odd-grid">${cells}</div>`,
            buttons: [
                { main: '↖', sub: 'TOP-LEFT' },
                { main: '↗', sub: 'TOP-RIGHT' },
                { main: '↙', sub: 'BOT-LEFT' },
                { main: '↘', sub: 'BOT-RIGHT' }
            ],
            correctIdx: quadIdx,
            onMiss() {
                const el = document.getElementById('odd-target-cell');
                if (el) el.classList.add('reveal-miss');
                return 250;
            }
        };
    }
});
