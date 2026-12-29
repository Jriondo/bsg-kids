// node pruebas/rapidez.js : consultas a la hoja por pantalla, llamadas al entrar y que lo guardado de memoria no muestre datos viejos ni ajenos.
const { chromium } = require('playwright'), assert = require('assert');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1000, height: 900 } }), errs = [];
  p.setDefaultTimeout(8000); if (process.env.LENTO) await (await p.context().newCDPSession(p)).send('Emulation.setCPUThrottlingRate', { rate: +process.env.LENTO }); p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + __dirname + '/../' + (process.env.DEMO || 'demo.html') + '#entrar');
  const n = await p.evaluate(() => { const A = api('login', '', { usuario: 'admin', clave: 'demo1234' }).datos.token, o = {};
    const px = api('reuniones', A).datos.find(r => r.cuando === 0) || api('reuniones', A).datos[0], pe = api('personas', A).datos[0].id;
    [['login', { usuario: 'admin', clave: 'demo1234' }], ['inicio'], ['semana'], ['personas'], ['persona', { id: pe }], ['reuniones'], ['asistencia', { reunion: px.id }], ['asignaciones'], ['usuarios'], ['precarga'], ['guardarAsistencia', { reunion: px.id, marcas: { [pe]: 'A' } }]].forEach(([a, d]) => { viajes = 0; const r = api(a, A, d); o[a] = r.ok ? viajes : r.error; });
    return o; });
  console.log(n);
  if (process.env.SOLO_MEDIR) return b.close();
  const c = await p.evaluate(() => { const L = u => api('login', '', { usuario: u, clave: 'demo1234' }).datos.token, A = L('admin'), J = L('julian'), o = {}, T = 'personas', pide = (a, t, d) => { viajes = 0; const r = api(a, t, d); return [viajes, r]; };
    // Si nada cambió, no se abre la hoja (solo se leen los ajustes).
    ['semana', 'personas', 'reuniones', 'cronograma', 'precarga'].forEach(a => { api(a, A); o[a] = pide(a, A)[0]; });
    const real = leer_('Personas'), x = real[0], fila = () => _hojas.Personas.getRange(x._f, 2, 1, 1).getDisplayValues()[0][0], nombre = r => r.datos.find(q => q.id === x.id).nombre;
    // Lo guardado se ve enseguida, para quien guarda y para los demás.
    const g = leer_('Grupos'), otro = g.find(q => q.id !== x.grupo).id; api('personas', J);
    const s = api('asignar', A, { id: x.id, grupo: otro }, ['personas', {}]); o.luego = s.luego.find(q => q.id === x.id).grupo === otro; o.otros = api('personas', J).datos.some(q => q.id === x.id) === leer_('Usuarios').find(u => u.usuario === 'julian').grupos.split(',').includes(otro);
    api('asignar', A, { id: x.id, grupo: x.grupo });
    // Un cambio a mano en la hoja se ve tras onEdit, y nunca se pierde al guardar otra cosa de la misma persona.
    api('personas', A); _hojas.Personas.getRange(x._f, 2, 1, 1); const f = fila_('Personas', { ...x, nombre: 'Escrita a mano' }); _hojas.Personas.getRange(x._f, 1, 1, f.length).setValues([f]);
    o.vieja = nombre(api('personas', A)); api('asignar', A, { id: x.id, grupo: x.grupo }); o.conserva = leer_('Personas').find(q => q.id === x.id).nombre;
    _hojas.Personas.getRange(x._f, 1, 1, f.length).setValues([fila_('Personas', x)]); onEdit(); o.edit = nombre(api('personas', A)) === x.nombre;
    // Una lectura que empezó antes de un guardado no deja su copia vieja como nueva.
    api('personas', A); const v = _cache['V:Personas'], t0 = _cache['T:Personas:0']; const salon = leer_('Grupos').find(g => g.id !== x.grupo).id; api('asignar', A, { id: x.id, grupo: salon }); _cache['T:Personas:0'] = t0; o.carrera = api('personas', A).datos.find(q => q.id === x.id).grupo === salon ? 'no' : 'vieja'; o.version = v !== _cache['V:Personas'];
    api('asignar', A, { id: x.id, grupo: x.grupo });
    // Tablas grandes en varios trozos, y trozos perdidos.
    const m = 'ñ🙏"\\'.repeat(60); agregar_('Seguimientos', Array.from({ length: 300 }, (_, i) => ({ id: 'z' + i, persona: 'nadie', usuario: 'x', semana: '2020-01-06', cuando: '2020-01-06 10:00', nota: m }))); const lee = () => { olvidar_({}); return leer_('Seguimientos').filter(q => q.id[0] === 'z' && q.nota === m).length; };
    o.trozos = [lee(), Object.keys(_cache).filter(k => k.startsWith('T:Seguimientos')).length]; viajes = 0; o.trozos.push(lee(), viajes <= 1); delete _cache['T:Seguimientos:2']; o.trozos.push(lee()); borrar_('Seguimientos', q => q.id[0] === 'z');
    // Con la memoria de Google caída, sigue leyendo la hoja.
    const gc = CacheService.getScriptCache; olvidar_({}); CacheService.getScriptCache = () => ({ getAll() { throw new Error('caída'); }, putAll() { throw new Error('caída'); }, put() { throw new Error('caída'); } }); o.caida = leer_('Personas').length === real.length; CacheService.getScriptCache = gc;
    // Pedir de paso una pantalla no salta permisos.
    o.permiso = [api('bienvenida', J, { id: api('personas', J).datos[0].id }, ['usuarios', {}]).luego, api('bienvenida', J, { id: api('personas', J).datos[0].id }, ['informe', {}]).luego, api('semana', 'x', {}, ['personas', {}]).luego].every(q => q === undefined);
    // Al desactivar a un usuario, su sesión se cierra enseguida aunque sus datos estén en la copia rápida.
    const ju = api('usuarios', A).datos.usuarios.find(u => u.usuario === 'julian'); api('personas', J); api('guardarUsuario', A, { ...ju, activo: false }); o.cierra = api('personas', J).sesion; api('guardarUsuario', A, { ...ju, activo: true });
    return o; });
  console.log(c);
  ['semana', 'personas', 'reuniones', 'cronograma', 'precarga'].forEach(a => assert(c[a] <= 1, a + ' sin cambios: ' + c[a]));
  assert(c.luego && c.otros && c.edit && c.version && c.caida && c.permiso && c.cierra); assert.equal(c.conserva, 'Escrita a mano'); assert.equal(c.carrera, 'no'); assert(c.trozos[1] > 2); assert.deepEqual([c.trozos[0], c.trozos[2], c.trozos[3], c.trozos[4]], [300, 300, true, 300]);
  Object.entries(n).forEach(([a, v]) => assert(v <= 12, a + ': ' + v));  // cada hoja se lee una sola vez
  // Entrar: una sola llamada antes de ver la primera pantalla.
  await p.evaluate(() => { window.pedidas = []; const real = api; api = (a, ...x) => { pedidas.push(a); if (window.lento) window.demora = a; return real(a, ...x); }; });
  const entra = async u => { await p.fill('#usuario', u); await p.fill('#clave', 'demo1234'); await p.click('.main'); await p.waitForSelector('.conteo'); };
  await entra('admin'); assert.deepEqual((await p.evaluate(() => pedidas)).filter(a => !['fotos', 'precarga'].includes(a)), ['login']);
  await p.waitForTimeout(400);
  // Pantallas ya cargadas: salen al instante y luego se actualizan solas.
  for (const [v, t] of [['Niños', 'Inscribir niño'], ['Pasar lista', 'Pasar lista'], ['Clase', 'Clase']]) {
    const listo = await p.evaluate(async v => { [...document.querySelectorAll('nav button')].find(b => b.textContent.replace('\u00ad', '').includes(v)).click(); await new Promise(r => setTimeout(r, 15)); return document.querySelector('#vista').textContent.replace('\u00ad', ''); }, v);
    assert(listo.includes(t), v); }
  // La ficha abre enseguida con los datos y luego llega la historia.
  const ficha = await p.evaluate(async () => { document.querySelector('nav [data-v=personas]').click(); for (let i = 0; i < 20; i++) await null; document.querySelector('#res [data-a=persona]').click(); for (let i = 0; i < 20; i++) await null; return document.querySelector('#dlg').open && document.querySelector('#hist').textContent; });
  assert.equal(ficha, 'Cargando su historia…'); await p.waitForSelector('#hist .anio'); await p.click('dialog >> text=Cerrar');
  const cambia = (de, a) => p.evaluate(([de, a]) => { const q = leer_('Personas').find(x => x.nombre === de); q.nombre = a; escribir_('Personas', q); }, [de, a]);
  await cambia('Ana Lucía Torres', 'Ana Cambiada'); await p.click('nav [data-v=personas]'); await p.waitForSelector('text=Ana Cambiada');
  // Con una búsqueda escrita, lo nuevo llega sin borrarla.
  await p.waitForTimeout(150); await cambia('Ana Cambiada', 'Ana Lucía Torres'); await p.evaluate(() => { document.querySelector('nav [data-v=personas]').click(); }); await p.fill('#buscap', 'ana'); await p.waitForSelector('text=Ana Lucía Torres'); assert.equal(await p.inputValue('#buscap'), 'ana');
  // Con una ventana abierta no se repinta hasta cerrarla.
  await p.waitForTimeout(150); await cambia('Ana Lucía Torres', 'Ana Dos'); // La ventana se abre en el mismo instante, antes de que llegue la respuesta, sin depender de la velocidad de la máquina.
  await p.evaluate(async () => { document.querySelector('nav [data-v=personas]').click(); for (let i = 0; i < 20; i++) await null; document.querySelector('#vista [data-a=nueva]').click(); }); await p.waitForSelector('dialog[open]'); await p.waitForTimeout(400);
  assert.equal(await p.locator('#res >> text=Ana Dos').count(), 0); await p.click('dialog >> text=Cancelar'); await p.waitForSelector('#res >> text=Ana Dos'); await cambia('Ana Dos', 'Ana Lucía Torres');
  // Otro usuario en el mismo aparato no ve nada de lo que quedó en memoria.
  await p.click('text=Salir');
  // El ojo muestra y oculta la clave sin enviar el formulario.
  await p.fill('#clave', 'secreta1'); assert.equal(await p.getAttribute('#clave', 'type'), 'password'); await p.click('[aria-label="Ver la clave"]'); assert.equal(await p.getAttribute('#clave', 'type'), 'text'); await p.click('[aria-label="Ocultar la clave"]'); assert.equal(await p.getAttribute('#clave', 'type'), 'password'); assert.equal(await p.inputValue('#clave'), 'secreta1');
  await entra('julian'); await p.evaluate(() => { document.querySelector('nav [data-v=personas]').click(); }); await p.waitForSelector('#buscap'); 
  const suyas = await p.evaluate(() => { const g = leer_('Usuarios').find(u => u.usuario === 'julian').grupos.split(','); return leer_('Personas').filter(x => g.includes(x.grupo) && x.activo === 'si').length; });
  assert.equal(await p.locator('#res li').count(), suyas); assert(suyas < 10);
  assert.equal(await p.evaluate(() => { const J = api('login', '', { usuario: 'julian', clave: 'demo1234' }).datos.token, d = api('precarga', J).datos; return d.cronograma.equipo.length; }), 0);
  assert.equal(await p.evaluate(() => document.querySelector('#espera').hidden), true);
  assert.deepEqual(errs, []); console.log('TODO OK rapidez'); await b.close();
})().catch(e => { console.error(e); process.exit(1); });
