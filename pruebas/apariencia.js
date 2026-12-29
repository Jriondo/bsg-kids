// node pruebas/apariencia.js [carpeta de capturas] : colores, fondo y emojis: permisos, datos inválidos, vista previa, guardado y que la letra se lea.
const { chromium } = require('playwright'), assert = require('assert'), out = process.argv[2];
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1000, height: 900 } }), errs = [];
  p.setDefaultTimeout(8000); p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + __dirname + '/../' + (process.env.DEMO || 'demo.html') + '#entrar');
  const foto = async n => { if (out) await p.screenshot({ path: `${out}/apar-${n}.png`, fullPage: true }); };
  const r = await p.evaluate(() => {
    const L = u => api('login', '', { usuario: u, clave: 'demo1234' }).datos.token, A = L('admin'), M = L('marta'), g = d => api('guardarApariencia', A, d), o = {}, antes = _props.CONFIG;
    o.usuario = api('guardarApariencia', M, { colores: { top: '#000000' } }).error;
    o.malos = [{ colores: { top: 'red;}body{display:none' } }, { colores: { a: '#12345' } }, { emojis: { bienvenida: 'hola' } }, { emojis: { bienvenida: '<b>🙏</b>' } }, { emojis: { bienvenida: '🙏🙏🙏🙏🙏🙏🙏🙏🙏' } }].map(d => g(d).error); o.igual = _props.CONFIG === antes;
    const c = g({ colores: { top: '#7A1FA2', raro: '#000000' }, emojis: { bienvenida: '👑', constructor: '🙏', inventada: '🙏' }, fondo: 'liso' }).datos; o.ap = c.apariencia; o.ascii = /^[\x00-\x7f]*$/.test(_props.CONFIG);
    // Guardar los otros ajustes no borra la apariencia; todos la reciben.
    const q = api('guardarConfig', A, { ...c, autoDia: c.auto.dia, autoNombre: c.auto.nombre, msgBienvenida: 'Hola {nombre} 🙌 ¡qué alegría!' }).datos; o.sigue = q.apariencia; o.msg = api('inicio', M).datos.config; 
    // La página de entrada lleva solo colores y fondo.
    window.HtmlService = { XFrameOptionsMode: {}, createHtmlOutputFromFile: () => ({ getContent: () => 'const APAR0 = /*APARIENCIA*/null;' }), createHtmlOutput: h => { const x = { h, setXFrameOptionsMode: () => x, setTitle: () => x, setFaviconUrl: u => { o.icono = u; return x; }, addMetaTag: () => x }; return x; } };
    o.pagina = doGet().h; g({}); o.limpia = 'apariencia' in config_(); o.pagina0 = doGet().h; return o; });
  assert.match(r.usuario, /Solo el administrador/); r.malos.forEach(x => assert.match(x, /no es válido/)); assert(r.igual && r.ascii);
  assert.deepEqual(r.ap, { colores: { top: '#7a1fa2' }, emojis: { bienvenida: '👑' }, fondo: 'liso' }); assert.deepEqual(r.sigue, r.ap); assert.deepEqual(r.msg.apariencia, r.ap); assert.equal(r.msg.msgBienvenida, 'Hola {nombre} 🙌 ¡qué alegría!');
  assert.equal(r.pagina, 'const APAR0 = {"colores":{"top":"#7a1fa2"},"fondo":"liso"};'); assert.equal(r.icono, 'https://bsg-kids.github.io/pestana.png'); assert.equal(r.limpia, false); assert.equal(r.pagina0, 'const APAR0 = /*APARIENCIA*/null;');

  await p.fill('#usuario', 'admin'); await p.fill('#clave', 'demo1234'); await p.click('.main'); await p.waitForSelector('.conteo');
  const est = (s, k) => p.evaluate(([s, k]) => getComputedStyle(document.querySelector(s))[k], [s, k]);
  const original = await est('.top', 'backgroundColor'), dibujo = await est('body', 'backgroundImage');
  await p.click('nav [data-v=ajustes]'); await p.waitForSelector('#f-apar'); await foto('ajustes');
  const color = (k, v) => p.evaluate(([k, v]) => { const i = document.querySelector(`[name=c-${k}]`); i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); }, [k, v]);
  // Se ve al instante; si sale sin guardar, vuelve a como estaba.
  await color('top', '#7a1fa2'); assert.equal(await est('.top', 'backgroundColor'), 'rgb(122, 31, 162)');
  await p.click('nav [data-v=personas]'); await p.waitForSelector('#buscap'); assert.equal(await est('.top', 'backgroundColor'), original); assert.equal(await est('body', 'backgroundImage'), dibujo);
  // Con cualquier color, la letra contrasta al menos 4,5 a 1.
  await p.click('nav [data-v=ajustes]'); await p.waitForSelector('#f-apar');
  const peor = await p.evaluate(() => { const lum = c => { const v = c.match(/\d+/g).slice(0, 3).map(x => { x /= 255; return x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
    const con = e => { const s = getComputedStyle(e), [m, n] = [lum(s.color), lum(s.backgroundColor)].sort((x, y) => y - x); return (m + .05) / (n + .05); }; let peor = 99;
    document.head.insertAdjacentHTML('beforeend', '<style id="quieto">*{transition:none!important}</style>');
    const paso = ['00', '55', '80', 'aa', 'ff']; for (const r of paso) for (const g of paso) for (const b of paso) { ['top', 'pri', 'act', 'a', 's', 'f'].forEach(k => { document.querySelector(`[name=c-${k}]`).value = '#' + r + g + b; }); document.querySelector('[name=c-top]').dispatchEvent(new Event('input', { bubbles: true }));
      ['.top', '#f-apar .fila .main', 'nav [aria-current=page]', '#muestra .a', '#muestra .s', '#muestra .f'].forEach(s => { peor = Math.min(peor, con(document.querySelector(s))); }); } document.querySelector('#quieto').remove(); return peor; });
  assert(peor >= 4.5, 'contraste ' + peor);
  for (const [k, v] of Object.entries({ top: '#7a1fa2', pri: '#c2185b', act: '#ffe082', a: '#00695c', s: '#ffd6e8', f: '#ffb300' })) await color(k, v);
  await p.selectOption('[name=e-0]', '👑'); await p.check('[name=fondo][value=liso]'); await foto('eligiendo'); await p.click('text=Guardar apariencia'); await p.waitForSelector('text=Apariencia guardada');
  await p.click('nav [data-v=semana]'); await p.waitForSelector('#f-apar', { state: 'detached' }); await p.waitForSelector('#vista:not(.cargando) .conteo'); await p.waitForTimeout(300); assert.equal(await est('.conteo .a', 'backgroundColor'), 'rgb(0, 105, 92)'); assert.equal(await est('.conteo .a', 'color'), 'rgb(255, 255, 255)'); assert.equal(await est('body', 'backgroundImage'), 'none'); await foto('semana');
  await p.click('nav [data-v=clases]'); await p.waitForSelector('.rol >> text=👑'); await foto('asignaciones');
  await p.setViewportSize({ width: 390, height: 844 }); await p.click('nav [data-v=ajustes]'); await p.waitForSelector('#f-apar'); assert.equal(await p.inputValue('[name=c-top]'), '#7a1fa2'); assert.equal(await p.inputValue('[name=e-0]'), '👑');
  assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); await foto('celular');
  // Los demás usuarios lo ven, pero no lo cambian; la entrada tiene su propio dibujo.
  await p.click('text=Salir'); await p.waitForSelector('#f-login'); await foto('entrada');
  // Los logos y el nombre de la entrada; Un nombre propio se respeta.
  assert(await p.getByRole('img', { name: 'BSG KIDS', exact: true }).isVisible());
  assert.deepEqual(await p.evaluate(() => { const c = config_(), n = g => { guardaConfig_({ ...c, grupo: g }); return config_().grupo; }, r = [n('Otro')]; guardaConfig_(c); return r; }), ['Otro']);
  await p.fill('#usuario', 'julian'); await p.fill('#clave', 'demo1234'); await p.click('.main'); await p.waitForSelector('.conteo'); assert.equal(await est('.top', 'backgroundColor'), 'rgb(122, 31, 162)'); assert.equal(await p.locator('nav [data-v=ajustes]').count(), 0);
  await p.click('text=Salir'); await p.fill('#usuario', 'admin'); await p.fill('#clave', 'demo1234'); await p.click('.main'); await p.click('nav [data-v=ajustes]'); await p.click('text=Volver al diseño original'); assert.equal(await est('.top', 'backgroundColor'), original);
  await p.click('text=Guardar apariencia'); await p.waitForSelector('text=Apariencia guardada'); assert.equal(await p.evaluate(() => 'apariencia' in config_()), false); assert.equal(await est('body', 'backgroundImage'), dibujo);
  assert.deepEqual(errs, []); console.log('TODO OK apariencia'); await b.close();
})().catch(e => { console.error(e); process.exit(1); });
