GAMES.push({
    category: 'Words',
    id: 'category_blitz',
    name: 'Category Blitz',
    icon: '🌍',
    desc: 'Match the word to its true category',
    generate() {
        const cats = [
            { name: 'CITY', items: ['TOKYO', 'PARIS', 'CAIRO', 'BERLIN', 'LIMA', 'SEOUL', 'ROME', 'OSLO'] },
            { name: 'PLANET', items: ['MARS', 'VENUS', 'SATURN', 'JUPITER', 'NEPTUNE', 'URANUS', 'MERCURY'] },
            { name: 'ANIMAL', items: ['SHARK', 'TIGER', 'FALCON', 'PANDA', 'COBRA', 'ZEBRA', 'OTTER'] },
            { name: 'INSTRUMENT', items: ['PIANO', 'VIOLIN', 'TRUMPET', 'GUITAR', 'DRUMS', 'FLUTE', 'HARP'] }
        ];
        const catIdx = randInt(0, 3);
        const word = pick(cats[catIdx].items);

        return {
            prompt: 'Pick the matching category',
            html: `<div class="cat-word">${word}</div>`,
            buttons: cats.map(c => ({ main: c.name, sub: 'GROUP' })),
            correctIdx: catIdx
        };
    }
});
