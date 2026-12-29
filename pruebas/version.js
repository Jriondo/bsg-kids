// node pruebas/version.js carpeta : al volver a la app, si hay versión nueva, avisa para recargar; nunca con algo a medio hacer.
const { chromium } = require('playwright'), assert = require('assert'), fs = require('fs'), S = process.argv[2];
(async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 390, height: 844 } }), errs = []; p.on('pageerror', e => errs.push(e.message)); p.setDefaultTimeout(8000);
  for (const f of ['Codigo.gs', 'Index.html']) assert.equal(fs.readFileSync(__dirname + '/../' + f, 'utf8').split("'VERSION-APP'").length, 2);
  await p.goto('file://' + __dirname + '/../demo-pruebas.html#entrar'); await p.waitForSelector('#f-login');
  await p.evaluate(() => { window.van = 0; addEventListener('message', e => { if (e.data === 'kids-version-nueva') window.van++; }); window.api0 = api; window.v = 'VERSION-APP'; window.api = (...a) => { const r = api0(...a); r.v = window.v; return r; };
    // La edad: por fecha de nacimiento o, si no hay, la del listado
    const [x, y, z] = leer_('Personas'); x.nacimiento = ''; x.notas = 'Edad en el listado: 5'; escribir_('Personas', x); y.nacimiento = ''; y.notas = ''; escribir_('Personas', y); window.quienes = [x.nombre, y.nombre]; });
  const vuelve = async () => { await p.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); await p.waitForTimeout(700); return p.evaluate(() => window.van); };
  await p.fill('#usuario', 'admin'); await p.fill('#clave', 'demo1234'); await p.click('.main'); await p.waitForSelector('nav [data-v=personas]'); await p.click('nav [data-v=personas]'); await p.waitForSelector('#res li');
  const [q1, q2] = await p.evaluate(() => window.quienes); assert.match(await p.locator('#res li', { hasText: q1 }).innerText(), /5 años · /); assert.doesNotMatch(await p.locator('#res li', { hasText: q2 }).locator('.quien').innerText(), /años?\b/); await p.screenshot({ path: S + '/ve1.png' });
  assert.equal(await vuelve(), 0); await p.evaluate(() => { window.v = 'otra'; });
  await p.click('text=Inscribir niño'); assert.equal(await vuelve(), 0); await p.click('dialog >> text=Regresar');
  await p.fill('#buscap', 'ana'); assert.equal(await vuelve(), 0); await p.fill('#buscap', ''); assert.equal(await vuelve(), 1);
  await p.waitForSelector('text=Hay una versión nueva'); assert.deepEqual(errs, []); await b.close();
})().catch(e => { console.error(e); process.exit(1); });
