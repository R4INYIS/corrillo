/* Precios fechados, con el desglose disponible al revelar la respuesta. */
(function (C) {
  'use strict';
  const checked = '2026-11-24';
  const current = 'Precio publicado en noviembre de 2026';
  const store = 'España · consulta de noviembre de 2026';
  const madridSports = 'https://sede.madrid.es/UnidadesDescentralizadas/Deportes/Colecciones/ficheros/TarifasD/PreciosPublicos2026.pdf';
  const eiffel = 'https://www.toureiffel.paris/sites/default/files/2024-11/tarifs-janv-2025-en_1.pdf';
  const decathlon = 'https://www.decathlon.es/es/c/htc/tarifas-taller-trekking-y-senderismo_7b6e8100-4cd0-4f6e-8a50-f1a456c6e709';
  const metadata = C.priceMeta = Object.create(null);
  const categories = C.priceCategories = [];
  function add(id, label, emoji, rows) {
    categories.push({ id, label: emoji + ' ' + label });
    C.content.precios[id] = rows.map(([title, answer, detail, family, profile, urls, asof, precision, options = {}]) => {
      const { unit = '€', photo, alt } = options;
      metadata[title] = { family, profile, alt };
      C.sources.push({ bank: 'precios', question: title, urls: [].concat(urls), checked, asof, precision });
      const card = [title, answer, unit, 0, 0, emoji, detail];
      if (photo) card.push(photo);
      return card;
    });
  }

  add('cestas', 'Compras en conjunto', '🧺', [
    ['¿Cuánto cuesta montar un desayuno de piso en Carrefour?', 5.39,
      '2 briks de leche semidesnatada Classic de 1 l, 2 barras Carrefour de 250 g y 1 bolsa de plátano de Canarias de unos 900 g · ' + store,
      'despensa', 'micro', 'https://www.carrefour.es/supermercado/productoscrf/productoscrf/g', current,
      'Cesta calculada con dos briks a 0,83 €, dos barras a 0,45 € y una bolsa a 2,83 €.'],
    ['¿Cuánto cuesta preparar los aperitivos para ver un partido?', 9.75,
      'Carrefour · 1 bolsa de pistachos tostados Classic de 400 g, 2 packs de patatas de churrería de 2 × 150 g y 1 bolsa de cacahuetes fritos de 250 g · ' + store,
      'despensa', 'micro', 'https://www.carrefour.es/supermercado/la-despensa/aperitivos-carrefour/F-p8mqZ10si/c', current,
      'Cesta calculada con los precios de 5,25 € por los pistachos, 1,80 € por cada pack de patatas y 0,90 € por los cacahuetes.'],
    ['¿Cuánto costaban dos raciones de albóndigas y dos menús de perrito para llevar de IKEA?', 13.90,
      'IKEA A Coruña · carta para llevar de enero de 2021 · 8 albóndigas suecas por ración y menús de perrito simple con patatas y bebida',
      'comida-fuera', 'micro', 'https://www.ikea.com/es/es/files/pdf/36/a3/36a38c42/la_carta_para_llevar_enero.pdf', 'Carta para llevar de enero de 2021',
      'Dos raciones a 4,95 € y dos menús a 2 €.'],
    ['¿Cuánto cuesta montar un puesto de estudio con un escritorio y un flexo de IKEA?', 29.98,
      'Escritorio blanco TORALD de 65 × 40 cm y flexo blanco TERTIAL · oferta española de otoño de 2026 · sin bombilla ni envío',
      'muebles', 'daily', ['https://www.ikea.com/es/es/campaigns/escritorios-baratos-aff-vfm-pub5e984f70/', 'https://www.ikea.com/es/es/p/tertial-lampara-flexo-trabajo-blanco-70355455/'],
      'Campaña de septiembre a diciembre de 2026', '19,99 € por el escritorio en oferta y 9,99 € por la lámpara.'],
    ['¿Cuánto cuesta equipar a dos personas para dormir de camping en Decathlon?', 82.97,
      'Tienda Quechua MH100 Fresh & Black de 2 plazas y 2 sacos Arpenaz de 20 °C · ficha española de 2026 · sin envío',
      'acampada', 'group', 'https://www.decathlon.es/es/p/tienda-de-campana-2-personas-quechua-mh100-fyb/_/R-p-313100?c=sin+te%C3%B1ido_gris_verde+caribe',
      'Precios publicados en la ficha de 2026', 'La tienda figuraba a 54,99 € y cada saco a 13,99 €.'],
    ['¿Cuánto cuesta enviar nueve postales desde España con Correos?', 12.41,
      'Seis van a destinos en España, dos a otros países de Europa y una a Estados Unidos. Postales normales de hasta 20 g cada una · tarifa de noviembre de 2026',
      'correo', 'micro', 'https://www.correos.es/es/es/empresas/enviar/sellos', current,
      'Seis franqueos de 0,96 €, dos de 2 € y un franqueo de 2,65 € para Estados Unidos.'],
    ['¿Cuánto pagaba una familia de cuatro por subir a lo alto de la Torre Eiffel?', 90.40,
      'Tarifa de enero de 2025 · ascensor hasta la cima · 2 adultos y 2 niños de 4 a 11 años',
      'torre-eiffel', 'group', eiffel, 'Desde el 13 de enero de 2025',
      'Dos entradas de adulto a 36,10 € y dos infantiles a 9,10 €.'],
  ]);

  add('planes', 'Planes y entradas', '🎟️', [
    ['¿Cuánto cuesta un escape room para seis personas en Madrid?', 132,
      'Sala El Último Samurái de Clave Final · una sesión para el grupo completo · noviembre de 2026',
      'escape-room', 'group', 'https://clavefinal.es/escape-room-grupos-grandes-madrid/', current,
      'El precio publicado para el grupo de seis equivale a 22 € por persona.'],
    ['¿Cuánto cuesta alquilar una barca de remos en el Retiro un domingo?', 8,
      'Estanque Grande, Madrid · tarifa municipal publicada para sábados, domingos y festivos · por barca',
      'retiro', 'micro', madridSports, 'Cuadro de precios públicos del Ayuntamiento de Madrid',
      'Se aplica la tarifa de fin de semana y festivos para el alquiler de una embarcación de remo.',
      { photo: 'img/precios/retiro-barcas.jpg', alt: 'Barcas de remo en el Estanque Grande del Retiro' }],
    ['¿Cuánto cuesta una entrada de adulto para ver una proyección del Planetario de Madrid?', 3.60,
      'Una sesión en la sala de proyecciones · tarifa general de adulto · noviembre de 2026',
      'planetario', 'micro', 'https://www.planetmad.es/horarios-y-tarifas-2/', current,
      'La tarifa de la proyección se distingue del acceso al área de exposiciones.'],
    ['¿Cuánto cuesta visitar la Sagrada Família con guía y subir a una torre?', 40,
      'Barcelona · 1 entrada general de adulto con visita guiada y acceso a una torre · noviembre de 2026',
      'monumentos', 'daily', 'https://sagradafamilia.org/es/sagrada-familia-visita-guiada-torres', current,
      'Se toma el precio de la modalidad oficial de visita guiada con torre.',
      { photo: 'img/precios/sagrada-familia.jpg', alt: 'Exterior de la basílica de la Sagrada Família, en Barcelona' }],
    ['¿Cuánto cuesta entrar al circuito de BMX de Madrid Río?', 3.85,
      'Centro Deportivo Municipal Circuito BMX Madrid Río · entrada general individual de adulto',
      'deporte-municipal', 'wideEntry', madridSports, 'Cuadro de precios públicos del Ayuntamiento de Madrid',
      'Tarifa de la tabla municipal para el uso individual por un adulto.'],
    ['¿Cuánto costaba una visita nocturna teatralizada en el Real Alcázar de Sevilla?', 15,
      'Edición de 2026 · un pase ordinario de 75 minutos de jueves o viernes, tras el fin de semana inaugural',
      'teatro', 'daily', 'https://alcazarsevilla.org/noticia/el-real-alcazar-pone-a-la-venta-las-entradas-para-sus-visitas-nocturnas-teatralizadas-que-arrancan-este-jueves-con-una-recreacion-de-la-boda-imperial/',
      'Programa de 2026', 'La organización publicó una tarifa única para los pases del programa ordinario.'],
    ['¿Desde cuánto sale la entrada escolar combinada de Parque Warner y Warner Beach?', 35.90,
      'Madrid · tarifa por alumno para el parque temático y el acuático, con reserva previa · sin menú · 2026',
      'parque-tematico', 'daily', 'https://www.parquewarner.com/horarios-y-precios/precios',
      'Tarifa publicada para escolares en 2026', 'Precio de partida publicado en la tabla de colegios para la entrada combinada.'],
    ['¿Cuánto cuesta un billete de metro al aeropuerto de Barcelona?', 5.90,
      'TMB · tarifa de 2026 · billete individual de la línea L9 Sud para un viaje a la T1 o la T2',
      'metro', 'micro', 'https://www.tmb.cat/es/tarifas-metro-bus-barcelona/precios-titulos-transporte',
      'Tarifas de 2026', 'Se aplica la tarifa del billete específico de metro para acceder a las estaciones de las terminales.'],
  ]);

  add('reparaciones', 'Reparaciones', '🛠️', [
    ['¿Cuánto cuesta poner un parche termoadhesivo a un plumífero en Decathlon?', 6.99,
      'Tarifa española de taller · 1 reparación con parche termoadhesivo · noviembre de 2026',
      'ropa', 'micro', decathlon, current, 'Se usa la línea del parche termoadhesivo, distinta del servicio de costura.'],
    ['¿Cuánto cobra Swatch por cambiar la pila de uno de sus relojes en una tienda propia?', 0,
      'Servicio de pila para relojes Swatch en tienda oficial · España, noviembre de 2026',
      'relojes', 'micro', 'https://www.swatch.com/es-es/energy-for-life.html', current,
      'La marca ofrece el cambio gratuito de pila en sus tiendas.',
      { photo: 'img/precios/swatch.jpg', alt: 'Reloj de pulsera Swatch de esfera analógica' }],
  ]);

  add('diferencias', 'Diferencias de precio', '⚖️', [
    ['¿Cuánto más cuesta enviar una carta certificada que una ordinaria en Correos?', 4.78,
      'España · envío nacional · comparar los dos precios mínimos publicados en noviembre de 2026',
      'correo', 'micro', 'https://www.correos.es/es/es/particulares/enviar/envios-nacionales/burofax-cartas/carta', current,
      'La certificada parte de 5,74 € y la ordinaria de 0,96 €.'],
    ['¿Cuánto ahorra un adulto con un bono de diez entradas a la piscina municipal de verano en Madrid?', 5,
      'Un bono de 10 usos frente a 10 entradas individuales de adulto · cuadro municipal de precios públicos',
      'deporte-municipal', 'micro', madridSports, 'Cuadro de precios públicos del Ayuntamiento de Madrid',
      'Diez entradas de 4,50 € cuestan 45 €. El bono de diez figura a 40 €.'],
    ['¿Cuánto más costaba subir a la cima de la Torre Eiffel con una copa de champán?', 23,
      'Adulto · enero de 2025 · comparar dos entradas en ascensor hasta la cima, con y sin copa',
      'torre-eiffel', 'daily', eiffel, 'Desde el 13 de enero de 2025', 'La entrada con copa figuraba a 59,10 € y la general a 36,10 €.'],
    ['¿Cuánto más costaba hacer diez fotocopias en color que diez en blanco y negro en la Biblioteca Nacional en 2008?', 11.20,
      'Biblioteca Nacional de España · copias directas en papel A4 en autoservicio',
      'bibliotecas', 'micro', 'https://www.boe.es/diario_boe/txt.php?id=BOE-A-2008-5783',
      'Tarifas de marzo de 2008', 'Cada A4 costaba 1,20 € en color y 0,08 € en blanco y negro.'],
  ]);

  add('proyectos', 'Proyectos y presupuestos', '🏗️', [
    ['¿Qué presupuesto autorizó Madrid para instalar 284 fuentes de agua potable?', 2059551,
      'Ayuntamiento de Madrid, 2018 · instalación y conservación durante 26 meses · IVA incluido',
      'infraestructura', 'publicUrban', 'https://diario.madrid.es/blog/notas-de-prensa/2-millones-para-la-instalacion-de-284-fuentes-de-agua-potable/',
      'Acuerdo municipal de 2018', 'Es el gasto autorizado que anunció el Ayuntamiento.'],
  ]);

  add('de-epoca', 'Precios de época', '🕰️', [
    ['¿Cuánto costaba cruzar el Golden Gate en coche cuando abrió al tráfico?', 50,
      'San Francisco, 1937 · peaje de ida de un automóvil de dos ejes con un solo ocupante · en centavos de dólar',
      'peajes', 'historic', 'https://www.goldengate.org/bridge/history-research/statistics-data/traffic-toll-data/',
      'Tarifa inicial del puente, 1937', 'La primera tarifa del puente para ese automóvil era de medio dólar por sentido.',
      { unit: 'centavos de dólar', photo: 'img/cifras/golden-gate.jpg', alt: 'Puente Golden Gate sobre la bahía de San Francisco' }],
    ['¿Cuánto costaba la cámara Kodak original cuando salió a la venta?', 25,
      'Estados Unidos, 1888 · cámara de cajón de George Eastman, con un rollo ya cargado · en dólares de la época',
      'fotografia', 'tenThousands', 'https://www.eastman.org/two-rare-rolls-early-kodak-film-acquired-george-eastman-museum',
      'Precio de lanzamiento, 1888', 'El precio de compra cubría la cámara con película para cien fotos.',
      { unit: '$', photo: 'img/precios/kodak-1888.jpg', alt: 'Dibujo de época de la cámara Kodak original, en sección' }],
    ['¿Cuánto costaba una hamburguesa sencilla en el McDonald’s de San Bernardino en 1948?', 15,
      'California · hamburguesa del menú con el que los hermanos McDonald estrenaron su Speedee Service System · en centavos de dólar',
      'comida-fuera', 'thousands', 'https://www.mcdonalds.com/us/es-us/faq/when-was-mcdonalds-founded.html',
      'Menú de 1948', 'La cronología de la cadena indica el precio de la hamburguesa en aquel menú reducido.', { unit: 'centavos de dólar' }],
    ['¿Cuánto costaba el ejemplar de The World de Nueva York que cubría la llegada de los supervivientes del Titanic?', 1,
      'Edición vespertina del 19 de abril de 1912 · un ejemplar · en centavos de dólar',
      'titanic', 'tenThousands', 'https://tile.loc.gov/storage-services/service/ndnp/nn/batch_nn_hardin_ver01/data/sn83030193/00211100163/1912041901/0776.pdf',
      'Ejemplar original del 19 de abril de 1912', 'El precio está impreso en la cabecera de la portada conservada en la Biblioteca del Congreso.',
      { unit: 'centavos de dólar', photo: 'img/precios/titanic.jpg', alt: 'Fotografía de época del transatlántico Titanic' }],
    ['¿A cuánto estaba el litro de gasolina súper en España en marzo de 1986?', 82,
      'Gasolina súper de 97 octanos · tarifa oficial en surtidor por litro · en pesetas de la época',
      'combustible', 'thousands', 'https://www.boe.es/buscar/doc.php?id=BOE-A-1986-5436',
      'Tarifa publicada en el BOE en marzo de 1986', 'Precio oficial para un litro de gasolina súper de 97 octanos indicado en el cuadro.', { unit: 'pesetas' }],
    ['¿Cuánto figura en el billete de avión de París a Londres de Alexander Liggett de 1924?', 400.50,
      'Air Union · billete de agosto conservado en el Smithsonian · en francos franceses de la época',
      'aviacion', 'tenThousands', 'https://sova.si.edu/record/nasm.xxxx.1007?i=4&n=10&q=Air+France&s=0&t=C',
      'Billete original, agosto de 1924', 'El registro del archivo transcribe el precio del billete París–Londres conservado.', { unit: 'francos franceses' }],
    ['¿Cuánto costaba un pasaje de ida en los primeros vuelos de pasajeros de Pan Am sobre el Pacífico?', 799,
      'San Francisco–Manila · hidroavión Martin M-130 · tarifa de ida de 1936 · en dólares de la época',
      'aviacion', 'tenThousands', 'https://airandspace.si.edu/stories/editorial/first-transpacific-passenger-flight',
      'Inicio del servicio de pasajeros, 1936', 'El Smithsonian indica la tarifa de ida para la ruta completa hasta Manila.', { unit: '$' }],
  ]);
})(window.Corrillo);
