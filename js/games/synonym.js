(() => {
    const list = "happy:glad,big:large,fast:quick,smart:clever,begin:start,angry:furious,calm:peaceful,rich:wealthy,shy:timid,odd:strange,brave:bold,tired:weary,buy:purchase,help:assist,huge:enormous".split(',').map(x => x.split(':'));
    add('w_Synonym', 'Synonym Sprint', '🤝', 'Match words with the same meaning', () => {
        const [a, ...b] = shuffle(list.slice()).slice(0, 4);
        return q('Pick the synonym', a[0].toUpperCase(), a[1], b.map(x => x[1]), 'WORD');
    });
})();
