GAMES.push({
    category: 'Memory',
    id: 'grid_memory',
    name: 'Grid Memory',
    icon: '🧠',
    desc: 'Remember lit tiles, then pick A, B, C, or D!',
    generate() {
        const allIndices = shuffle([...Array(16).keys()]);
        const litSet = new Set(allIndices.slice(0, 4));
        const trueChoiceCell = allIndices[0]; // guaranteed lit
        const decoyCells = allIndices.slice(4, 7); // guaranteed unlit
        const candidates = shuffle([trueChoiceCell, ...decoyCells]);
        const correctIdx = candidates.indexOf(trueChoiceCell);
        const tags = ['A', 'B', 'C', 'D'];
        let revealTimer = null;

        let cells = '';
        for (let i = 0; i < 16; i++) {
            cells += `<div id="mem-cell-${i}" class="mem-cell ${litSet.has(i) ? 'lit' : ''}"></div>`;
        }

        return {
            prompt: 'Memorize the glowing blue tiles...',
            html: `
                <div id="mem-banner" class="pill">MEMORIZE THE GLOWING TILES</div>
                <div class="mem-grid">${cells}</div>
            `,
            buttons: tags.map(t => ({ main: t, sub: 'WAS LIT' })),
            correctIdx,
            onMount(api) {
                api.setLocked(true);
                revealTimer = setTimeout(() => {
                    if (!api.isAlive()) return;
                    for (let i = 0; i < 16; i++) {
                        const el = document.getElementById(`mem-cell-${i}`);
                        if (!el) continue;
                        el.classList.remove('lit');
                        const cIdx = candidates.indexOf(i);
                        if (cIdx !== -1) {
                            el.classList.add('choice');
                            el.textContent = tags[cIdx];
                        }
                    }
                    const b = document.getElementById('mem-banner');
                    if (b) {
                        b.textContent = 'WHICH LETTER WAS LIT?';
                        b.className = 'pill amber';
                    }
                    api.setPrompt('Which tile (A, B, C, or D) was glowing?');
                    api.setLocked(false);
                }, 850);
            },
            onCleanup() {
                if (revealTimer) clearTimeout(revealTimer);
            }
        };
    }
});
