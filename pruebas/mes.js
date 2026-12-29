// node pruebas/mes.js carpeta : la app pregunta cada mes qué días se reúnen y crea las fechas (hoy es 28 de diciembre de 2026).
const { chromium } = require('playwright'), assert = require('assert'), S = process.argv[2];
(async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 1000 } }), errs = []; p.on('pageerror', e => errs.push(e.message)); p.setDefaultTimeout(8000);
  const foto = n => p.screenshot({ path: `${S}/${n}.png`, fullPage: true }), dias = () => p.evaluate(() => [...document.querySelectorAll('#diasP input:checked')].map(i => i.value).join());
  await p.goto('file://' + __dirname + '/../demo-pruebas.html'); await p.waitForSelector('text=Hola, Admin');
  // Servidor
  const r = await p.evaluate(() => { const L = u => api('login', '', { usuario: u, clave: 'demo1234' }).datos.token, A = L('admin'), J = L('julian'), o = {}, F = m => leer_('Reuniones').filter(x => x.fecha.startsWith(m)).map(x => x.fecha.slice(8)).sort().join(), P = (mes, ds, t) => api('programarMes', t || A, { mes, dias: ds });
    const conf = PropertiesService.getScriptProperties().getProperties(), todas = JSON.stringify(leer_('Reuniones')), asg = JSON.stringify(leer_('Asignaciones'));
    o.pide = [api('semana', A).datos.porProgramar, api('semana', J).datos.porProgramar]; o.negado = P('2027-01', ['3'], J).error;
    o.malos = [P('2026-11', ['6']), P('2028-02', ['6']), P('2027-13', ['6']), P('2027-02', []), P('2027-02', ['7']), P('2027-02', '6')].map(x => x.ok);
    o.dos = P('2027-02', ['3', '6']).datos; o.feb = F('2027-02'); o.otra = P('2027-02', ['6', '3', '3']).datos.creadas;
    // Se respetan la cancelada, la movida, la renombrada, la usada y la agregada a mano.
    const de = f => leer_('Reuniones').find(x => x.fecha === f);
    api('cancelarReunion', A, { id: de('2027-02-03').id, motivo: 'x' }); api('guardarReunion', A, { id: de('2027-02-10').id, fecha: '2027-02-11', nombre: 'Clase semanal', cambio: 'x' });
    api('guardarReunion', A, { id: de('2027-02-17').id, fecha: '2027-02-17', nombre: 'Vigilia' }); agregar_('Asignaciones', [{ id: 'zz', reunion: de('2027-02-24').id, funcion: 'Historia bíblica', quienes: 'u:x' }]); api('guardarReunion', A, { fecha: '2027-02-01', nombre: 'Especial' });
    o.cancelada = !!de('2027-02-03').cancelada; const q = P('2027-02', ['0']).datos; o.quita = [q.creadas, q.quitadas, q.quedan.join()]; o.queda = F('2027-02');
    o.vuelve = P('2027-02', ['3']).datos.creadas; o.fin = F('2027-02');
    // El día de siempre no toca los meses programados, ni al cambiarlo ni con el paso del tiempo.
    P('2027-01', ['3']); /* el 3 y el 10 ya tienen asignaciones */ o.ene = F('2027-01'); const c = api('guardarConfig', A, { ...config_(), autoDia: '1', autoNombre: 'Clase semanal' }).datos; o.guarda = Object.keys(c.meses).join(); api('semana', A); o.ene2 = F('2027-01'); o.pide2 = api('semana', A).datos.porProgramar;
    api('guardarApariencia', A, { fondo: 'liso' }); o.apar = Object.keys(config_().meses).join();
    DESFASE += 27 * 864e5; const A2 = L('admin'); o.pide3 = api('semana', A2).datos.porProgramar; o.feb3 = F('2027-02') === o.fin;
    DESFASE += 40 * 864e5; const A3 = L('admin'); o.pide4 = api('semana', A3).datos.porProgramar; o.mar = F('2027-03'); P('2027-03', ['6'], A3); o.poda = Object.keys(config_().meses).join(); DESFASE -= 67 * 864e5;
    // Deja todo como estaba.
    borrar_('Reuniones', () => true); agregar_('Reuniones', JSON.parse(todas)); borrar_('Asignaciones', () => true); agregar_('Asignaciones', JSON.parse(asg)); const sp = PropertiesService.getScriptProperties(); ['CONFIG', 'AUTO_HASTA'].forEach(k => conf[k] === undefined ? sp.deleteProperty(k) : sp.setProperty(k, conf[k])); olvidar_({});
    return o; });
  console.log(r);
  assert.deepEqual(r.pide, ['2027-01', '']); assert.match(r.negado, /administrador/); assert(r.malos.every(x => x === false)); assert.deepEqual([r.dos.creadas, r.otra], [8, 0]); assert.equal(r.feb, '03,06,10,13,17,20,24,27');
  assert(r.cancelada); assert.deepEqual(r.quita, [4, 4, '2027-02-24']); assert.equal(r.queda, '01,03,07,11,14,17,21,24,28'); assert.equal(r.vuelve, 0); assert.equal(r.fin, '01,03,11,17,24');
  assert.equal(r.ene, '03,06,10,13,20,27'); assert.equal(r.guarda, '2027-02,2027-01'); assert.equal(r.ene2, r.ene); assert.equal(r.pide2, ''); assert.equal(r.apar, r.guarda); assert.equal(r.pide3, ''); assert(r.feb3);
  assert.equal(r.pide4, '2027-03'); assert.equal(r.mar, '01,08,15,22,29'); assert.equal(r.poda, '2027-03');
  // Pantalla
  await p.reload(); await p.waitForSelector('text=¿Qué días se reúnen en enero de 2027?'); await foto('m1'); await p.click('text=Elegir los días'); assert.equal(await dias(), '0'); assert.match(await p.textContent('#fechasP'), /^5 fechas: dom/);
  await p.click('#diasP >> text=Miércoles'); assert.match(await p.textContent('#fechasP'), /^9 fechas/); await foto('m2');
  await p.click('#diasP >> text=Miércoles'); await p.click('#diasP >> text=Domingos'); assert.equal(await p.textContent('#fechasP'), 'Marca al menos un día.'); await p.click('text=Crear las fechas'); await p.waitForSelector('#dlg .err:has-text("Marca al menos un día")');
  await p.click('#diasP >> text=Miércoles'); await p.click('#diasP >> text=Domingos'); await p.click('text=Crear las fechas'); await p.waitForSelector('#dlg', { state: 'hidden' }); await p.waitForSelector('text=¿Qué días se reúnen en enero', { state: 'detached' });
  await p.click('nav [data-v=reuniones]'); await p.waitForSelector('text=Próximas clases'); await p.click('text=/^Ver más \\(/'); await foto('m3');
  await p.click('nav [data-v=ajustes]'); await p.waitForSelector('#fechas >> text=Se reúnen los miércoles y domingos'); await foto('m4');
  await p.setViewportSize({ width: 390, height: 844 }); assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); await p.locator('#fechas').screenshot({ path: `${S}/m5.png` });
  await p.click('[aria-label="Cambiar los días de enero de 2027"]'); assert.equal(await dias(), '3,0'); assert.deepEqual([await p.inputValue('#c-mesP'), await p.inputValue('#c-anioP')], ['01', '2027']); await p.selectOption('#c-mesP', '02'); assert.equal(await dias(), '0'); await p.screenshot({ path: `${S}/m6.png` });
  // Mes y año van aparte: los meses pasados no salen, y al cambiar de año se conserva el mes si se puede.
  const meses = () => p.locator('#c-mesP option').allTextContents(); await p.selectOption('#c-mesP', '12'); await p.selectOption('#c-anioP', '2026'); assert.deepEqual(await meses(), ['diciembre']);
  await p.selectOption('#c-anioP', '2027'); assert.equal((await meses()).length, 12); assert.equal(await p.inputValue('#c-mesP'), '12'); assert.match(await p.textContent('#fechasP'), /^4 fechas: dom 5/);
  await p.click('text=Crear las fechas'); await p.waitForSelector('#dlg', { state: 'hidden' }); await p.waitForSelector('#fechas h3:has-text("diciembre de 2027")'); assert.equal(await p.evaluate(() => leer_('Reuniones').filter(r => r.fecha.startsWith('2027-12')).length), 4);
  assert.deepEqual(errs, []); await b.close(); console.log('TODO OK mes'); })().catch(e => { console.log(e); process.exit(1); });
