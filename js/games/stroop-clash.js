GAMES.push({
    category: 'Reflex',
    id: 'stroop_clash',
    name: 'Stroop Clash',
    icon: '🎨',
    desc: 'Tap the INK color, ignore the word',
    generate() {
        const palette = [
            { name: 'RED', hex: '#f43f5e', tone: 'tone-red' },
            { name: 'BLUE', hex: '#38bdf8', tone: 'tone-blue' },
            { name: 'GREEN', hex: '#22c55e', tone: 'tone-green' },
            { name: 'YELLOW', hex: '#f59e0b', tone: 'tone-yellow' }
        ];
        const inkIdx = randInt(0, 3);
        let wordIdx = randInt(0, 3);
        if (wordIdx === inkIdx) wordIdx = (inkIdx + 1) % 4;

        return {
            prompt: 'Pick the INK COLOR (ignore the word!)',
            html: `<div class="stroop-word" style="color:${palette[inkIdx].hex};">${palette[wordIdx].name}</div>`,
            buttons: palette.map(p => ({ main: p.name, sub: 'INK', tone: p.tone })),
            correctIdx: inkIdx
        };
    }
});
