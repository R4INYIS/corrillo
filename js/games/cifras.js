/* Juegos de estimación numérica que comparten la barra de estimación:
   «Impostor de cifras», «A ojo», «Precio justo» y «Subasta de cifras». */
(function (C) {
  const { h, btn } = C;
  const cats = [{ id: 'general', label: 'Cultura general' }, { id: 'ciencia', label: 'Ciencia y cuerpo' }, { id: 'records', label: 'Récords y extremos' }, { id: 'cotidiano', label: 'Vida cotidiana' }];
  const allCats = [{ id: 'internet', label: '📱 Internet y redes' }, { id: 'pop', label: '🎬 Series, fiesta y uni' }].concat(cats,
    C.estimateTopics.map(({ id, label }) => ({ id, label, optional: true })));
  /* Una pregunta suelta es [pregunta, respuesta, unidad, mínimo, máximo]. Las parejas del banco «cifras» llevan dos. */
  const sol = (a, u) => C.big(a) + (u ? ' ' + u : '');
  const isYear = (it) => !it[2] && it[3] >= 500;
  const estimateDraw = (key, items, settings) => C.draw(key, items, {
    weight: (_, family) => family === 'planetas' && !settings.cats.includes('espacio') ? 0.4 : 1,
  });
  const originalPriceFamily = (title, category) => {
    if (/PlayStation|Nintendo|Game Boy|^Wii$|Mega Drive|Steam Deck/i.test(title)) return 'consolas';
    if (/^(Microsoft|Disney|Google|Facebook|Amazon|Elon Musk|eBay) compra/.test(title)) return 'adquisiciones';
    if (/^Fichaje/.test(title)) return 'fichajes';
    if (title.includes('Titanic')) return 'titanic';
    if (/^Rodar/.test(title)) return 'cine';
    if (/iPhone|iPad|iPod/.test(title)) return 'moviles';
    if (/Salvator Mundi|El grito|Van Gogh|Monet|Cézanne/.test(title)) return 'pintura';
    return category;
  };
  const priceGroups = new Map(Object.entries(C.content.precios).flatMap(([format, cards]) => cards.map((card) => {
    const meta = C.priceMeta[card[0]];
    return [card, { format, family: meta?.family || originalPriceFamily(card[0], format) }];
  })));
  function priceDrawer(items) {
    const familySizes = new Map(), recent = [];
    for (const card of items) {
      const { family } = priceGroups.get(card);
      familySizes.set(family, (familySizes.get(family) || 0) + 1);
    }
    // Reduce las rachas de familias abundantes, conservando la posibilidad de repetir tema.
    return () => {
      const card = C.draw('precio', items, { weight: (candidate) => {
        const { format, family } = priceGroups.get(candidate);
        const sameFormat = recent.some((entry) => entry.format === format);
        const sameFamily = recent.some((entry) => entry.family === family);
        return (sameFormat ? 0.25 : 1) * (sameFamily ? 0.2 : 1) / Math.sqrt(familySizes.get(family));
      } });
      recent.push(priceGroups.get(card));
      if (recent.length > 2) recent.shift();
      return card;
    };
  }
  // Solo ajusta la frecuencia de las parejas estrechas. La escala se decide por el enunciado y la unidad.
  const pairWeight = ([, a, firstUnit, , b, secondUnit, start]) => {
    const close = !firstUnit && !secondUnit && start >= 500 ? Math.abs(a - b) <= 15 : Math.max(a, b) <= 1.5 * Math.min(a, b);
    return close ? 0.25 : 1;
  };
  const isPercent = (it) => /^(%|por ciento|porcentaje)$/.test(it[2]);
  const presets = [
    [10000, 20000, 50000],
    [100000, 200000, 500000],
    [25000000, 50000000, 100000000],
    [1000000000, 2000000000, 5000000000],
    [1e12],
  ];
  const pricePresets = {
    micro: { tops: [20, 40, 80], linear: true },
    daily: { tops: [100, 200, 400], linear: true },
    group: { tops: [250, 500, 1000], linear: true },
    historic: { tops: [100, 200, 500], linear: true },
    wideEntry: { tops: [500, 1000, 2000] },
    thousands: { tops: [1000, 2000, 5000] },
    tenThousands: { tops: [10000, 20000, 50000] },
    publicUrban: { tops: [3000000, 6000000, 12000000] },
  };
  // El perfil depende de la unidad o del contexto visible, nunca del valor de la respuesta.
  const profile = (it) => {
    if (it[5]) {
      if (/^Fichaje de/.test(it[0])) return 3;
      if (C.content.precios.tecno.some(([title]) => title === it[0]) && !/^Crear y promocionar/.test(it[0])) return it[5] === '🚙' ? 1 : 0;
      return 4;
    }
    if (it[2] === 'km' && /coche lunar/i.test(it[0])) return 0;
    if (it[2] === 'km' && /diámetro de .*la luna de/i.test(it[0])) return 1;
    if (it[2] === 'km' && !['planetas', 'espacio'].includes(C.estimateFamily(it))) return 1;
    if (it[2] === 'm' && /\bavión\b|montaña rusa|Shambhala/i.test(it[0])) return 0;
    if (it[2] === 'litros' && /maletero|depósito de combustible|bañera/i.test(it[0])) return 0;
    if (/^(países|huesos|°C(?: bajo cero)?|s|min|horas|días|meses|m\/s|km\/h|cm|mm|g|mg|kg|ml|kcal|cuerdas|teclas|caracteres|episodios|goles|Óscar|ingredientes|vehículos|plazas|torres|canciones|puntos|pruebas|nominaciones|medallas|misiones|temporadas|vueltas|millones|miles de millones)$/.test(it[2])) return 0;
    if (/^(m|toneladas|escalones|lenguas|especies|municipios|pasajeros|piezas|paneles|pelos|entradas|espectadores|funciones)$/.test(it[2])) return 1;
    if (/^(km\/s|palabras|km²|m²|litros|latidos|azulejos|remaches|dispositivos|bitcoins|artículos)$/.test(it[2])) return 2;
    return 4;
  };
  C.numberScale = (cards, random = Math.random) => {
    if (cards.every(isYear)) return { min: 1, max: new Date().getFullYear(), linear: true, exact: true };
    if (cards.every(isPercent)) return { min: 0, max: 100, linear: true, decimals: 2, exact: true };
    const price = cards.length === 1 && pricePresets[C.priceMeta[cards[0][0]]?.profile];
    if (price) return { min: 0, max: price.tops[Math.floor(random() * price.tops.length)], limit: 1e12, linear: !!price.linear, decimals: 2, exact: true };
    const nationalParkArea = cards.every((card) => card[2] === 'km²' && /Parque Nacional de (Doñana|Sierra Nevada)\b/i.test(card[0]));
    const tops = nationalParkArea ? [2000, 5000, 10000] : presets[Math.max(...cards.map(profile))];
    return { min: 0, max: tops[Math.floor(random() * tops.length)], limit: 1e12, linear: false, decimals: cards.every((it) => it[5]) ? 2 : undefined, exact: true };
  };
  const dialFor = (it, scale, value) => C.dial({ ...scale, unit: isYear(it) ? 'año' : it[2], value });
  function qCard(it, small, illustrate = false) {
    const photo = it[7] ? [it[7], C.priceMeta[it[0]]?.alt || ''] : illustrate ? C.estimatePhotos?.[it[0]] : null;
    const fallback = (missing) => it[5] ? h('div', { class: 'pic', 'aria-label': missing ? 'Foto no disponible' : null }, it[5]) : null;
    const visual = photo ? h('img', { class: 'pic', src: photo[0], alt: photo[1], onerror: (event) => {
      const image = event.currentTarget, emoji = fallback(true);
      if (emoji) image.replaceWith(emoji);
      else image.remove();
    } }) : fallback();
    return h('div', { class: 'card q' }, !it[5] && small && h('small', null, small), visual, it[0],
      it[6] && h('p', { class: 'muted small', style: 'font-weight:500;margin-top:6px' }, it[6]));
  }
  /* Distancia entre una estimación y la respuesta: diferencia simple. Gana siempre quien más cerca se queda. */
  const fmtN = (it) => (isYear(it) ? String : C.big);

  function collect(ctx, P, qFor, scale, done) {
    const ans = [];
    const card = (p, i) => {
      const it = qFor(i), inp = dialFor(it, scale);
      const question = qCard(it, 'Tu pregunta', ctx.game.id === 'aojo');
      if (ctx.game.id === 'cifras') question.dataset.secret = '';
      return { node: h('div', { class: 'stack' }, question, inp.el),
        before: () => (inp.value() == null ? 'Desliza la barra para marcar tu cifra.' : void (ans[i] = inp.value())) };
    };
    if (ctx.s.interaction === 'oral') {
      const it = qFor(0), fields = P.map((name) => h('input', { type: 'text', inputMode: 'decimal', class: 'textin', 'aria-label': 'Estimación de ' + name }));
      const error = h('p', { class: 'warn', role: 'status' });
      return ctx.show(h('div', { class: 'center' }, qCard(it, null, true), h('p', { class: 'lead' }, 'Decid vuestras cifras y que una persona las anote.'),
        P.map((name, index) => h('label', { class: 'custom-field' }, name, fields[index])), error,
        btn('Comparar estimaciones', () => {
          const values = fields.map((input) => C.parseNumber(input.value));
          const invalid = values.findIndex((value) => !Number.isFinite(value) || value < scale.min || value > (scale.limit ?? scale.max) ||
            (scale.decimals != null && Math.round(value * 100) / 100 !== value) || (isYear(it) && !Number.isInteger(value)));
          if (invalid < 0) return done(values);
          error.textContent = 'Revisa la cifra de ' + P[invalid] + '. Rango válido: ' + C.num(scale.min) + ' a ' + C.num(scale.limit ?? scale.max) + '.';
          fields[invalid].focus();
        }, 'primary big')));
    }
    if (ctx.s.interaction === 'public' && ctx.game.id !== 'cifras') {
      let i = 0;
      function next() {
        if (i === P.length) return done(ans);
        const item = card(P[i], i), error = h('p', { class: 'warn', role: 'status' });
        ctx.show(h('div', { class: 'center' }, h('h2', null, 'Estimación de ' + P[i]), item.node, error,
          btn('Confirmar estimación', () => { const problem = item.before(); if (problem) error.textContent = problem; else { i++; next(); } }, 'primary big')));
      }
      next();
    } else C.pass(ctx, P, card, () => done(ans), { verb: 'Ver mi pregunta' });
  }
  /* Al final se amplía la barra a escala lineal entre la cifra más baja y la más alta (con margen) para ver las distancias reales. */
  function zoomOf(it, ans) {
    const vals = ans.concat(it[1]);
    let lo = Math.min(...vals), hi = Math.max(...vals);
    const pad = (hi - lo) * 0.08 || Math.max(1, hi * 0.1);
    lo = isYear(it) ? Math.floor(lo - pad) : Math.max(0, lo - pad); hi = isYear(it) ? Math.ceil(hi + pad) : hi + pad;
    const digits = isYear(it) ? 0 : it[5] || hi - lo < 1 ? 2 : hi - lo < 100 ? 1 : 0;
    return { min: lo, max: hi, fmt: (value) => hi - lo >= 100000 && value >= 100000 ? C.big(Math.round(value)) :
      Number(value).toLocaleString('es-ES', { maximumFractionDigits: digits, useGrouping: !isYear(it) }) };
  }
  const plot = (it, P, ans) => C.plot(P.map((p, i) => [p, ans[i]]), it[1], isYear(it) ? { min: 1, max: new Date().getFullYear() } : null, zoomOf(it, ans));

  C.register({
    id: 'cifras', name: 'Impostor de cifras', emoji: '🔢', color: '#3dd6a3', group: 'deduccion', min: 3,
    tag: 'Todos estiman una cifra, pero alguien responde a otra pregunta.',
    how: [
      'Cada jugador lee en privado una pregunta de respuesta numérica y marca su estimación.',
      'El impostor recibe otra pregunta que puede dar una cifra creíble para la del grupo. La dificultad cambia de una ronda a otra.',
      'Se muestran la pregunta común y todas las cifras con nombre.',
      'Compartid solo las cifras, sin revelar el enunciado ni las unidades de vuestra pregunta privada.',
      'Deducid qué cifra no cuadra, descubrid al impostor y comprobad la solución.',
    ],
    cats,
    settings: [{ key: 'impostors', label: 'Impostores', type: 'step', def: 1, min: 1, max: (n) => Math.max(1, Math.floor((n - 1) / 2)) }],
    validate: (s, n) => (s.impostors * 2 >= n ? 'Demasiados impostores para ' + n + ' jugadores.' : null),

    play(ctx) {
      const P = ctx.players, s = ctx.s;
      const it = C.draw('cifras', C.decks(ctx.game, s)[0].pool, { weight: pairWeight }), flip = Math.random() < 0.5;
      const one = [it[0], it[1], it[2], it[6], it[7]], two = [it[3], it[4], it[5], it[6], it[7]];
      const A = flip ? two : one, B = flip ? one : two;
      const scale = C.numberScale([A, B]);
      const imp = C.shuffle(P.map((_, i) => i)).slice(0, s.impostors);

      collect(ctx, P, (i) => (imp.includes(i) ? B : A), scale, (ans) => {
        const extra = h('div', { class: 'stack' });
        const step = (label, fn) => btn(label, fn, 'primary big');
        ctx.show(h('div', { class: 'center' }, qCard(A, 'La pregunta era'),
          h('div', { class: 'list' }, P.map((p, i) => h('div', { class: 'item' }, h('span', null, p), h('b', null, C.big(ans[i]))))),
          h('p', { class: 'muted' }, '¿Qué cifra no cuadra? Debatid antes de revelar.'), extra));
        extra.append(step('Descubrir al impostor', () => {
          C.commit();
          extra.replaceChildren(C.secret('🕵️', s.impostors > 1 ? 'Los impostores eran' : 'El impostor era', imp.map((i) => P[i]).join(', '), 'Su pregunta: ' + B[0] + ' (' + sol(B[1], B[2]) + ')'),
            step('Ver la solución', () => extra.lastChild.replaceWith(C.secret('✅', 'La respuesta correcta', sol(A[1], A[2])), plot(A, P, ans), C.sourceNote(A[0]), C.sourceNote(B[0]), ctx.endBar('Otra ronda'))));
        }));
      });
    },
  });

  /* Partida por rondas en la que todos estiman la misma cifra. La comparten «A ojo» y «Precio justo». */
  function estimate(ctx, key, items) {
    const P = ctx.players, s = ctx.s, pts = P.map(() => 0);
    const draw = key === 'precio' ? priceDrawer(items) : () => estimateDraw(key, items, s);
    let round = 0;
    (function next() {
      round++;
      const it = draw();
      const scale = C.numberScale([it]);
      ctx.show(h('div', { class: 'center' }, h('p', { class: 'pill' }, 'Ronda ' + round + ' de ' + s.rounds), qCard(it, null, true),
        btn('Empezar a estimar', () => collect(ctx, P, () => it, scale, result), 'primary big'),
        btn('⏭️ Ya la conocemos: otra pregunta', () => { C.skip(key); round--; next(); }, 'small')));
      function result(ans) {
        C.commit();
        const diff = ans.map((a) => key === 'precio' ? Math.abs(Math.round(a * 100) - Math.round(it[1] * 100)) / 100 : Math.abs(a - it[1]));
        const eligible = ans.map((a) => s.rule !== 'under' || a <= it[1]);
        const best = Math.min(...diff.map((d, i) => eligible[i] ? d : Infinity)), worst = Math.max(...diff);
        diff.forEach((d, i) => { if (eligible[i] && d === best) pts[i]++; });
        const order = P.map((_, i) => i).sort((a, b) => Number(eligible[b]) - Number(eligible[a]) || diff[a] - diff[b]);
        const last = round >= s.rounds;
        const answer = key === 'precio' ? C.num(it[1]) + ' ' + it[2] : sol(it[1], it[2]);
        ctx.show(h('div', { class: 'center' }, h('div', { class: 'card q' }, h('small', null, it[0]), answer), plot(it, P, ans),
          !Number.isFinite(best) && h('p', { class: 'lead' }, 'Todos os habéis pasado: nadie suma punto.'),
          h('div', { class: 'list' }, order.map((i) => h('div', { class: 'item' + (eligible[i] && diff[i] === best ? ' hit' : '') }, h('span', null, (eligible[i] && diff[i] === best ? '🎯 ' : '') + P[i]), h('b', null, fmtN(it)(ans[i]) + (it[2] && !isYear(it) ? ' ' + it[2] : ''), h('small', { class: 'dist' }, !eligible[i] ? 'Se ha pasado' : diff[i] ? (ans[i] > it[1] ? '+' : '−') + fmtN(it)(diff[i]) : '¡exacto!'))))),
          !last && worst !== best && C.penalty(P[order[order.length - 1]]),
          C.sourceNote(it[0]), last ? ctx.finish(P, pts, ' pts') :
            [C.roundStandings(ctx, P, pts, ' pts'), C.nextRound(ctx, 'Siguiente ronda', next)]));
      }
    })();
  }
  const rounds = { key: 'rounds', label: 'Rondas', type: 'step', def: 5, min: 1, max: 15 };
  const interaction = { key: 'interaction', label: 'Estimaciones', type: 'select', def: 'private', options: [['private', 'Privadas, pasando el móvil'], ['public', 'Públicas, móvil en el centro']] };

  C.register({
    id: 'aojo', name: 'A ojo', emoji: '📏', color: '#ffc93c', group: 'palabras', min: 2,
    tag: 'Cada uno apuesta su cifra. Gana quien más se acerque.',
    how: [
      'Sale una pregunta cuya respuesta es un número.',
      'El móvil pasa de mano en mano y cada jugador marca su estimación en secreto.',
      'Se muestran todas las cifras sobre la misma barra, junto a la solución.',
      'Quien más se acerque gana un punto. Al final de las rondas, gana quien tenga más.',
    ],
    cats: allCats, settings: [rounds, { ...interaction, options: interaction.options.concat([['oral', 'En voz alta, una persona anota']]) }],
    play: (ctx) => estimate(ctx, 'aojo', C.decks(ctx.game, ctx.s)[0].pool),
  });

  C.register({
    id: 'precio', name: 'Precio justo', emoji: '🏷️', color: '#3dd6a3', group: 'palabras', min: 2,
    tag: 'Adivina cuánto cuesta una compra, un plan o un proyecto.',
    how: [
      'Estimad el precio según la fecha, la moneda y las condiciones indicadas en la tarjeta.',
      'Marcáis las estimaciones en privado o en público, según los ajustes.',
      'Se comparan todas las cifras con el precio real.',
      'Quien más se acerque gana un punto.',
    ],
    cats: [{ id: 'tecno', label: '📱 Tecnología' }, { id: 'lujo', label: '💎 Caprichos y subastas' }, { id: 'historia', label: '🏛️ Historia y ciencia' }, { id: 'negocios', label: '💼 Fichajes y compras' }, ...C.priceCategories],
    settings: [rounds, interaction, { key: 'rule', label: 'Regla de puntuación', type: 'select', def: 'distance', options: [['distance', 'Menor diferencia absoluta'], ['under', 'Más cercano sin pasarse']] }],
    play: (ctx) => estimate(ctx, 'precio', C.pool(C.content.precios, ctx.s.cats)),
  });

  C.register({
    id: 'subasta', name: 'Subasta de cifras', emoji: '🔨', color: '#ff9a3d', group: 'palabras', min: 2,
    tag: 'Sube la apuesta sin pasarte… o acusa al anterior de haberse pasado.',
    how: [
      'Sale una pregunta de respuesta numérica.',
      'Por turnos, cada jugador sube la apuesta: «son al menos…» una cifra mayor que la anterior.',
      'En vez de subir, puedes desafiar: afirmas que el jugador anterior se ha pasado.',
      'Si la cifra real llega a la apuesta, gana quien apostó; si no, gana quien desafió.',
    ],
    cats: allCats, settings: [rounds, { key: 'decision', label: 'Tiempo para decidir', type: 'select', def: 0, options: [[0, 'Sin reloj'], [10, '10 s'], [20, '20 s'], [30, '30 s']] }],

    play(ctx) {
      const P = ctx.players, s = ctx.s, n = P.length, pts = P.map(() => 0);
      const pool = C.decks(ctx.game, s)[0].pool;
      let round = 0, cur = C.rnd(n);
      (function next() {
        round++;
        const it = estimateDraw('subasta', pool, s);
        const scale = C.numberScale([it]);
        let bid = null, bidder = -1;
        const history = [];
        (function turn() {
          let clock = null, settled = false;
          const limit = scale.limit ?? scale.max, canRaise = bid == null || bid < limit;
          const d = dialFor(it, scale, bid), err = h('p', { class: 'warn', role: 'status' });
          const increment = isPercent(it) ? [0.1, 1, 5] : [1, 10, 100, 1000].map((n) => n * Math.max(1, Math.pow(10, Math.floor(Math.log10(bid || 1)) - 2)));
          let subtract = false;
          const steps = increment.map((step) => btn('+' + C.num(step), () => {
            const base = d.value() ?? bid ?? scale.min;
            d.set(subtract ? Math.max(bid ?? scale.min, base - step) : base + step);
            err.textContent = '';
          }, 'small'));
          const direction = h('button', { type: 'button', class: 'chip', 'aria-pressed': 'false', onclick: () => {
            subtract = !subtract;
            direction.classList.toggle('on', subtract);
            direction.setAttribute('aria-pressed', String(subtract));
            steps.forEach((step, i) => { step.textContent = (subtract ? '−' : '+') + C.num(increment[i]); });
          } }, 'Restar');
          const bidHistory = () => history.length > 0 && h('details', { class: 'card how bid-history' },
            h('summary', null, 'Ver pujas (' + history.length + ')'),
            h('ol', null, history.map(([player, value]) => h('li', null, P[player] + ' · ' + C.num(value) + ' ' + it[2]))));
          const challenge = () => {
            if (settled) return; settled = true; if (clock) clock.stop(); C.commit();
            const ok = it[1] >= bid, win = ok ? bidder : cur, lose = ok ? cur : bidder, last = round >= s.rounds;
            pts[win]++; cur = lose;
            ctx.show(h('div', { class: 'center' }, h('div', { class: 'card q' }, h('small', null, it[0]), sol(it[1], it[2])),
              h('h2', null, ok ? P[win] + ' no se había pasado' : P[lose] + ' se había pasado'),
              h('p', { class: 'lead' }, 'La cifra real ' + (ok ? 'alcanza' : 'no alcanza') + ' la apuesta de ' + sol(bid, it[2]) + '. Punto para ' + P[win] + '.'),
              bidHistory(), C.sourceNote(it[0]), !last && C.penalty(P[lose]), last ? ctx.finish(P, pts, ' pts') :
                [C.roundStandings(ctx, P, pts, ' pts'), C.nextRound(ctx, 'Siguiente ronda', next)]));
          };
          if (s.decision) clock = C.clock(ctx, s.decision, () => {
            if (bid != null) challenge(); else { settled = true; cur = (cur + 1) % n; turn(); }
          });
          ctx.show(h('div', { class: 'center' }, h('p', { class: 'pill' }, 'Ronda ' + round + ' de ' + s.rounds), qCard(it, null, true),
            clock && clock.el,
            bid == null ? h('p', { class: 'lead' }, 'Abre la subasta ' + P[cur] + '.') : h('div', { class: 'card pen' }, h('small', null, 'Apuesta de ' + P[bidder]), 'Al menos ' + sol(bid, it[2])),
            bidHistory(),
            bid != null && h('h2', null, 'Le toca a ' + P[cur]), canRaise && d.el, err,
            bid != null && clock && h('p', { class: 'muted small' }, 'Si acaba el tiempo, desafías la puja anterior.'),
            canRaise && h('div', { class: 'chips bid-adjust', role: 'group', 'aria-label': 'Ajuste rápido de la puja' }, steps, direction),
            !canRaise && h('p', { class: 'lead' }, 'La puja ha alcanzado el máximo.'),
            bid == null && btn('⏭️ Ya la conocemos: otra pregunta', () => { if (clock) clock.stop(); C.skip('subasta'); round--; next(); }, 'small'),
            canRaise && btn(bid == null ? 'Apostar' : 'Subir la apuesta', () => {
              const v = d.value();
              if (v == null || (bid != null && v <= bid)) { err.textContent = bid == null ? 'Marca tu apuesta en la barra.' : 'Tu cifra tiene que superar ' + C.big(bid) + '.'; return; }
              if (settled) return; settled = true; if (clock) clock.stop();
              bid = v; bidder = cur; cur = (cur + 1) % n;
              history.push([bidder, bid]);
              turn();
            }, 'primary big'),
            bid != null && btn('¡Te has pasado! Desafiar a ' + P[bidder], challenge, !canRaise ? 'primary big' : 'no big')));
        })();
      })();
    },
  });
})(Corrillo);
