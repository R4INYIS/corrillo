/* Catálogo, contenido propio, historial y copias locales. Scripts clásicos, también en file://. */
(function (C) {
  'use strict';
  C.cleanName = (name) => String(name).trim().replace(/\s+/g, ' ');
  C.playerKey = (name) => C.cleanName(name).toLocaleLowerCase('es-ES');
  C.playerNames = (g, players) => players.map((p, i) => C.cleanName(p) || (g.playerWord || 'Jugador') + ' ' + (i + 1));

  /* Duración orientativa de una partida breve con cuatro personas. */
  C.catalog = {
    impostor: ['deduccion', 10], mentiroso: ['deduccion', 10], lobos: ['deduccion', 30], cifras: ['deduccion', 10], espia: ['deduccion', 10], onda: ['deduccion', 15],
    verdadreto: ['conversacion', 15], probable: ['conversacion', 5], rompehielos: ['conversacion', 15], prefieres: ['conversacion', 5], diez: ['conversacion', 5], detallazo: ['conversacion', 5],
    invento: ['cultura', 10], apuesto: ['accion', 10], yonunca: ['conversacion', 5], quienlodijo: ['conversacion', 15], conocemos: ['conversacion', 15],
    aojo: ['cifras', 15], precio: ['cifras', 15], subasta: ['cifras', 15], bomba: ['accion', 5], charadas: ['accion', 10], prohibidas: ['accion', 10], cinco: ['accion', 5], contrasena: ['deduccion', 10], azar: ['accion', 5],
  };
  C.styles = { conversacion: 'Conversación', deduccion: 'Deducción', accion: 'Acción', cifras: 'Estimar cifras', cultura: 'Preguntas de cultura' };
  C.recommended = (game) => ({ lobos: '7–12', impostor: '4–10', espia: '4–10', conocemos: '3–6', quienlodijo: '4–8', pistaunica: '3–8', charadas: '4–12', prohibidas: '4–12', contrasena: '3–8', bomba: '4–12', azar: 'cualquier grupo', fiesta: '4–10' }[game.id] || (['rompehielos', 'prefieres', 'diez', 'detallazo', 'yonunca', 'probable'].includes(game.id) ? '3–12' : '4–8'));
  C.intents = { center: 'Móvil en el centro', pass: 'Pasar el móvil', noTyping: 'Sin escribir', coop: 'Cooperativo',
    noElimination: 'Sin eliminados', large: 'Grupos grandes', teams: 'Por equipos', timed: 'Contrarreloj', debating: 'Debate en voz alta' };
  const table = ['center', 'noTyping', 'noElimination'];
  const hand = ['pass', 'noTyping', 'noElimination'];
  const roles = [
    ['rapida', 'Ronda rápida', { variant: 'quick' }, hand],
    ['supervivencia', 'Supervivencia', { variant: 'survival' }, ['pass', 'noTyping']],
  ];
  const voting = (oral, secret) => [
    ['publica', oral[0], oral[1], [...table, 'large', 'debating']],
    ['privada', secret[0], secret[1], hand],
  ];
  const estimates = voting(['Estimación pública', { interaction: 'public' }], ['Estimación privada', { interaction: 'private' }]);
  const modeProfiles = {
    impostor: roles, espia: roles,
    mentiroso: [
      ['oral', 'Respuestas en voz alta', { mode: 'oral' }, [...hand, 'debating']],
      ['escrito', 'Respuestas por escrito', { mode: 'escrito' }, ['pass', 'noElimination']],
    ],
    lobos: [['papeles', 'Deducción con roles', {}, ['pass', 'noTyping']]],
    cifras: [['privada', 'Estimaciones secretas', {}, hand]],
    aojo: [...estimates, ['oral', 'Una persona anota', { interaction: 'oral' }, [...table, 'debating']]],
    precio: estimates,
    subasta: [['pujas', 'Subasta libre', { decision: 0 }, table], ['reloj', 'Subasta con reloj', { decision: 20 }, [...table, 'timed']]],
    prefieres: [...voting(['En voz alta', { interaction: 'public' }], ['Voto privado', { interaction: 'private' }]),
      ['recuento', 'Recuento manual', { interaction: 'manual' }, [...table, 'large']]],
    detallazo: [...voting(['En voz alta', { interaction: 'public' }], ['Voto privado', { interaction: 'private' }]),
      ['debate', 'Solo debatir', { interaction: 'debate' }, [...table, 'debating', 'large']]],
    probable: voting(['Señalando', { mode: 'oral' }], ['Voto secreto', { mode: 'voto' }]),
    diez: voting(['En voz alta', { mode: 'oral' }], ['Notas privadas', { mode: 'nota' }]),
    conocemos: [
      ['oral', 'Predicciones en voz alta', { interaction: 'public' }, [...hand, 'debating']],
      ['privada', 'Predicciones privadas', { interaction: 'private' }, hand],
    ],
    quienlodijo: [
      ['debate', 'Adivinar autores entre todos', { competitive: false }, ['pass', 'noElimination', 'debating']],
      ['oral', 'Competir en voz alta', { competitive: true, predictions: 'public' }, ['pass', 'noElimination', 'debating']],
      ['privada', 'Competir en privado', { competitive: true, predictions: 'private' }, ['pass', 'noElimination']],
    ],
    bomba: [
      ['abierta', 'Bomba abierta', { format: 'open' }, [...hand, 'large', 'timed']],
      ['explosiones', 'Por explosiones', { format: 'explosions' }, [...hand, 'large', 'timed']],
      ['vidas', 'Por vidas', { format: 'lives' }, ['pass', 'noTyping', 'large', 'timed']],
    ],
    charadas: [
      ['frente', 'Móvil en la frente', { format: 'classic' }, [...hand, 'large', 'timed']],
      ['cuatro', 'Cuatro rondas', { format: 'cuatro' }, [...hand, 'large', 'teams', 'timed']],
    ],
    prohibidas: [
      ['individual', 'Turnos individuales', { teams: false }, [...hand, 'large', 'timed']],
      ['equipos', 'Por equipos', { teams: true }, [...hand, 'large', 'teams', 'timed']],
    ],
    onda: [
      ['consenso', 'Consenso cooperativo', { mode: 'coop' }, ['pass', 'noElimination', 'coop']],
      ['privada', 'Apuestas individuales', { mode: 'individual' }, ['pass', 'noElimination']],
    ],
    contrasena: [
      ['coop', 'Cooperativo', { mode: 'coop' }, [...hand, 'coop']],
      ['individual', 'Individual', { mode: 'individual' }, hand],
      ['equipos', 'Por equipos', { mode: 'equipos' }, [...hand, 'teams', 'large']],
    ],
    ranking: [
      ['consenso', 'Consenso del grupo', { mode: 'consensus' }, [...table, 'coop']],
      ['publica', 'Individual público', { mode: 'public' }, table],
      ['privada', 'Individual privado', { mode: 'private' }, hand],
    ],
    pistaunica: [
      ['coop', 'Cooperativo', { mode: 'coop' }, ['pass', 'noElimination', 'coop']],
      ['equipos', 'Por equipos', { mode: 'equipos' }, ['pass', 'noElimination', 'teams']],
    ],
    azar: [
      ['dedos', 'Dedos', { mode: 'dedos' }, table],
      ['flecha', 'Flecha', { mode: 'flecha' }, [...table, 'large']],
      ['ruleta', 'Ruleta', { mode: 'ruleta' }, ['center', 'noElimination', 'large']],
    ],
    verdadreto: [['ronda', 'Verdades y retos', {}, [...table, 'debating']]],
    rompehielos: [['oral', 'Conversación abierta', {}, [...table, 'large', 'debating']]],
    yonunca: [['oral', 'En voz alta', {}, [...table, 'large']]],
    invento: [['preguntas', 'Preguntas por turnos', {}, table]],
    apuesto: [['retos', 'Retos y apuestas', {}, table]],
    cinco: [['reloj', 'Respuestas contrarreloj', {}, [...table, 'timed']]],
  };
  C.gameModes = (g) => (modeProfiles[g.id] || []).map(([id, label, values, tags]) => ({ id, label, values, tags }));
  C.gameTraits = (g) => C.unique(C.gameModes(g).flatMap((mode) => mode.tags));
  C.matchMode = (g, f) => {
    const meta = C.catalog[g.id];
    if (!meta || f.style && meta[0] !== f.style || f.minutes && meta[1] > Number(f.minutes)) return null;
    const saved = C.loadCfg(g), n = Number(f.players) || saved.players.length;
    const intents = Array.isArray(f.intent) ? f.intent : f.intent ? [f.intent] : [];
    const matching = C.gameModes(g).filter((mode) => intents.every((tag) => mode.tags.includes(tag)) &&
      (!(f.players || intents.length) || C.modeProblem(g, n, mode, saved) == null));
    return matching.find((mode) => Object.entries(mode.values).every(([key, value]) => saved.s[key] === value)) || matching[0] || null;
  };
  C.matches = (g, f) => !!C.matchMode(g, f);

  C.customBank = (g, kind) => kind ? C.content[g.custom.bank][kind] : C.content[g.custom.bank];
  C.customValue = (g) => g.custom.dual
    ? Object.fromEntries(['verdad', 'reto'].map((kind) => [kind, C.customBank(g, kind).custom || []]))
    : C.customBank(g).custom || [];
  C.applyCustom = (g, value) => {
    if (g.custom.dual) ['verdad', 'reto'].forEach((kind) => (C.customBank(g, kind).custom = value[kind] || []));
    else C.customBank(g).custom = value;
    if (C.invalidateCatalogue) C.invalidateCatalogue();
  };
  C.hasCustom = (g) => g.custom && (g.custom.dual ? Object.values(C.customValue(g)).some((a) => a.length) : C.customValue(g).length > 0);
  C.parseCustom = (g, text) => {
    const parts = { impostor: 2, mentiroso: 2, prefieres: 2, onda: 2 }[g.id];
    const lines = text.split('\n').map((s) => s.trim()).filter(Boolean);
    return C.unique(lines.map((line, i) => {
      const fixed = g.custom.fix ? g.custom.fix(line) : line;
      if (!fixed || fixed.length > 500 || (parts && (fixed.split('|').length !== parts || fixed.split('|').some((s) => !s.trim()))))
        throw new Error('Revisa la línea ' + (i + 1) + ': ' + g.custom.hint);
      return fixed;
    }));
  };

  const estimateCards = (cats) => C.pool(C.content.cifras, cats)
    .flatMap((x) => [[x[0], x[1], x[2], x[6], x[7]], [x[3], x[4], x[5], x[6], x[7]]])
    .concat(C.pool(C.content.estimaciones, cats));
  C.estimateTopics = [
    { id: 'deporte', label: 'Deporte', text: /baloncesto|balón|Messi|Barça|fútbol|maratón|estadio|Usain Bolt|olímpic|Wimbledon|fórmula 1|Le Mans|\bNBA\b|La Vuelta|Eurocopa|jabalina|atletismo|Sotomayor|Duplantis/i },
    { id: 'espacio', label: 'Astronomía', text: /Tierra a la Luna|del Sol|solar|universo|Venus|Neptuno|Marte|Saturno|Júpiter|Apolo 1[17]|Saturno V|estación espacial|telescopio espacial|transbordador espacial/i },
    { id: 'geografia', label: 'Geografía y lugares', text: /municipios|Everest|cascada|Burj Khalifa|Gran Cañón|océano|Sahara|superficie terrestre|Estatua de la Libertad|Torre Eiffel|San Mamés|Oceanogràfic|London Eye|Sagrada Familia|Museo del Prado|canal de Panamá|Skytree|monte Fuji|Mammoth Cave|Barrera de Coral|Torre CN|Taj Mahal|Trans Canada Trail/i },
  ];
  const estimateFamilies = [
    ['planetas', 'Planetas', /planeta|Mercurio|Venus|Marte|Júpiter|Saturno|Urano|Neptuno|Tierra al Sol/i],
    ['eiffel', 'Torre Eiffel', /Torre Eiffel/i],
    ['libertad', 'Estatua de la Libertad', /Estatua de la Libertad/i],
    ['canon', 'Gran Cañón', /Gran Cañón|río Colorado/i],
    ['puentes', 'Puentes y túneles', /puente|túnel|Eurotúnel/i],
    ['aviones', 'Aviones', /Airbus|Boeing|necesita un avión|aviación/i],
    ['acuarios', 'Acuarios', /Oceanogràfic|Oceanário|acuario/i],
    ['atracciones', 'Atracciones', /London Eye|PortAventura|montaña rusa/i],
    ['aforos', 'Aforos y plazas', /plazas|espectadores|pasajeros|aforo|caben/i],
    ['espacio', 'Espacio', /Luna|vía láctea|galaxia|universo|astronómic|año[s]? luz/i],
    ['cuerpo', 'Cuerpo humano', /cuerpo humano|huesos|cerebro|neuronas|corazón|piel|sangre|persona adulta|dientes/i],
    ['deporte', 'Deporte', C.estimateTopics[0].text],
    ['geografia', 'Geografía', C.estimateTopics[2].text],
    ['medidas', 'Medidas y distancias', /mide|altura|anchura|envergadura|longitud|distancia/i],
    ['fechas', 'Fechas y antigüedad', /en qué año|hace cuántos años/i],
    ['poblacion', 'Población', /habitantes|población/i],
    ['internet', 'Internet y tecnología', /internet|vídeo|Instagram|YouTube|Google|TikTok|Wikipedia|ChatGPT|WhatsApp/i],
    ['comida', 'Comida y bebida', /kcal|calorías|Nutella|alimento|pizza/i],
  ];
  C.estimateFamily = ([question]) => estimateFamilies.find(([, , pattern]) => pattern.test(question))?.[0] || 'otras';
  C.estimateFamilyLabels = Object.fromEntries(estimateFamilies.map(([id, label]) => [id, label]));
  C.estimatePool = (s) => {
    const selected = C.estimateTopics.filter((topic) => s.cats.includes(topic.id));
    const themed = selected.length ? estimateCards(C.unique(Object.keys(C.content.cifras).concat(Object.keys(C.content.estimaciones))))
      .filter(([question]) => selected.some(({ text }) => text.test(question))) : [];
    return C.unique(estimateCards(s.cats).concat(themed));
  };
  C.usesCategories = (g, s) => !(g.id === 'impostor' && s.mode === 'parecida' || g.id === 'charadas' && s.format === 'cuatro' && s.deckSource === 'custom');
  const broadBomb = new Set(['Frutas', 'Partes del cuerpo', 'Prendas de ropa', 'Cosas que hay en una cocina', 'Medios de transporte',
    'Cosas que llevas a la playa', 'Muebles', 'Bebidas', 'Animales con cuatro patas', 'Juguetes', 'Cosas redondas', 'Postres',
    'Capitales del mundo', 'Instrumentos musicales', 'Marcas de coches', 'Películas de animación', 'Series de televisión', 'Videojuegos',
    'Cantantes o grupos', 'Juegos de mesa', 'Deportes con pelota', 'Platos de restaurante', 'Cosas que dan miedo', 'Cosas que hacen ruido',
    'Cosas que caben en un bolsillo', 'Excusas para llegar tarde']);
  const strictBomb = new Set(['Planetas y cuerpos del sistema solar', 'Elementos químicos', 'Monedas del mundo',
    'Pintores, escritores o músicos clásicos', 'Huesos y órganos del cuerpo', 'Ciudades con playa',
    'Canciones del verano', 'Cosas que se hacen en una feria', 'Palabras que empiezan por «des-»',
    'Palabras que terminan en «-ción»', 'Palabras que riman con «sol»', 'Palabras con cinco letras', 'Profesiones con uniforme']);
  C.bombDifficulty = (card) => broadBomb.has(card) ? 'broad' : strictBomb.has(card) ? 'strict' : null;
  C.bombPool = (s) => {
    const pool = C.pool(C.content.bomba, s.cats);
    return !s.bombDifficulty || s.bombDifficulty === 'all' ? pool :
      pool.filter((card) => C.bombDifficulty(card) === s.bombDifficulty || s.cats.includes('custom') && C.content.bomba.custom?.includes(card));
  };
  const mimeAndSounds = new Set(['Elefante', 'Serpiente', 'Gallina', 'Mono', 'Rana', 'Caballo', 'Gato', 'Abeja', 'Foca', 'Burro', 'Mosquito', 'Búho',
    'Tocar la guitarra', 'Lavarse los dientes', 'Freír un huevo', 'Estornudar', 'Escribir a máquina', 'Pasear al perro', 'Aplaudir',
    'Bombero', 'Dentista', 'Carpintero', 'Aspiradora', 'Microondas', 'Tijeras', 'Secador', 'Lavadora', 'Trompeta', 'Martillo',
    'Despertador', 'Cafetera', 'Globo', 'Batidora', 'Tostadora', 'Cepillo de dientes', 'Zombi', 'Robot', 'Fantasma', 'Hombre lobo',
    'Tocar el bajo', 'Tocar la armónica', 'Tocar los platillos', 'Dar un golpe de tenis']);
  C.cuatroActable = (card) => mimeAndSounds.has(card);
  C.cuatroPool = (s) => {
    const factory = s.deckSource === 'custom' ? [] : C.pool(C.content.charadas, s.cats.filter((id) => id !== 'custom'));
    const custom = s.deckSource === 'catalog' ? [] : C.content.charadas.custom || [];
    return C.unique(factory.concat(custom));
  };
  C.decks = (g, s) => {
    if (['lobos', 'azar', 'fiesta'].includes(g.id)) return [];
    if (g.id === 'verdadreto') return ['verdad', 'reto'].map((kind) => ({ key: 'vr-' + kind, label: kind === 'verdad' ? 'Verdades' : 'Retos', pool: C.pool(C.content.verdadreto[kind], s.cats), optional: true }));
    if (g.id === 'impostor' && s.mode === 'parecida') return [{ key: 'impostor-pares', label: 'Parejas', pool: C.content.impostorPares }];
    if (g.id === 'charadas' && s.format === 'cuatro') return [{ key: 'cuatro', label: 'Mazo de Cuatro rondas', pool: C.cuatroPool(s), optional: true }];
    if (g.id === 'bomba') return [{ key: 'bomba', label: 'Tarjetas', pool: C.bombPool(s) }];
    const key = g.id, bank = { precio: 'precios' }[key] || key;
    const content = key === 'cifras' && C.impostorCifras ? C.impostorCifras : C.content[bank];
    const pool = ['aojo', 'subasta'].includes(key) ? C.numberDeck(key, s) : C.pool(content, s.cats);
    return [{ key, label: 'Tarjetas', pool, repeat: key === 'onda' }];
  };

  /* Fusiona también los nombres del marcador anterior, conservando la primera grafía. */
  C.nightRows = () => {
    const rows = new Map();
    Object.entries(C.store.get('night', {})).forEach(([name, wins]) => {
      const label = C.cleanName(name), key = C.playerKey(label);
      if (!key || !Number.isInteger(wins) || wins < 0) return;
      if (rows.has(key)) rows.get(key).wins += wins;
      else rows.set(key, { name: label, wins });
    });
    return rows;
  };
  C.nightAdjust = (name, delta) => {
    const rows = C.nightRows(), key = C.playerKey(name);
    if (!key) return;
    const row = rows.get(key) || { name: C.cleanName(name), wins: 0 };
    row.wins = Math.max(0, row.wins + delta);
    rows.set(key, row);
    C.store.set('night', Object.fromEntries(Array.from(rows.values(), (r) => [r.name, r.wins])));
  };
  C.nightAdd = (names) => Array.from(new Set(names.map(C.playerKey))).forEach((key) => C.nightAdjust(names.find((n) => C.playerKey(n) === key), 1));

  const plain = (v) => v && typeof v === 'object' && !Array.isArray(v);
  const strings = (v, max, length) => Array.isArray(v) && v.length <= max && v.every((s) => typeof s === 'string' && s.length <= length);
  const fail = (key) => { throw new Error('La copia contiene un valor no válido: ' + key + '.'); };
  function validEntry(key, value) {
    const g = C.games.find((it) => key === 'cfg:' + it.id || key === 'custom:' + it.id);
    if (key.startsWith('cfg:')) {
      if (!g || !plain(value) || !strings(value.players, g.max || 20, 16) || !plain(value.s)) fail(key);
      if (value.known != null && !strings(value.known, 100, 80)) fail(key);
      for (const [name, val] of Object.entries(value.s)) {
        if (name === 'cats') { if (!strings(val, 100, 80)) fail(key); continue; }
        if (name === 'teamMap') { if (!Array.isArray(val) || val.length > 20 || val.some((v) => !Number.isInteger(v) || v < 0 || v > 9)) fail(key); continue; }
        const setting = (g.settings || []).find((s) => s.key === name);
        if (!setting || (setting.type === 'toggle' ? typeof val !== 'boolean' : setting.type === 'step' ? !Number.isFinite(val) : !setting.options.some(([v]) => v === val))) fail(key);
      }
    } else if (key.startsWith('custom:')) {
      if (!g || !g.custom) fail(key);
      const check = (list) => {
        if (!strings(list, 2000, 500)) fail(key);
        C.parseCustom(g, list.join('\n'));
      };
      if (g.custom.dual) {
        if (!plain(value) || Object.keys(value).some((k) => !['verdad', 'reto'].includes(k))) fail(key);
        ['verdad', 'reto'].forEach((kind) => check(value[kind]));
      } else check(value);
    } else if (key.startsWith('used:')) {
      const keys = C.games.filter((game) => !['lobos', 'azar', 'fiesta', 'verdadreto'].includes(game.id)).map((game) => game.id).concat('impostor-pares', 'vr-verdad', 'vr-reto', 'facts', 'cuatro');
      if (!keys.includes(key.slice(5)) || !strings(value, 20000, 32)) fail(key);
    } else if (key === 'night') {
      if (!plain(value) || Object.entries(value).some(([name, n]) => !name.trim() || name.length > 80 || !Number.isInteger(n) || n < 0 || n > 1000000)) fail(key);
    } else if (key === 'last') { if (!strings(value, 20, 16)) fail(key); }
    else if (['fav', 'recent'].includes(key)) { if (!strings(value, 100, 80) || value.some((id) => !C.games.some((game) => game.id === id))) fail(key); }
    else if (['sound', 'vibration', 'sharedFacts', 'factsMigration'].includes(key)) { if (typeof value !== 'boolean') fail(key); }
    else if (key === 'groups') {
      if (!Array.isArray(value) || value.length > 100 || value.some((v) => !plain(v) || typeof v.name !== 'string' || v.name.length > 40 || !strings(v.players, 20, 16))) fail(key);
    } else if (key === 'filters') {
      if (!strings(value, 6, 30) || value.some((v) => !['materials', 'apps', 'thirdParty', 'contact', 'effort', 'exposure'].includes(v))) fail(key);
    } else if (key === 'hiddenCards') { if (!strings(value, 20000, 80)) fail(key); }
    else if (key === 'feedback') {
      if (!Array.isArray(value) || value.length > 500 || value.some((v) => !plain(v) || typeof v.id !== 'string' || v.id.length > 100 || typeof v.reason !== 'string' || v.reason.length > 100 || typeof v.comment !== 'string' || v.comment.length > 1500 || typeof v.game !== 'string' || v.game.length > 80 || typeof v.date !== 'string' || v.date.length > 40)) fail(key);
    }
    else if (key === 'pen') {
      if (!plain(value) || typeof value.on !== 'boolean' || !strings(value.lists, 3, 10) || value.lists.some((k) => !['suaves', 'retos', 'beber'].includes(k)) || !strings(value.custom, 2000, 500)) fail(key);
    } else if (key === 'menu') {
      if (!plain(value) || !Number.isInteger(value.players) || value.players < 0 || value.players > 20 || ![0, 5, 15, 30].includes(value.minutes) || !['', 'conversacion', 'deduccion', 'accion'].includes(value.style)) fail(key);
    } else fail(key);
  }
  C.exportData = () => {
    const data = Object.create(null);
    if (C.guest) {
      C.guestEntries().forEach(([key, value]) => { if (key !== 'menu') { validEntry(key, value); data[key] = value; } });
      return { app: 'Corrillo', version: 1, exportedAt: new Date().toISOString(), data };
    }
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key.startsWith('corrillo:') && key !== 'corrillo:menu') {
        const name = key.slice(9), value = JSON.parse(localStorage.getItem(key));
        validEntry(name, value);
        data[name] = value;
      }
    }
    return { app: 'Corrillo', version: 1, exportedAt: new Date().toISOString(), data };
  };
  C.readBackup = (text) => {
    if (text.length > 2000000) throw new Error('La copia supera los 2 MB.');
    let backup;
    try { backup = JSON.parse(text); } catch (e) { throw new Error('El archivo no contiene una copia JSON válida.'); }
    if (!plain(backup) || backup.app !== 'Corrillo' || backup.version !== 1 || !plain(backup.data)) throw new Error('Esta copia no es de Corrillo o usa otra versión.');
    Object.entries(backup.data).forEach(([key, value]) => validEntry(key, value));
    return backup;
  };
  C.importData = (backup) => {
    const checked = C.readBackup(JSON.stringify(backup));
    const entries = Object.entries(checked.data).filter(([key]) => key !== 'menu'), previous = entries.map(([key]) => [key, localStorage.getItem('corrillo:' + key)]);
    try { entries.forEach(([key, value]) => localStorage.setItem('corrillo:' + key, JSON.stringify(value))); }
    catch (e) {
      let restored = true;
      try {
        previous.forEach(([key]) => localStorage.removeItem('corrillo:' + key));
        previous.forEach(([key, value]) => { if (value != null) localStorage.setItem('corrillo:' + key, value); });
      } catch (ignored) { restored = false; }
      throw new Error(restored ? 'No se ha podido restaurar la copia. Se han conservado los datos anteriores.' : 'El navegador ha bloqueado el almacenamiento durante la restauración. Conserva tu copia y vuelve a intentarlo.');
    }
    C.resetDeckMemory();
    C.loadCustom();
    C.sound.on = C.store.get('sound', true);
  };
  C.loadCustom = () => C.games.forEach((g) => {
    if (g.custom) C.applyCustom(g, C.store.get('custom:' + g.id, g.custom.dual ? { verdad: [], reto: [] } : []));
  });
  C.download = (name, blob) => {
    const url = URL.createObjectURL(blob), a = C.h('a', { href: url, download: name });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  C.backupPanel = () => {
    const { h, btn } = C, note = h('p', { class: 'warn', role: 'status' });
    const input = h('input', { type: 'file', accept: '.json,application/json', hidden: true, 'aria-label': 'Elegir copia de Corrillo', onchange: async () => {
      const file = input.files[0];
      if (!file) return;
      try {
        if (file.size > 2000000) throw new Error('La copia supera los 2 MB.');
        const backup = C.readBackup(await file.text());
        if (!await C.confirm('Se restaurarán los ajustes, preguntas e historial incluidos en la copia. Los demás datos se conservarán.', 'Restaurar', 'Cancelar')) return;
        C.importData(backup);
        note.textContent = 'Copia restaurada.';
      } catch (e) { note.textContent = e.message; }
      finally { input.value = ''; }
    } });
    return h('div', { class: 'stack' },
      h('p', { class: 'muted' }, 'Guarda una copia para cambiar de móvil o recuperar tus preguntas, jugadores, ajustes y marcador. El archivo incluye los nombres y textos que hayas escrito.'),
      btn('Descargar copia', () => {
        try { C.download('corrillo-copia.json', new Blob([JSON.stringify(C.exportData(), null, 2)], { type: 'application/json' })); }
        catch (e) { note.textContent = e.message; }
      }, 'primary'), btn('Restaurar una copia', () => input.click()), input, note);
  };
  C.sourceNote = (question) => {
    const source = (C.sources || []).find((s) => s.question === question);
    if (!source) return null;
    return C.h('div', { class: 'muted small source' }, source.precision && C.h('p', null, source.precision),
      source.asof && C.h('p', null, 'Referencia del dato: ' + source.asof),
      source.urls.map((url, i) => [i ? ' · ' : '', C.h('a', { href: url, target: '_blank', rel: 'noopener' }, 'Fuente' + (source.urls.length > 1 ? ' ' + (i + 1) : ''))]), ' · Revisado: ' + source.checked);
  };
})(Corrillo);
