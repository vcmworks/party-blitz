GAMES.push({
    category: 'Numbers',
    id: 'quick_math',
    name: 'Quick Math',
    icon: '🧮',
    desc: 'Rapid-fire arithmetic under pressure',
    generate() {
        const mode = randInt(0, 2);
        let eq = '', ans = 0;
        if (mode === 0) {
            const a = randInt(12, 48), b = randInt(11, 39);
            eq = `${a} + ${b}`;
            ans = a + b;
        } else if (mode === 1) {
            const a = randInt(25, 78), b = randInt(9, a - 5);
            eq = `${a} − ${b}`;
            ans = a - b;
        } else {
            const a = randInt(4, 12), b = randInt(4, 12);
            eq = `${a} × ${b}`;
            ans = a * b;
        }

        const offsets = shuffle([-10, -2, -1, 1, 2, 10]).slice(0, 3);
        const opts = shuffle([ans, ...offsets.map(o => Math.max(1, ans + o))]);
        // Guarantee uniqueness
        while (new Set(opts).size < 4) {
            opts[opts.findIndex((v, i) => opts.indexOf(v) !== i)] = ans + randInt(3, 14);
        }
        const correctIdx = opts.indexOf(ans);

        return {
            prompt: 'Solve the equation',
            html: `<div class="math-eq mono">${eq} = ?</div>`,
            buttons: opts.map(n => ({ main: String(n), sub: 'ANSWER' })),
            correctIdx
        };
    }
});
