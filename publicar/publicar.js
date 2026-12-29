// Publica Codigo.gs e Index.html en el proyecto de Apps Script y actualiza el mismo enlace /exec. Lo ejecuta GitHub Actions.
const fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process');
const { CLASPRC_JSON, SCRIPT_ID, DEPLOYMENT_ID } = process.env, raiz = path.join(__dirname, '..');
const clasp = process.env.CLASP || path.join(raiz, 'node_modules/.bin/clasp');
const TITULO = 'BSG KIDS';
async function main() {
  try { if (!JSON.parse(CLASPRC_JSON)) throw 0; } catch { throw new Error('El secreto CLASPRC_JSON está vacío o quedó incompleto. Vuelve a copiarlo entero.'); }
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'app-')), llave = path.join(dir, 'llave.json'), app = path.join(dir, 'app');
  try {
    fs.mkdirSync(app); fs.writeFileSync(llave, CLASPRC_JSON, { mode: 0o600 });
    fs.writeFileSync(path.join(app, '.clasp.json'), JSON.stringify({ scriptId: SCRIPT_ID, rootDir: '.' }));
    const corre = (...a) => execFileSync(clasp, ['--auth', llave, ...a], { cwd: app, stdio: ['ignore', 'inherit', 'inherit'] });
    // Se parte de lo que hay en Google para conservar la zona horaria y la configuración de la aplicación web.
    corre('pull');
    const manifiesto = path.join(app, 'appsscript.json'), m = JSON.parse(fs.readFileSync(manifiesto, 'utf8'));
    m.webapp = m.webapp || { executeAs: 'USER_DEPLOYING', access: 'ANYONE_ANONYMOUS' };
    fs.writeFileSync(manifiesto, JSON.stringify(m, null, 2));
    for (const f of fs.readdirSync(app)) if (/\.(js|gs|html)$/.test(f)) fs.unlinkSync(path.join(app, f));
    // Cada publicación lleva su versión, igual en los dos archivos, para que las apps abiertas se enteren.
    const version = (process.env.GITHUB_SHA || String(Date.now())).slice(0, 7);
    for (const [de, a] of [['Codigo.gs', 'Código.js'], ['Index.html', 'Index.html']]) {
      const t = fs.readFileSync(path.join(raiz, de), 'utf8');
      if (t.split("'VERSION-APP'").length !== 2) throw new Error('Falta la versión en ' + de + '.');
      fs.writeFileSync(path.join(app, a), t.replace("'VERSION-APP'", `'${version}'`));
    }
    corre('push', '--force');
    corre('update-deployment', DEPLOYMENT_ID, '--description', 'Publicación automática ' + (process.env.GITHUB_SHA || '').slice(0, 7));
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
  // Que el enlace siga abriendo la app.
  const url = process.env.URL_APP || `https://script.google.com/macros/s/${DEPLOYMENT_ID}/exec`;
  for (let i = 1; ; i++) {
    let ok = false, marco; try { const r = await fetch(url), t = await r.text(); ok = r.ok && t.includes(TITULO); marco = r.headers.get('x-frame-options'); } catch {}
    if (ok) { console.log('Publicado. El enlace abre bien. App del celular: ' + (marco ? 'NO se puede mostrar (' + marco + ')' : 'se puede mostrar') + '.'); return; }
    if (i === 5) throw new Error('Se publicó, pero el enlace no abrió la app. Puede faltar aceptar un permiso en la hoja de cálculo.');
    await new Promise(s => setTimeout(s, +process.env.ESPERA || 5000));
  }
}
main().catch(e => { console.error('No se pudo completar: ' + e.message); process.exit(1); });
