GAMES.push({
    category: 'Numbers',
    id: 'count_dots',
    name: 'Dot Counter',
    icon: '🔵',
    desc: 'Count the glowing dots as fast as possible',
    generate() {
        const total = randInt(6, 13);
        const pts = [];
        let guard = 0;
        while (pts.length < total && guard < 400) {
            guard++;
            const x = randInt(14, 86);
            const y = randInt(16, 84);
            if (pts.every(p => Math.hypot(p.x - x, p.y - y) > 15)) {
                pts.push({ x, y });
            }
        }
        const actual = pts.length;
        const dotsHtml = pts.map(p => `<div class="dot-pip" style="left:${p.x}%;top:${p.y}%;"></div>`).join('');

        const base = Math.max(4, actual - randInt(0, 2));
        const opts = shuffle([base, base + 1, base + 2, base + 3]);

        return {
            prompt: 'How many dots are inside the box?',
            html: `<div class="dots-arena">${dotsHtml}</div>`,
            buttons: opts.map(n => ({ main: String(n), sub: 'DOTS' })),
            correctIdx: opts.indexOf(actual)
        };
    }
});
