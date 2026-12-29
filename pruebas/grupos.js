// node pruebas/grupos.js carpeta : cada curso recibe unas edades, y los niños entran solos al que les corresponde.
const { chromium } = require('playwright'), assert = require('assert'), S = process.argv[2];
(async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 390, height: 844 } }), errs = []; p.on('pageerror', e => errs.push(e.message)); p.setDefaultTimeout(8000);
  await p.goto('file://' + __dirname + '/../demo-pruebas.html#entrar'); await p.waitForSelector('#f-login');
  const r = await p.evaluate(() => { const A = api('login', '', { usuario: 'admin', clave: 'demo1234' }).datos.token, J = api('login', '', { usuario: 'julian', clave: 'demo1234' }).datos.token, o = {}, G = x => api('guardarGrupo', A, x), T = ['Personas', 'Usuarios', 'Grupos'], G0 = JSON.stringify(T.map(leer_));
    const nace = e => (hoy_().slice(0, 4) - e) + '-03-04', esta = ids => ids.map(i => leer_('Personas').find(q => q.id === i).grupo), pone = edades => { const l = leer_('Personas').slice(0, edades.length); l.forEach((q, i) => { q.grupo = ''; q.nacimiento = edades[i] === null ? '' : nace(edades[i]); q.notas = ''; q.activo = 'si'; escribir_('Personas', q); }); return l.map(q => q.id); };
    o.malos = [{ nombre: 'X' }, { nombre: 'X', desde: 3 }, { nombre: 'X', desde: 5, hasta: 4 }, { nombre: 'X', desde: 3, hasta: 40 }, { nombre: 'X', desde: '-1', hasta: 4 }, { desde: 3, hasta: 4 }].map(x => G(x).ok); o.julian = api('guardarGrupo', J, { nombre: 'X', desde: 3, hasta: 4 }).ok;
    // Edades: el día del cumpleaños ya cuenta, el día antes no.
    const f = d => ({ nacimiento: (hoy_().slice(0, 4) - 5) + sumar_(hoy_(), d).slice(4) }); o.edades = [edad_(f(0)), edad_(f(1)), edad_({}), edad_({ notas: 'Edad en el listado: 7' }), edad_({ nacimiento: hoy_() })];
    borrar_('Grupos', () => true); leer_('Personas').forEach(q => { q.activo = 'no'; q.grupo = ''; escribir_('Personas', q); });
    const ids = pone([1, 4, 8, 13, null]), u0 = api('usuarios', A).datos; o.nadie = [u0.ubicadas, u0.sinEdad, u0.sinSalon];
    const a = G({ nombre: 'Bebés', desde: 0, hasta: 2 }).datos, b = G({ nombre: 'Párvulos', desde: 3, hasta: 6 }).datos, c = G({ nombre: 'Grandes', desde: 7, hasta: 11 }).datos; o.todos = JSON.stringify(esta(ids)) === JSON.stringify([a, b, c, '', '']); const u1 = api('usuarios', A).datos; o.faltan = [u1.sinEdad, u1.sinSalon];
    // Otro curso de la misma edad recibe al siguiente; a quienes ya tienen curso no los mueve, aunque cumplan años.
    const b2 = G({ nombre: 'Párvulos 2', desde: 3, hasta: 6 }).datos, q = leer_('Personas').find(x => x.id === ids[4]); q.nacimiento = nace(5); escribir_('Personas', q); api('usuarios', A); o.nuevo = esta([ids[4]])[0] === b2;
    const z = leer_('Personas').find(x => x.id === ids[1]); z.nacimiento = nace(9); escribir_('Personas', z); api('usuarios', A); G({ id: b, nombre: 'Párvulos', desde: 3, hasta: 5 }); o.queda = esta([ids[1]])[0] === b;
    // Al inscribir se ubica por edad; el administrador puede elegir otro curso.
    let k = 0; const n = x => { const z = api('guardarPersona', A, { nombre: 'Nuevo ' + ['Zoilo', 'Quintiliano'][k++], acudiente: 'Rosa', parentesco: 'Mamá', telefono: '3015550001', direccion: 'C 1', nacimiento: nace(1), sexo: 'M', alergias: 'no', confirmo: true, mismo: 'si', ...x }); return z.datos.id ? leer_('Personas').find(w => w.id === z.datos.id).grupo : JSON.stringify(z); }; o.inscribe = [n({}) === a, n({ grupo: c }) === c];
    // Al borrar un curso, sus niños pasan al otro de su edad.
    api('eliminarGrupo', A, { id: b2 }); o.borra = esta([ids[4]])[0] === b;
    JSON.parse(G0).forEach((l, i) => { borrar_(T[i], () => true); agregar_(T[i], l.map(x => { delete x._f; return x; })); }); const v = leer_('Personas')[0]; v.nacimiento = nace(9); escribir_('Personas', v); olvidar_({}); o.nombre = v.nombre; return o; });
  assert.deepEqual(await p.evaluate(() => window.traidos), ['Moisés', 'Samuel', 'Josué', 'Timoteo']);
  console.log(JSON.stringify(r));
  assert(r.malos.every(x => x === false)); assert.equal(r.julian, false); assert.deepEqual(r.edades, [5, 4, -1, 7, 0]); assert.deepEqual(r.nadie, [0, 1, 4]); assert(r.todos && r.nuevo && r.queda && r.borra); assert.deepEqual(r.faltan, [1, 1]); assert.deepEqual(r.inscribe, [true, true]);
  await p.fill('#usuario', 'admin'); await p.fill('#clave', 'demo1234'); await p.click('.main'); await p.waitForSelector('.conteo'); await p.click('nav [data-v=personas]');
  await p.locator('#res li', { hasText: r.nombre }).locator('text=Por su edad le toca otro curso').waitFor(); assert.equal(await p.locator('text=Por su edad le toca otro curso').count(), 1); await p.click('nav [data-v=usuarios]');
  const li = p.locator('.lista').first().locator('li', { hasText: 'Semillitas' }); await li.locator('text=3 a 6 años').waitFor(); await p.screenshot({ path: `${S}/g1.png`, fullPage: true });
  await li.locator('text=Editar').click(); assert.deepEqual([await p.inputValue('#c-desde'), await p.inputValue('#c-hasta')], ['3', '6']); await p.selectOption('#c-hasta', '2'); await p.click('dialog .main'); await p.waitForSelector('dialog >> text=no puede ser mayor'); await p.selectOption('#c-hasta', '5'); await p.screenshot({ path: `${S}/g2.png` }); await p.click('dialog .main');
  await li.locator('text=3 a 5 años').waitFor(); assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); assert.deepEqual(errs, []); await b.close();
})().catch(e => { console.error(e); process.exit(1); });
