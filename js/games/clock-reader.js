GAMES.push({
    category: 'Numbers',
    id: 'clock_reader',
    name: 'Clock Reader',
    icon: '🕒',
    desc: 'Read the analog clock hands accurately',
    generate() {
        const hr = randInt(1, 12);
        const mins = pick([0, 15, 20, 30, 40, 45]);
        const fmt = (h, m) => `${h}:${m === 0 ? '00' : m}`;
        const ans = fmt(hr, mins);

        const minDeg = mins * 6;
        const hrDeg = ((hr % 12) + mins / 60) * 30;

        let ticks = '';
        for (let i = 0; i < 12; i++) {
            const deg = i * 30;
            const major = i % 3 === 0;
            ticks += `<line x1="60" y1="${major ? 8 : 10}" x2="60" y2="${major ? 16 : 14}" stroke="${major ? '#f8fafc' : '#64748b'}" stroke-width="${major ? 2.5 : 1.5}" transform="rotate(${deg} 60 60)"/>`;
        }

        const clockSvg = `
            <svg width="146" height="146" viewBox="0 0 120 120">
                <circle cx="60" cy="60" r="55" fill="#0f172a" stroke="#38bdf8" stroke-width="3"/>
                ${ticks}
                <line x1="60" y1="60" x2="60" y2="30" stroke="#f8fafc" stroke-width="4.5" stroke-linecap="round" transform="rotate(${hrDeg} 60 60)"/>
                <line x1="60" y1="60" x2="60" y2="18" stroke="#38bdf8" stroke-width="3" stroke-linecap="round" transform="rotate(${minDeg} 60 60)"/>
                <circle cx="60" cy="60" r="4.5" fill="#f59e0b"/>
            </svg>
        `;

        const distractors = new Set([ans]);
        while (distractors.size < 4) {
            const dH = randInt(1, 12);
            const dM = pick([0, 15, 20, 30, 40, 45]);
            distractors.add(fmt(dH, dM));
        }
        const opts = shuffle(Array.from(distractors));

        return {
            prompt: 'What time is shown on the clock?',
            html: clockSvg,
            buttons: opts.map(t => ({ main: t, sub: 'TIME' })),
            correctIdx: opts.indexOf(ans)
        };
    }
});
