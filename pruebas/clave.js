// La cuenta de la clave hecha en la app da exactamente lo mismo que la oficial: así las claves que ya existen siguen sirviendo.
const fs = require('fs'), assert = require('assert'), { createHash } = require('crypto');
const s = fs.readFileSync(__dirname + '/../Codigo.gs', 'utf8'), a = s.indexOf('const SHA_K_'), b = s.indexOf('function iguales_', a);
const sha = new Function(s.slice(a, b) + ';return sha256_')(), of = t => createHash('sha256').update(t, 'utf8').digest('base64');
for (let n = 0; n < 300; n++) { const t = 'aé ñ😀Z9'.repeat(40).slice(0, n); if (/[\ud800-\udbff]$/.test(t)) continue; assert.equal(sha(t), of(t)); }
for (let n = 0; n < 2000; n++) { const t = Array.from({ length: n % 180 }, () => String.fromCodePoint([33, 161, 0x2726, 0x1F600][Math.random() * 4 | 0] + (Math.random() * 60 | 0))).join(''); assert.equal(sha(t), of(t)); }
let h = 'demo1234', k = h; const t0 = Date.now(); for (let i = 0; i < 300; i++) h = sha('sal' + h + 'secreto'); const ms = Date.now() - t0; for (let i = 0; i < 300; i++) k = of('sal' + k + 'secreto'); assert.equal(h, k);
console.log('clave igual a la oficial, 300 vueltas en', ms, 'ms');
