const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const crypto = require('node:crypto');
const { loadApp, ROOT } = require('./helpers');

test('todos los bancos conservan su formato y no tienen duplicados dentro de una categoría', () => {
  const { C } = loadApp();
  const fields = { impostor: 2, impostorPares: 2, mentiroso: 2, prefieres: 2, invento: 3, apuesto: 2, prohibidas: 2, conocemos: 3, onda: 2 };
  for (const [bank, value] of Object.entries(C.content)) {
    if (bank === 'creditos') continue;
    const categories = bank === 'verdadreto' ? Object.entries(value).flatMap(([kind, cats]) => Object.entries(cats).map(([cat, items]) => [kind + ':' + cat, items])) : Array.isArray(value) ? [['pares', value]] : Object.entries(value);
    for (const [cat, items] of categories) {
      assert.ok(Array.isArray(items), bank + ':' + cat);
      assert.equal(new Set(items.map((it) => JSON.stringify(it))).size, items.length, 'Duplicados en ' + bank + ':' + cat);
      for (const it of items) {
        if (['cifras', 'estimaciones', 'precios'].includes(bank)) {
          assert.equal(it.length, bank === 'cifras' ? 8 : bank === 'estimaciones' ? 5 : it[7] ? 8 : 7);
          assert.equal(typeof it[0], 'string'); assert.ok(Number.isFinite(it[1]) && it[1] >= 0 && it[1] <= 1e12);
          if (bank === 'cifras') { assert.equal(typeof it[3], 'string'); assert.ok(Number.isFinite(it[4]) && it[4] >= 0 && it[4] <= 1e12); }
          if (bank === 'precios' && it[7]) assert.ok(fs.existsSync(path.join(ROOT, it[7])), it[7]);
        } else {
          assert.equal(typeof it, 'string'); assert.ok(it.trim().length > 0);
          if (fields[bank]) { assert.equal(it.split('|').length, fields[bank], it); assert.ok(it.split('|').every((s) => s.trim()), it); }
          if (bank === 'invento') assert.match(it, /^[VF]\|/);
          if (bank === 'prohibidas') assert.equal(it.split('|')[1].split(',').length, 5, it);
          if (bank === 'apuesto') assert.ok(Number.isFinite(Number(it.split('|')[1])) && Number(it.split('|')[1]) >= 0, it);
        }
      }
    }
  }
});

test('todos los datos factuales tienen referencia, fecha, contexto y precisión', () => {
  const { C } = loadApp();
  const size = (bank) => Object.values(C.content[bank]).flat().length;
  assert.equal(size('cifras'), 70);
  assert.equal(size('estimaciones'), 122);
  assert.equal(size('invento'), 94);
  assert.equal(size('quienlodijo'), 86);
  assert.equal(size('castigos'), 66);
  assert.equal(C.sources.length, 454);
  for (const bank of ['cifras', 'estimaciones', 'precios', 'invento']) {
    for (const item of Object.values(C.content[bank]).flat()) {
      const questions = bank === 'cifras' ? [item[0], item[3]] : bank === 'invento' ? [item.split('|')[1]] : [item[0]];
      questions.forEach((question) => assert.equal(C.sources.filter((source) => source.bank === bank && source.question === question).length, 1, question));
    }
  }
  for (const items of Object.values(C.content.invento)) {
    const truth = items.filter((item) => item.startsWith('V|')).length / items.length;
    assert.ok(truth >= .45 && truth <= .55, 'V/F equilibrado: ' + truth);
  }
  for (const source of C.sources) {
    const questions = Object.values(C.content[source.bank]).flat().flatMap((it) => source.bank === 'cifras' ? [it[0], it[3]] : source.bank === 'invento' ? [it.split('|')[1]] : [it[0]]);
    assert.ok(questions.includes(source.question), source.question);
    assert.match(source.checked, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(source.urls.length);
    assert.ok(source.asof && source.precision, source.question);
    source.urls.forEach((url) => assert.equal(new URL(url).protocol, 'https:'));
  }
});

test('el catálogo cubre los 28 juegos y todas las categorías seleccionables contienen datos', () => {
  const { C } = loadApp();
  assert.equal(C.games.filter((g) => !g.hidden).length, 28);
  for (const g of C.games) {
    if (!g.hidden) assert.ok(C.catalog[g.id], g.id);
    if (g.id === 'fiesta' || !g.cats) continue;
    for (const cat of g.cats) {
      const decks = C.decks(g, { ...C.loadCfg(g).s, cats: [cat.id] });
      assert.ok(decks.some((d) => d.pool.length), g.id + ':' + cat.id);
    }
  }
});

test('Precio justo ofrece los seis formatos revisados con identificadores estables', () => {
  const { C } = loadApp();
  const game = C.games.find(({ id }) => id === 'precio');
  const cards = C.decks(game, C.loadCfg(game).s)[0].pool;
  assert.equal(cards.length, 98);
  assert.ok(cards.every(([title]) => !title.includes('1 centavo magenta')));
  const counts = { cestas: 7, planes: 8, reparaciones: 2, diferencias: 4, proyectos: 1, 'de-epoca': 7 };
  assert.equal(C.priceCategories.length, Object.keys(counts).length);
  for (const { id } of C.priceCategories) {
    const deck = C.decks(game, { ...C.loadCfg(game).s, cats: [id] })[0].pool;
    assert.equal(deck.length, counts[id]);
    for (const item of deck) {
      assert.match(C.cardId(item), /^c\d+$/);
      assert.ok(item[2] && item[6] && C.priceMeta[item[0]]?.family);
      const caps = [0, 0.5, 0.99].map((draw) => C.numberScale([item], () => draw).max);
      assert.equal(new Set(caps).size, 3);
      assert.ok(caps.every((cap) => cap >= item[1] && cap < 1e12));
    }
  }
  const airport = C.content.precios.planes.find(([title]) => title.includes('metro al aeropuerto'));
  assert.equal(C.cardId(airport), 'c03646');
  const newspaper = C.content.precios['de-epoca'].find(([title]) => title.includes('The World'));
  assert.equal(newspaper[2], 'centavos de dólar');
  assert.equal(C.numberScale([newspaper], () => 0).max, 10000);
});

test('la curación conserva mitades aprobadas, depura El Espía e ilustra las nuevas estimaciones', () => {
  const { C } = loadApp();
  const game = C.games.find((item) => item.id === 'aojo');
  const [{ pool: deck }] = C.decks(game, { cats: game.cats.map(({ id }) => id) });
  const titles = deck.map(([title]) => title);
  for (const title of [/hermanos Wright/, /Moscú–Vladivostok/, /Mulhacén/, /GSM/, /Vine/, /plátano crudo/, /paracaidista/, /latidos.*treinta|late un corazón en treinta/, /azulejos recubren/, /se estableció el curso del Colorado/]) {
    assert.ok(!titles.some((question) => title.test(question)), String(title));
  }
  for (const title of [/El cantor de jazz/, /mide el Nilo/, /altura tiene el Teide/, /Nutella/, /Avlo/, /Oceanogràfic/]) {
    assert.ok(titles.some((question) => title.test(question)), String(title));
  }
  assert.equal(titles.filter((title) => title.includes('Everest')).length, 1);
  const statues = C.estimatePool({ cats: game.cats.map(({ id }) => id) }).filter(([title]) => title.includes('Estatua de la Libertad'));
  assert.equal(statues.length, 2);
  assert.equal(titles.filter((title) => title.includes('Estatua de la Libertad')).length, 1);
  const places = Object.values(C.content.espia).flat();
  for (const item of ['Aula magna', 'Reprografía', 'Sala de estudio 24 horas', 'Mercado de abastos', 'Romería']) assert.ok(!places.includes(item), item);
  assert.ok(Object.values(C.content.impostor).flat().some((item) => item.startsWith('Mercado de abastos|')));
  const auction = C.games.find(({ id }) => id === 'subasta');
  const [{ pool: auctionDeck }] = C.decks(auction, { cats: auction.cats.map(({ id }) => id) });
  const illustrated = new Set([...deck, ...auctionDeck].map(([title]) => title));
  for (const [title, [file, alt]] of Object.entries(C.estimatePhotos)) {
    assert.ok(illustrated.has(title), title);
    assert.ok(alt.trim() && fs.existsSync(path.join(ROOT, file)), file);
    assert.ok(C.content.creditos.some(([source]) => source === file), file);
  }
});

test('las parejas de Impostor conservan datos verificables e identificadores estables', () => {
  const { C } = loadApp();
  const game = C.games.find((item) => item.id === 'cifras');
  const settings = C.loadCfg(game).s;
  const [deck] = C.decks(game, settings);
  const pairs = deck.pool, original = Object.values(C.content.cifras).flat();
  const allTopics = C.unique(Object.keys(C.content.cifras).concat(Object.keys(C.content.estimaciones)));
  const estimates = new Map(C.estimatePool({ cats: allTopics }).map((item) => [item[0], item]));
  const titles = new Set();
  for (const pair of pairs) {
    assert.notEqual(pair[1], pair[4]);
    assert.match(C.cardId(pair), /^c\d+$/);
    for (const offset of [0, 3]) {
      const title = pair[offset];
      assert.ok(!titles.has(title), title);
      titles.add(title);
      assert.deepEqual(pair.slice(offset, offset + 3), estimates.get(title).slice(0, 3));
    }
  }
  assert.equal(pairs.length, 50);
  const removed = /Mammoth Cave|La ratonera|librería BILLY|telescopio espacial Hubble|telescopio espacial James Webb/;
  assert.ok([...estimates.keys()].every((title) => !removed.test(title)));
  const parks = pairs.find(([title]) => title.includes('Parque Nacional de Doñana'));
  const parkQuestions = [parks.slice(0, 3), parks.slice(3, 6)].map((question) => question.concat(parks.slice(6)));
  assert.deepEqual([0, 0.4, 0.75].map((draw) => C.numberScale(parkQuestions, () => draw).max), [2000, 5000, 10000]);
  const airbus = pairs.find(([title]) => title.includes('campana Big Ben'));
  const previousAirbus = [...airbus];
  previousAirbus[3] = '¿Cuántas toneladas de carga útil admite el Airbus A400M según su ficha de carga de 2025?';
  assert.equal(C.cardId(previousAirbus), C.cardId(airbus));
  const close = (items) => items.filter((row) => row[2] && row[5] && Math.max(row[1], row[4]) <= 1.5 * Math.min(row[1], row[4])).length;
  assert.ok(close(pairs) < close(original) / 2);
  for (const title of ['Revolución francesa', 'primera parte de «El Quijote»']) {
    assert.ok(pairs.includes(original.find((pair) => pair[0].includes(title))));
  }
  const buzz = [...estimates.values()].find(([title]) => title.includes('Volkswagen ID. Buzz'));
  assert.ok(!buzz[0].includes('con sus cinco plazas en uso'));
  const old = [buzz[0].replace('2022?', '2022 con sus cinco plazas en uso?'), ...buzz.slice(1)];
  assert.equal(C.cardId(buzz), C.cardId(old));
});

test('los tres juegos de cifras reparten todos los datos sin compartir ninguna respuesta factual', () => {
  const { C } = loadApp();
  const owners = new Map();
  for (const [id, count, added] of [['aojo', 88, 29], ['subasta', 74, 32], ['cifras', 50, 18]]) {
    const game = C.games.find((item) => item.id === id);
    const [{ pool }] = C.decks(game, { cats: game.cats.map((cat) => cat.id) });
    assert.equal(pool.length, count, id);
    const newCards = pool.filter((card) => C.factsOf(card).every((fact) => C.newNumberFacts.has(fact)));
    assert.equal(newCards.length, added, id);
    for (const card of newCards) {
      const questions = id === 'cifras' ? [card.slice(0, 3).concat(card.slice(6)), card.slice(3, 6).concat(card.slice(6))] : [card];
      const scale = C.numberScale(questions, () => 0);
      assert.ok(scale.max < 1e12 && questions.every((item) => item[1] >= scale.min && item[1] <= scale.max), card[0]);
      assert.match(C.cardId(card), /^c\d+$/);
    }
    for (const card of pool) for (const fact of C.factsOf(card)) {
      assert.ok(!owners.has(fact), `${card[0]} aparece en ${owners.get(fact)} y ${id}`);
      owners.set(fact, id);
    }
  }
  assert.equal(owners.size, 262);
  assert.equal(C.newNumberFacts.size, 97);
});

test('la caché incluye scripts, estilos, manifest, iconos y todas las fotos y créditos', () => {
  const { C } = loadApp();
  const ctx = { URL, Set, self: { registration: { scope: 'https://example.test/corrillo/' }, addEventListener() {} } };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8') + '\nglobalThis.files = FILES;', ctx);
  const files = Array.from(ctx.files);
  assert.equal(new Set(files).size, files.length);
  files.forEach((file) => assert.ok(fs.existsSync(path.join(ROOT, file)), file));
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  for (const [, src] of html.matchAll(/(?:src|href)="([^"#]+)"/g)) assert.ok(files.includes(src), src);
  C.content.creditos.forEach(([src]) => assert.ok(files.includes(src), src));
  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'manifest.webmanifest'), 'utf8'));
  manifest.icons.forEach(({ src }) => assert.ok(files.includes(src), src));
  const code = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  const integrity = JSON.parse(code.match(/const INTEGRITY = (\{[\s\S]*?\});/)[1]);
  for (const file of files) {
    const bytes = fs.readFileSync(path.join(ROOT, file === './' ? 'index.html' : file));
    assert.equal(integrity[file], 'sha256-' + crypto.createHash('sha256').update(bytes).digest('base64'), 'Regenerar node tools/offline.cjs: ' + file);
  }
});
