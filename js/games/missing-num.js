GAMES.push({
    category: 'Numbers',
    id: 'missing_num',
    name: 'Sequence Gap',
    icon: '🔢',
    desc: 'Complete the 4-number pattern',
    generate() {
        const isMult = Math.random() < 0.35;
        let seq = [];
        if (isMult) {
            const start = randInt(2, 5);
            const factor = randInt(2, 3);
            seq = [start, start * factor, start * factor * factor, start * factor * factor * factor];
        } else {
            const step = randInt(3, 12) * (Math.random() < 0.25 ? -1 : 1);
            const start = step < 0 ? randInt(40, 75) : randInt(2, 30);
            seq = [start, start + step, start + step * 2, start + step * 3];
        }

        const gapIdx = randInt(1, 3);
        const ans = seq[gapIdx];
        const tiles = seq.map((n, i) => `
            <div class="seq-tile mono ${i === gapIdx ? 'mystery' : ''}">${i === gapIdx ? '?' : n}</div>
        `).join('');

        const opts = shuffle([
            ans,
            ans + randInt(1, 4),
            Math.max(1, ans - randInt(1, 4)),
            ans + randInt(5, 9)
        ]);
        while (new Set(opts).size < 4) {
            opts[opts.findIndex((v, i) => opts.indexOf(v) !== i)] = ans + randInt(10, 18);
        }

        return {
            prompt: 'Find the missing number in the sequence',
            html: `<div class="seq-row">${tiles}</div>`,
            buttons: opts.map(n => ({ main: String(n), sub: 'FILL ?' })),
            correctIdx: opts.indexOf(ans)
        };
    }
});
