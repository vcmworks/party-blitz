GAMES.push({
    category: 'Reflex',
    id: 'vector_focus',
    name: 'Vector Focus',
    icon: '🎯',
    desc: 'Find the unhighlighted center arrow',
    generate(ctx) {
        const solved = ctx.solved;
        const rows = solved < 16 ? 3 : 5;
        const cols = solved < 6 ? 3 : 5;
        const cR = Math.floor(rows / 2);
        const cC = Math.floor(cols / 2);
        const targetIdx = randInt(0, 3);
        const targetDir = DIR_ORDER[targetIdx];
        const wrongDirs = DIR_ORDER.filter(d => d !== targetDir);
        const unified = Math.random() < 0.45;
        const unifiedDir = pick(wrongDirs);
        const color = pick(['#38bdf8', '#f43f5e', '#f59e0b', '#a855f7', '#22c55e', '#e2e8f0']);
        const px = cols === 5 ? 36 : 48;
        const gap = cols === 5 ? 14 : 22;

        let cellsHtml = '';
        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                const isCenter = r === cR && c === cC;
                const dir = isCenter ? targetDir : (unified ? unifiedDir : (Math.random() < 0.8 ? pick(wrongDirs) : pick(DIR_ORDER)));
                const idAttr = isCenter ? 'id="vf-center-cell"' : '';
                cellsHtml += `<div ${idAttr} class="arrow-cell" style="width:${px}px;height:${px}px;">
                    <svg width="${px}" height="${px}" viewBox="0 0 24 24" style="transform:rotate(${DIR_ROT[dir]}deg);">
                        <path d="M12 2.5L21 11.5H15.5V21.5H8.5V11.5H3L12 2.5Z" fill="${color}"/>
                    </svg>
                </div>`;
            }
        }

        return {
            prompt: 'Tap direction of the CENTER arrow',
            html: `<div class="arrow-grid" style="grid-template-columns:repeat(${cols},${px}px);gap:${gap}px;">${cellsHtml}</div>`,
            buttons: DIR_LABELS,
            correctIdx: targetIdx,
            onMiss() {
                const el = document.getElementById('vf-center-cell');
                if (el) el.classList.add('reveal-miss');
                return 250;
            }
        };
    }
});
