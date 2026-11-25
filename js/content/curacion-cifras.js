/* Edición del mazo tras la revisión de A ojo y El Espía. */
(function (C) {
  'use strict';
  const checked = '2026-11-24';
  // Solo se consulta cuando un historial anterior a los datos compartidos se importa por primera vez.
  const archive = C.factualArchive = { pairs: [], singles: [] };
  const update = (bank, from, title, value, url, asof, precision) => {
    const record = C.sources.find((source) => source.bank === bank && source.question === from);
    const side = bank === 'cifras' && Object.values(C.content.cifras).some((items) => items.some((item) => item[3] === from)) ? 3 : 0;
    const changes = { [side]: title };
    if (value != null) changes[side + 1] = value;
    C.reviseFact(bank, from, url ? [url] : record.urls, asof || record.asof, precision || record.precision, changes);
    C.sources.at(-1).checked = checked;
  };
  update('cifras', '¿Cuántos habitantes tenía España el 1 de enero de 2025, redondeando al millón?',
    '¿Cuántos habitantes tenía España el 1 de enero de 2025?', 49128297,
    'https://ine.es/dyngs/Prensa/CensoVariables2025.htm', '2025-01-01', 'Población residente en el Censo Anual de Población del INE.');
  update('cifras', '¿Cuántos habitantes tenía Italia el 1 de enero de 2025, redondeando al millón?',
    '¿Cuántos habitantes tenía Italia al cierre de 2024?', 58943464,
    'https://www.istat.it/comunicato-stampa/censimento-e-dinamica-della-popolazione-anno-2024/', '2024-12-31', 'Población residente del censo definitivo de Istat.');
  update('cifras', '¿Cuántos huesos tiene un recién nacido, aproximadamente, redondeando a la centena?',
    '¿Hasta cuántos huesos puede tener un recién nacido, aproximadamente?', 300,
    'https://health.clevelandclinic.org/how-many-bones-does-a-baby-have', 'Ficha clínica de 2024', 'Se usa el extremo superior del intervalo de 275 a 300. Algunos huesos pueden haberse fusionado ya antes del nacimiento.');
  update('estimaciones', '¿En qué año desarrolló Ray Tomlinson el correo entre ordenadores de ARPANET?',
    '¿En qué año se envió el primer correo electrónico entre dos ordenadores?');

  function question(title, value, unit, url, asof, precision) {
    return { item: [title, value, unit], url, asof, precision };
  }
  function source(bank, q) {
    C.sources.push({ bank, question: q.item[0], urls: [q.url], checked, asof: q.asof, precision: q.precision });
  }
  function solo(category, item) {
    (C.content.estimaciones[category] ||= []).push(item);
  }
  function newSolo(category, q) {
    solo(category, [...q.item, 0, 0]);
    source('estimaciones', q);
  }

  const prado = question('¿En qué año abrió sus puertas el Museo del Prado?', 1819, '',
    'https://servicios.museodelprado.es/doclinks/pdf/visita/plano/m/2025/plano_esp.pdf?v=20250314',
    'Apertura del museo en 1819', 'Abrió al público con el nombre de Museo Real de Pinturas.');
  const oceanos = question('¿Cuántos litros de agua caben en el tanque de tiburones del Oceanogràfic de València?', 6000000, 'litros',
    'https://www.oceanografic.org/habitat/oceanos/', 'Ficha del hábitat Océanos', 'Volumen indicado en la ficha del hábitat. Las dos torres y el túnel forman un único tanque.');
  const nutella = question('¿Cuántas kilocalorías aporta una ración de 15 g de Nutella?', 80, 'kcal',
    'https://www.nutella.com/es/es/productos/nutella', 'Ficha de Nutella en España', 'Valor energético de una ración de 15 g según la tabla del fabricante.');
  const reels = question('¿Cuántos segundos duraban como máximo los Reels cuando Instagram los lanzó?', 15, 's',
    'https://about.fb.com/es/news/2020/08/presentamos-instagram-reels/', '2020-08-05', 'Límite del lanzamiento. Instagram lo amplió con el tiempo.');

  const replace = new Map([
    ['¿En qué año volaron por primera vez los hermanos Wright?', prado],
    ['¿Cuántas veces late un corazón en treinta días si late unas cien mil veces al día?', oceanos],
    ['¿Cuántas kilocalorías aporta un plátano crudo de 118 g de parte comestible, según USDA SR Legacy?', nutella],
  ]);
  const retired = new Set([
    ...replace.keys(),
    '¿Cuántos segundos duraba como máximo un vídeo de Vine cuando se lanzó en 2013?',
    '¿Cuántos caracteres del alfabeto GSM básico de siete bits caben en un único SMS?',
    '¿Cuántos kilómetros recorre el itinerario histórico Moscú–Vladivostok recogido en el horario de 2019?',
    '¿Cuántos metros de altura tiene el Mulhacén?',
    '¿A cuántos km/h cae aproximadamente un paracaidista con el vientre hacia abajo, redondeando a la centena?',
    '¿Cuántos azulejos recubren las cubiertas de la Ópera de Sídney?',
    '¿Hace cuántos años se estableció el curso del Colorado por el Gran Cañón, aproximadamente?',
    // Se conservan las variantes más distintas de cada tema y un solo enunciado para la altura del Everest.
    '¿Cuántos metros mide el Everest?',
    '¿Cuántos metros mide solo la Estatua de la Libertad, sin su pedestal, redondeando?',
    '¿Cuántos centímetros mide el dedo índice de la Estatua de la Libertad?',
    '¿Cuántos centímetros mide la nariz de la Estatua de la Libertad?',
    '¿Cuántos centímetros mide el brazo derecho de la Estatua de la Libertad?',
    '¿Cuántas toneladas pesa la estructura metálica de la Torre Eiffel?',
    '¿Cuántas piezas de hierro forman la Torre Eiffel?',
    '¿Cuántos kilómetros mide el Gran Cañón en su parte más ancha, redondeando?',
    '¿Cuántos años terrestres tarda Júpiter en dar una vuelta al Sol, redondeando?',
    '¿Cuántos años terrestres tarda Saturno en dar una vuelta al Sol, redondeando?',
    '¿Cuántos kilómetros mide el diámetro ecuatorial de Urano, aproximadamente?',
    '¿Cuántos kilómetros mide el diámetro ecuatorial de Neptuno, aproximadamente?',
    ...['Mercurio', 'Venus', 'Júpiter', 'Saturno', 'Urano'].map((planet) => '¿A cuántos kilómetros del Sol está ' + planet + ' de media, aproximadamente?'),
  ]);

  C.sources = C.sources.filter((record) => !['cifras', 'estimaciones'].includes(record.bank) || !retired.has(record.question));
  for (const [category, items] of Object.entries(C.content.estimaciones)) {
    archive.singles.push(...items.filter((item) => retired.has(item[0])));
    C.content.estimaciones[category] = items.filter((item) => !retired.has(item[0]));
  }
  for (const [category, items] of Object.entries(C.content.cifras)) {
    C.content.cifras[category] = items.flatMap((pair) => {
      const sides = [pair.slice(0, 3), pair.slice(3, 6)], limits = pair.slice(6);
      if (sides.every(([title]) => !retired.has(title))) return [pair];
      archive.pairs.push(pair);
      archive.singles.push(...sides.map((side) => [...side, ...limits]));
      const kept = sides.flatMap((side) => {
        const replacement = replace.get(side[0]);
        if (replacement) {
          source('cifras', replacement);
          return [replacement.item];
        }
        return retired.has(side[0]) ? [] : [side];
      });
      if (kept.length === 2) return [[...kept.flat(), ...limits]];
      if (kept.length === 1) {
        const [side] = kept;
        solo(category, [...side, ...limits]);
        C.sources.find((record) => record.bank === 'cifras' && record.question === side[0]).bank = 'estimaciones';
      }
      return [];
    });
  }
  newSolo('internet', reels);

  const avlo = question('¿Cuántos pasajeros caben en un tren Avlo de la serie 106?', 581, 'pasajeros',
    'https://grupo.renfe.com/es/en/discover-renfe/our-trains/s-106', 'Serie S-106 incorporada en 2024', 'Capacidad de la configuración Avlo. La configuración AVE del mismo tren lleva un número distinto de plazas.');
  const ferry = question('¿Cuántos vehículos puede llevar el ferry Eleanor Roosevelt de Baleària?', 450, 'vehículos',
    'https://www.balearia.com/es/flota/ferry-eleanor-roosevelt', 'Ficha del buque', 'Capacidad de vehículos publicada por la naviera.');
  C.content.cifras.records.push([...avlo.item, ...ferry.item, 0, 0]);
  source('cifras', avlo);
  source('cifras', ferry);

  const sanMames = question('¿Cuántos espectadores caben en San Mamés, el estadio del Athletic Club?', 53331, 'espectadores',
    'https://sanmames.athletic-club.eus/san-mames/', 'Ficha del estadio', 'Capacidad de las instalaciones publicada por el Athletic Club.');
  const londonEye = question('¿Cuántas personas caben en una cabina de la noria London Eye?', 25, 'plazas',
    'https://www.londoneye.com/plan-your-visit/information-and-support/faqs/', 'Información al visitante del London Eye', 'Capacidad máxima de una cabina según el operador.');
  newSolo('records', sanMames);
  newSolo('records', londonEye);
  newSolo('general', question('¿Cuántos centímetros mide de ancho el Guernica de Picasso?', 776.6, 'cm',
    'https://museoreinasofia.es/colecciones/obra/guernica/', 'Ficha DE00050 del Museo Reina Sofía', 'Anchura del lienzo según la ficha de la obra.'));
  newSolo('general', question('¿Cuántas torres proyectó Gaudí para la Sagrada Familia?', 18, 'torres',
    'https://sagradafamilia.org/documents/20142/1820631/cuaderno%2B4.pdf/268c4c92-56d5-ee70-e795-c79b8d9b6476', 'Proyecto de Gaudí', 'Torres del proyecto arquitectónico completo.'));
  newSolo('pop', question('¿Cuántas piezas tiene el LEGO del Halcón Milenario del set 75192?', 7541, 'piezas',
    'https://www.lego.com/es-es/service/building-instructions/75192', 'Set 75192 de 2017', 'Piezas declaradas por LEGO para este modelo.'));

  function pairQuestions(category, first, second) {
    C.content.cifras[category].push([...first.item, ...second.item, 0, 0]);
    source('cifras', first);
    source('cifras', second);
  }
  function unpair(category, title) {
    const pairs = C.content.cifras[category], index = pairs.findIndex((pair) => pair[0] === title);
    if (index < 0) throw new Error('No se encuentra la pareja de cifras: ' + title);
    const [pair] = pairs.splice(index, 1);
    archive.pairs.push(pair);
    return [pair.slice(0, 3), pair.slice(3, 6)];
  }
  function keepSolo(category, item) {
    solo(category, [...item, 0, 0]);
    C.sources.find((record) => record.bank === 'cifras' && record.question === item[0]).bank = 'estimaciones';
  }
  const [onu, adult] = unpair('general', '¿Cuántos Estados miembros integraban la ONU en noviembre de 2026?');
  const [sound, newborn] = unpair('ciencia', '¿A cuántos metros por segundo viaja el sonido por aire a 20 °C, aproximadamente?');
  keepSolo('general', onu);
  keepSolo('ciencia', sound);
  C.content.cifras.ciencia.push([...adult, ...newborn, 0, 0]);
  const [a380, stairs] = unpair('records', '¿Cuántos pasajeros admite como máximo la certificación del Airbus A380?');
  unpair('records', avlo.item[0]);
  keepSolo('records', stairs);
  keepSolo('records', ferry.item);
  C.content.cifras.records.push([...a380, ...avlo.item, 0, 0]);

  const goldenGate = question('¿Cuántos metros separan las dos torres principales del puente Golden Gate?', 1280, 'm',
    'https://www.goldengate.org/bridge/history-research/statistics-data/design-construction-stats/', 'Ficha técnica del puente', 'Distancia del tramo central entre torres.');
  const akashi = question('¿Cuántos metros separan las dos torres principales del puente de Akashi Kaikyō, en Japón?', 1991, 'm',
    'https://www.jb-honshi.co.jp/english/corp_index/technology/introduction/introduction_akashi.html', 'Ficha técnica del gestor', 'Longitud del tramo central entre torres.');
  pairQuestions('records', goldenGate, akashi);
  const beluga = question('¿Cuántos metros mide de largo el avión de carga Airbus BelugaXL?', 63.1, 'm',
    'https://www.airbus.com/en/products-services/commercial-aircraft/freighter/beluga', 'Ficha del BelugaXL', 'Longitud total publicada por el fabricante.');
  const shambhala = question('¿A cuántos metros de altura llega la subida de Shambhala, en PortAventura?', 76, 'm',
    'https://www.portaventuraworld.com/blog/shambhala-de-portaventura-el-mitico-reino', 'Ficha de la atracción', 'Altura de la subida inicial. La primera caída es algo mayor porque termina bajo la cota de salida.');
  pairQuestions('records', beluga, shambhala);
  newSolo('records', question('¿Cuántos kilómetros mide el tramo del Eurotúnel que pasa bajo el mar?', 37, 'km',
    'https://www.getlinkgroup.com/en/our-group/eurotunnel/channel-tunnel/', 'Ficha del Eurotúnel', 'Longitud del tramo submarino publicada por el operador, redondeada al kilómetro.'));
  const buzzTitle = '¿Cuántos litros caben en el maletero de la Volkswagen ID. Buzz de 2022?';
  const oldBuzz = '¿Cuántos litros caben en el maletero de la Volkswagen ID. Buzz de 2022 con sus cinco plazas en uso?';
  newSolo('cotidiano', question(oldBuzz, 1121, 'litros',
    'https://www.volkswagen-newsroom.com/en/the-new-id-buzz-and-id-buzz-cargo-the-world-premiere-7778/download', 'Ficha de lanzamiento de marzo de 2022', 'Capacidad máxima de equipaje en la versión de pasajeros con las cinco plazas en uso.'));
  update('estimaciones', oldBuzz, buzzTitle);
  const lisboa = question('¿Cuántos litros de agua caben aproximadamente en el tanque central del Oceanário de Lisboa?', 5000000, 'litros',
    'https://oceanario.pt/en/about-us/history/', 'Exposición permanente del Oceanário', 'Volumen aproximado del tanque principal.');
  newSolo('records', lisboa);

  // Las combinaciones de Impostor se pueden cambiar sin mover las preguntas de A ojo de su categoría original.
  const questions = C.estimatePool({ cats: C.unique(Object.keys(C.content.cifras).concat(Object.keys(C.content.estimaciones))) });
  C.impostorCifras = Object.fromEntries(Object.entries(C.content.cifras).map(([category, pairs]) => [category, pairs.slice()]));
  function findQuestion(items, fragment) {
    const matches = items.filter(([title]) => title.includes(fragment));
    if (matches.length !== 1) throw new Error('Se esperaba un solo enunciado para: ' + fragment);
    return matches[0];
  }
  [
    ['general', 'se fundó Google', 'se fundó Google', 'se envió el primer correo electrónico'],
    ['general', 'frontera terrestre portuguesa', 'frontera terrestre portuguesa', 'ruta Madrid–Barcelona de referencia'],
    ['ciencia', 'superficie terrestre está cubierto', 'superficie terrestre está cubierto', 'grados de alcohol tiene el Jägermeister'],
    ['ciencia', 'superficie del Sol', 'radio medio de la Tierra', 'radio medio de Mercurio'],
    ['ciencia', 'late el corazón de un adulto', 'episodios tiene «Friends»', 'episodios tiene «Juego de tronos»', 'cotidiano'],
    ['ciencia', 'se funde el hierro', 'superficie del Sol', 'se funde el hierro'],
    ['ciencia', 'es el cero absoluto', 'se funde el oro', 'se funde el plomo'],
    ['ciencia', 'radio medio de Mercurio', 'artículos tenía aproximadamente Wikipedia', 'bitcoins existirán como máximo', 'general'],
    ['records', 'el punto más hondo del océano', 'altura tiene el Everest', 'altura tiene el Teide'],
    ['records', 'el Burj Khalifa', 'el Burj Khalifa', 'Torre Eiffel con su antena'],
    ['records', 'Torre Eiffel con su antena', 'metros de caída tiene el Salto Ángel', 'Empire State sin contar la antena'],
    ['records', 'kilómetros mide el Tajo', 'kilómetros mide el Tajo', 'separan Madrid y Sevilla por carretera'],
    ['records', 'recorre el Colorado dentro', 'kilómetros mide el río Rin', 'recorre el Colorado dentro'],
    ['records', 'el avión de carga Airbus BelugaXL', 'la subida de Shambhala', 'Gran Cañón en su parte más estrecha'],
    ['cotidiano', 'ruta Madrid–Barcelona de referencia', 'de ancho el Guernica', 'de alto una portería de fútbol'],
    ['cotidiano', 'de alto una canasta de baloncesto', 'de alto una canasta de baloncesto', 'la mano de la Estatua de la Libertad'],
    ['cotidiano', 'de largo el campo del Santiago Bernabéu', 'el avión de carga Airbus BelugaXL', 'de largo el campo del Santiago Bernabéu'],
  ].forEach(([category, original, a, b, target = category]) => {
    const pair = findQuestion(C.content.cifras[category], original);
    const first = findQuestion(questions, a), second = findQuestion(questions, b);
    const deck = C.impostorCifras[category];
    deck.splice(deck.indexOf(pair), 1);
    C.impostorCifras[target].push([...first.slice(0, 3), ...second.slice(0, 3), first[3], first[4]]);
  });

  C.estimatePhotos = {
    '¿Cuántos pasajeros admite como máximo la certificación del Airbus A380?': ['img/cifras/a380.jpg', 'Un Airbus A380 de Emirates visto de lado'],
    [avlo.item[0]]: ['img/cifras/avlo.jpg', 'Un tren Avlo serie 106 en la estación de Barcelona Sants'],
    [sanMames.item[0]]: ['img/cifras/san-mames.jpg', 'Exterior del estadio de San Mamés en Bilbao'],
    [londonEye.item[0]]: ['img/cifras/london-eye.jpg', 'La noria London Eye junto al Támesis'],
    [oceanos.item[0]]: ['img/cifras/oceanografic.jpg', 'Túnel submarino del Oceanogràfic de València'],
    [goldenGate.item[0]]: ['img/cifras/golden-gate.jpg', 'Las dos torres del Golden Gate vistas desde Battery Spencer'],
    [beluga.item[0]]: ['img/cifras/belugaxl.jpg', 'Un Airbus BelugaXL con el fuselaje en forma de beluga'],
    [shambhala.item[0]]: ['img/cifras/shambhala.jpg', 'La subida de la montaña rusa Shambhala'],
    [akashi.item[0]]: ['img/cifras/akashi-kaikyo.jpg', 'Las dos torres del puente de Akashi Kaikyō vistas desde la costa'],
    [lisboa.item[0]]: ['img/cifras/oceanario-lisboa.jpg', 'Peces y una raya en el tanque central del Oceanário de Lisboa'],
    [buzzTitle]: ['img/cifras/volkswagen-id-buzz.jpg', 'Una Volkswagen ID. Buzz Pro verde y blanca'],
  };
})(Corrillo);
