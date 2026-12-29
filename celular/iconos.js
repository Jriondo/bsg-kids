// Dibuja los íconos de la página y de la app de Android. Uso: node celular/iconos.js
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const letra = 'data:font/woff2;base64,' + fs.readFileSync(path.join(__dirname, 'letra.woff2')).toString('base64'), res = path.join(__dirname, '../android/app/src/main/res');
const arco = ['#ff4d4d', '#ff9f43', '#ffd23f', '#5cd27a', '#7fd0ff'].map((c, i) => `<path d="M${116 + i * 28} 300a${140 - i * 28} ${140 - i * 28} 0 0 1 ${280 - i * 56} 0" fill="none" stroke="${c}" stroke-width="29"/>`).join('');
const nube = x => `<g fill="#fff" transform="translate(${x} 0)"><circle cx="-26" cy="298" r="25"/><circle cx="4" cy="282" r="32"/><circle cx="34" cy="300" r="23"/><rect x="-46" y="298" width="98" height="25" rx="12"/></g>`;
const logo = `${arco}${nube(128)}${nube(384)}<text x="256" y="408" text-anchor="middle" font-family="B" font-weight="800" font-size="84" fill="#fff">BSG KIDS</text>`;
const svg = (dentro, fondo, k = 1) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="100%" height="100%" style="display:block">${fondo}<g transform="translate(256 256) scale(${k}) translate(-256 -270)">${dentro}</g></svg>`;
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  const saca = async (px, dibujo, a) => { await p.setViewportSize({ width: px, height: px }); await p.setContent(`<style>@font-face{font-family:B;src:url(${letra});font-weight:800}body{margin:0;height:100vh}</style>${dibujo}`); await p.evaluate(() => document.fonts.load('800 80px B')); await p.waitForTimeout(80); await p.screenshot({ path: a, omitBackground: true }); };
  const azul = '<rect width="512" height="512" fill="#1565c8"/>', redondo = '<circle cx="256" cy="256" r="250" fill="#1565c8"/>';
  for (const n of [180, 192, 512]) await saca(n, svg(logo, azul, 1.18), path.join(__dirname, `icono-${n}.png`));
  await saca(96, svg(arco + nube(128) + nube(384), '<rect width="512" height="512" rx="110" fill="#1565c8"/>', 1.3), path.join(__dirname, 'pestana.png'));
  for (const [d, k] of [['mdpi', 1], ['hdpi', 1.5], ['xhdpi', 2], ['xxhdpi', 3], ['xxxhdpi', 4]]) { await saca(48 * k, svg(logo, redondo, 1.12), path.join(res, `mipmap-${d}/ic_launcher.png`)); await saca(108 * k, svg(logo, '', .82), path.join(res, `mipmap-${d}/logo.png`)); }
  await b.close();
})();
