GAMES.push({
    category: 'Puzzle',
    id: 'majority_vote',
    name: 'Majority Vote',
    icon: '📊',
    desc: 'Which shape appears the MOST times?',
    generate() {
        const items = [
            { sym: '★', name: 'STAR', color: '#f59e0b' },
            { sym: '●', name: 'CIRCLE', color: '#38bdf8' },
            { sym: '▲', name: 'TRIANGLE', color: '#22c55e' },
            { sym: '■', name: 'SQUARE', color: '#f43f5e' }
        ];
        const winnerIdx = randInt(0, 3);
        const counts = [3, 3, 3, 3];
        counts[winnerIdx] = 6;
        for (let i = 0; i < 4; i++) {
            if (i !== winnerIdx) counts[i] = randInt(2, 4);
        }
        const pool = [];
        counts.forEach((cnt, idx) => {
            for (let k = 0; k < cnt; k++) pool.push(items[idx]);
        });
        const mixed = shuffle(pool);
        const htmlItems = mixed.map(it => `<div class="maj-item" style="color:${it.color};">${it.sym}</div>`).join('');

        return {
            prompt: 'Tap the shape that appears MOST',
            html: `<div class="majority-box">${htmlItems}</div>`,
            buttons: items.map(it => ({ main: `<span style="color:${it.color};font-size:1.35rem;">${it.sym}</span>`, sub: it.name })),
            correctIdx: winnerIdx
        };
    }
});
