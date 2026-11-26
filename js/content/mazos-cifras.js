/* Reparto editorial estable. Las preguntas sin una reserva explícita quedan en A ojo. */
(function (C) {
  'use strict';
  const pairIds = new Set([
    // Cultura general
    'c00650', 'c00651', 'c00652', 'c00653', 'c00654', 'c00656', 'c00661', 'c00663', 'c00665', 'c03606', 'c03607',
    // Ciencia y cuerpo
    'c00670', 'c00673', 'c00675', 'c00677', 'c00680', 'c00681', 'c00682', 'c00685', 'c03551', 'c03610',
    // Récords y extremos
    'c00694', 'c03614', 'c03615', 'c03616',
    // Vida cotidiana
    'c00704', 'c00705', 'c00708', 'c00709', 'c03618', 'c03620',
  ]);
  const bids = new Set([
    // Internet y redes
    'c02068', 'c02070', 'c02071', 'c02072', 'c02081',
    // Series, fiesta y uni
    'c02088', 'c02089', 'c02091', 'c02092', 'c02097', 'c02098',
    // Cultura general
    'c03046', 'c03047', 'c03056', 'c03057', 'c02108', 'c02109', 'c03048', 'c03044',
    // Récords y extremos
    'c03121', 'c03124', 'c02110', 'c02112', 'c02114', 'c03127', 'c03131', 'c03123', 'c03541', 'c03567',
    // Ciencia y cuerpo
    'c03070', 'c03071', 'c03073', 'c03076', 'c03077', 'c03081', 'c03085', 'c03100', 'c03101', 'c02121',
    // Vida cotidiana
    'c03135', 'c03140', 'c03143',
  ]);

  const previous = C.impostorCifras;
  C.factualArchive.pairs.push(...Object.values(previous).flat());
  C.impostorCifras = Object.fromEntries(Object.entries(previous).map(([category, cards]) => [category, cards.filter((card) => pairIds.has(C.cardId(card)))]));
  const categories = C.unique(Object.keys(C.content.cifras).concat(Object.keys(C.content.estimaciones)));
  const questions = C.estimatePool({ cats: categories });
  const byId = new Map(questions.map((item) => [C.cardId(item), item]));
  const ocean = byId.get('c03108'), canyon = byId.get('c03129');
  C.impostorCifras.records.push([...ocean.slice(0, 3), ...canyon.slice(0, 3), 0, 0]);

  const owners = C.numberDeckOwners = new Map();
  for (const fact of Object.values(C.impostorCifras).flat().flatMap(C.factsOf)) owners.set(fact, 'cifras');
  for (const item of questions.filter((card) => bids.has(C.cardId(card)))) {
    const [fact] = C.factsOf(item);
    if (owners.has(fact)) throw new Error('Dato reservado en dos mazos de cifras: ' + item[0]);
    owners.set(fact, 'subasta');
  }

  const existingFacts = new Set(questions.flatMap(C.factsOf));
  const newFacts = C.newNumberFacts = new Set();
  const addQuestion = (game, bank, [title, value, unit, url, asof, precision]) => {
    const item = [title, value, unit];
    const [fact] = C.factsOf(item);
    if (existingFacts.has(fact) || newFacts.has(fact)) throw new Error('Dato repetido en la ampliación de cifras: ' + title);
    newFacts.add(fact);
    owners.set(fact, game);
    C.sources.push({ bank, question: title, urls: [url], checked: '2026-11-26', asof, precision });
    return item;
  };
  for (const game of ['aojo', 'subasta']) {
    for (const [category, rows] of Object.entries(C.numberExpansion[game])) {
      const bank = 'estimaciones';
      const deck = (C.content[bank][category] ||= []);
      for (const row of rows) deck.push([...addQuestion(game, bank, row), row[6] ?? 0, row[7] ?? 0]);
    }
  }
  for (const [category, rows] of Object.entries(C.numberExpansion.cifras)) {
    for (const [first, second, min = 0, max = 0] of rows) {
      const bank = 'cifras';
      const pair = [...addQuestion('cifras', bank, first), ...addQuestion('cifras', bank, second), min, max];
      C.content[bank][category].push(pair);
      C.impostorCifras[category].push(pair);
    }
  }
  C.numberDeck = (game, settings) => C.estimatePool(settings).filter((item) => {
    const [fact] = C.factsOf(item);
    return (owners.get(fact) || 'aojo') === game && (game !== 'subasta' || item[2] || item[3] < 500);
  });
})(Corrillo);
