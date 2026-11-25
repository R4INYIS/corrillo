/* Modo fiesta: encadena rondas cortas de varios juegos con una única lista de jugadores. */
(function (C) {
  const { h, btn } = C;
  const formatLabel = (g, party, settings) => g.id === 'azar' ? 'Herramienta libre' : party.format === 'full' ? 'Partida completa' :
    ['cinco', 'invento', 'charadas', 'prohibidas', 'contrasena', 'onda', 'apuesto'].includes(g.id) || g.id === 'quienlodijo' && settings.competitive || g.id === 'bomba' && settings.format !== 'open'
      ? 'Ciclo completo con oportunidades equilibradas' : g.party ? 'Hasta ' + party.limit + ' tarjetas o turnos' : 'Ronda o partida completa';
  const modes = (g, s) => (g.settings || []).filter((option) => option.options && ['mode', 'format', 'variant', 'tracking', 'interaction', 'predictions'].includes(option.key) && (!option.show || option.show(s)))
    .flatMap((option) => option.options.filter(([value]) => value === s[option.key]).map(([, label]) => label))
    .concat(g.id === 'prohibidas' && s.teams ? ['Por equipos'] : []);
  const minutesFor = (g, party, settings, players) => {
    if (g.id === 'azar') return 0;
    if (['espia', 'impostor'].includes(g.id) && settings.duration && (g.id === 'espia' || settings.timer)) return Math.ceil(settings.duration / 60) + 2;
    if (g.id === 'charadas' && settings.format === 'cuatro') return Math.max(5, Math.ceil(settings.deckSize / 2));
    const usual = C.catalog[g.id][1];
    if (party.format === 'quick' && g.party && g.id !== 'cinco' &&
      !(g.id === 'quienlodijo' && settings.competitive) && !(g.id === 'bomba' && settings.format !== 'open')) {
      return Math.max(1, Math.ceil(usual * party.limit / 5));
    }
    return Math.max(1, Math.round(usual * players / 4));
  };
  const plan = (cats, options = {}) => ({ cats, format: 'quick', phone: 'minimal', interaction: 'public', ending: 'cycles',
    length: 1, limit: 3, minutes: 20, order: 'lista', teamGames: false, ...options });
  const statusLabels = { complete: 'Completado', partial: 'Resultado parcial', skipped: 'Saltado' };
  C.register({
    id: 'fiesta', name: 'Modo fiesta', emoji: '🎉', color: '#ffc93c', group: 'especial', hidden: true, min: 2,
    tag: 'Mezcla todo el catálogo sin volver al menú.',
    how: [
      'Apunta a los jugadores una sola vez y elige qué juegos entran en la rotación.',
      'Los juegos rápidos cambian tras los turnos elegidos. Los demás se juegan hasta terminar su ronda o partida.',
      'Cada juego usa sus ajustes guardados. El interruptor de picante se aplica a toda esta fiesta.',
      'Puedes saltar al siguiente juego en cualquier momento.',
      'Elige una sesión abierta, un número de juegos, ciclos completos o un tiempo objetivo. Al terminar verás un resumen.',
    ],
    catsTitle: 'Juegos de la fiesta',
    presets: [
      { label: '20 min y poco móvil', settings: plan(['prefieres', 'bomba', 'espia', 'cinco'], { ending: 'minutes' }) },
      { label: 'Deducción', settings: plan(['impostor', 'espia', 'mentiroso', 'cifras', 'onda']) },
      { label: 'Por equipos', settings: plan(['prohibidas', 'contrasena', 'pistaunica', 'charadas'], { teamGames: true }) },
    ],
    get cats() { return C.games.filter((g) => !g.hidden).map((g) => ({ id: g.id, label: g.emoji + ' ' + g.name, optional: !g.party })); },
    get categoryPresets() { return [
      { label: 'Todos compatibles', select: (s, n) => C.games.filter((g) => !g.hidden && C.canPlay(g, n, s.spicy, s)).map((g) => g.id) },
      { label: 'Solo rápidos', select: (s, n) => C.games.filter((g) => g.party && C.canPlay(g, n, s.spicy, s)).map((g) => g.id) },
      { label: 'Quitar todos', select: () => [] },
    ]; },
    settings: [
      { key: 'format', label: 'Formato', type: 'select', def: 'quick', options: [['quick', 'Fiesta rápida'], ['full', 'Partidas completas']] },
      { key: 'phone', label: 'Uso del móvil', type: 'select', def: 'default', options: [['default', 'Predeterminado'], ['minimal', 'Usarlo lo menos posible']] },
      { key: 'interaction', label: 'Modalidades compatibles', type: 'select', def: 'default', options: [['default', 'Según cada juego'], ['public', 'Públicas y orales'], ['private', 'Privadas']] },
      { key: 'ending', label: 'Final de la sesión', type: 'select', def: 'open', options: [['open', 'Abierta'], ['games', 'Número de juegos visitados'], ['cycles', 'Ciclos completos'], ['minutes', 'Tiempo objetivo']], help: 'Saltar cuenta como una visita al juego.' },
      { key: 'length', label: 'Cantidad', type: 'step', def: 5, min: 1, max: 50, show: (s) => ['games', 'cycles'].includes(s.ending) },
      { key: 'minutes', label: 'Minutos de fiesta', type: 'step', def: 20, min: 1, max: 120, show: (s) => s.ending === 'minutes', help: 'Al llegar al tiempo objetivo podéis cerrar la ronda en curso.' },
      { key: 'teamGames', label: 'Usar equipos en juegos compatibles', type: 'toggle', def: false, help: 'Se necesitan al menos cuatro jugadores.' },
      { key: 'limit', label: 'Turnos por juego rápido', type: 'step', def: 5, min: 2, max: 15, help: 'En los demás juegos se completa la ronda o partida con sus ajustes guardados. Siempre puedes saltar al siguiente.' },
      { key: 'order', label: 'Orden', type: 'select', def: 'azar', options: [['azar', 'Al azar'], ['lista', 'En orden']] },
      { key: 'spicy', label: 'Contenido picante 🌶️ +18', type: 'toggle', def: false, help: 'Activa las categorías picantes en todos los juegos de esta fiesta. Desactivado también evita la regla y los castigos de beber. Las tarjetas propias conservan el tono que hayáis escrito.' },
    ],
    validate: (s, n) => (s.cats.filter((id) => C.canPlay(C.games.find((g) => g.id === id), n, s.spicy, s)).length < 2 ? 'Elige al menos dos juegos disponibles con ' + n + ' jugadores y estas categorías.' : null),
    preview(s, n) {
      const picks = s.cats.map((id) => {
        const game = C.games.find((it) => it.id === id), settings = C.partySettings(game, n, s.spicy, s);
        const ok = C.canPlay(game, n, s.spicy, s);
        return { game, settings, ok, minutes: ok ? minutesFor(game, s, settings, n) : 0 };
      });
      const times = picks.filter(({ ok }) => ok).map(({ minutes }) => minutes);
      const cycle = times.reduce((sum, minutes) => sum + minutes, 0);
      const gamesTime = times.length ? Math.floor(s.length / times.length) * cycle +
        times.slice(0, s.length % times.length).reduce((sum, minutes) => sum + minutes, 0) : 0;
      const duration = s.ending === 'minutes' ? 'Objetivo de ' + s.minutes + ' min. La última ronda puede alargar la sesión.' :
        s.ending === 'cycles' ? '≈ ' + cycle * s.length + ' min en total' :
        s.ending === 'games' ? '≈ ' + gamesTime + ' min en total' : '≈ ' + cycle + ' min por ciclo';
      return h('details', { class: 'party-preview how' }, h('summary', null, 'Así será la fiesta (' + s.cats.length + ' juegos)'),
        h('p', { class: 'muted small' }, duration),
        h('p', { class: 'muted small' }, s.spicy ? 'Picante activado 🌶️ +18' : 'Categorías picantes y beber desactivados'),
        h('ul', null, picks.map(({ game: g, settings, ok, minutes }) => {
          const labels = (g.cats || []).concat(C.hasCustom(g) ? [{ id: 'custom', label: '✏️ Propias' }] : []).filter((cat) => (settings.cats || []).includes(cat.id)).map((cat) => cat.label);
          const format = [formatLabel(g, s, settings), ...modes(g, settings)].join(' · ');
          return h('li', { class: ok ? '' : 'muted' }, g.emoji + ' ' + g.name + (ok ? '' : ' · No disponible'), ok && h('small', null, format + (minutes ? ' · ≈ ' + minutes + ' min' : '')), ok && C.usesCategories(g, settings) && labels.length > 0 && h('small', null, labels.join(' · ')));
        })));
    },

    play(ctx) {
      const s = ctx.s;
      C.partySpicy = s.spicy;
      ctx.onExit(() => { delete C.partySpicy; });
      let list = s.cats.map((id) => C.games.find((g) => g.id === id)).filter((g) => C.canPlay(g, ctx.players.length, s.spicy, s));
      if (s.order === 'azar') list = C.shuffle(list);
      let i = 0, visited = 0, previous = null;
      let timer = null, timeUp = false;
      ctx.partyTimeUp = () => timeUp;
      ctx.partyTimeNotice = h('p', { class: 'muted small', role: 'status', hidden: true });
      function startTimer() {
        if (timer || s.ending !== 'minutes') return;
        timer = C.clock(ctx, s.minutes * 60, () => {
          timeUp = true;
          ctx.partyTimeNotice.hidden = false;
          ctx.partyTimeNotice.textContent = 'Tiempo objetivo alcanzado. Podéis terminar la ronda.';
        });
        timer.silent = true;
      }
      ctx.partyLog = [];
      ctx.endParty = () => {
        timer?.stop();
        ctx.setTools(); ctx.setTitle('🎉 Resumen de la fiesta', '#ffc93c');
        const totals = Object.fromEntries(Object.keys(statusLabels).map((key) => [key, ctx.partyLog.filter((entry) => entry.status === key).length]));
        ctx.show(h('div', { class: 'center' }, h('h2', null, 'Así ha ido la fiesta'),
          h('p', { class: 'lead' }, totals.complete + ' completados · ' + totals.partial + ' parciales · ' + totals.skipped + ' saltados'),
          ctx.partyLog.map((entry) => h('div', { class: 'card stack' }, h('h3', null, entry.game), h('p', { class: 'muted' }, statusLabels[entry.status]),
            entry.progress && (['competitive', 'activity'].includes(entry.progress.type)
              ? C.scores(entry.progress.names, entry.progress.points, entry.progress.unit, { ...entry.progress, places: true })
              : h('div', { class: 'list' }, entry.progress.names.map((name, index) => h('div', { class: 'item' },
                h('span', null, name), h('b', null, C.num(entry.progress.points[index]) + (entry.progress.unit || '')))))))),
          C.shareBtn('Fiesta', ctx.partyLog.map((entry) => entry.game + ' · ' + statusLabels[entry.status]), '#ffc93c'), ctx.endBar('Otra fiesta')));
      };
      (function next() {
        if (!ctx.alive) return;
        if (timeUp || (s.ending === 'games' && visited >= s.length) || (s.ending === 'cycles' && visited >= s.length * list.length)) return ctx.endParty();
        if (i === list.length) {
          i = 0;
          if (s.order === 'azar') {
            list = C.shuffle(list);
            if (list[0] === previous && list.length > 1) [list[0], list[1]] = [list[1], list[0]];
          }
        }
        const g = list[i++]; previous = g;
        ctx.setTitle('🎉 Modo fiesta', g.color);
        const settings = C.partySettings(g, ctx.players.length, s.spicy, s);
        const format = [formatLabel(g, s, settings), ...modes(g, settings)].join(' · ');
        ctx.show(h('div', { class: 'center' }, h('p', { class: 'pill' }, 'Siguiente juego'), h('div', { class: 'big-emoji' }, g.emoji), h('h2', null, g.name), h('p', { class: 'lead' }, g.tag), h('p', { class: 'muted' }, format),
          s.phone === 'minimal' && h('p', { class: 'muted' }, 'Menos móvil: se priorizan las opciones orales. Los secretos y respuestas anónimas siguen necesitando interacción.'),
          btn('¡Vamos!', () => {
            if (timeUp) return ctx.endParty();
            startTimer();
            C.sub(ctx, g, s.limit, () => { visited++; next(); });
          }, 'primary big')));
      })();
    },
  });
})(Corrillo);
