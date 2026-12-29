// node pruebas/armar-demo.js : arma demo.html (datos inventados).
// node pruebas/armar-demo.js 2027-01-03 demo-3-enero.html : la misma, como si hoy fuera ese día, y entra como administrador.
const fs = require('fs'), d = __dirname + '/', r = f => fs.readFileSync(d + f, 'utf8');
const puente = `const google={script:{get run(){let o,m;const x={withSuccessHandler:f=>(o=f,x),withFailureHandler:f=>(m=f,x),api:(...a)=>{const c=JSON.parse(JSON.stringify(a));setTimeout(()=>o(JSON.parse(JSON.stringify(api(...c)))),60)}};return x}}};
const demoToken=u=>api('login','',{usuario:u,clave:'demo1234'}).datos.token;
document.getElementById('demo').addEventListener('click',e=>{const b=e.target.closest('button');if(b)demoEntrar(b.dataset.u)});`;
const barra = `<style>#demo{background:#fff;color:#111;border-bottom:1px solid #999;padding:10px 16px;font:15px/1.4 system-ui;display:flex;flex-wrap:wrap;gap:6px;align-items:center}#demo button{min-height:40px;border:1px solid #777;border-radius:8px;background:#fff;color:#111;padding:4px 12px;font:600 14px system-ui}#demo [aria-pressed=true]{background:#111;color:#fff}#demo span{margin-left:8px}</style>
<div id="demo"><strong>Demostración con datos inventados</strong><span>Ver como</span><button data-u="julian">Julián, maestro</button><button data-u="nora">Nora, asistente</button><button data-u="rosa">Rosa, coordinadora</button><button data-u="admin">Administrador</button><span>Clave: demo1234</span></div>`;
const [, , HOY, SALIDA = 'demo.html'] = process.argv;
const reloj = HOY ? `{const R=Date,n=new R(),[a,m,d]='${HOY}'.split('-');window.DESFASE=new R(a,m-1,d,10,0)-n;window.Date=class extends R{constructor(...x){if(x.length)super(...x);else super(R.now()+DESFASE)}static now(){return R.now()+DESFASE}}}\n` : '';
const cambia = (s, a, b) => { if (s.split(a).length !== 2) throw new Error('No encontré: ' + a); return s.replace(a, () => b); };
let h = r('../Index.html');
h = cambia(h, '<body>', `<body>${HOY ? barra.replace('datos inventados</strong>', `datos inventados, como si hoy fuera ${HOY.split('-').reverse().join('/')}</strong>`) : barra}<script>\n${reloj}${r('simulador.js')}\n${r('../Codigo.gs')}\n${r('semilla.js')}\n${puente}\n</script>`);
h = cambia(h, "\niniciar();\n}", `\nwindow.demoEntrar = u => { if ($('#dlg').open) $('#dlg').close(); olvidar(); Object.assign(E, { fotos: {}, token: demoToken(u), vista: 'semana', periodo: 'semana', fecha: null, grupo: '', busca: '', pend: false, filtro: '' }); iniciar(); };\nif (location.hash === '#entrar') { E.token = null; iniciar(); } else demoEntrar('${HOY ? 'admin' : 'julian'}');\n}`);
h = cambia(h, '}, 15000);', '}, 3000);');
fs.writeFileSync(d + '../' + SALIDA, h);
