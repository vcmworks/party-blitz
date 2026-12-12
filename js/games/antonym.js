(() => {
    const list = "hot:cold,early:late,empty:full,ancient:modern,accept:refuse,bright:dim,rough:smooth,wide:narrow,arrive:depart,victory:defeat,expand:shrink,generous:stingy,noisy:quiet,sharp:blunt,rise:fall".split(',').map(x => x.split(':'));
    add('w_Antonym', 'Antonym Sprint', '↔️', 'Match opposite words', () => {
        const [a, ...b] = shuffle(list.slice()).slice(0, 4);
        return q('Pick the antonym', a[0].toUpperCase(), a[1], b.map(x => x[1]), 'WORD');
    });
})();
