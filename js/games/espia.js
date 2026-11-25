(function (C) {
  const { h, btn } = C;
  const roles = {
    Hotel: ['Huésped', 'Recepción', 'Mantenimiento', 'Servicio de habitaciones', 'Botones'],
    Aeropuerto: ['Pasajero', 'Piloto', 'Control de seguridad', 'Personal de equipajes', 'Tienda del aeropuerto'],
    Hospital: ['Paciente', 'Enfermería', 'Médico de guardia', 'Celador', 'Familiar de visita'],
    Restaurante: ['Cliente', 'Camarero', 'Cocinero', 'Responsable de sala', 'Repartidor'],
    Cine: ['Espectador', 'Taquilla', 'Proyeccionista', 'Acomodador', 'Puesto de palomitas'],
    Biblioteca: ['Estudiante', 'Bibliotecario', 'Persona que devuelve un libro', 'Personal de archivo'],
    Supermercado: ['Cliente', 'Cajero', 'Reponedor', 'Vigilante', 'Encargado de sección'],
    Metro: ['Pasajero', 'Conductor', 'Inspector de billetes', 'Personal de limpieza', 'Músico ambulante'],
    Teatro: ['Espectador', 'Actor', 'Iluminación', 'Apuntador', 'Vestuario'],
    Museo: ['Visitante', 'Guía', 'Restaurador', 'Vigilante', 'Conservador'],
    'Estadio de fútbol': ['Aficionado', 'Árbitro', 'Futbolista', 'Fotógrafo', 'Vendedor de bufandas'],
    'Parque de atracciones': ['Visitante', 'Operador de una atracción', 'Mantenimiento', 'Fotógrafo', 'Taquilla'],
    'Festival de música': ['Asistente', 'Músico', 'Técnico de sonido', 'Seguridad', 'Vendedor de comida'],
    Zoológico: ['Visitante', 'Veterinario', 'Cuidador', 'Guía', 'Personal de la tienda'],
    Crucero: ['Pasajero', 'Capitán', 'Camarero', 'Animador', 'Personal de camarotes'],
    Avión: ['Pasajero', 'Piloto', 'Tripulación de cabina', 'Mecánico'],
    Universidad: ['Estudiante', 'Profesor', 'Personal de secretaría', 'Investigador', 'Personal de limpieza'],
    'Cafetería de la facultad': ['Estudiante', 'Profesor', 'Camarero', 'Proveedor', 'Persona que busca mesa'],
    'Parque de bomberos': ['Bombero', 'Jefe de guardia', 'Operador de radio', 'Conductor del camión'],
    Boda: ['Novio o novia', 'Invitado', 'Fotógrafo', 'DJ', 'Camarero'],
    'Barco pirata': ['Capitán', 'Vigía', 'Cocinero', 'Timonel', 'Grumete'],
    'Estación espacial': ['Comandante', 'Ingeniero', 'Astronauta de visita', 'Especialista en experimentos'],
  };
  C.spyHasRoles = (place) => Object.hasOwn(roles, place);
  C.register({
    id: 'espia', custom: { bank: 'espia', hint: 'Un lugar por línea. Ej.: La cafetería de Ciencias' }, name: 'El Espía', emoji: '🕶️', color: '#ff9a3d', group: 'deduccion', min: 3,
    tag: 'Todos saben dónde están, excepto el espía.',
    how: [
      'Cada jugador mira su carta en privado: todos ven el mismo lugar, salvo el espía.',
      'Por turnos, haceos preguntas sobre el lugar («¿vienes aquí a menudo?», «¿qué llevas puesto?»).',
      'El espía intenta deducir el lugar sin delatarse; los demás intentan descubrirlo sin dar demasiadas pistas.',
      'Al acabar el tiempo, votad. El espía puede salvarse si adivina el lugar.',
    ],
    cats: [{ id: 'uni', label: '🎓 Universidad' }, { id: 'ciudad', label: 'En la ciudad' }, { id: 'viajes', label: 'Viajes y ocio' }, { id: 'trabajo', label: 'Trabajo y estudios' }, { id: 'espana', label: '🇪🇸 Muy de España' }, { id: 'fantasia', label: 'Sitios raros' }],
    settings: [
      { key: 'spies', label: 'Espías', type: 'step', def: 1, min: 1, max: (n) => Math.max(1, Math.floor((n - 1) / 2)) },
      { key: 'duration', label: 'Tiempo de partida', type: 'select', def: 300, options: [[0, 'Sin límite'], [180, '3 min'], [300, '5 min'], [480, '8 min']] },
      { key: 'civilRoles', label: 'Papeles dentro del lugar', type: 'toggle', def: false, help: 'En los lugares con papeles, los civiles reciben uno junto al lugar. Pueden hablar desde ese papel.' },
    ].concat(C.infiltratorSettings(true)),
    validate: (s, n) => (s.spies * 2 >= n ? 'Demasiados espías para ' + n + ' jugadores.' : null),

    play(ctx) {
      const P = ctx.players, s = ctx.s;
      const pool = C.filterCards(C.pool(C.content.espia, s.cats)), place = C.draw('espia', pool);
      const spies = C.shuffle(P.map((_, i) => i)).slice(0, s.spies);
      const options = pool.length >= 4 ? C.shuffle(C.shuffle(pool.filter((x) => x !== place)).slice(0, 15).concat(place)) : null;
      const civilRoles = [];
      if (s.civilRoles && C.spyHasRoles(place)) {
        let available = [];
        P.forEach((_, i) => {
          if (spies.includes(i)) return;
          if (!available.length) available = C.shuffle(roles[place]);
          civilRoles[i] = available.pop();
        });
      }
      return C.playInfiltrators(ctx, { spy: true, word: place, infiltrators: spies, options, civilRoles });
    },
  });
})(Corrillo);
