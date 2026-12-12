GAMES.push({
    category: 'Numbers',
    id: 'min_max',
    name: 'High or Low',
    icon: '📈',
    desc: 'Pick the HIGHEST or LOWEST number box',
    generate() {
        const findHigh = Math.random() < 0.5;
        const nums = new Set();
        while (nums.size < 4) nums.add(randInt(11, 99));
        const arr = Array.from(nums);
        const targetVal = findHigh ? Math.max(...arr) : Math.min(...arr);
        const correctIdx = arr.indexOf(targetVal);
        const tags = ['A', 'B', 'C', 'D'];

        const boxes = arr.map((n, i) => `
            <div class="num-box">
                <div class="num-box-tag">${tags[i]}</div>
                <div class="num-box-val mono">${n}</div>
            </div>
        `).join('');

        return {
            prompt: findHigh ? 'Tap the HIGHEST number!' : 'Tap the LOWEST number!',
            html: `
                <div class="pill ${findHigh ? 'emerald' : 'amber'}" style="font-size:0.82rem;padding:5px 14px;">
                    ${findHigh ? '▲ FIND HIGHEST' : '▼ FIND LOWEST'}
                </div>
                <div class="num-4-grid">${boxes}</div>
            `,
            buttons: arr.map((n, i) => ({ main: tags[i], sub: String(n) })),
            correctIdx
        };
    }
});
