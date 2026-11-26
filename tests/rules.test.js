const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const { loadApp } = require('./helpers');
const plain = (value) => JSON.parse(JSON.stringify(value));

test('las escalas abarcan todas las respuestas con cualquiera de sus topes y no leen el valor', () => {
  const { C } = loadApp();
  const keys = Object.keys(C.content.cifras).concat(Object.keys(C.content.estimaciones));
  const cards = [...C.estimatePool({ cats: keys }), ...Object.values(C.content.precios).flat()];
  const pairs = Object.values(C.impostorCifras).flat().map((row) =>
    [0, 3].map((start) => [row[start], row[start + 1], row[start + 2], row[6], row[7]]));
  for (const bundle of [...cards.map((card) => [card]), ...pairs]) {
    for (const random of [0, 0.5, 0.99]) {
      const scale = C.numberScale(bundle, () => random);
      bundle.forEach(([question, answer]) => assert.ok(answer >= scale.min && answer <= scale.max, question));
      const withoutAnswers = bundle.map((card) => new Proxy(card, {
        get(target, key) {
          if (key === '1') throw new Error('La barra no necesita la solución');
          return Reflect.get(target, key);
        },
      }));
      assert.deepEqual(plain(C.numberScale(withoutAnswers, () => random)), plain(scale));
    }
  }
  const tower = cards.find(([question]) => question.includes('Burj Khalifa'));
  assert.equal(C.numberScale([tower], () => 0).max, 100000);
  const neurons = cards.find(([, , unit]) => unit === 'neuronas');
  assert.equal(C.numberScale([neurons], () => 0).max, 1e12);
});

test('primeros empatados ganan salvo empate total, incluso con ceros y negativos', () => {
  const { C } = loadApp();
  for (const [points, winners] of [[[3, 3, 1], ['A', 'B']], [[0, 0, -1], ['A', 'B']], [[-1, -1, -2], ['A', 'B']], [[0, 0, 0], []], [[-1, -1, -1], []]]) {
    assert.deepEqual(plain(C.ranking(['A', 'B', 'C'], points).winners), winners);
  }
  assert.deepEqual(plain(C.ranking(['A', 'B'], [1, 2], true).winners), ['A']);
  assert.deepEqual(plain(C.ranking(['A', 'B', 'C'], [3, 5, 3]).order), [['B', 5, 1], ['A', 3, 2], ['C', 3, 2]]);
});

test('las estimaciones favorecen familias distintas, incluso al cambiar de juego', () => {
  const { C, context } = loadApp();
  const venus = ['¿Cuál es el diámetro de Venus?', 12, 'km', 0, 0];
  const marte = ['¿Cuál es el diámetro de Marte?', 7, 'km', 0, 0];
  const eiffel = ['¿Cuánto mide la Torre Eiffel?', 330, 'm', 0, 0];
  vm.runInContext('Math.random = () => 0', context);
  assert.equal(C.draw('aojo', [venus, marte, eiffel]), venus);
  vm.runInContext('Math.random = () => 0.25', context);
  assert.equal(C.draw('subasta', [marte, eiffel]), eiffel);
  assert.equal(C.draw('subasta', [marte]), marte);
});

test('resultados incompletos y cooperativos no suman; un resultado completo se suma una sola vez', () => {
  const { C } = loadApp(), ctx = { resultRecorded: false };
  C.recordOutcome(ctx, ['Ana', 'Luis'], [-1, -2], { complete: false });
  assert.equal(C.nightRows().size, 0);
  C.recordOutcome(ctx, ['Ana', 'Luis'], [-1, -2]);
  C.recordOutcome(ctx, ['Ana', 'Luis'], [-1, -2]);
  assert.equal(C.nightRows().get('ana').wins, 1);
  C.recordOutcome({ resultRecorded: false }, ['Grupo'], [10], { type: 'cooperative' });
  assert.equal(C.nightRows().size, 1);
});

test('la victoria de equipo se atribuye a sus integrantes, nunca a un nombre artificial', () => {
  const { C } = loadApp();
  const teams = C.teamsOf(['A', 'B', 'C', 'D', 'E'], { teamCount: 2 });
  C.recordOutcome({}, teams.map((t) => t.name), [-1, -2], { teams });
  assert.deepEqual(Array.from(C.nightRows().keys()).sort(), ['a', 'c', 'e']);
});

test('equipos impares tienen iguales turnos y rotan portavoces independientemente', () => {
  const { C } = loadApp();
  for (const count of [4, 5, 7, 9, 20]) {
    const players = Array.from({ length: count }, (_, i) => 'P' + i), teams = C.teamsOf(players, { teamCount: 2 });
    const turns = Array.from({ length: 12 }, (_, t) => C.teamTurn(teams, t));
    assert.equal(turns.filter((t) => t.side === 0).length, 6);
    assert.equal(turns.filter((t) => t.side === 1).length, 6);
    turns.forEach((turn) => assert.ok(teams[turn.side].indices.includes(turn.player)));
  }
  assert.equal(C.teamsOf(Array(9).fill('P'), { teamCount: 3 }).length, 3);
  assert.ok(C.teamProblem(['A', 'B', 'C', 'D'], { teamCount: 2, teamMap: [0, 0, 0, 1] }));
});

test('el azar favorece a los menos usados pero conserva opciones y excluye al ejecutante', () => {
  const { C, context } = loadApp();
  vm.runInContext('Math.random = () => 0.999999999', context);
  assert.equal(C.weightedRole([0, 0, 10]), 2, 'el papel más usado conserva una probabilidad positiva');
  let seed = 17;
  context.nextRandom = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
  vm.runInContext('Math.random = nextRandom', context);
  const tally = [0, 0, 0];
  for (let i = 0; i < 10000; i++) tally[C.weightedRole([0, 0, 5])]++;
  assert.ok(tally[0] > 4000 && tally[1] > 4000 && tally[2] > 0 && tally[2] < 100);
  for (let i = 0; i < 100; i++) assert.notEqual(C.weightedRole([1, 1, 1], 1), 1);
});

test('Apuesto promedia ambos porcentajes en vez de sumar oportunidades desiguales', () => {
  const { C } = loadApp();
  assert.deepEqual(plain(C.apuestoScore([2, 4], [3, 2], [1, 2], [3, 2])), [75, 75]);
});

test('sin supervivientes Lobos no otorga victoria al pueblo', () => {
  const { C } = loadApp();
  assert.equal(C.lobosWinner(0, 0), 'none');
  assert.equal(C.lobosWinner(2, 0), 'pueblo');
  assert.equal(C.lobosWinner(4, 2), 'lobos');
  assert.equal(C.lobosWinner(5, 2), null);
});

test('la entrada numérica admite formato español sin aceptar texto, infinito o separadores inválidos', () => {
  const { C } = loadApp();
  for (const [text, value] of [['5', 5], ['499', 499], ['1.234.567', 1234567], ['2.500,5', 2500.5], ['0,25', .25]]) assert.equal(C.parseNumber(text), value);
  for (const text of ['', 'Infinity', '1.2.3', 'abc', '1,2,3']) assert.ok(Number.isNaN(C.parseNumber(text)));
});

test('invitado aísla nombres, marcador e historial y recupera los datos anteriores al salir', () => {
  const { C, storage } = loadApp();
  C.store.set('night', { Ana: 2 });
  C.store.set('last', ['Ana']);
  C.setGuest(true);
  assert.deepEqual(plain(C.store.get('night', {})), {});
  assert.equal(C.store.get('last', null), null);
  C.nightAdd(['Luis']); C.store.set('last', ['Luis']);
  assert.equal(JSON.parse(storage.getItem('corrillo:night')).Ana, 2);
  assert.deepEqual(plain(C.store.get('last')), ['Luis']);
  C.setGuest(false);
  assert.deepEqual(plain(C.store.get('last')), ['Ana']);
  assert.equal(C.nightRows().has('luis'), false);
});

test('el historial anterior reconoce los datos que cambiaron de mazo y el reinicio es por juego', () => {
  const old = loadApp().C;
  const pair = old.factualArchive.pairs.find((item) => item[0].includes('municipios'));
  const previous = old.cardAliases.find(([before, after]) => Array.isArray(before) && before.length === 8 && JSON.stringify(after) === JSON.stringify(pair))[0];
  const { C } = loadApp({ 'corrillo:used:cifras': JSON.stringify([old.legacyId(previous)]) });
  const active = C.estimatePool({ cats: ['general', 'records'] });
  const everest = active.concat(C.factualArchive.singles).filter((item) => item[0].includes('Everest'));
  assert.equal(C.unplayed('aojo', everest), 0, 'el dato visto con otra redacción también se reconoce');
  const [bid] = C.numberDeck('subasta', { cats: ['internet'] });
  C.draw('subasta', [bid]); C.commit();
  C.forget('aojo'); C.resetDeckMemory();
  assert.equal(C.unplayed('aojo', everest), 2, 'el reinicio expreso no importa otra vez el historial anterior');
  assert.ok(C.store.get('used:facts').includes(C.factsOf(bid)[0]));

  const former = old.estimatePool({ cats: ['general'] }).find(([title]) => title.includes('Revolución francesa'));
  const restored = loadApp({ 'corrillo:used:aojo': JSON.stringify([old.cardId(former)]) }).C;
  const current = restored.impostorCifras.general.find(([title]) => title === former[0]);
  assert.equal(restored.unplayed('cifras', [current]), 0, 'Impostor evita la pareja si un lado ya se jugó en A ojo');
});

test('la exportación invitada recoge su sesión y conserva las nuevas claves al restaurar', () => {
  const { C, storage } = loadApp();
  C.store.set('last', ['NombreAnterior']); C.setGuest(true);
  C.store.set('last', ['Invitado']); C.store.set('vibration', false); C.store.set('sharedFacts', false);
  C.store.set('filters', ['materials']); C.store.set('hiddenCards', ['c00001']);
  C.store.set('groups', [{ name: 'Grupo', players: ['Invitado'] }]);
  C.store.set('feedback', [{ id: 'c00001', game: 'Juego', reason: 'Error', comment: '', date: new Date().toISOString() }]);
  const backup = C.exportData(), restored = loadApp().C;
  assert.equal(JSON.stringify(backup).includes('NombreAnterior'), false);
  restored.importData(backup);
  assert.deepEqual(plain(restored.store.get('last')), ['Invitado']);
  assert.deepEqual(plain(restored.store.get('groups')), [{ name: 'Grupo', players: ['Invitado'] }]);
  assert.equal(restored.store.get('vibration'), false);
  assert.equal(restored.store.get('feedback').length, 1);
  assert.equal(JSON.parse(storage.getItem('corrillo:last'))[0], 'NombreAnterior');
});

test('los filtros y tarjetas ocultas no se ignoran al agotar el mazo', () => {
  const { C } = loadApp();
  const safe = 'Reto inventado|0', contact = 'Abraza a alguien|0';
  C.content.apuesto.prueba = [safe, contact]; C.invalidateCatalogue();
  C.store.set('filters', ['contact']);
  assert.equal(C.draw('apuesto', [safe, contact]), safe); C.commit();
  assert.equal(C.draw('apuesto', [safe, contact]), safe);
  C.store.set('hiddenCards', [C.cardId(safe)]);
  assert.throws(() => C.draw('apuesto', [safe, contact]), C.NoCards);
});

test('reservar un mazo especial no consume cartas sin mostrar ni repite elementos', () => {
  const { C } = loadApp();
  const cards = C.selectCards('ranking', ['A', 'B', 'C', 'D'], 4);
  assert.equal(new Set(cards).size, 4);
  C.commit();
  assert.equal(C.unplayed('ranking', cards), 4);
  C.offer('ranking', cards[0]); C.commit();
  assert.equal(C.unplayed('ranking', cards), 3);
  C.store.set('hiddenCards', [C.cardId(cards[1])]);
  assert.equal(C.selectCards('ranking', cards, 4).includes(cards[1]), false);
});
