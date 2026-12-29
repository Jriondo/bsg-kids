// Datos inventados para la demo.
(() => {
  const ok = r => { if (!r.ok) throw new Error(r.error); return r.datos; };
  const entrar = (usuario, clave) => ok(api('login', '', { usuario, clave })).token;
  let t = entrar('admin', instalar_());
  const temp = instalar_(); t = entrar('admin', temp);
  ok(api('cambiarClave', t, { actual: temp, nueva: 'demo1234' }));
  // Las pruebas agregan una función propia; la app ya no la trae, porque quien enseña se elige en cada curso.
  const HB = location.hash === '#entrar' || window.DESFASE ? 'Historia bíblica' : 'Alabanza'; window.deFabrica = config_().funciones.join();
  ok(api('guardarConfig', t, { ...config_(), grupo: 'BSG KIDS', funciones: HB === 'Alabanza' ? config_().funciones : ['Bienvenida', 'Alabanza', HB, 'Manualidades', 'Juegos', 'Refrigerio', 'Entrega de niños'] }));
  activarCopias_();
  // La demo usa los cuatro cursos que trae la app, con edades de ejemplo. Las pruebas usan dos inventados.
  const prueba = location.hash === '#entrar' || !!window.DESFASE, traidos = leer_('Grupos'); window.traidos = traidos.map(g => g.nombre + g.desde);
  if (prueba) traidos.forEach(g => ok(api('eliminarGrupo', t, { id: g.id })));
  const gs = (prueba ? [['Semillitas', 3, 6], ['Exploradores', 7, 11]] : [['Moisés', 3, 5], ['Samuel', 6, 7], ['Josué', 8, 9], ['Timoteo', 10, 12]]).map(([nombre, desde, hasta], i) => ok(api('guardarGrupo', t, { ...(prueba ? {} : { id: traidos[i].id }), nombre, desde, hasta })));
  const us = [['Marta Ríos', 'marta'], ['Julián Peña', 'julian']].map(([nombre, usuario], i) => {
    const u = ok(api('guardarUsuario', t, { nombre, usuario, rol: 'seguimiento', grupos: prueba ? [gs[i]] : gs.slice(i * 2, i * 2 + 2) })), k = entrar(usuario, u.clave);
    ok(api('cambiarClave', k, { actual: u.clave, nueva: 'demo1234' })); return u.id;
  });
  const ps = ['Ana Lucía Torres', 'Carlos Mejía', 'Diana Castaño', 'Esteban Ruiz', 'Gloria Vélez', 'Hernán Ospina', 'Isabel Cárdenas', 'Jorge Salazar', 'Laura Quintero', 'Miguel Arango']
    .map((nombre, i) => ok(api('guardarPersona', t, { nombre, acudiente: ['Rosa Torres', 'Pedro Mejía', 'Lina Castaño', 'Óscar Ruiz', 'Paula Vélez', 'Inés Ospina', 'Raúl Cárdenas', 'Sara Salazar', 'Clara Quintero', 'Tomás Arango'][i], parentesco: ['Mamá', 'Papá', 'Mamá', 'Papá', 'Mamá', 'Abuela', 'Papá', 'Tía', 'Mamá', 'Papá'][i], alergias: i % 4 === 1 ? 'si' : 'no', salud: i % 4 === 1 ? ['Alergia al maní', 'Asma: lleva inhalador', 'Intolerancia a la lactosa'][i >> 2] : '', recogen: i % 3 ? '' : 'Su abuela Nelly Díaz', telefono: '300555010' + i, direccion: `Calle ${10 + i} # 5-20`, nacimiento: ((i % 2 ? 2016 : 2020) + i % 3) + sumar_(lunes_(hoy_()), [40, 75, 120, 9, 3, 200, 90, 0, 160, 31][i]).slice(4).replace('02-29', '02-28'), sexo: 'FM'[i % 2], grupo: prueba ? gs[i % 2] : '', mismo: i === 2 ? 'no' : 'si', whatsapp: i === 2 ? '3005550202' : '' })).id);
  leer_('Personas').forEach(p => { p.bienvenida = 'antes'; escribir_('Personas', p); });
  // La muestra siempre tiene clase hoy, para poder probar la llegada y la entrega; la de las pruebas usa domingos; las pruebas (#entrar) necesitan una reunión hoy.
  const hoyHay = location.hash === '#entrar'; let anc = hoy_(); while (!hoyHay && prueba && new Date(anc + 'T00:00:00Z').getUTCDay() !== 0) anc = sumar_(anc, -1);
  const l = hoyHay ? lunes_(hoy_()) : anc;
  leer_('Reuniones').filter(r => r.fecha === anc).forEach(r => ok(api('eliminarReunion', t, { id: r.id })));  // la que la app ya creó sola para hoy
  ['AAAFAFAAAA', 'AFAFAAAAEA', hoyHay || anc === hoy_() ? 'A-A-A----E' : 'AFAFAAAAFE'].forEach((m, i) => {
    const reunion = ok(api('guardarReunion', t, { nombre: 'Clase de niños', fecha: i === 2 ? anc : sumar_(l, (i - 2) * 7) }));
    ok(api('guardarAsistencia', t, { reunion, marcas: Object.fromEntries(ps.map((p, j) => [p, m[j].replace('-', '')])), excusas: Object.fromEntries(ps.map(p => [p, 'Familia: tenían un viaje'])) }));
  });
  for (let k = 3; k < 40; k++) { const reunion = ok(api('guardarReunion', t, { nombre: 'Clase de niños', fecha: sumar_(l, -7 * k) })); ok(api('guardarAsistencia', t, { reunion, marcas: Object.fromEntries(ps.map((p, j) => [p, (k * 7 + j * 3) % 5 ? 'A' : 'F'])) })); }
  ok(api('guardarSeguimiento', entrar('julian', 'demo1234'), { persona: ps[1], semana: l, canal: 'Llamada', resultado: 'Contactado', motivo: 'Viaje', nota: 'La familia estuvo de viaje. Vuelven la próxima semana.' }));
  ok(api('guardarConfig', t, { ...config_(), autoDia: String(new Date(anc + 'T00:00:00Z').getUTCDay()) }));
  // La muestra: domingos con dos horarios y jueves en la noche con uno. Hoy también tiene los dos, para poder probarlos cualquier día
  const dosH = ['07:00-09:00', '09:00-11:00'];
  if (!prueba) { ok(api('guardarConfig', t, { ...config_(), autoDia: '0,4', autoNombre: config_().auto.nombre, horarios: { 0: dosH, 4: ['19:00-21:00'] } }));
    const r = leer_('Reuniones').find(x => x.fecha === hoy_()); ok(api('guardarReunion', t, { id: r.id, fecha: r.fecha, nombre: r.nombre, horarios: dosH })); }
  // La muestra trae asistente con dos cursos y quién trajo y recogió a cada niño
  if (prueba) { const n = document.querySelector('#demo [data-u=nora]'); if (n) n.remove(); }
  else {
    const u = ok(api('guardarUsuario', t, { nombre: 'Nora Gil', usuario: 'nora', rol: 'asistencia', grupos: [gs[0], gs[2]] })); ok(api('cambiarClave', entrar('nora', u.clave), { actual: u.clave, nueva: 'demo1234' }));
    const f = {}, gente = {}; leer_('Reuniones').forEach(r => { if (r.fecha >= sumar_(l, -21)) f[r.id] = r.fecha; }); leer_('Personas').forEach((p, i) => { gente[p.id] = [autorizados_(p)[0], i]; });
    leer_('Asistencia').filter(a => a.estado === 'A' && f[a.reunion]).forEach(a => { const [q, i] = gente[a.persona], hoyes = f[a.reunion] === hoy_(), otra = i === 2 && f[a.reunion] === sumar_(l, -14) || hoyes && i === 4;
      const tarde = i % 3 === 1, dos = i === 2; Object.assign(a, { codigo: hoyes ? String(482913 + i) : '', horario: dos ? '07:00-09:00,09:00-11:00' : tarde ? '09:00-11:00' : '07:00-09:00', trajo: q, llego: f[a.reunion] + (tarde ? ' 08:5' : ' 06:5') + i, recibio: i % 2 ? 'Marta Ríos' : 'Nora Gil' }); if (!hoyes || i === 4 || i === 0) Object.assign(a, { recogio: otra ? 'Nelly Díaz (abuela)' : q, salio: f[a.reunion] + (tarde || dos ? ' 11:0' : ' 09:0') + i, entrego: 'Marta Ríos', novedad: otra ? 'La mamá llamó y avisó que venía la abuela' : '' }); escribir_('Asistencia', a); });
  }
  if (!prueba) { const u = ok(api('guardarUsuario', t, { nombre: 'Rosa Vega', usuario: 'rosa', rol: 'coordinador' })); ok(api('cambiarClave', entrar('rosa', u.clave), { actual: u.clave, nueva: 'demo1234' })); }
  // Cronograma de la muestra: hoy y la próxima clase ya tienen tema en casi todos los cursos
  if (!prueba) leer_('Reuniones').filter(x => x.fecha >= hoy_()).sort((a, b) => a.fecha < b.fecha ? -1 : 1).slice(0, 2).forEach((r, n) => [[['La canasta de Moisés', 'Éxodo 2:3', 'Canción de bienvenida, historia y armar una canasta de papel'], ['Dios llama a Samuel', '1 Samuel 3:10', 'Historia con títeres y juego de escuchar'], ['Las murallas de Jericó', 'Josué 6:20', 'Marcha alrededor del salón y torre de cajas']], [['Moisés cruza el mar', 'Éxodo 14:21', 'Historia y dibujo del mar'], ['Samuel ayuda en el templo', '1 Samuel 2:18', 'Manualidad de una lámpara']]][n]
    .forEach(([tema, versiculo, actividades], i) => ok(api('guardarPlan', t, { reunion: r.id, grupo: gs[i], tema, versiculo, actividades, maestro: (maestrosDe_(leer_('Usuarios'), gs[i])[0] || {}).id }))));
  if (!prueba) leer_('Reuniones').filter(x => x.fecha === hoy_()).forEach(r => ok(api('guardarCoordinador', t, { reunion: r.id, usuario: leer_('Usuarios').find(u => u.usuario === 'rosa').id })));
  // La muestra trae material de apoyo en la clase de hoy: un PDF y dos videos
  if (!prueba) {
    const h = leer_('Reuniones').find(x => x.fecha === hoy_()).id, linea = 'BT /F1 24 Tf 60 760 Td (Manualidad: la canasta de Moises) Tj ET', p = ['<</Type/Catalog/Pages 2 0 R>>', '<</Type/Pages/Kids[3 0 R]/Count 1>>', '<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>', `<</Length ${linea.length}>>stream\n${linea}\nendstream`, '<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>'];
    let pdf = '%PDF-1.4\n'; const pos = p.map((o, i) => { const n = pdf.length; pdf += `${i + 1} 0 obj${o}endobj\n`; return n; }), x = pdf.length; pdf += `xref\n0 6\n0000000000 65535 f \n${pos.map(n => String(n).padStart(10, '0') + ' 00000 n \n').join('')}trailer<</Size 6/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`;
    ok(api('guardarMaterial', t, { reunion: h, grupo: gs[0], clase: 'archivo', titulo: 'Manualidad: la canasta de Moisés', nombreArchivo: 'canasta.pdf', archivo: btoa(pdf) }));
    ok(api('guardarMaterial', t, { reunion: h, grupo: gs[0], clase: 'video', titulo: 'La historia de Moisés para niños', enlace: 'https://www.youtube.com/results?search_query=historia+de+moises+para+ni%C3%B1os' }));
    ok(api('guardarMaterial', t, { reunion: h, grupo: '', clase: 'video', titulo: 'Canciones para comenzar la clase', enlace: 'https://www.youtube.com/results?search_query=canciones+cristianas+para+ni%C3%B1os', siempre: true }));
  }
  // Asignaciones de hoy y de la próxima semana
  const prox = ok(api('asignaciones', t)).proximas, U = i => 'u:' + us[i], pone = (r, l) => ok(api('guardarAsignaciones', t, { reunion: r.id, asignaciones: l.map(([funcion, quienes]) => ({ funcion, quienes })) }));
  if (!prueba) prox.filter(r => r.horas.length > 1).slice(0, 2).forEach((r, n) => pone(r, [['Bienvenida (7 a 9)', ['t:Natalyn']], ['Alabanza (7 a 9)', [U(n)]], ['Refrigerio (7 a 9)', ['t:Gabriela']], ['Entrega de niños (7 a 9)', ['t:Felipe']], ['Bienvenida (9 a 11)', ['t:Carlos']], ['Alabanza (9 a 11)', [U(1 - n)]], ['Refrigerio (9 a 11)', ['t:Juana']], ['Entrega de niños (9 a 11)', ['t:Pepito']]]));
  else {
  pone(prox[0], [['Bienvenida', ['t:Natalyn']], [HB, ['t:Juan']], ['Manualidades', ['t:Juana', 't:Pepito']], ['Juegos', [U(1), 't:Felipe']], ['Refrigerio', [U(0), 't:Gabriela']]]);
  pone(prox[1], [['Bienvenida', [U(0)]], [HB, [U(1)]], ['Manualidades', ['t:Juana', 't:Pepito']], ['Juegos', ['t:Felipe', 't:Juan']], ['Refrigerio', ['t:Carlos', 't:Gabriela']]]);
  }
  // El último domingo, ya revisado: uno no cumplió y otro fue reemplazado
  if (!hoyHay && anc < hoy_()) { const r = leer_('Reuniones').find(x => x.fecha === anc);
    const real = hoy_; hoy_ = () => anc;  // se anota el mismo día del servicio
    pone(r, [['Bienvenida', [U(1)]], [HB, ['t:Juan']], ['Manualidades', ['t:Juana', 't:Pepito']], ['Juegos', [U(0)]], ['Refrigerio', ['t:Carlos', 't:Gabriela']]]);
    ok(api('revisarAsignaciones', t, { reunion: r.id, marcas: [['Bienvenida', U(1), 'si'], [HB, 't:Juan', 'cambio', 'Estaba enfermo', 't:Natalyn'], ['Manualidades', 't:Juana', 'si'], ['Manualidades', 't:Pepito', 'no', 'Llegó tarde', 't:Rosa Díaz'], ['Juegos', U(0), 'si']].map(([funcion, quien, estado, motivo, nuevo]) => ({ funcion, quien, estado, motivo, nuevo })) })); hoy_ = real; }
  // Seguimientos de meses anteriores
  const M = marcas_(), us2 = leer_('Usuarios'), tipos = [['WhatsApp', 'Contactado', 'Familia', 'Tenían una visita familiar.'], ['Llamada', 'Contactado', 'Salud', 'Tenía gripa. Ya está mejor.'], ['Llamada', 'No respondió', '', 'Volver a intentar el jueves.'], ['WhatsApp', 'Contactado', 'Colegio', 'Tenía una actividad del colegio.']];
  let q = 0; leer_('Reuniones').filter(r => r.fecha < sumar_(l, -7)).forEach(r => ps.forEach((p, j) => { if ((M[p] || {})[r.id] === 'F' && (q++ % 3)) { const [canal, resultado, motivo, nota] = tipos[q % 4];
    agregar_('Seguimientos', [{ id: id_(), persona: p, usuario: us[j % 2], semana: lunes_(r.fecha), cuando: sumar_(r.fecha, 1) + ' 18:30', canal, resultado, motivo, nota }]); } }));
})();
