GAMES.push({
    category: 'Words',
    id: 'word_fill',
    name: 'Word Fill',
    icon: '🔤',
    desc: 'Pick the missing letter to complete the word',
    generate() {
        const bank = [
            ['F', 'I', 'R', 'E'], ['G', 'A', 'M', 'E'], ['S', 'T', 'A', 'R'], ['B', 'O', 'A', 'T'],
            ['W', 'O', 'L', 'F'], ['C', 'A', 'K', 'E'], ['M', 'O', 'O', 'N'], ['T', 'R', 'E', 'E'],
            ['S', 'H', 'I', 'P'], ['K', 'I', 'N', 'G'], ['R', 'I', 'N', 'G'], ['D', 'U', 'C', 'K'],
            ['B', 'I', 'R', 'D'], ['F', 'I', 'S', 'H'], ['S', 'N', 'O', 'W'], ['L', 'I', 'O', 'N'],
            ['B', 'E', 'A', 'R'], ['W', 'I', 'N', 'D'], ['G', 'O', 'L', 'D'], ['J', 'U', 'M', 'P']
        ];
        const word = pick(bank);
        const missPos = pick([1, 2]);
        const correctLetter = word[missPos];
        const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').filter(l => l !== correctLetter);
        const opts = shuffle([correctLetter, ...shuffle(alphabet).slice(0, 3)]);

        const tiles = word.map((ch, idx) => `
            <div class="letter-tile ${idx === missPos ? 'blank' : ''}">${idx === missPos ? '_' : ch}</div>
        `).join('');

        return {
            prompt: 'Tap the letter that completes the word',
            html: `<div class="word-tiles">${tiles}</div>`,
            buttons: opts.map(l => ({ main: l, sub: 'LETTER' })),
            correctIdx: opts.indexOf(correctLetter)
        };
    }
});
