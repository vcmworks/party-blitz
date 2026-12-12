GAMES.push({
    category: 'Reflex',
    id: 'fastest_reflex',
    name: 'Neon Reflex',
    icon: '⚡',
    desc: 'Wait for a light to flash, then smash it!',
    generate() {
        const targetIdx = randInt(0, 3);
        let ready = false;
        let timerId = null;

        const bulbs = [0, 1, 2, 3].map(i => `
            <div id="reflex-bulb-${i}" class="reflex-bulb mono">${i + 1}</div>
        `).join('');

        return {
            prompt: 'Wait for the light... DO NOT tap early!',
            html: `
                <div id="reflex-msg" class="pill amber">WAIT FOR FLASH...</div>
                <div class="reflex-lights">${bulbs}</div>
            `,
            buttons: [0, 1, 2, 3].map(i => ({ main: String(i + 1), sub: 'SMASH' })),
            correctIdx: targetIdx,
            onMount(api) {
                const delay = randInt(280, 950);
                timerId = setTimeout(() => {
                    if (!api.isAlive()) return;
                    ready = true;
                    const b = document.getElementById(`reflex-bulb-${targetIdx}`);
                    if (b) b.classList.add('lit');
                    const m = document.getElementById('reflex-msg');
                    if (m) {
                        m.textContent = `SMASH #${targetIdx + 1} NOW!`;
                        m.className = 'pill emerald';
                    }
                    api.setPrompt(`LIGHT #${targetIdx + 1} LIT — SMASH IT!`);
                }, delay);
            },
            beforeJudge() {
                if (!ready) {
                    if (timerId) clearTimeout(timerId);
                    return 'early';
                }
                return 'ok';
            },
            onCleanup() {
                if (timerId) clearTimeout(timerId);
            }
        };
    }
});
