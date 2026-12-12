GAMES.push({
    category: 'Puzzle',
    id: 'shape_rotation',
    name: 'Shape Spin',
    icon: '🧩',
    desc: 'Find the true rotation (not mirrored!)',
    generate() {
        // Asymmetric L/F/Z polyominoes
        const polys = [
            'M7 4h5v11h5v5H7V4z', // L-shape
            'M6 4h12v4h-7v3h5v4h-5v5H6V4z', // F-shape
            'M5 5h9v5h5v9h-9v-5H5V5z' // Asymmetric Z
        ];
        const path = pick(polys);
        const tags = ['A', 'B', 'C', 'D'];
        const correctIdx = randInt(0, 3);
        const rots = shuffle([90, 180, 270]);

        const cards = tags.map((tag, i) => {
            const isMatch = i === correctIdx;
            const deg = isMatch ? rots[0] : pick([0, 90, 180, 270]);
            const mirror = isMatch ? '' : 'scale(-1, 1)';
            return `
                <div class="rot-card">
                    <span>${tag}</span>
                    <svg width="48" height="48" viewBox="0 0 24 24">
                        <g transform="translate(12,12) ${mirror} rotate(${deg}) translate(-12,-12)">
                            <path d="${path}" fill="#38bdf8"/>
                        </g>
                    </svg>
                </div>
            `;
        }).join('');

        return {
            prompt: 'Which candidate is a TRUE ROTATION (not flipped)?',
            html: `
                <div style="display:flex;align-items:center;gap:10px;">
                    <span class="pill">TARGET</span>
                    <svg width="54" height="54" viewBox="0 0 24 24" style="background:var(--bg-card);border:2px solid var(--neon-cyan);border-radius:12px;padding:4px;">
                        <path d="${path}" fill="#f59e0b"/>
                    </svg>
                </div>
                <div class="rot-candidates">${cards}</div>
            `,
            buttons: tags.map(t => ({ main: t, sub: 'MATCH' })),
            correctIdx
        };
    }
});
