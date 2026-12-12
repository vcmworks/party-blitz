GAMES.push({
    category: 'Memory',
    id: 'simon_flash',
    name: 'Simon Flash',
    icon: '💡',
    desc: 'Memorize the 3-pad flash sequence & repeat!',
    generate(ctx) {
        const len = ctx.solved >= 10 ? 4 : 3;
        const seq = Array.from({ length: len }, () => randInt(0, 3));
        const colors = [
            { name: 'RED', tone: 'tone-red' },
            { name: 'BLUE', tone: 'tone-blue' },
            { name: 'GREEN', tone: 'tone-green' },
            { name: 'YELLOW', tone: 'tone-yellow' }
        ];
        let step = 0;

        return {
            prompt: `Watch the ${len}-step flash sequence...`,
            html: `<div id="simon-status" class="pill violet" style="font-size:0.9rem;padding:8px 18px;">👀 WATCH CAREFULLY (${len} FLASHES)</div>`,
            buttons: colors.map((c, i) => ({ main: String(i + 1), sub: c.name, tone: c.tone })),
            multiStep: true,
            onMount(api) {
                api.setLocked(true);
                seq.forEach((padIdx, order) => {
                    setTimeout(() => {
                        if (!api.isAlive()) return;
                        const btn = document.getElementById(`pad-${padIdx}`);
                        if (btn) btn.classList.add(`simon-lit-${padIdx}`);
                        sfx.simonNote(padIdx);
                        setTimeout(() => {
                            if (btn) btn.classList.remove(`simon-lit-${padIdx}`);
                        }, 230);
                    }, 220 + order * 360);
                });

                setTimeout(() => {
                    if (!api.isAlive()) return;
                    const st = document.getElementById('simon-status');
                    if (st) {
                        st.textContent = `YOUR TURN! (0 / ${len})`;
                        st.className = 'pill emerald';
                    }
                    api.setPrompt(`Repeat the ${len}-step sequence!`);
                    api.setLocked(false);
                }, 240 + len * 360);
            },
            onStep(idx, api) {
                sfx.simonNote(idx);
                if (idx !== seq[step]) {
                    return 'miss';
                }
                step++;
                const st = document.getElementById('simon-status');
                if (st) st.textContent = `YOUR TURN! (${step} / ${len})`;
                if (step >= seq.length) {
                    return 'complete';
                }
                return 'continue';
            }
        };
    }
});
