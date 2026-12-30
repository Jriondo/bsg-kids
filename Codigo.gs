/**
 * BSG KIDS: escuela de niños. Asistencia, cursos por edad y contacto con los acudientes.
 * Los datos se guardan en la hoja de cálculo a la que está unido este proyecto.
 * Todos los permisos se verifican aquí, en el servidor, no en la pantalla.
 */
const TABLAS = {
  // Los niños. telefono y whatsapp son del acudiente. distintas: fichas parecidas que el administrador ya revisó y son de otro niño. salud: 'Ninguna' o lo que haya que cuidar.
  Personas: ['id', 'nombre', 'nacimiento', 'sexo', 'grupo', 'acudiente', 'parentesco', 'telefono', 'whatsapp', 'verificado', 'correo', 'direccion',
    'salud', 'recogen', 'acudiente2', 'telefono2', 'colegio', 'grado', 'notas', 'activo', 'creado', 'bienvenida', 'distintas', 'parentesco2'],  // parentesco2: el del otro contacto. verificado, correo, colegio y grado ya no se piden; sus columnas quedan porque la hoja se lee por posición
  Usuarios: ['id', 'nombre', 'usuario', 'rol', 'telefono', 'activo', 'debeCambiar', 'sal', 'clave', 'grupos', 'correo'],  // correo: para entrar con él, además del usuario
  Grupos: ['id', 'nombre', 'desde', 'hasta', 'color'],  // los cursos, con las edades que reciben y su color
  Fotos: ['persona', 'foto'],  // solo del equipo y de los cursos: persona es el id del usuario o del curso. De los niños no se guardan fotos
  Reuniones: ['id', 'fecha', 'nombre', 'auto', 'antes', 'cambio', 'cancelada', 'horarios', 'coordina'],  // coordina: id de quien coordina toda la clase; horarios: solo si ese día son distintos de los de siempre; antes: fecha original; cambio y cancelada: el porqué
  Asistencia: ['reunion', 'persona', 'estado', 'por', 'cuando', 'excusa', 'trajo', 'llego', 'recibio', 'recogio', 'salio', 'entrego', 'novedad', 'horario', 'codigo'],  // codigo: las 6 cifras que se entregan al recibir al niño y se piden al recogerlo; horario: a cuál vino (07:00-09:00) o a cuáles, con coma; trajo y recogio: nombre de quien lo llevó y de quien se lo llevó; recibio y entrego: quién del equipo; novedad: por qué lo recogió otra persona
  Asignaciones: ['reunion', 'funcion', 'quienes', 'novedades'],  // quienes: u:id (usuario), p:id (persona inscrita) o t:nombre (otro), separados por coma. novedades: por cada uno, si cumplió, por qué no y a quién reemplaza
  Seguimientos: ['id', 'persona', 'usuario', 'semana', 'cuando', 'canal', 'resultado', 'nota', 'motivo'],
  Material: ['id', 'reunion', 'grupo', 'tipo', 'titulo', 'enlace', 'archivo', 'peso', 'usuario', 'nombre', 'cuando'],  // apoyo para los maestros. reunion vacía: sirve para todas las clases; grupo vacío: para todos los cursos; tipo: pdf, doc, docx o video; archivo: id en Google Drive; nombre: quién lo subió
  Planes: ['reunion', 'grupo', 'tema', 'versiculo', 'actividades', 'maestro', 'nombre', 'cuando'],  // cronograma: qué se da en cada clase y curso; maestro: id de quien la da, o uno por horario (07:00-09:00=id,09:00-11:00=id); nombre: quién lo escribió
  Cumplimiento: ['reunion', 'funcion', 'quien', 'estado', 'motivo', 'relevo', 'por', 'cuando'],  // si cumplieron el coordinador general, los maestros y los asistentes de cada clase. quien: id del usuario; relevo: quién tomó su lugar (u:id o t:nombre). Lo del equipo del día va en Asignaciones
  Historial: ['cuando', 'quien', 'tipo', 'que']  // quién cambió qué. Dice qué datos cambiaron, no los datos mismos
};
const CONFIG_INICIAL = {
  grupo: 'BSG KIDS',
  indicativo: '57',
  auto: { dia: '0', nombre: 'Clase de niños' },  // días de la semana, con coma: 0 domingo ... 6 sábado; vacío: no crear
  horarios: {},  // por día de la semana, por ejemplo { 0: ['07:00-09:00', '09:00-11:00'], 4: ['19:00-21:00'] }. Si un día tiene uno solo, no se pregunta
  funciones: ['Bienvenida', 'Alabanza', 'Manualidades', 'Juegos', 'Refrigerio', 'Entrega de niños'],
  msgBienvenida: '¡Hola, {acudiente}! 👋 Soy {quien}, del equipo de {grupo} 🌈\n\n¡Qué alegría tener a {nombre} con nosotros! ⭐ Te escribo para que tengas mi número y estemos en contacto para lo que necesites.'
};
// Datos obligatorios para inscribir. Lo demás es opcional.
const OBLIGATORIOS = {
  nombre: 'nombre completo', nacimiento: 'fecha de nacimiento', sexo: 'si es niño o niña', acudiente: 'nombre del acudiente', parentesco: 'parentesco', telefono: 'celular del acudiente', direccion: 'dirección', salud: 'alergias o cuidados de salud'
};
const COLORES_CURSO = ['#7cc8ff', '#ffd23f', '#ff9d7a', '#86dd8f', '#c9b3ff', '#ff9fd0', '#5fd9cf', '#d3e46a', '#ffb84d', '#b9c6d8'];
const CURSOS = ['Moisés', 'Samuel', 'Josué', 'Timoteo'];  // los que trae la app al instalarla
const PARENTESCOS = ['Mamá', 'Papá', 'Abuela', 'Abuelo', 'Tía', 'Tío', 'Hermana', 'Hermano', 'Otro'], EDAD_MAX = 17;
const MOTIVOS = ['', 'Saber cómo está', 'Salud', 'Familia', 'Comportamiento', 'Avances', 'Colegio', 'Viaje', 'Transporte', 'Necesita apoyo', 'Cumpleaños', 'Faltó a la clase', 'Otro'];
// Coordinador: ve todo y organiza las clases como el administrador. No maneja usuarios, cursos, ajustes, copias ni historial, ni borra fichas.
const DE_MANDO = ['guardarCoordinador', 'guardarReunion', 'cancelarReunion', 'reactivarReunion', 'eliminarReunion', 'programarMes', 'guardarAsignaciones', 'revisarAsignaciones', 'asignar', 'informe'];
const SOLO_ADMIN = ['eliminarPersona', 'eliminarUsuario', 'usuarios', 'guardarGrupo', 'eliminarGrupo', 'guardarUsuario', 'rechazarUsuario', 'restablecerClave', 'guardarConfig', 'guardarApariencia', 'subirListado', 'revisarListado',
  'repetidas', 'unirPersonas', 'noRepetidas', 'copias', 'copiarAhora', 'historial'];
// Asistente: solo pasa la lista de sus cursos; no inscribe ni ve fichas. Todo lo que no esté aquí se le niega, también lo que se agregue después.
const DE_ASISTENCIA = ['inicio', 'precarga', 'salir', 'cambiarClave', 'reuniones', 'asistencia', 'guardarAsistencia', 'entregarNino', 'codigoNino', 'cronograma', 'material', 'abrirMaterial', 'fotos', 'miFoto', 'misDatos'];
/** Ve todos los cursos y organiza las clases: el administrador y los coordinadores. */
function manda_(yo) { return yo.rol === 'admin' || yo.rol === 'coordinador'; }
function permiso_(yo, accion) {
  if (SOLO_ADMIN.includes(accion) && yo.rol !== 'admin') error_('Solo el administrador puede hacer esto.');
  if (DE_MANDO.includes(accion) && !manda_(yo)) error_('Solo el administrador o un coordinador puede hacer esto.');
  if (yo.rol === 'asistencia' && !DE_ASISTENCIA.includes(accion)) error_('Tu usuario es solo para pasar lista.');
}
const ESCRIBEN = SOLO_ADMIN.concat(DE_MANDO).filter(a => !['revisarListado', 'repetidas', 'informe', 'copias', 'historial'].includes(a))
  .concat(['guardarPersona', 'bienvenida', 'guardarAsistencia', 'entregarNino', 'codigoNino', 'guardarCoordinador', 'guardarPlan', 'guardarMaterial', 'quitarMaterial', 'guardarSeguimiento', 'cambiarClave', 'miFoto', 'misDatos']);

/* ---------- Copias de seguridad ---------- */

const CARPETA_COPIAS = 'Copias de seguridad de BSG KIDS', MAX_COPIAS = 30;

function activarCopias_() {
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'copiaDiaria').forEach(t => ScriptApp.deleteTrigger(t));
  const t = ScriptApp.newTrigger('copiaDiaria').timeBased().everyDays(1).atHour(2).create();
  ponProp_('COPIA_DISPARADOR', t.getUniqueId());
  copiar_();
}

/** La ejecuta Google cada noche. Solo responde a esa programación, no a quien abra la página. */
function copiaDiaria(e) {
  const uid = prop_('COPIA_DISPARADOR');
  if (!uid || !e || e.triggerUid !== uid) return;
  const candado = LockService.getScriptLock();
  candado.waitLock(60000);  // para no copiar a mitad de un guardado
  try { copiar_(); } finally { candado.releaseLock(); }
}

/** Carpeta privada en el Google Drive de quien instaló la app. Si no existe o está en la papelera, crea otra. */
function carpeta_(prop, nombre) {
  let c = null;
  try { c = DriveApp.getFolderById(prop_(prop)); if (c.isTrashed()) c = null; } catch (e) { c = null; }
  if (!c) { c = DriveApp.createFolder(nombre); ponProp_(prop, c.getId()); }
  return c;
}

function listaCopias_() { return JSON.parse(prop_('COPIAS') || '[]'); }

/** Copia la hoja completa en la carpeta privada. Las que pasan de MAX_COPIAS van a la papelera; nunca toca otros archivos. */
function copiar_() {
  const cuando = ahora_();
  const carpeta = carpeta_('CARPETA', CARPETA_COPIAS);
  const copia = DriveApp.getFileById(prop_('LIBRO')).makeCopy('Copia de BSG KIDS ' + cuando.replace(':', '.'), carpeta);
  const lista = listaCopias_().concat({ id: copia.getId(), cuando });
  while (lista.length > MAX_COPIAS) { const vieja = lista.shift(); try { DriveApp.getFileById(vieja.id).setTrashed(true); } catch (e) { console.error(e); } }
  ponProp_('COPIAS', JSON.stringify(lista));
}

function estadoCopias_() {
  const lista = listaCopias_(), ultima = lista.length ? lista[lista.length - 1].cuando : '', activas = !!prop_('COPIA_DISPARADOR');
  return { activas, ultima, cuantas: lista.length, max: MAX_COPIAS, atrasada: activas && (!ultima || sumar_(ultima.slice(0, 10), 2) < hoy_()), carpeta: prop_('CARPETA') || '' };
}

/* ---------- Página y menú de instalación ---------- */

function doGet() {
  let html = HtmlService.createHtmlOutputFromFile('Index').getContent();
  // Los colores van con la página para que la pantalla de entrada ya salga con ellos. No lleva ningún otro dato.
  try {
    const a = config_().apariencia;
    if (a) html = html.replace('/*APARIENCIA*/null', () => JSON.stringify({ colores: a.colores, fondo: a.fondo }).replace(/</g, '\\u003c'));
  } catch (e) { console.error(e); }
  const pagina = HtmlService.createHtmlOutput(html)
    .setTitle('BSG KIDS')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);  // para poder mostrarla a pantalla completa en el celular
  // Logo en la pestaña del navegador. Si la imagen no estuviera disponible, la app abre igual.
  try { pagina.setFaviconUrl('https://bsg-kids.github.io/pestana.png'); } catch (e) { console.error(e); }
  return pagina;
}

/** Si alguien corrige algo a mano en la hoja, la app vuelve a leerla. */
function onEdit() { olvidarCache_(); }

function onOpen() {
  olvidarCache_();
  SpreadsheetApp.getUi().createMenu('BSG KIDS')
    .addItem('Instalar o recuperar administrador', 'instalar')
    .addItem('Activar copias automáticas', 'activarCopias').addToUi();
}

/** Crea las hojas y el usuario "admin". Si ya existe, le asigna una clave temporal nueva. */
function instalar() {
  const ui = SpreadsheetApp.getUi();  // primero: fuera de la hoja esto falla, así nadie puede llamarla desde la página
  const clave = instalar_();
  let copias = 'Las copias de seguridad automáticas quedaron activadas.';
  try { activarCopias_(); } catch (e) { console.error(e); copias = 'Falta activar las copias de seguridad: menú BSG KIDS > Activar copias automáticas.'; }
  ui.alert('Listo. Anota estos datos, no se vuelven a mostrar:\n\nUsuario: admin\nClave temporal: ' +
    clave + '\n\nLa app te pedirá cambiarla al entrar.\n\n' + copias);
}

/** Hace una copia ahora y programa una cada noche. No cambia claves ni datos. */
function activarCopias() {
  const ui = SpreadsheetApp.getUi();
  if (!prop_('LIBRO')) { ui.alert('Primero usa "Instalar o recuperar administrador".'); return; }
  activarCopias_();
  ui.alert('Listo. Ya se hizo la primera copia y habrá una cada noche, en la carpeta "' + CARPETA_COPIAS + '" de tu Google Drive. No compartas esa carpeta.');
}

function instalar_() {
  olvidarCache_();
  olvidar_({ directo: true });
  const libro = SpreadsheetApp.getActiveSpreadsheet();
  ponProp_('LIBRO', libro.getId());
  if (!prop_('SECRETO')) ponProp_('SECRETO', Utilities.getUuid() + Utilities.getUuid());
  const nueva = !libro.getSheetByName('Grupos');
  Object.keys(TABLAS).forEach(t => {
    if (libro.getSheetByName(t)) return;
    const h = libro.insertSheet(t);
    h.setFrozenRows(1);
    h.getRange(1, 1, 1, TABLAS[t].length).setValues([TABLAS[t]]).setFontWeight('bold');
  });
  actualizar_(libro);
  if (nueva) agregar_('Grupos', CURSOS.map((nombre, i) => ({ id: id_(), nombre, desde: '', hasta: '', color: COLORES_CURSO[i] })));  // las edades las pone el administrador
  const clave = claveTemporal_();
  const u = leer_('Usuarios').find(x => llaveUsuario_(x.usuario) === 'admin') ||
    { id: id_(), nombre: 'Admin general', usuario: 'admin', telefono: '' };
  Object.assign(u, { rol: 'admin', activo: 'si', debeCambiar: 'si' });
  ponerClave_(u, clave);
  escribir_('Usuarios', u);
  CacheService.getScriptCache().remove('fallos:admin');
  olvidarCache_();
  olvidar_();
  return clave;
}

/** Deja los títulos de las hojas al día, sin tocar los datos. */
function actualizar_(libro) {
  Object.keys(TABLAS).forEach(t => libro.getSheetByName(t).getRange(1, 1, 1, TABLAS[t].length).setValues([TABLAS[t]]));
}

/* ---------- Puerta de entrada única ---------- */

/** luego: pantalla que se quiere ver después de guardar. Llega en la misma respuesta, con sus propios permisos, para no esperar dos veces. */
/** La cambia el publicador en cada cambio. Con ella, una app que quedó abierta sabe que ya hay otra más nueva. */
const VERSION = 'VERSION-APP';
function api(accion, token, datos, luego) {
  const inicio = Date.now(), r = una_(accion, token, datos);
  if (r.ok && Array.isArray(luego) && LUEGO.includes(luego[0])) { const s = una_(luego[0], token, luego[1]); if (s.ok) r.luego = s.datos; }
  r.ms = Date.now() - inicio; r.v = VERSION;
  return r;
}
const LUEGO = ['semana', 'personas', 'reuniones', 'cronograma', 'asignaciones', 'usuarios'];

function una_(accion, token, datos) {
  let candado = null;
  olvidar_({ enApi: true });
  try {
    datos = datos || {};
    // Deja lista la copia rápida mientras alguien escribe su clave. No devuelve ningún dato.
    if (accion === 'preparar') { if (prop_('LIBRO')) EN_CACHE.forEach(leer_); return { ok: true, datos: true }; }
    if (accion === 'login') return { ok: true, datos: login_(datos) };
    if (accion === 'registrar') return { ok: true, datos: registrar_(datos) };
    if (!Object.prototype.hasOwnProperty.call(ACCIONES, accion)) error_('Acción desconocida.');
    let yo = sesion_(token);
    if (yo.debeCambiar === 'si' && !['inicio', 'cambiarClave', 'salir'].includes(accion)) error_('Primero cambia tu clave temporal.');
    permiso_(yo, accion);
    asegurarReuniones_();
    if (ESCRIBEN.includes(accion)) {
      candado = LockService.getScriptLock();
      if (!candado.tryLock(20000)) { candado = null; error_('Hay mucha actividad en este momento. Intenta de nuevo.'); }
      // Para guardar se lee siempre la hoja misma: mientras esperaba el turno, otra persona pudo cambiar algo, incluso este usuario.
      olvidar_({ enApi: true, directo: true });
      yo = sesion_(token);
      permiso_(yo, accion);
    }
    // Lo que había antes se mira antes de cambiarlo. Si el historial fallara, el cambio se guarda igual.
    let cuenta = null, registro = null;
    if (candado) try { cuenta = relato_(accion, yo, datos); registro = registro_(accion, datos); } catch (e) { console.error(e); }
    const r = ACCIONES[accion](yo, datos, token);
    if (cuenta) try { anotar_(cuenta, r); } catch (e) { console.error(e); }
    if (registro) try { registro().forEach(([tipo, que]) => anotar_({ quien: yo.nombre, tipo, texto: () => que }, r)); } catch (e) { console.error(e); }
    return { ok: true, datos: r };
  } catch (e) {
    if (!e.visible) console.error(e);
    return { ok: false, error: e.visible ? e.message : 'Ocurrió un error inesperado. Intenta de nuevo.', sesion: !!e.sesion };
  } finally {
    if (candado) soltar_(candado);
    olvidar_();
  }
}

const ACCIONES = {
  /** Trae de una vez la primera pantalla, para no hacer esperar por otra consulta. */
  inicio: yo => ({
    yo: publico_(yo), debeCambiar: yo.debeCambiar === 'si', config: config_(), hoy: hoy_(),
    grupos: grupos_(yo), cursos: yo.rol === 'asistencia' ? [] : grupos_({ rol: 'admin' }).map(g => ({ id: g.id, nombre: g.nombre, desde: g.desde, hasta: g.hasta })),  // todos, para poder inscribir en cualquiera
    semana: yo.debeCambiar === 'si' || yo.rol === 'asistencia' ? null : ACCIONES.semana(yo, {})
  }),

  /** Las otras pantallas principales, con los mismos permisos que si se pidieran una por una. */
  precarga: yo => {
    const reuniones = ACCIONES.reuniones(yo);
    return { personas: ACCIONES.personas(yo), reuniones, cronograma: ACCIONES.cronograma(yo, {}),
      listas: reuniones.filter(r => r.cuando === 0 && !r.cancelada).map(r => ACCIONES.asistencia(yo, { reunion: r.id })) };
  },

  salir: (yo, d, token) => { CacheService.getScriptCache().remove('s:' + token); return true; },

  /** Cada usuario corrige sus propios datos. El tipo, los grupos y si puede entrar solo los cambia el administrador: aquí no se leen. */
  misDatos: (yo, d) => {
    const usuario = usuario_(d.usuario, yo.id), nombre = texto_(d.nombre, 120), telefono = telefono_(d.telefono), correo = d.correo === undefined ? yo.correo : correoLibre_(d.correo, yo.id);
    if (!nombre) error_('Escribe tu nombre completo.');
    if (!telefono) error_('Escribe tu teléfono.');
    Object.assign(yo, { nombre, usuario, telefono, correo });
    escribir_('Usuarios', yo);
    return publico_(yo);
  },

  /** Historial de cambios, de lo más nuevo a lo más viejo. */
  historial: (yo, d) => {
    hojaHistorial_();
    const busca = palabras_(texto_(d.busca, 80)), n = Math.min(Math.max(Number(d.cuantos) || 50, 1), 1000);
    const l = leer_('Historial').reverse().filter(x => (!d.tipo || x.tipo === d.tipo) && (!busca.length || (t => busca.every(b => t.includes(b)))(palabras_(x.quien + ' ' + x.que).join(' '))));
    return { total: l.length, tipos: TIPOS_HISTORIAL, cambios: l.slice(0, n).map(limpio_) };
  },

  /** Cada usuario pone, cambia o quita (vacía) su propia foto. */
  miFoto: (yo, d) => { ponerFoto_(yo.id, d.foto === '' ? '' : foto_(d.foto)); return true; },

  cambiarClave: (yo, d, token) => {
    if (!iguales_(hash_(yo.sal, texto_(d.actual, 100)), yo.clave)) error_('La clave actual no es correcta.');
    const nueva = String(d.nueva || '');
    if (nueva.length < 8) error_('La clave nueva debe tener al menos 8 caracteres.');
    if (nueva === d.actual) error_('La clave nueva debe ser distinta de la actual.');
    ponerClave_(yo, nueva);
    yo.debeCambiar = 'no';
    escribir_('Usuarios', yo);
    abrirSesion_(token, yo);
    return true;
  },

  /** La semana de la fecha pedida, o el mes completo. Cada usuario recibe solo a las personas de sus grupos. */
  semana: (yo, d) => {
    const mes = d.periodo === 'mes';
    const conCanceladas = leer_('Reuniones').sort((a, b) => a.fecha < b.fecha ? 1 : -1), reunionesTodas = conCanceladas.filter(r => !r.cancelada), estaSemana = lunes_(hoy_());
    // Sin fecha pedida: si esta semana aún no llega la reunión, se muestra la última, que es la que está en seguimiento.
    const previa = !mes && !d.fecha && reunionesTodas.find(r => r.fecha <= hoy_());
    const ultima = !!previa && previa.fecha < estaSemana;
    const dia = d.fecha ? fecha_(d.fecha) : ultima ? previa.fecha : hoy_();
    const desde = mes ? dia.slice(0, 8) + '01' : lunes_(dia);
    const hasta = mes ? sumar_(sumar_(desde, 31).slice(0, 8) + '01', -1) : sumar_(desde, 6);
    const todas = reunionesTodas.filter(r => r.fecha <= hasta && (!mes || r.fecha <= hoy_()));
    const marcas = marcas_();
    const seg = leer_('Seguimientos').filter(s => s.semana >= lunes_(desde) && s.semana <= hasta);
    const nombres = nombres_(), hoy = hoy_(), enUnAnio = sumar_(hoy, 364);
    const reuniones = todas.filter(r => r.fecha >= desde).reverse();
    return {
      hoy, desde, hasta, mes, ultima, tareas: tareas_(yo), porRevisar: manda_(yo) ? porRevisar_() : [], copiaAtrasada: yo.rol === 'admin' && estadoCopias_().atrasada, porProgramar: manda_(yo) ? mesPendiente_() : '', solicitudes: yo.rol === 'admin' ? solicitudes_() : [],
      // Reuniones canceladas o movidas de estas fechas, con su motivo, para que todos se enteren.
      avisos: conCanceladas.filter(r => (r.cancelada || r.antes) && [r.fecha, r.antes].some(f => f >= (ultima ? estaSemana : desde) && f <= (ultima ? sumar_(estaSemana, 6) : hasta)))
        .map(r => ({ nombre: r.nombre, fecha: r.fecha, antes: r.antes, cambio: r.cambio, cancelada: r.cancelada })).reverse(),
      vienen: desde > hoy ? reunionesTodas.filter(r => r.fecha >= desde && r.fecha <= hasta).reverse().map(r => ({ fecha: r.fecha, nombre: r.nombre })) : [],
      reuniones: reuniones.map(r => ({ id: r.id, fecha: r.fecha, nombre: r.nombre, abierta: r.fecha >= hoy })),
      personas: visibles_(yo).filter(p => p.activo === 'si').map(p => {
        const m = marcas[p.id] || {}, suyos = seg.filter(s => s.persona === p.id);
        // Semanas con alguna falta sin contacto. Si hay clase jueves y domingo, haber llamado por la del jueves no cubre la del domingo.
        const faltas = reuniones.filter(r => r.fecha < hoy && (m[r.id] === 'F' || m[r.id] === 'E')).map(r => r.fecha);
        const sin = faltas.filter(f => !suyos.some(s => s.semana === lunes_(f) && s.cuando.slice(0, 10) >= f)).map(f => lunes_(f));
        return {
          id: p.id, nombre: p.nombre, acudiente: p.acudiente, telefono: p.telefono, whatsapp: p.whatsapp, grupo: p.grupo,
          estados: reuniones.map(r => m[r.id] || ''), racha: racha_(todas, m),
          cumple: ultima ? cumple_(p.nacimiento, estaSemana, sumar_(estaSemana, 6)) : cumple_(p.nacimiento, desde, hasta), proximo: cumple_(p.nacimiento, hoy, enUnAnio),
          nacio: p.nacimiento.slice(0, 4),
          pendiente: faltas.length ? sin.length > 0 : !suyos.length, semanaPendiente: sin[sin.length - 1] || '',
          seguimientos: suyos.map(s => verSeg_(s, nombres)).reverse()
        };
      })
    };
  },

  personas: yo => visibles_(yo).map(limpio_),

  /** Fotos del equipo: cada usuario ve la suya; el administrador, las de todos. Las de los cursos las ven todos. */
  fotos: yo => {
    const f = {}, cursos = leer_('Grupos').map(g => g.id);
    leer_('Fotos').forEach(x => { if (manda_(yo) || x.persona === yo.id || cursos.includes(x.persona)) f[x.persona] = x.foto; });
    return f;
  },

  persona: (yo, d) => {
    const p = persona_(yo, d.id), nombres = nombres_(), m = marcas_()[p.id] || {}, ex = {}, paso = {};
    leer_('Asistencia').forEach(a => { if (a.persona !== p.id) return; if (a.estado === 'E') ex[a.reunion] = a.excusa; if (a.estado === 'A') paso[a.reunion] = paso_(a); });
    return {
      persona: limpio_(p),
      asistencia: leer_('Reuniones').filter(r => m[r.id]).sort((a, b) => a.fecha < b.fecha ? 1 : -1)
        .map(r => ({ fecha: r.fecha, nombre: r.nombre, estado: m[r.id], excusa: ex[r.id] || '', paso: paso[r.id] && (paso[r.id].trajo || paso[r.id].horario) ? paso[r.id] : undefined })),
      seguimientos: leer_('Seguimientos').filter(s => s.persona === p.id).map(s => verSeg_(s, nombres)).reverse()
    };
  },

  guardarPersona: (yo, d) => {
    const p = d.id ? persona_(yo, d.id) : { id: id_(), creado: ahora_(), grupo: '', activo: 'si' };
    const previo = [p.nombre, p.telefono, p.whatsapp, p.nacimiento].join('|');
    p.nombre = texto_(d.nombre, 120);
    p.telefono = telefono_(d.telefono);
    p.whatsapp = d.mismo === 'si' ? '' : telefono_(d.whatsapp);
    const otro = d.mismo === 'no' || !!p.whatsapp;
    p.direccion = texto_(d.direccion, 200);
    p.notas = texto_(d.notas, 2000);
    p.nacimiento = d.nacimiento ? fecha_(d.nacimiento) : '';
    p.sexo = ['F', 'M'].includes(d.sexo) ? d.sexo : '';
    p.acudiente = texto_(d.acudiente, 120);
    p.parentesco = parentesco_(d.parentesco, d.parentescoCual);
    if (p.parentesco === 'Otro') error_('Escribe cuál es el parentesco del acudiente.');
    p.salud = d.alergias === 'no' ? 'Ninguna' : d.alergias === 'si' ? texto_(d.salud, 500) : '';
    p.recogen = texto_(d.recogen, 1000);
    p.acudiente2 = texto_(d.acudiente2, 120);
    p.telefono2 = telefono_(d.telefono2);
    if (d.parentesco2 !== undefined) p.parentesco2 = p.acudiente2 ? parentesco_(d.parentesco2, d.parentesco2Cual) : '';
    // Quien inscribe puede elegir cualquier curso; si no lo elige, lo asigna la app por la edad. Después, un maestro solo lo mueve entre los suyos.
    if (manda_(yo) ? d.grupo : d.id && d.grupo !== undefined) p.grupo = grupoValido_(yo, d.grupo);
    else if (manda_(yo) && d.grupo === '') p.grupo = '';
    else if (!d.id && d.grupo) p.grupo = grupoValido_({ rol: 'admin' }, String(d.grupo));
    if (manda_(yo)) p.activo = d.activo === false ? 'no' : 'si';
    // Retirar a alguien se permite aunque su ficha esté incompleta.
    const faltan = Object.keys(OBLIGATORIOS).filter(c => !p[c] && (p.activo === 'si' || c === 'nombre')).map(c => OBLIGATORIOS[c]);
    if (otro && !p.whatsapp && p.activo === 'si') faltan.push('número de WhatsApp');
    if (faltan.length) error_('Faltan datos: ' + faltan.join(', ') + '.');
    if (p.nacimiento > hoy_()) error_('La fecha de nacimiento no puede ser futura.');
    if (p.activo === 'si' && edad_(p) > EDAD_MAX) error_('Revisa la fecha de nacimiento: tendría ' + edad_(p) + ' años.');
    if (p.activo === 'si') {
      revisarNumero_(p.telefono, otro ? /^[36]\d{9}$/ : /^3\d{9}$/, otro ? 'El celular debe tener 10 números.' : 'El celular debe tener 10 números y empezar por 3.');
      if (p.whatsapp) revisarNumero_(p.whatsapp, /^3\d{9}$/, 'El WhatsApp debe tener 10 números y empezar por 3.');
    }
    // Antes de guardar se compara con los ya inscritos. No se guarda nada hasta que alguien confirme que es otra persona.
    if (p.activo === 'si' && [p.nombre, p.telefono, p.whatsapp || '', p.nacimiento].join('|') !== previo) {
      const parecidas = parecidas_(p), igual = parecidas.some(x => x.igual) && !manda_(yo);
      if (parecidas.length && (!d.confirmo || igual)) return { parecidas, bloqueada: igual };
    }
    if (!p.grupo && p.activo === 'si') p.grupo = elegirGrupo_(p);
    escribir_('Personas', p);
    const g = leer_('Grupos').find(x => x.id === p.grupo);
    return { id: p.id, grupo: g ? g.nombre : '', visible: manda_(yo) || misGrupos_(yo).includes(p.grupo) };
  },

  /** Listado de Excel: revisar dice qué pasaría, sin guardar nada; subir lo guarda. */
  revisarListado: (yo, d) => listado_(d, false),
  subirListado: (yo, d) => listado_(d, true),

  /** Aviso temprano, mientras se llena el formulario. */
  parecidas: (yo, d) => {
    const p = { id: texto_(d.id, 60), nombre: texto_(d.nombre, 120), telefono: texto_(d.telefono, 40), whatsapp: texto_(d.whatsapp, 40), nacimiento: texto_(d.nacimiento, 10) }, parecidas = parecidas_(p);
    return { parecidas, bloqueada: !manda_(yo) && parecidas.some(x => x.igual) };
  },

  /** Queda anotado que ya se le abrió el chat con el saludo, para no repetirlo. 'antes' es quien ya estaba inscrito y aún no lo ha recibido. */
  bienvenida: (yo, d) => {
    const p = persona_(yo, d.id);
    if (!p.bienvenida || p.bienvenida === 'antes') { p.bienvenida = hoy_(); escribir_('Personas', p); }
    return true;
  },

  asignar: (yo, d) => {
    const p = persona_(yo, d.id);
    p.grupo = grupoValido_(yo, d.grupo);
    escribir_('Personas', p);
    return true;
  },

  eliminarPersona: (yo, d) => {
    const p = persona_(yo, d.id);
    borrar_('Asistencia', x => x.persona === p.id);
    borrar_('Seguimientos', x => x.persona === p.id);
    leer_('Asignaciones').forEach(a => {
      const quedan = a.quienes.split(',').filter(q => q !== 'p:' + p.id).join(',');
      if (quedan !== a.quienes) { a.quienes = quedan; escribir_('Asignaciones', a); }
    });
    borrar_('Asignaciones', a => !a.quienes);
    borrar_('Personas', x => x.id === p.id);
    return true;
  },

  /** Parejas de fichas que podrían ser la misma persona, las más parecidas primero. */
  repetidas: () => {
    const i = config_().indicativo, ps = ordenadas_(), ras = ps.map(p => rasgos_(p, i)), grupos = {}, asis = {}, segs = {}, parejas = [];
    leer_('Grupos').forEach(g => { grupos[g.id] = g.nombre; });
    leer_('Asistencia').forEach(a => { if (a.estado === 'A') asis[a.persona] = (asis[a.persona] || 0) + 1; });
    leer_('Seguimientos').forEach(s => { segs[s.persona] = (segs[s.persona] || 0) + 1; });
    const ficha = p => ({ id: p.id, nombre: p.nombre, telefono: p.telefono, nacimiento: p.nacimiento, inscrita: p.creado.slice(0, 10), grupo: grupos[p.grupo] || 'Sin curso',
      retirada: p.activo !== 'si', vino: asis[p.id] || 0, seguimientos: segs[p.id] || 0 });
    for (let a = 0; a < ps.length; a++) for (let b = a + 1; b < ps.length; b++) {
      const c = comparar_(ras[a], ras[b]);
      if (c && !distintas_(ps[a], ps[b])) parejas.push({ igual: c.igual, porque: c.porque, fichas: [ficha(ps[a]), ficha(ps[b])] });
    }
    parejas.sort((x, y) => y.igual - x.igual || y.porque.length - x.porque.length);
    return { total: parejas.length, parejas: parejas.slice(0, 50) };
  },

  noRepetidas: (yo, d) => {
    const a = buscar_('Personas', d.a), b = buscar_('Personas', d.b);
    if (a.id !== b.id && !distintas_(a, b)) { a.distintas = [a.distintas, b.id].filter(Boolean).join(','); escribir_('Personas', a); }
    return true;
  },

  /** Pasa todo lo de una ficha a la otra. Lo que sobra se borra al final, para no perder nada si algo falla a mitad de camino. */
  unirPersonas: (yo, d) => {
    const q = buscar_('Personas', d.queda), s = buscar_('Personas', d.sale);
    if (q.id === s.id) error_('Elige dos fichas distintas.');
    // Asistencia: si las dos tienen marca en la misma reunión, vale la mejor: asistió, luego con excusa, luego faltó.
    const vale = { A: 3, E: 2, F: 1 }, suya = {}, asis = leer_('Asistencia');
    asis.forEach(a => { if (a.persona === q.id) suya[a.reunion] = a; });
    asis.filter(a => a.persona === s.id).forEach(a => {
      const y = suya[a.reunion];
      if (!y) { a.persona = q.id; escribir_('Asistencia', a); }
      else if ((vale[a.estado] || 0) > (vale[y.estado] || 0)) { Object.assign(y, { estado: a.estado, excusa: a.excusa, por: a.por, cuando: a.cuando }, paso_(a, true)); escribir_('Asistencia', y); }
    });
    leer_('Seguimientos').filter(x => x.persona === s.id).forEach(x => { x.persona = q.id; escribir_('Seguimientos', x); });
    const asg = leer_('Asignaciones'), yaTiene = {};
    asg.forEach(a => { if (a.quienes.split(',').includes('p:' + q.id)) yaTiene[a.reunion] = true; });
    asg.filter(a => a.quienes.split(',').includes('p:' + s.id)).forEach(a => {
      a.quienes = a.quienes.split(',').map(x => x !== 'p:' + s.id ? x : yaTiene[a.reunion] ? '' : 'p:' + q.id).filter(Boolean).join(',');
      a.novedades = a.novedades.split('p:' + s.id).join('p:' + q.id);
      yaTiene[a.reunion] = true; escribir_('Asignaciones', a);
    });
    // Los datos que falten se completan; los que no coincidan quedan escritos en las notas.
    const otros = [];
    [['nombre', 'nombre'], ['telefono', 'celular'], ['whatsapp', 'WhatsApp'], ['direccion', 'dirección'], ['nacimiento', 'nacimiento'], ['sexo', ''], ['grupo', ''], ['acudiente', 'acudiente'], ['parentesco', ''], ['salud', 'salud'], ['recogen', 'pueden recoger'], ['acudiente2', 'otro contacto'], ['parentesco2', ''], ['telefono2', 'teléfono del otro contacto']].forEach(([c, t]) => {
      if (!s[c] || s[c] === q[c]) return;
      if (c === 'salud' && s[c] === 'Ninguna') return;
      if ((!q[c] || (c === 'salud' && q[c] === 'Ninguna')) && c !== 'whatsapp') q[c] = s[c];
      else if (t && ![q.telefono, q.whatsapp].includes(s[c])) otros.push(t + ' ' + s[c]);
    });
    q.notas = [q.notas, s.notas !== q.notas && s.notas, otros.length && 'De la ficha unida: ' + otros.join(', ') + '.'].filter(Boolean).join('\n');
    if (s.creado && (!q.creado || s.creado < q.creado)) q.creado = s.creado;
    if (s.activo === 'si') q.activo = 'si';
    q.bienvenida = [q.bienvenida, s.bienvenida].find(x => x && x !== 'antes') || q.bienvenida || s.bienvenida;
    q.distintas = [...new Set([q.distintas, s.distintas].join(',').split(','))].filter(x => x && x !== q.id && x !== s.id).join(',');
    escribir_('Personas', q);
    leer_('Personas').filter(x => x.id !== q.id && x.id !== s.id && x.distintas.split(',').includes(s.id)).forEach(x => { x.distintas = x.distintas.split(',').map(y => y === s.id ? q.id : y).join(','); escribir_('Personas', x); });
    return ACCIONES.eliminarPersona(yo, { id: s.id });
  },

  /** Datos de los informes. La pantalla arma con ellos la vista previa, el PDF y el Excel. */
  informe: (yo, d) => {
    const hoy = hoy_(), dia = d.tipo === 'dia', mes = d.tipo === 'mes';
    let desde = '0000-01-01', hasta = '9999-12-31', titulo = 'Informe general', periodo = 'Todas las fechas';
    if (dia) { desde = hasta = fecha_(d.dia); titulo = 'Informe del día'; periodo = desde.split('-').reverse().join('/'); }
    else if (mes) {
      desde = fecha_(d.mes + '-01'); hasta = sumar_(sumar_(desde, 31).slice(0, 8) + '01', -1); titulo = 'Informe del mes';
      periodo = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'][Number(desde.slice(5, 7)) - 1] + ' de ' + desde.slice(0, 4);
    } else if (/^\d{4}$/.test(d.anio || '')) { desde = d.anio + '-01-01'; hasta = d.anio + '-12-31'; periodo = 'Año ' + d.anio; }
    const dentro = f => f >= desde && f <= hasta, marcas = marcas_(), nombres = nombres_(), grupos = {}, quien = {};
    leer_('Grupos').forEach(g => { grupos[g.id] = g.nombre; });
    const reuniones = leer_('Reuniones').filter(r => dentro(r.fecha) && (dia || r.fecha <= hoy)).sort((a, b) => a.fecha < b.fecha ? -1 : 1), hechas = reuniones.filter(r => !r.cancelada);
    // Con un curso elegido, todo el informe es solo de ese curso ("-": sin curso).
    const elegido = texto_(d.grupo, 60), suGrupo = p => grupos[p.grupo] ? p.grupo : '-';
    if (elegido && elegido !== '-' && !grupos[elegido]) error_('Ese curso ya no existe.');
    if (elegido) periodo += ', ' + (grupos[elegido] || 'Sin curso');
    const todas = ordenadas_().filter(p => !elegido || suGrupo(p) === elegido); todas.forEach(p => { quien[p.id] = p; });
    const seg = leer_('Seguimientos').filter(s => quien[s.persona] && (dia ? s.semana === lunes_(desde) : dentro(s.cuando.slice(0, 10)))).sort((a, b) => a.cuando < b.cuando ? -1 : 1);
    const de = p => grupos[p.grupo] || 'Sin curso', nombre = p => p.nombre + (p.activo === 'si' ? '' : ' (retirado)');
    // Salen las personas activas ya inscritas en esas fechas y las retiradas que tengan asistencia o seguimientos en ellas.
    const personas = todas.filter(p => hechas.some(r => (marcas[p.id] || {})[r.id]) || seg.some(s => s.persona === p.id) || (p.activo === 'si' && p.creado.slice(0, 10) <= hasta));
    const cuenta = (ps, rs) => { const n = { A: 0, F: 0, E: 0 }; ps.forEach(p => rs.forEach(r => { const e = (marcas[p.id] || {})[r.id]; if (e) n[e]++; })); return n; };
    const pct = n => n.A + n.F + n.E ? Math.round(100 * n.A / (n.A + n.F + n.E)) : '', cols = n => [n.A, n.F, n.E, pct(n)];
    const N = [['Asistieron', 7, 'n'], ['Faltaron', 7, 'n'], ['Con excusa', 7, 'n'], ['% asistencia', 9, '%']], tablas = [], total = cuenta(personas, hechas);
    const conLista = r => Object.keys(marcas).some(p => marcas[p][r.id]);
    const tabla = (n, columnas, filas) => { if (filas.length) tablas.push({ nombre: n, columnas, filas }); };
    // Asignaciones: quién cumplió, quién no y quién reemplazó a quién
    const gente = quienes_(), asg = leer_('Asignaciones'), COLA = [['Función', 14], ['Persona', 20], ['¿Cumplió?', 10], ['En lugar de', 20], ['Motivo', 36]], por = {};
    const asignadas = r => asg.filter(a => a.reunion === r.id).flatMap(a => a.quienes.split(',').filter(q => quien_(gente, q)).flatMap(q => { const v = nov_(a)[q] || {}, fila = [a.funcion, quien_(gente, q), { si: 'Sí', no: 'No', excusa: 'Con excusa' }[v.estado] || 'Sin revisar', v.antes ? quien_(gente, v.antes) || 'Otra persona' : '', (v.estado === 'no' || v.estado === 'excusa' ? v.motivo : v.falto ? '' : v.cambio) || ''];
      const c = cadena_(v), n = x => quien_(gente, x.antes) || 'Otra persona';
      return c.map((x, j) => [a.funcion, n(x), x.falto === 'excusa' ? 'Con excusa' : 'No', j ? n(c[j - 1]) : '', x.cambio + '. Tomó su lugar: ' + (c[j + 1] ? n(c[j + 1]) : fila[1])]).concat([fila]); })).concat(fijos_(r).flatMap(x => { const f = [x.funcion, x.nombre, { si: 'Sí', no: 'No', excusa: 'Con excusa' }[x.estado] || 'Sin revisar', '', x.motivo + (x.relevo ? '. Tomó su lugar: ' + x.relevo : '')];
      return x.relevo ? [f, [x.funcion, x.relevo, 'Sí', x.nombre, '']] : [f]; }));
    hechas.forEach(r => asignadas(r).forEach(f => {
      const suma = (quien, i) => { const x = por[quien] = por[quien] || [0, 0, 0, 0, 0, 0]; x[i]++; if (i !== 4) x[0]++; };
      suma(f[1], { 'Sí': 1, No: 2, 'Con excusa': 3 }[f[2]] || 5); if (f[3]) suma(f[3], 4);
    }));
    const susGrupos = [...new Set(personas.map(suGrupo))].map(g => { const ps = personas.filter(p => suGrupo(p) === g); return { nombre: de(ps[0]), ps }; }).sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
    const tablaGrupos = () => tabla('Cursos', [['Curso', 40], ['Niños', 8, 'n']].concat(N), susGrupos.map(g => [g.nombre, g.ps.length].concat(cols(cuenta(g.ps, hechas)))));
    // A cuál horario vino cada niño. Quien se quedó a dos cuenta en los dos, y una sola vez en el total.
    const tablaHorarios = () => {
      const son = {}, suyo = {}; hechas.forEach(r => { son[r.id] = true; }); personas.forEach(p => { suyo[p.id] = de(p); });
      const l = leer_('Asistencia').filter(a => a.estado === 'A' && son[a.reunion] && suyo[a.persona]), hs = [...new Set(l.flatMap(a => (a.horario || '').split(',')))].filter(Boolean).sort(); if (!hs.length) return;
      const fila = (n, t) => [n].concat(hs.map(h => t.filter(a => (a.horario || '').split(',').includes(h)).length), [t.filter(a => (a.horario || '').includes(',')).length, t.filter(a => !a.horario).length, t.length]);
      tabla('Asistencia por horario', [['Curso', 30]].concat(hs.map(h => ['De ' + horaTxt_(h), 12, 'n']), [['En más de uno', 14, 'n'], ['Sin horario', 12, 'n'], ['Total', 10, 'n']]), susGrupos.map(g => fila(g.nombre, l.filter(a => suyo[a.persona] === g.nombre))).concat([fila('Todos', l)]));
    };
    if (dia && hechas.length) { tablaGrupos(); tablaHorarios(); }
    if (dia) hechas.forEach(r => {
      const que = hechas.length > 1 ? ': ' + r.nombre : '', ex = {};
      leer_('Asistencia').forEach(a => { if (a.reunion === r.id && a.estado === 'E') ex[a.persona] = a.excusa; });
      const ver = e => ({ A: 'Asistió', F: 'Faltó', E: 'Con excusa' })[e] || (r.fecha >= hoy ? 'Por llegar' : 'Sin registro');
      susGrupos.forEach(g => tabla(g.nombre + que, [['Niño', 34], ['Celular', 14], ['Estado', 14], ['Motivo de la excusa', 38]],
        g.ps.map(p => { const e = (marcas[p.id] || {})[r.id]; return [nombre(p), p.telefono, ver(e), e === 'E' ? ex[p.id] || '' : '']; })));
      const paso = {}; leer_('Asistencia').forEach(a => { if (a.reunion === r.id && a.estado === 'A') paso[a.persona] = paso_(a); });
      const pasaron = personas.filter(p => (paso[p.id] || {}).trajo || (paso[p.id] || {}).recogio);
      if (pasaron.length) tabla('Llegada y entrega' + que, [['Niño', 14], ['Horario', 8], ['Lo trajo', 13], ['Llegó', 7], ['Lo recibió', 12], ['Lo recogió', 14], ['Salió', 7], ['Lo entregó', 11], ['Novedad', 14]], pasaron.map(p => { const x = paso[p.id]; return [nombre(p), x.horario.split(',').filter(Boolean).map(horaTxt_).join(' y '), x.trajo, x.llego, x.recibio, x.recogio || 'Sin anotar', x.salio, x.entrego, x.novedad]; }));
      if (!elegido) tabla('Asignaciones' + que, COLA, asignadas(r));
    });
    else tabla('Clases', [['Fecha', 10, 'f'], ['Clase', 24]].concat(N, [['Observación', 34]]), reuniones.map(r => [r.fecha, r.nombre].concat(r.cancelada || !conLista(r) ? ['', '', '', ''] : cols(cuenta(personas, [r])),
      [r.cancelada ? 'Cancelada: ' + r.cancelada : [r.antes && 'Cambió de fecha (era ' + r.antes.split('-').reverse().join('/') + '): ' + r.cambio, !conLista(r) && 'No se pasó lista'].filter(Boolean).join('. ')])));
    if (!dia) { tablaGrupos(); tablaHorarios(); }
    if (!dia) tabla('Niños', [['Niño', 22], ['Curso', 17], ['Edad', 6, 'n'], ['Acudiente', 19], ['Celular', 11]].concat([['Asistió', 7, 'n'], ['Faltó', 7, 'n']], N.slice(2), [['Seguimientos', 11, 'n'], ['Última vez que vino', 10, 'f']]), personas.map(p => {
      const vino = hechas.filter(r => (marcas[p.id] || {})[r.id] === 'A').pop();
      return [nombre(p), de(p), edad_(p) < 0 ? '' : edad_(p), p.acudiente, p.telefono].concat(cols(cuenta([p], hechas)), [seg.filter(s => s.persona === p.id).length, vino ? vino.fecha : '']);
    }));
    if (!dia && !elegido) tabla('Cumplimiento de asignaciones', [['Persona', 34], ['Asignaciones', 12, 'n'], ['Cumplió', 10, 'n'], ['No cumplió', 10, 'n'], ['Con excusa', 10, 'n'], ['Tuvo reemplazo', 12, 'n'], ['Sin revisar', 10, 'n']], Object.keys(por).sort((a, b) => a.localeCompare(b, 'es')).map(q => [q].concat(por[q])));
    if (mes && !elegido) tabla('Asignaciones', [['Fecha', 9, 'f']].concat(COLA), hechas.flatMap(r => asignadas(r).map(f => [r.fecha].concat(f))));
    if (!dia) {
      const de2 = {}, porId = {}; hechas.forEach(r => { de2[r.id] = r; }); personas.forEach(p => { porId[p.id] = p; });
      const otros = leer_('Asistencia').filter(a => a.novedad && de2[a.reunion] && porId[a.persona]);
      if (otros.length) tabla('Entregas con novedad', [['Fecha', 10, 'f'], ['Niño', 18], ['Lo trajo', 18], ['Lo recogió', 18], ['Lo entregó', 14], ['Motivo', 22]], otros.map(a => [de2[a.reunion].fecha, nombre(porId[a.persona]), a.trajo, a.recogio, a.entrego, a.novedad]).sort((a, b) => a[0] < b[0] ? 1 : -1));
    }
    const RES = ['Contactado', 'No respondió', 'Requiere atención'];
    tabla('Seguimiento por usuario', [['Usuario', 34], ['Seguimientos', 12, 'n']].concat(RES.map(t => [t, 14, 'n'])), [...new Set(seg.map(s => s.usuario))].map(u => { const l = seg.filter(s => s.usuario === u); return [nombres[u] || 'Usuario eliminado', l.length].concat(RES.map(t => l.filter(s => s.resultado === t).length)); }));
    if (dia || mes) tabla('Seguimientos', [['Fecha', 9, 'f'], ['Niño', 18], ['Hecho por', 15], ['Medio', 9], ['Resultado', 12], ['Tema', 13], ['Observaciones', 34]], seg.map(s => [s.cuando.slice(0, 10), nombre(quien[s.persona]), nombres[s.usuario] || 'Usuario eliminado', s.canal, s.resultado, s.motivo, s.nota]));
    return {
      titulo, periodo, archivo: (dia ? 'dia-' + desde : mes ? 'mes-' + desde.slice(0, 7) : 'general' + (desde > '0001' ? '-' + d.anio : '')) + (elegido ? '-' + palabras_(grupos[elegido] || 'sin curso').join('-') : ''), generado: hoy, sinReunion: dia && !hechas.length,
      canceladas: dia ? reuniones.filter(r => r.cancelada).map(r => r.nombre + ': ' + r.cancelada) : [],
      resumen: [['Niños', personas.length], ['Clases realizadas', hechas.filter(conLista).length], ['Asistencias', total.A], ['Faltas', total.F], ['Con excusa', total.E], ['Porcentaje de asistencia', pct(total) === '' ? 'Sin datos' : pct(total) + '%'], ['Seguimientos', seg.length]], tablas
    };
  },

  /** Todas las reuniones, con cuántos asistieron y cuántos no. cuando: 0 hoy, 1 próxima, -1 realizada. */
  reuniones: yo => {
    const n = {}, mat = material_(yo), marcas = marcas_(), activas = {}, hoy = hoy_();
    leer_('Personas').forEach(p => { if (p.activo === 'si') activas[p.id] = true; });
    Object.keys(marcas).forEach(p => Object.keys(marcas[p]).forEach(r => {
      const x = n[r] = n[r] || { A: 0, no: 0, activos: 0 }, vino = marcas[p][r] === 'A';
      if (vino) x.A++; else x.no++;
      if (vino && activas[p]) x.activos++;
    }));
    const total = Object.keys(activas).length;
    return leer_('Reuniones').sort((a, b) => a.fecha < b.fecha ? 1 : -1).map(r => {
      const x = n[r.id] || { A: 0, no: 0, activos: 0 };
      return Object.assign(limpio_(r), { horas: horasDe_(r), cuando: r.fecha === hoy ? 0 : r.fecha > hoy ? 1 : -1, vinieron: x.A, faltaron: r.fecha >= hoy ? total - x.activos : x.no, material: mat.filter(m => !m.reunion || m.reunion === r.id).length });
    });
  },

  guardarReunion: (yo, d) => {
    const r = d.id ? buscar_('Reuniones', d.id) : { id: id_() }, fecha = fecha_(d.fecha);
    if (r.cancelada) error_('Esta clase está cancelada. Reactívala antes de cambiarla.');
    if (d.id && fecha !== r.fecha) {
      const original = r.antes || r.fecha, porque = texto_(d.cambio, 300);
      if (fecha === original) { r.antes = ''; r.cambio = ''; }  // volvió a su fecha
      else { if (!porque) error_('Escribe por qué cambia la fecha.'); r.antes = original; r.cambio = porque; }
    }
    r.fecha = fecha;
    r.nombre = texto_(d.nombre, 80) || 'Clase';
    if (Array.isArray(d.horarios)) { const h = horarios_(d.horarios).join(','); r.horarios = h === horasDe_({ fecha }).join(',') ? '' : h; }
    escribir_('Reuniones', r);
    return r.id;
  },

  /** Quién hace qué en cada reunión. Todos lo ven; solo el administrador recibe la lista de gente para asignar. */
  asignaciones: (yo, d) => {
    const n = quienes_(), hoy = hoy_(), por = {};
    leer_('Asignaciones').forEach(a => {
      (por[a.reunion] = por[a.reunion] || []).push({ funcion: a.funcion, quienes: a.quienes.split(',').filter(q => quien_(n, q)).map(q => { const v = nov_(a)[q] || {}; return Object.assign({ id: q, nombre: quien_(n, q), yo: q === 'u:' + yo.id, antes: v.antes ? quien_(n, v.antes) || 'otra persona' : '' }, manda_(yo) ? { estado: v.estado || '', motivo: v.motivo || '', cambio: v.cambio || '', faltaron: cadena_(v).map(x => ({ nombre: quien_(n, x.antes) || 'otra persona', estado: x.falto === 'excusa' ? 'excusa' : 'no', motivo: x.cambio })) } : {}); }) });
    });
    const mes = (d || {}).mes, todas = leer_('Reuniones').filter(r => !mes || r.fecha.slice(0, 7) === mes).sort((a, b) => a.fecha < b.fecha ? -1 : 1).map(r => ({ id: r.id, fecha: r.fecha, nombre: r.nombre, cancelada: r.cancelada, horas: horasDe_(r), asignaciones: por[r.id] || [] }));
    return {
      hoy, proximas: todas.filter(r => r.fecha >= hoy), pasadas: todas.filter(r => r.fecha < hoy && r.asignaciones.length).reverse().slice(0, mes ? 99 : 10),
      gente: !manda_(yo) ? [] : leer_('Usuarios').filter(x => x.activo === 'si' && x.rol !== 'asistencia').map(x => ({ id: 'u:' + x.id, nombre: x.nombre })).sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))
    };
  },

  guardarAsignaciones: (yo, d) => {
    const r = buscar_('Reuniones', d.reunion), n = quienes_(), vistas = {}, ocupadas = ocupadasDia_(r), previas = {}, estaban = {}, recien = {}, dobles = (Array.isArray(d.dobles) ? d.dobles : []).map(q => String(q).toLowerCase());
    if (r.cancelada) error_('Esta clase está cancelada.');
    if (r.fecha < hoy_()) error_('Este día ya pasó: sus asignaciones ya no se pueden editar.');
    leer_('Asignaciones').filter(a => a.reunion === r.id).forEach(a => { previas[a.funcion.toLowerCase()] = nov_(a); estaban[a.funcion.toLowerCase()] = a.quienes.toLowerCase().split(','); });
    const filas = (Array.isArray(d.asignaciones) ? d.asignaciones : []).map(a => ({ reunion: r.id, funcion: funciones_([a.funcion])[0] || '', quienes: lista_(a.quienes).map(q => q.startsWith('t:') ? 't:' + texto_(q.slice(2).replace(/,/g, ' '), 60) : q).filter((q, i, l) => l.indexOf(q) === i) })).filter(a => a.quienes.length);
    filas.forEach(a => {
      const clave = a.funcion.toLowerCase();
      if (!clave || vistas[clave]) error_('Hay una función repetida o sin nombre.');
      vistas[clave] = true;
      if (a.quienes.some(q => !quien_(n, q))) error_('Una de las personas ya no existe. Vuelve a abrir la clase.');
      // Una función por persona, salvo que el administrador haya confirmado sumarle otra. Nunca dos veces en la misma.
      a.quienes.forEach(q => { const k = q.toLowerCase(), nueva = !(estaban[clave] || []).includes(k); if (ocupadas[k] && (a.quienes.filter(z => z.toLowerCase() === k).length > 1 || (nueva || recien[k]) && !dobles.includes(k))) error_(quien_(n, q) + ' ya tiene una asignación ese día: ' + ocupadas[k] + '.'); ocupadas[k] = a.funcion; recien[k] = recien[k] || nueva; });
      // Quien sigue en la misma función conserva lo que ya se anotó de su cumplimiento.
      const nov = {}; a.quienes.forEach(q => { if ((previas[clave] || {})[q]) nov[q] = previas[clave][q]; });
      a.novedades = JSON.stringify(nov); a.quienes = a.quienes.join(',');
    });
    const nombre = texto_(d.nombre, 80);
    if (nombre && nombre !== r.nombre) { r.nombre = nombre; escribir_('Reuniones', r); }
    borrar_('Asignaciones', a => a.reunion === r.id);
    agregar_('Asignaciones', filas);
    return true;
  },

  /** Anota si cada quien cumplió y, si hubo un reemplazo, lo cambia en el cronograma. */
  revisarAsignaciones: (yo, d) => {
    const r = buscar_('Reuniones', d.reunion), n = quienes_(), ya = r.fecha === hoy_(), ocupadas = ocupadasDia_(r), entran = [], alEntrar = ya && !d.soloCambio ? 'si' : '';  // en un cambio antes de empezar, quien entra queda sin revisar
    if (r.cancelada) error_('Esta clase está cancelada.');
    if (r.fecha < hoy_()) error_('El cumplimiento solo se anota el día del servicio, y ese día ya pasó.');
    // El coordinador general, los maestros y los asistentes se anotan aparte: su lugar en la clase se cambia en Clase.
    const suyos = fijos_(r), hechos = leer_('Cumplimiento').filter(c => c.reunion === r.id), fijas = (Array.isArray(d.marcas) ? d.marcas : []).filter(m => m.fija).map(m => {
      const x = suyos.find(y => y.funcion === m.funcion && 'u:' + y.id === m.quien) || error_('Las asignaciones cambiaron mientras las revisabas. Vuelve a abrirlas.'), motivo = texto_(m.motivo, 300), mal = m.estado === 'no' || m.estado === 'excusa';
      if (!['', 'si', 'no', 'excusa'].includes(m.estado)) error_('Elige una opción de la lista.');
      if (m.estado && !ya) error_('Esta clase todavía no llega. Si alguien no puede, cámbialo en Clase.');
      if (mal && !motivo) error_('Escribe por qué ' + x.nombre + (m.estado === 'no' ? ' no cumplió.' : ' no pudo.'));
      let relevo = mal ? String(m.nuevo || '') : '';
      if (relevo.startsWith('t:')) relevo = 't:' + texto_(relevo.slice(2).replace(/,/g, ' '), 60);
      if (relevo && (!quien_(n, relevo) || relevo === m.quien)) error_('Elige quién tomó el lugar de ' + x.nombre + '.');
      const c = hechos.find(y => y.funcion === x.funcion && y.quien === x.id) || { reunion: r.id, funcion: x.funcion, quien: x.id };
      return Object.assign(c, { estado: m.estado, motivo: mal ? motivo : '', relevo: relevo || (mal ? c.relevo || '' : ''), por: yo.nombre, cuando: ahora_() });
    });
    const plan = leer_('Asignaciones').filter(a => a.reunion === r.id).map(a => ({ a, eran: a.quienes.split(','), son: a.quienes.split(','), nov: nov_(a) }));
    (Array.isArray(d.marcas) ? d.marcas : []).filter(m => !m.fija).forEach(m => {
      const x = plan.find(y => y.a.funcion === m.funcion && y.eran.includes(m.quien)) || error_('Las asignaciones cambiaron mientras las revisabas. Vuelve a abrirlas.');
      const nombre = quien_(n, m.quien) || 'esta persona', motivo = texto_(m.motivo, 300), previa = x.nov[m.quien] || {};
      if (!['', 'si', 'no', 'excusa', 'cambio'].includes(m.estado)) error_('Elige una opción de la lista.');
      const mal = m.estado === 'no' || m.estado === 'excusa';  // la excusa no cuenta como incumplimiento
      if ((m.estado === 'si' || mal) && !ya) error_('Esta clase todavía no llega. Por ahora solo puedes registrar cambios de persona.');
      if (mal && !motivo) error_('Escribe por qué ' + nombre + (m.estado === 'no' ? ' no cumplió.' : ' no pudo.'));
      const falto = mal && !!m.nuevo;  // no cumplió, o tuvo excusa, y además alguien tomó su lugar
      if (m.estado !== 'cambio' && !falto) { x.nov[m.quien] = Object.assign({}, previa, { estado: m.estado, motivo: mal ? motivo : '' }); return; }
      let nuevo = String(m.nuevo || '');
      if (nuevo.startsWith('t:')) nuevo = 't:' + texto_(nuevo.slice(2).replace(/,/g, ' '), 60);
      if (!quien_(n, nuevo) || nuevo === m.quien) error_('Elige quién tomó el lugar de ' + nombre + '.');
      const original = !falto && previa.antes || m.quien;  // si se cambia dos veces, se recuerda a quien estaba al principio
      x.son[x.eran.indexOf(m.quien)] = nuevo; entran.push({ x, nuevo, doble: m.doble === true });
      // Varios reemplazos el mismo día: se conserva a cada quien que faltó. Si vuelve quien estaba, se deshace el último.
      const cadena = cadena_(previa), vuelve = original === nuevo, ultimo = vuelve ? cadena.slice(0, -1) : cadena, quedan = ultimo.filter(y => y.antes !== nuevo);
      x.entra = Object.assign(x.entra || {}, { [nuevo]: vuelve ? Object.assign({ estado: alEntrar }, quedan.length ? Object.assign({ previos: quedan.slice(0, -1) }, quedan[quedan.length - 1]) : {}) : { previos: falto ? quedan : quedan.slice(0, -1), estado: alEntrar, antes: original, cambio: previa.falto && !falto ? previa.cambio : motivo, falto: falto ? m.estado : original !== m.quien && previa.falto || '' } });
    });
    // Quien entra puede quedar con dos funciones solo si el administrador lo confirmó, y nunca dos veces en la misma.
    entran.forEach(({ x, nuevo, doble }) => {
      const k = nuevo.toLowerCase(), veces = y => y.son.filter(q => q.toLowerCase() === k).length, misma = veces(x) > 1;
      const otra = misma ? x.a.funcion : (plan.find(y => y !== x && veces(y)) || { a: {} }).a.funcion || ocupadas[k];
      if (otra && (misma || !doble)) error_(quien_(n, nuevo) + ' ya tiene una asignación ese día: ' + otra + '.');
    });
    plan.forEach(x => {
      const todas = Object.assign({}, x.nov, x.entra), nov = {};
      x.son.forEach(q => { const v = todas[q]; if (v && (v.estado || v.antes)) nov[q] = v; });
      x.a.quienes = x.son.join(','); x.a.novedades = JSON.stringify(nov);
    });
    plan.forEach(x => escribir_('Asignaciones', x.a));
    fijas.filter(c => c._f || c.estado).forEach(c => escribir_('Cumplimiento', c));
    return true;
  },

  /** Una reunión cancelada queda registrada con su motivo y no cuenta como falta para nadie. */
  cancelarReunion: (yo, d) => {
    const r = buscar_('Reuniones', d.id);
    r.cancelada = texto_(d.motivo, 300);
    if (!r.cancelada) error_('Escribe por qué se cancela.');
    escribir_('Reuniones', r);
    return true;
  },

  reactivarReunion: (yo, d) => {
    const r = buscar_('Reuniones', d.id);
    r.cancelada = '';
    escribir_('Reuniones', r);
    return true;
  },

  eliminarReunion: (yo, d) => {
    const r = buscar_('Reuniones', d.id);
    if (yo.rol !== 'admin' && leer_('Asistencia').some(x => x.reunion === r.id)) error_('Esta clase ya tiene asistencia: solo el administrador puede borrarla. Si no se hizo, puedes cancelarla.');
    borrar_('Asistencia', x => x.reunion === r.id);
    borrar_('Asignaciones', x => x.reunion === r.id);
    borrar_('Planes', x => x.reunion === r.id);
    borrar_('Cumplimiento', x => x.reunion === r.id);
    // El material no se pierde con la clase: queda para todas las del curso.
    leer_('Material').filter(m => m.reunion === r.id).forEach(m => { m.reunion = ''; escribir_('Material', m); });
    borrar_('Reuniones', x => x.id === r.id);
    return true;
  },

  /** Para pasar lista todo el equipo ve a todos los niños: nombre, curso, marca, cuidados de salud y quién los puede recoger. Nunca teléfonos ni direcciones. */
  asistencia: (yo, d) => {
    const r = buscar_('Reuniones', d.reunion), marcas = marcas_(), g = {}, mias = {}, ex = {};
    // Todos ven el estado de todos, pero el motivo de la excusa solo quien hace seguimiento a esa persona y quien la anotó.
    visibles_(yo).forEach(p => { mias[p.id] = true; });
    const paso = {}; leer_('Asistencia').forEach(a => { if (a.reunion !== r.id) return; if (a.estado === 'E' && (mias[a.persona] || a.por === yo.id)) ex[a.persona] = a.excusa; if (a.estado === 'A') paso[a.persona] = paso_(a); });
    leer_('Grupos').forEach(x => { g[x.id] = x; });
    return {
      reunion: limpio_(r), abierta: r.fecha >= hoy_(), editable: !r.cancelada && (r.fecha >= hoy_() || manda_(yo)), horarios: horasDe_(r),
      personas: deSuLista_(yo).map(p => Object.assign({ id: p.id, nombre: p.nombre, activo: p.activo, grupo: (g[p.grupo] || {}).nombre || '', color: (g[p.grupo] || {}).color || '', estado: (marcas[p.id] || {})[r.id] || '', excusa: ex[p.id] || '',
        salud: p.salud === 'Ninguna' ? '' : p.salud, autorizados: autorizados_(p), padres: padres_(p) }, paso[p.id]))
        .filter(p => p.activo === 'si' || p.estado)
    };
  },

  guardarAsistencia: (yo, d) => {
    const r = buscar_('Reuniones', d.reunion), permitidas = {}, previas = {}, nuevas = [], horarios = horasDe_(r), codigos = [];
    if (r.cancelada) error_('Esta clase se canceló. No se puede pasar lista.');
    if (r.fecha < hoy_() && !manda_(yo)) error_('Este día ya pasó. Solo el administrador o un coordinador puede cambiar la asistencia.');
    deSuLista_(yo).forEach(p => { permitidas[p.id] = true; });
    leer_('Asistencia').forEach(a => { if (a.reunion === r.id) previas[a.persona] = a; });
    Object.keys(d.marcas || {}).forEach(id => {
      const estado = d.marcas[id];
      if (!permitidas[id]) error_('Uno de los niños ya no está en tu lista. Vuelve a abrirla.');
      if (!['A', 'F', 'E', ''].includes(estado)) error_('Estado de asistencia no válido.');
      const excusa = estado === 'E' ? texto_((d.excusas || {})[id], 300) : '';
      if (estado === 'E' && !excusa) error_('Escribe por qué no pudo asistir.');
      const fila = previas[id] || { reunion: r.id, persona: id }, trajo = texto_((d.trajo || {})[id], 160);
      if (fila.recogio && !manda_(yo)) error_('Ese niño ya fue entregado. Solo el administrador o un coordinador puede corregirlo.');
      Object.assign(fila, { estado, excusa, por: yo.id, cuando: ahora_() });
      if (estado !== 'A') Object.assign(fila, paso_({}, true));
      else if (trajo && trajo !== fila.trajo) Object.assign(fila, { trajo, llego: fila.llego || ahora_(), recibio: fila.recibio || yo.nombre });
      const hs = texto_((d.horario || {})[id], 60).split(',').filter(Boolean), suyos = (fila.horario || '').split(',');
      if (hs.some(h => !horarios.includes(h) && !suyos.includes(h))) error_('Ese horario ya no existe. Vuelve a abrir la lista.');
      if (estado === 'A' && !hs.length && !fila.horario && horarios.length === 1) fila.horario = horarios[0];  // un solo horario ese día: no hay nada que preguntar
      if (estado === 'A' && hs.length) fila.horario = [...new Set(hs)].sort().join(',');
      if (estado === 'A' && fila.trajo && !fila.codigo) { fila.codigo = codigoPara_(id, fila, Object.values(previas)); codigos.push(verCodigo_(yo, id, fila.codigo)); }
      previas[id] = fila;
      if (fila._f) escribir_('Asistencia', fila); else if (estado) nuevas.push(fila);
    });
    agregar_('Asistencia', nuevas);
    return { codigos };
  },

  /** Volver a ver el código: solo el administrador o quien recibió al niño. Queda en el historial. */
  codigoNino: (yo, d) => {
    const a = leer_('Asistencia').find(x => x.reunion === d.reunion && x.persona === d.persona);
    if (!a || !a.codigo || !deSuLista_(yo).some(p => p.id === d.persona)) error_('Ese niño no tiene código.');
    if (!manda_(yo) && a.recibio !== yo.nombre) error_('El código solo lo puede ver quien recibió al niño, un coordinador o el administrador.');
    return verCodigo_(yo, d.persona, a.codigo);
  },

  /** Entrega del niño al salir. Se pide el código que se dio al recibirlo. Debe recogerlo quien lo trajo; si es otra persona, se escribe quién lo autorizó y queda en el historial. */
  entregarNino: (yo, d) => {
    const r = buscar_('Reuniones', d.reunion);
    if (r.cancelada) error_('Esta clase se canceló.');
    if (r.fecha > hoy_()) error_('Esta clase todavía no llega.');
    if (r.fecha < hoy_() && !manda_(yo)) error_('Este día ya pasó. Solo el administrador o un coordinador puede corregir la entrega.');
    if (!deSuLista_(yo).some(p => p.id === d.persona)) error_('Ese niño no está en tu lista.');
    const a = leer_('Asistencia').find(x => x.reunion === r.id && x.persona === d.persona);
    if (!a || a.estado !== 'A') error_('Primero marca que asistió.');
    if (d.anular) {
      if (!manda_(yo)) error_('Solo el administrador o un coordinador puede anular una entrega.');
      Object.assign(a, { recogio: '', salio: '', entrego: '', novedad: '' });
    } else {
      if (a.recogio) error_('Ya se había entregado a ' + a.recogio + '.');
      const quien = texto_(d.quien, 160), igual = !!a.trajo && llaveNombre_(a.trajo) === llaveNombre_(quien), dado = String(d.codigo || '').replace(/\D/g, ''), sinCodigo = !!a.codigo && !dado, padre = padres_(buscar_('Personas', d.persona)).find(x => llaveNombre_(x) === llaveNombre_(quien)), motivo = texto_(d.motivo, 280),
        novedad = sinCodigo ? padre && 'Sin código: es ' + (padre.endsWith('(mamá)') ? 'la mamá' : 'el papá') : igual ? '' : motivo;
      if (!quien) error_('Elige quién lo recoge.');
      if (a.codigo && dado && dado !== a.codigo) error_('Ese código no es el de este niño. No lo entregues hasta confirmar.');
      if (sinCodigo && !padre) error_('Sin el código solo se puede entregar a la mamá o al papá registrados en la ficha.');
      if (!igual && !novedad) error_(a.trajo ? 'No es quien lo trajo. Escribe quién lo autorizó y por qué.' : 'No está anotado quién lo trajo. Escribe quién autorizó la entrega.');
      Object.assign(a, { recogio: quien, salio: ahora_(), entrego: yo.nombre, novedad });
    }
    escribir_('Asistencia', a);
    return true;
  },

  guardarSeguimiento: (yo, d) => {
    const p = persona_(yo, d.persona);
    if (!['WhatsApp', 'Llamada', 'SMS', 'Visita', 'Otro'].includes(d.canal)) error_('Elige el medio de contacto.');
    if (!['Contactado', 'No respondió', 'Requiere atención'].includes(d.resultado)) error_('Elige el resultado.');
    if (!MOTIVOS.includes(d.motivo || '')) error_('Elige un tema de la lista.');
    agregar_('Seguimientos', [{
      id: id_(), persona: p.id, usuario: yo.id, semana: lunes_(fecha_(d.semana)), cuando: ahora_(),
      canal: d.canal, resultado: d.resultado, nota: texto_(d.nota, 2000), motivo: d.motivo || ''
    }]);
    return true;
  },

  /** Al abrir Grupos y usuarios se ubica, sin preguntar, a quien haya quedado sin grupo. */
  usuarios: yo => Object.assign(ubicar_(), {
    usuarios: leer_('Usuarios').filter(u => !['pendiente', 'eliminado'].includes(u.activo)).map(publico_), solicitudes: solicitudes_(), grupos: grupos_(yo),
    cuantas: leer_('Personas').reduce((n, p) => { if (p.activo === 'si') n[p.grupo] = (n[p.grupo] || 0) + 1; return n; }, {})
  }),

  /** Guarda el grupo y qué usuarios de seguimiento lo tienen a cargo. */
  guardarGrupo: (yo, d) => {
    const g = d.id ? buscar_('Grupos', d.id) : { id: id_() };
    g.nombre = texto_(d.nombre, 80);
    if (!g.nombre) error_('Escribe el nombre del curso.');
    if (leer_('Grupos').some(x => x.id !== g.id && x.nombre.toLowerCase() === g.nombre.toLowerCase())) error_('Ya hay un curso con ese nombre.');
    const [desde, hasta] = [d.desde, d.hasta].map(x => /^\d{1,2}$/.test(String(x)) ? Number(x) : -1);
    if (desde < 0 || hasta < 0 || hasta > EDAD_MAX) error_('Elige las edades del curso, entre 0 y ' + EDAD_MAX + ' años.');
    if (desde > hasta) error_('La edad "desde" no puede ser mayor que la edad "hasta".');
    g.desde = String(desde); g.hasta = String(hasta);
    const otros = leer_('Grupos').filter(x => x.id !== g.id), color = texto_(d.color, 7).toLowerCase();
    if (color && !/^#[0-9a-f]{6}$/.test(color)) error_('Elige un color de la lista.');
    const dueno = color && otros.find(x => x.color === color);
    if (dueno) error_('Ese color ya es del curso ' + dueno.nombre + '. Elige otro.');
    g.color = color || g.color || COLORES_CURSO.find(c => !otros.some(x => x.color === c)) || COLORES_CURSO[0];
    if (d.foto) foto_(d.foto);
    escribir_('Grupos', g);
    const elegidos = lista_(d.usuarios);
    leer_('Usuarios').forEach(u => ponerGrupo_(u, g.id, elegidos.includes(u.id)));
    if (d.foto !== undefined) ponerFoto_(g.id, d.foto);
    ubicar_();
    return g.id;
  },

  eliminarGrupo: (yo, d) => {
    const g = buscar_('Grupos', d.id);
    leer_('Personas').filter(p => p.grupo === g.id).forEach(p => { p.grupo = ''; escribir_('Personas', p); });
    leer_('Usuarios').forEach(u => ponerGrupo_(u, g.id, false));
    borrar_('Grupos', x => x.id === g.id); ponerFoto_(g.id, '');
    leer_('Material').filter(m => m.grupo === g.id).forEach(botar_); borrar_('Material', m => m.grupo === g.id);
    borrar_('Planes', x => x.grupo === g.id);
    ubicar_();
    return true;
  },

  guardarUsuario: (yo, d) => {
    const todos = leer_('Usuarios');
    const u = d.id ? todos.find(x => x.id === d.id) : { id: id_() };
    if (d.aceptar && (!u || u.activo !== 'pendiente')) error_('Esa solicitud ya fue atendida.');
    if (!u || u.activo === 'eliminado') error_('Ese usuario ya no existe.');
    const usuario = usuario_(d.usuario, u.id);
    const rol = ['admin', 'coordinador', 'asistencia'].includes(d.rol) ? d.rol : 'seguimiento', activo = d.activo === false ? 'no' : 'si';
    if (u.id === yo.id && (rol !== 'admin' || activo !== 'si')) error_('No puedes quitarte a ti mismo el acceso de administrador.');
    const nombre = texto_(d.nombre, 120);
    if (!nombre) error_('Escribe el nombre del usuario.');
    if (d.foto) foto_(d.foto);
    Object.assign(u, { nombre, usuario, rol, activo, telefono: telefono_(d.telefono) });
    if (d.correo !== undefined) u.correo = correoLibre_(d.correo, u.id);
    const hay = leer_('Grupos').map(g => g.id);
    u.grupos = lista_(d.grupos).filter(g => hay.includes(g)).join(',');  // maestros y asistentes pueden tener varios cursos
    let clave = null;
    if (!d.id) { clave = claveTemporal_(); u.debeCambiar = 'si'; ponerClave_(u, clave); }
    escribir_('Usuarios', u);
    if (d.foto) ponerFoto_(u.id, d.foto);
    return { id: u.id, usuario, clave, grupos: grupos_(yo) };
  },

  /** Borra una solicitud de registro. Nunca borra a un usuario que ya fue aceptado. */
  rechazarUsuario: (yo, d) => {
    if (buscar_('Usuarios', d.id).activo !== 'pendiente') error_('Esa solicitud ya fue atendida.');
    borrar_('Usuarios', u => u.id === d.id && u.activo === 'pendiente');
    ponerFoto_(d.id, '');
    return true;
  },

  /**
   * Elimina a un usuario: deja de entrar, se borran su foto, su teléfono, su usuario y su clave, y sale de lo que tenía asignado de hoy en adelante.
   * Solo queda su nombre, para que se siga sabiendo quién hizo cada seguimiento anterior. Sus grupos y las personas de esos grupos se quedan como están.
   */
  eliminarUsuario: (yo, d) => {
    const u = buscar_('Usuarios', d.id), suyo = 'u:' + u.id, hoy = hoy_(), fechas = {};
    if (u.id === yo.id) error_('No puedes eliminar tu propio usuario.');
    if (u.activo === 'pendiente') error_('Es una solicitud: recházala desde el aviso de solicitudes.');
    if (u.activo === 'eliminado') error_('Ese usuario ya no existe.');
    CacheService.getScriptCache().remove('fallos:' + llaveUsuario_(u.usuario));
    leer_('Reuniones').forEach(r => { fechas[r.id] = r.fecha; });
    leer_('Asignaciones').filter(a => fechas[a.reunion] >= hoy).forEach(a => {
      const quedan = a.quienes.split(',').filter(q => q !== suyo || (nov_(a)[q] || {}).estado).join(',');
      if (quedan !== a.quienes) { a.quienes = quedan; escribir_('Asignaciones', a); }
    });
    borrar_('Asignaciones', a => !a.quienes);
    // Tampoco sigue como coordinador ni dando clases de hoy en adelante; los temas se quedan.
    const libres = leer_('Reuniones').filter(r => r.fecha >= hoy);
    libres.filter(r => r.coordina === u.id).forEach(r => { r.coordina = ''; escribir_('Reuniones', r); });
    leer_('Planes').filter(p => p.maestro && libres.some(r => r.id === p.reunion)).forEach(p => {
      const quedan = p.maestro.split(',').filter(x => x.split('=').pop() !== u.id).join(',');
      if (quedan !== p.maestro) { p.maestro = quedan; escribir_('Planes', p); }
    });
    borrar_('Planes', p => !p.tema && !p.maestro);
    Object.assign(u, { activo: 'eliminado', usuario: '', telefono: '', correo: '', clave: '', sal: '', grupos: '', debeCambiar: '' });
    escribir_('Usuarios', u);
    ponerFoto_(u.id, '');
    return true;
  },

  restablecerClave: (yo, d) => {
    const u = buscar_('Usuarios', d.id), clave = claveTemporal_();
    if (u.activo === 'eliminado') error_('Ese usuario ya no existe.');
    if (u.id === yo.id) error_('Para tu propia cuenta usa la opción "Mi cuenta".');
    u.debeCambiar = 'si';
    ponerClave_(u, clave);
    escribir_('Usuarios', u);
    CacheService.getScriptCache().remove('fallos:' + llaveUsuario_(u.usuario));
    return { usuario: u.usuario, clave };
  },

  copias: () => estadoCopias_(),

  copiarAhora: () => {
    try { copiar_(); } catch (e) { console.error(e); error_('No se pudo hacer la copia. En la hoja de cálculo, usa el menú BSG KIDS > Activar copias automáticas y acepta el permiso.'); }
    return estadoCopias_();
  },

  guardarConfig: (yo, d) => {
    const c = {
      grupo: texto_(d.grupo, 80) || CONFIG_INICIAL.grupo,
      indicativo: String(d.indicativo || '').replace(/\D/g, ''),
      msgBienvenida: texto_(d.msgBienvenida, 800) || CONFIG_INICIAL.msgBienvenida,
      funciones: funciones_(Array.isArray(d.funciones) ? d.funciones : String(d.funciones || '').split('\n'))
    };
    if (!c.funciones.length) error_('Escribe al menos una función para las asignaciones.');
    if (!c.indicativo) error_('Escribe el indicativo del país.');
    const { auto: antes, apariencia, meses, horarios } = config_();
    c.horarios = d.horarios ? Object.fromEntries(['0', '1', '2', '3', '4', '5', '6'].map(i => [i, horarios_(lista_(d.horarios[i]))]).filter(([, l]) => l.length)) : horarios;
    if (meses) c.meses = meses;
    c.auto = { dia: [...new Set(String(d.autoDia || '').split(','))].filter(x => /^[0-6]$/.test(x)).sort().join(), nombre: texto_(d.autoNombre, 80) || CONFIG_INICIAL.auto.nombre };
    if (c.auto.dia !== antes.dia) {
      // Cambió el día: se retiran las próximas que nadie ha usado y se vuelve a contar desde hoy. Los meses ya programados no se tocan.
      const usadas = leer_('Asistencia').concat(leer_('Asignaciones'), leer_('Material'), leer_('Planes')).map(a => a.reunion);
      borrar_('Reuniones', r => r.auto === 'si' && r.nombre === antes.nombre && r.fecha > hoy_() && !usadas.includes(r.id) && !(meses || {})[r.fecha.slice(0, 7)]);
      ponProp_('AUTO_HASTA', sumar_(hoy_(), -1));
    } else if (c.auto.nombre !== antes.nombre) {
      leer_('Reuniones').filter(r => r.auto === 'si' && r.nombre === antes.nombre && r.fecha > hoy_()).forEach(r => { r.nombre = c.auto.nombre; escribir_('Reuniones', r); });
    }
    if (apariencia) c.apariencia = apariencia;
    guardaConfig_(c);
    return c;
  },

  /** El administrador dice qué días de la semana se reúnen en un mes, y quedan creadas todas sus fechas desde hoy. */
  programarMes: (yo, d) => {
    const mes = String(d.mes || ''), hoy = hoy_(), este = hoy.slice(0, 7), dias = [...new Set((Array.isArray(d.dias) ? d.dias : []).map(String))].sort();
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(mes) || mes < este || mes > Number(este.slice(0, 4)) + 1 + '-12') error_('Elige un mes desde el actual hasta diciembre del próximo año.');
    if (!dias.length || !dias.every(x => /^[0-6]$/.test(x))) error_('Marca al menos un día de la semana.');
    const c = config_(), rs = leer_('Reuniones'), delMes = rs.filter(r => r.fecha.slice(0, 7) === mes), usadas = leer_('Asistencia').concat(leer_('Asignaciones'), leer_('Material'), leer_('Planes')).map(a => a.reunion);
    // Sobran las automáticas de otros días. Las que ya se usaron, se movieron, se cancelaron o tienen otro nombre se respetan.
    const sobran = delMes.filter(r => r.auto === 'si' && r.nombre === c.auto.nombre && r.fecha > hoy && !r.antes && !r.cancelada && !dias.includes(diaSemana_(r.fecha)));
    const quitar = sobran.filter(r => !usadas.includes(r.id)).map(r => r.id), hay = rs.flatMap(r => [r.fecha, r.antes]), nuevas = [];
    for (let f = mes === este ? hoy : mes + '-01'; f.slice(0, 7) === mes; f = sumar_(f, 1))
      if (dias.includes(diaSemana_(f)) && !hay.includes(f)) nuevas.push({ id: id_(), fecha: f, nombre: c.auto.nombre, auto: 'si' });
    if (quitar.length) borrar_('Reuniones', r => quitar.includes(r.id));
    agregar_('Reuniones', nuevas);
    c.meses = Object.fromEntries(Object.entries(c.meses || {}).filter(([m]) => m >= este).concat([[mes, dias]]));
    guardaConfig_(c);
    return { config: c, creadas: nuevas.length, quitadas: quitar.length, quedan: sobran.filter(r => usadas.includes(r.id)).map(r => r.fecha) };
  },

  /** Cronograma de un mes: las fechas de clase con su equipo del día y, por cada curso de quien pregunta, qué se va a dar. */
  cronograma: (yo, d) => {
    const mes = String(d.mes || hoy_().slice(0, 7)), hoy = hoy_(), mat = material_(yo), planes = {}, gente = {};
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(mes)) error_('Elige un mes.');
    const us = leer_('Usuarios'), cursos = grupos_(yo).map(g => ({ id: g.id, nombre: g.nombre, color: g.color, maestros: maestrosDe_(us, g.id) }));
    us.forEach(u => { gente[u.id] = u.nombre; });
    const servicio = {}, asg = yo.rol === 'asistencia' ? null : ACCIONES.asignaciones(yo, { mes });
    if (asg) asg.proximas.concat(asg.pasadas).forEach(r => { servicio[r.id] = r.asignaciones; });
    leer_('Planes').forEach(p => { if (cursos.some(g => g.id === p.grupo)) (planes[p.reunion] = planes[p.reunion] || {})[p.grupo] = { tema: p.tema, versiculo: p.versiculo, actividades: p.actividades, maestro: p.maestro }; });
    const equipo = manda_(yo) ? us.filter(u => u.activo === 'si' && u.rol !== 'asistencia').map(u => ({ id: u.id, nombre: u.nombre })).sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')) : [];
    return { mes, cursos, equipo, clases: leer_('Reuniones').filter(r => r.fecha.slice(0, 7) === mes).sort((a, b) => a.fecha < b.fecha ? -1 : 1).map(r => { const suyo = mat.filter(m => !m.reunion || m.reunion === r.id), n = {};
      cursos.forEach(g => { n[g.id] = suyo.filter(m => !m.grupo || m.grupo === g.id).length; });
      Object.values(planes[r.id] || {}).forEach(p => { p.da = quienDa_(p, r); p.quien = daTxt_(p.da, gente); p.da.forEach(x => { x.nombre = gente[x.id] || ''; }); });
      return Object.assign(limpio_(r), { coordinador: gente[r.coordina] || '', fijos: yo.rol === 'asistencia' ? [] : fijos_(r).map(x => manda_(yo) ? x : { funcion: x.funcion, id: x.id, nombre: x.nombre, cursos: x.cursos }), asignaciones: servicio[r.id] || [], horas: horasDe_(r), cuando: r.fecha === hoy ? 0 : r.fecha > hoy ? 1 : -1, planes: planes[r.id] || {}, material: n }); }) };
  },

  /** Quién coordina toda la clase de ese día. Vacío: nadie todavía. */
  guardarCoordinador: (yo, d) => {
    const r = buscar_('Reuniones', d.reunion), id = String(d.usuario || '');
    if (r.cancelada) error_('Esta clase está cancelada.');
    if (r.fecha < hoy_()) error_(YA_PASO);
    if (id && id !== r.coordina && !leer_('Usuarios').some(u => u.id === id && u.activo === 'si' && u.rol !== 'asistencia')) error_('Elige a alguien del equipo.');
    r.coordina = id; escribir_('Reuniones', r);
    return true;
  },

  /** El plan de un curso en una clase: quién la da (uno, o uno por horario), tema y actividades. Si se deja todo vacío, se quita. */
  guardarPlan: (yo, d) => {
    const r = buscar_('Reuniones', d.reunion), grupo = String(d.grupo || ''), es = p => p.reunion === r.id && p.grupo === grupo;
    if (r.cancelada) error_('Esta clase está cancelada.');
    if (r.fecha < hoy_()) error_(YA_PASO);
    if (!grupos_(yo).some(g => g.id === grupo)) error_('Solo puedes planear las clases de tus cursos.');
    const p = leer_('Planes').find(es) || { reunion: r.id, grupo }, horas = horasDe_(r), us = leer_('Usuarios');
    const da = Array.isArray(d.maestros) && horas.length > 1 ? horas.map((h, i) => String(d.maestros[i] || '')) : [String(d.maestro || (Array.isArray(d.maestros) && d.maestros[0]) || '')];
    const estaban = quienDa_(p, r).map(x => x.id), pueden = manda_(yo) ? us.filter(u => u.activo === 'si' && u.rol !== 'asistencia') : maestrosDe_(us, grupo);
    if (da.some(id => id && !estaban.includes(id) && !pueden.some(m => m.id === id))) error_('Ese maestro no es de este curso.');
    const maestro = da.every(id => id === da[0]) ? da[0] : horas.map((h, i) => da[i] && h + '=' + da[i]).filter(Boolean).join(',');
    Object.assign(p, { tema: texto_(d.tema, 160), versiculo: texto_(d.versiculo, 160), actividades: texto_(d.actividades, 2000), maestro, nombre: yo.nombre, cuando: ahora_() });
    if (!p.tema && (p.versiculo || p.actividades)) error_('Escribe el tema de la clase.');
    if (p.tema || p.maestro) escribir_('Planes', p); else borrar_('Planes', es);
    return true;
  },

  /** Material de apoyo de una clase: el de ese día y el que sirve para todas. Cada quien ve el de sus cursos. */
  material: (yo, d) => {
    const r = buscar_('Reuniones', d.reunion);
    return { abierta: r.fecha >= hoy_(), reunion: { id: r.id, nombre: r.nombre, fecha: r.fecha }, cursos: grupos_(yo).map(g => ({ id: g.id, nombre: g.nombre, color: g.color })),
      lista: material_(yo).filter(m => !m.reunion || m.reunion === r.id).map(m => ({ id: m.id, grupo: m.grupo, tipo: m.tipo, titulo: m.titulo, enlace: m.enlace, peso: Number(m.peso) || 0, nombre: m.nombre, cuando: m.cuando, siempre: !m.reunion, quita: r.fecha >= hoy_() && quitaMaterial_(yo, m) })) };
  },

  guardarMaterial: (yo, d) => {
    const r = buscar_('Reuniones', d.reunion), grupo = String(d.grupo || ''), titulo = texto_(d.titulo, 120).replace(/\s+/g, ' ');
    if (r.fecha < hoy_()) error_(YA_PASO);
    if (!grupo && !manda_(yo)) error_('Elige el curso.');
    if (grupo && !grupos_(yo).some(g => g.id === grupo)) error_('Solo puedes subir material de tus cursos.');
    if (!titulo) error_('Escribe un título.');
    if (leer_('Material').length >= MAX_MATERIAL) error_('Ya hay demasiado material guardado. Quita el que ya no se use.');
    const m = { id: id_(), reunion: d.siempre ? '' : r.id, grupo, titulo, enlace: '', archivo: '', peso: '', usuario: yo.id, nombre: yo.nombre, cuando: ahora_() };
    if (d.clase === 'video') { m.tipo = 'video'; m.enlace = enlace_(d.enlace); }
    else {
      const datos = typeof d.archivo === 'string' ? d.archivo : '', ext = (/\.(pdf|docx?)$/i.exec(String(d.nombreArchivo || '')) || [])[1];
      m.tipo = (ext || '').toLowerCase();
      if (!m.tipo) error_('Solo se pueden subir archivos PDF o Word.');
      if (!datos) error_('Elige el archivo.');
      m.peso = Math.floor(datos.length * 3 / 4);
      if (m.peso > MAX_ARCHIVO + 3) error_('El archivo pesa más de 10 MB. Súbelo más liviano.');
      if (!datos.startsWith(ARCHIVOS[m.tipo].firma)) error_('Ese archivo no parece un ' + (m.tipo === 'pdf' ? 'PDF' : 'Word') + ' válido.');
      try { m.archivo = carpeta_('CARPETA_MATERIAL', CARPETA_MATERIAL).createFile(Utilities.newBlob(Utilities.base64Decode(datos), ARCHIVOS[m.tipo].mime, archivoDe_(m))).getId(); }
      catch (e) { console.error(e); error_('No se pudo guardar el archivo en Google Drive. Intenta de nuevo.'); }
    }
    try { agregar_('Material', [m]); } catch (e) { botar_(m); throw e; }
    return { id: m.id };
  },

  /** El archivo se entrega por la app, así la carpeta de Drive sigue privada. */
  abrirMaterial: (yo, d) => {
    const m = material_(yo).find(x => x.id === d.id);
    if (!m || !m.archivo) error_('Ese material ya no existe.');
    try { return { nombre: archivoDe_(m), tipo: ARCHIVOS[m.tipo].mime, datos: Utilities.base64Encode(DriveApp.getFileById(m.archivo).getBlob().getBytes()) }; }
    catch (e) { console.error(e); return error_('No se encontró el archivo en Google Drive. Puede que alguien lo haya borrado de la carpeta.'); }
  },

  quitarMaterial: (yo, d) => {
    const m = material_(yo).find(x => x.id === d.id);
    if (!m) error_('Ese material ya no existe.');
    if (!quitaMaterial_(yo, m)) error_('Solo lo puede quitar quien lo subió o el administrador.');
    if (m.reunion && (leer_('Reuniones').find(r => r.id === m.reunion) || {}).fecha < hoy_()) error_(YA_PASO);
    borrar_('Material', x => x.id === m.id); botar_(m);
    return true;
  },

  /** Colores, fondo y emojis. Solo se guarda lo que cambia frente al diseño original; sin cambios, vuelve al original. */
  guardarApariencia: (yo, d) => {
    const c = config_(), colores = {}, emojis = {}, dc = d.colores || {}, de = d.emojis || {};
    ['top', 'pri', 'act', 'a', 's', 'f'].forEach(k => {
      if (!dc[k]) return;
      if (!/^#[0-9a-f]{6}$/i.test(dc[k])) error_('Uno de los colores no es válido.');
      colores[k] = String(dc[k]).toLowerCase();
    });
    c.funciones.forEach(f => {
      const k = f.toLowerCase(), e = Object.prototype.hasOwnProperty.call(de, k) ? texto_(de[k], 40) : '';
      if (!e) return;
      if (e.length > 16 || !/\p{Extended_Pictographic}/u.test(e) || /[\p{L}\s<>&"']/u.test(e)) error_('Uno de los emojis no es válido.');
      emojis[k] = e;
    });
    const fondo = d.fondo === 'liso' ? 'liso' : 'dibujos';
    if (Object.keys(colores).length || Object.keys(emojis).length || fondo === 'liso') c.apariencia = { colores, emojis, fondo }; else delete c.apariencia;
    guardaConfig_(c);
    return c;
  }
};

/**
 * Crea las reuniones semanales hasta 4 semanas adelante, incluidas las de semanas en que nadie abrió la app.
 * Los meses que el administrador ya programó no se tocan.
 * AUTO_HASTA recuerda hasta dónde se crearon: por eso una reunión borrada no vuelve a aparecer.
 */
function asegurarReuniones_() {
  const { auto, meses = {} } = config_(), hasta = sumar_(hoy_(), 28);
  if (!auto.dia || (prop_('AUTO_HASTA') || '') >= hasta) return;
  const candado = LockService.getScriptLock();
  if (!candado.tryLock(5000)) return;
  olvidar_({ enApi: true, directo: true });
  try {
    const ultimo = prop_('AUTO_HASTA') || sumar_(hoy_(), -1), hay = leer_('Reuniones').flatMap(r => [r.fecha, r.antes]), nuevas = [];
    for (let f = sumar_(ultimo, 1); f <= hasta; f = sumar_(f, 1))
      if (!meses[f.slice(0, 7)] && auto.dia.split(',').includes(diaSemana_(f)) && !hay.includes(f)) nuevas.push({ id: id_(), fecha: f, nombre: auto.nombre, auto: 'si' });
    agregar_('Reuniones', nuevas);
    ponProp_('AUTO_HASTA', hasta > ultimo ? hasta : ultimo);
  } finally { soltar_(candado); olvidar_({ enApi: true }); }
}

const diaSemana_ = f => String(new Date(f + 'T00:00:00Z').getUTCDay());
/** Mes por el que hay que preguntar: el actual, o el siguiente cuando faltan diez días o menos para que empiece. Vacío si ya se respondió. */
function mesPendiente_() {
  const mes = sumar_(hoy_(), 10).slice(0, 7);
  return (config_().meses || {})[mes] ? '' : mes;
}

/* ---------- Historial de cambios ---------- */

const MAX_HISTORIAL = 5000, TIPOS_HISTORIAL = ['Niños', 'Asistencia', 'Seguimientos', 'Equipo y cursos', 'Clases', 'Asignaciones', 'Ajustes', 'Entrega de niños', 'Cambios de maestro'];
/** Las apps instaladas antes de existir el historial no tienen la hoja: se crea la primera vez. */
function hojaHistorial_() {
  if (prop_('HISTORIAL')) return;
  const libro = MEMO_.libro = MEMO_.libro || SpreadsheetApp.openById(prop_('LIBRO'));
  if (!libro.getSheetByName('Historial')) {
    const h = libro.insertSheet('Historial');
    h.setFrozenRows(1);
    h.getRange(1, 1, 1, TABLAS.Historial.length).setValues([TABLAS.Historial]).setFontWeight('bold');
  }
  ponProp_('HISTORIAL', 'si');
}
function anotar_({ quien, tipo, texto }, r) {
  const que = texto(r);
  if (!que) return;
  hojaHistorial_();
  const h = hoja_('Historial'), n = h.getLastRow();
  poner_(h, n + 1, [fila_('Historial', { cuando: ahora_(), quien, tipo, que: texto_(que, 500) })]);
  if (n > MAX_HISTORIAL) h.deleteRows(2, 500);
}
/** Prepara lo que se va a contar de un cambio. Se llama antes de hacerlo; texto(r) se llama después, con lo que respondió la acción. */
function relato_(accion, yo, d) {
  const quien = yo.nombre, de = (t, id) => Object.assign({}, leer_(t).find(x => x.id === id)), nom = (t, id) => de(t, id).nombre || 'alguien', grupo = id => id ? de('Grupos', id).nombre || 'otro curso' : 'sin curso';
  const dia = r => `${r.nombre || 'Clase'} del ${fechaCorta_(r.fecha)}`, di = (tipo, texto) => ({ quien, tipo, texto: typeof texto === 'function' ? texto : () => texto });
  const CAMPOS = { nombre: 'el nombre', telefono: 'el teléfono', whatsapp: 'el WhatsApp', correo: 'el correo', direccion: 'la dirección', nacimiento: 'la fecha de nacimiento', sexo: 'si es niño o niña', acudiente: 'el acudiente', parentesco: 'el parentesco', salud: 'los datos de salud', recogen: 'quién puede recogerlo', acudiente2: 'el otro contacto', parentesco2: 'el parentesco del otro contacto', telefono2: 'el teléfono del otro contacto', notas: 'las notas', usuario: 'el usuario', rol: 'el tipo', grupos: 'los cursos', activo: 'si está activo' };
  // Compara lo de antes con lo de ahora, campo por campo.
  const cambios = (antes, t, foto) => { const y = de(t, antes.id), l = Object.keys(CAMPOS).filter(k => k in y && k !== 'activo' && (y[k] || '') !== (antes[k] || '')).map(k => CAMPOS[k]);
    if (foto) l.push('la foto');
    if (t === 'Personas' && y.grupo !== antes.grupo) l.push(`el curso (de ${grupo(antes.grupo)} a ${grupo(y.grupo)})`);
    if (y.activo !== antes.activo) l.push(y.activo === 'si' ? 'que ahora está activo' : 'que ya no está activo');
    return l.length > 1 ? l.slice(0, -1).join(', ') + ' y ' + l[l.length - 1] : l[0] || ''; };
  switch (accion) {
    case 'guardarPersona': { const a = d.id ? de('Personas', d.id) : null;
      return di('Niños', r => { if (!r || !r.id) return ''; if (!a) return `Inscribió a ${nom('Personas', r.id)}${r.grupo ? ' en ' + r.grupo : ''}`; const c = cambios(a, 'Personas'); return c && `Editó a ${a.nombre}: cambió ${c}`; }); }
    case 'eliminarPersona': return di('Niños', `Eliminó a ${nom('Personas', d.id)}`);
    case 'asignar': { const p = de('Personas', d.id); return p.grupo === d.grupo ? null : di('Niños', `Pasó a ${p.nombre} de ${grupo(p.grupo)} a ${grupo(d.grupo)}`); }
    case 'unirPersonas': return di('Niños', `Unió dos fichas: ${nom('Personas', d.sale)} pasó a ${nom('Personas', d.queda)}`);
    case 'noRepetidas': return di('Niños', `Dijo que ${nom('Personas', d.a)} y ${nom('Personas', d.b)} son niños distintos`);
    case 'subirListado': return di('Niños', r => `Subió un listado: ${r.nuevas} niños nuevos y ${r.completadas} completados`);
    case 'guardarAsistencia': { // La lista se guarda sola a cada toque: se cuenta una vez por persona, reunión y día.
      const k = 'hist:' + yo.id + d.reunion + hoy_(), c = CacheService.getScriptCache(); if (c.get(k) || !Object.keys(d.marcas || {}).length) return null;
      const r = de('Reuniones', d.reunion); return di('Asistencia', () => { c.put(k, 'si', 21600); return `Pasó lista en ${dia(r)}`; }); }
    case 'guardarSeguimiento': return di('Seguimientos', `Anotó un seguimiento a ${nom('Personas', d.persona)} (${d.canal})`);
    case 'guardarUsuario': { const a = d.id ? de('Usuarios', d.id) : null;
      return di('Equipo y cursos', r => { if (!a) return `Creó el usuario de ${nom('Usuarios', r.id)}`; if (d.aceptar) return `Aceptó la solicitud de ${a.nombre}`; const c = cambios(a, 'Usuarios', !!d.foto); return c && `Editó el usuario de ${a.nombre}: cambió ${c}`; }); }
    case 'rechazarUsuario': return di('Equipo y cursos', `Rechazó la solicitud de ${nom('Usuarios', d.id)}`);
    case 'eliminarUsuario': return di('Equipo y cursos', `Eliminó el usuario de ${nom('Usuarios', d.id)}`);
    case 'restablecerClave': return di('Equipo y cursos', `Creó una clave nueva para ${nom('Usuarios', d.id)}`);
    case 'cambiarClave': return di('Equipo y cursos', 'Cambió su propia clave');
    case 'miFoto': return di('Equipo y cursos', d.foto ? 'Cambió su propia foto' : 'Quitó su propia foto');
    case 'misDatos': { const a = Object.assign({}, yo); return di('Equipo y cursos', () => { const c = cambios(a, 'Usuarios'); return c && `Editó sus propios datos: cambió ${c}`; }); }
    case 'guardarGrupo': { const a = d.id ? de('Grupos', d.id) : null, n = texto_(d.nombre, 80); return di('Equipo y cursos', !a ? `Creó el curso ${n}` : `Editó el curso ${a.nombre}${a.nombre !== n ? `, que ahora se llama ${n}` : ''}${a.desde !== String(d.desde) || a.hasta !== String(d.hasta) ? `, ahora de ${d.desde} a ${d.hasta} años` : ''}`); }
    case 'eliminarGrupo': return di('Equipo y cursos', `Borró el curso ${grupo(d.id)}`);
    case 'guardarReunion': { const a = d.id ? de('Reuniones', d.id) : null; return di('Clases', () => { const n = { nombre: texto_(d.nombre, 80), fecha: d.fecha }; return !a ? `Creó la clase ${dia(n)}` : a.fecha !== d.fecha ? `Pasó la clase ${dia(a)} al ${fechaCorta_(d.fecha)}` : a.nombre !== n.nombre ? `Cambió el nombre de la clase ${dia(a)} a ${n.nombre}` : ''; }); }
    case 'cancelarReunion': return di('Clases', `Canceló la clase ${dia(de('Reuniones', d.id))}: ${texto_(d.motivo, 300)}`);
    case 'guardarPlan': return di('Clases', `${texto_(d.tema, 160) ? 'Planeó' : d.maestro || (d.maestros || []).some(Boolean) ? 'Eligió quién da' : 'Quitó el plan de'} ${dia(de('Reuniones', d.reunion))} (${grupo(d.grupo)})${texto_(d.tema, 160) ? ': ' + texto_(d.tema, 160) : ''}`);
    case 'guardarCoordinador': { const u = d.usuario && de('Usuarios', d.usuario); return di('Clases', u ? `Eligió a ${u.nombre} para coordinar ${dia(de('Reuniones', d.reunion))}` : `Quitó a quien coordinaba ${dia(de('Reuniones', d.reunion))}`); }
    case 'guardarMaterial': return di('Clases', `Subió material para ${d.siempre ? 'todas las clases' : dia(de('Reuniones', d.reunion))} (${d.grupo ? grupo(d.grupo) : 'todos los cursos'}): ${texto_(d.titulo, 120)}`);
    case 'quitarMaterial': { const m = de('Material', d.id); return di('Clases', `Quitó el material ${m.titulo} (${m.grupo ? grupo(m.grupo) : 'todos los cursos'})`); }
    case 'reactivarReunion': return di('Clases', `Reactivó la clase ${dia(de('Reuniones', d.id))}`);
    case 'eliminarReunion': return di('Clases', `Borró la clase ${dia(de('Reuniones', d.id))}`);
    case 'programarMes': return di('Clases', `Programó las clases de ${MESES_[Number(String(d.mes).slice(5)) - 1]} de ${String(d.mes).slice(0, 4)}`);
    case 'guardarAsignaciones': return di('Asignaciones', `Cambió las asignaciones de ${dia(de('Reuniones', d.reunion))}`);
    case 'revisarAsignaciones': return di('Asignaciones', `${d.soloCambio ? 'Hizo un cambio en' : 'Anotó si se cumplieron'} las asignaciones de ${dia(de('Reuniones', d.reunion))}`);
    case 'guardarConfig': return di('Ajustes', 'Cambió los ajustes generales');
    case 'guardarApariencia': return di('Ajustes', 'Cambió la apariencia');
    case 'copiarAhora': return di('Ajustes', 'Hizo una copia de seguridad');
  }
  return null;
}
/** Lo que siempre debe quedar registrado: quién recogió a un niño si no fue quien lo trajo, y quién entra o sale de cada curso. Compara antes y después. */
function registro_(accion, d) {
  if (accion === 'guardarAsistencia' || accion === 'entregarNino') {
    const ids = accion === 'entregarNino' ? [d.persona] : Object.keys(d.marcas || {}), nombres = {}, ve = () => { const o = {}; leer_('Asistencia').forEach(a => { if (a.reunion === d.reunion && ids.includes(a.persona)) o[a.persona] = paso_(a, true); }); return o; };
    leer_('Personas').forEach(p => { nombres[p.id] = p.nombre; }); const antes = ve();
    return () => { const ya = ve(), l = []; ids.forEach(id => { const a = antes[id] || {}, y = ya[id] || {}, n = nombres[id];
      if (a.trajo && a.trajo !== y.trajo) l.push(y.trajo ? `Corrigió quién trajo a ${n}: de ${a.trajo} a ${y.trajo}` : `Quitó la llegada de ${n}, que trajo ${a.trajo}`);
      if (a.recogio && !y.recogio) l.push(`Anuló la entrega de ${n} a ${a.recogio}`);
      if (y.recogio && y.recogio !== a.recogio && y.novedad) l.push(`Entregó a ${n} a ${y.recogio}, y ${y.trajo ? 'lo había traído ' + y.trajo : 'no estaba anotado quién lo trajo'}. Motivo: ${y.novedad}`); }); return l.map(x => ['Entrega de niños', x]); };
  }
  if (accion === 'codigoNino') { const p = leer_('Personas').find(x => x.id === d.persona); return () => [['Entrega de niños', `Volvió a ver el código de ${p ? p.nombre : 'un niño'}`]]; }
  if (['guardarGrupo', 'eliminarGrupo', 'guardarUsuario', 'eliminarUsuario'].includes(accion)) {
    const ve = () => { const o = {}; leer_('Grupos').forEach(g => { o[g.id] = { nombre: g.nombre, gente: {} }; }); leer_('Usuarios').forEach(u => { if (u.activo === 'si') misGrupos_(u).forEach(g => { if (o[g]) o[g].gente[u.id] = u.nombre + (u.rol === 'asistencia' ? ' (asistente)' : ''); }); }); return o; }, antes = ve();
    return () => { const ya = ve(), l = []; Object.keys(Object.assign({}, antes, ya)).forEach(g => { const a = (antes[g] || { gente: {} }).gente, y = (ya[g] || { gente: {} }).gente, no = (x, z) => Object.keys(x).filter(u => !z[u]).map(u => x[u]).join(', '), sale = no(a, y), entra = no(y, a);
      if (sale || entra) l.push(['Cambios de maestro', `Curso ${(ya[g] || antes[g]).nombre}: ${[sale && 'sale ' + sale, entra && 'entra ' + entra].filter(Boolean).join('; ')}`]); }); return l; };
  }
  return null;
}
const MESES_ = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
function fechaCorta_(f) { const [a, m, d] = String(f || '').split('-'); return d ? `${Number(d)} de ${MESES_[m - 1]} de ${a}` : ''; }

/* ---------- Sesiones y claves ---------- */

/** Se puede entrar con el usuario o con el correo. El usuario nunca lleva @, así que no se confunden. */
function quienEntra_(v) {
  const t = texto_(v, 120), us = leer_('Usuarios').filter(u => u.activo !== 'eliminado');
  if (!t) return null;
  if (!t.includes('@')) return us.find(u => llaveUsuario_(u.usuario) === llaveUsuario_(t)) || null;
  const l = us.filter(u => u.correo && u.correo.trim().toLowerCase() === t.toLowerCase()), si = l.filter(u => u.activo === 'si');
  return si.length === 1 ? si[0] : l.length === 1 ? l[0] : null;  // si el correo está en dos cuentas, toca con el usuario
}
function login_(d) {
  const cache = CacheService.getScriptCache();
  // Los intentos se cuentan por persona: usar el correo no da intentos de más.
  const u = quienEntra_(d.usuario), llave = 'fallos:' + (u ? llaveUsuario_(u.usuario) : texto_(d.usuario, 120).toLowerCase());
  const fallos = Number(cache.get(llave) || 0);
  if (fallos >= 5) error_('Demasiados intentos. Espera 15 minutos o pide una clave nueva al administrador.');
  const h = hash_(u ? u.sal : 'x', String(d.clave || '').slice(0, 100));
  // Solo se le dice a quien escribió bien su clave.
  if (u && u.activo === 'pendiente' && iguales_(h, u.clave)) error_('Tu solicitud todavía no ha sido aceptada. Avísale al administrador.');
  if (!u || !iguales_(h, u.clave) || u.activo !== 'si') {
    cache.put(llave, String(fallos + 1), 900);
    error_('Usuario, correo o clave incorrectos.');
  }
  cache.remove(llave);
  const token = Utilities.getUuid() + Utilities.getUuid();
  abrirSesion_(token, u);
  asegurarReuniones_();
  return { token, inicio: ACCIONES.inicio(u) };
}

/*
 * Registro propio. Queda como solicitud (activo: pendiente): no puede entrar ni ver nada hasta que un administrador la acepte.
 * El tipo y los grupos nunca se toman de lo que envía la persona. Hay topes para que nadie llene la app de registros falsos.
 */
const MAX_SOLICITUDES = 30, MAX_REGISTROS_HORA = 40;
function dirCorreo_(v) {
  const c = texto_(v, 120).toLowerCase();
  if (c && !/^[a-z0-9._%+-]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/.test(c)) error_('Revisa el correo: no está bien escrito.');
  return c;
}
/** Con el correo también se entra: no puede estar en dos cuentas. */
function correoLibre_(v, id) {
  const c = dirCorreo_(v);
  if (c && leer_('Usuarios').some(u => u.id !== id && u.correo === c)) error_('El correo ' + c + ' ya está en otra cuenta. Usa uno distinto.');
  return c;
}
function registrar_(d) {
  const nombre = texto_(d.nombre, 120), telefono = telefono_(d.telefono), clave = String(d.clave || '');
  if (!nombre) error_('Escribe tu nombre completo.');
  if (!telefono) error_('Escribe tu teléfono.');
  const correo = dirCorreo_(d.correo);
  if (!correo) error_('Escribe tu correo.');
  foto_(d.foto);
  usuario_(d.usuario);
  if (clave.length < 8 || clave.length > 100) error_('La clave debe tener al menos 8 caracteres.');
  const cache = CacheService.getScriptCache(), van = Number(cache.get('registros') || 0);
  if (van >= MAX_REGISTROS_HORA) error_('Hay muchas solicitudes en este momento. Intenta más tarde.');
  cache.put('registros', String(van + 1), 3600);
  const u = { id: id_(), nombre, telefono, correo, rol: 'seguimiento', activo: 'pendiente', debeCambiar: 'no', grupos: '' };
  ponerClave_(u, clave);
  const candado = LockService.getScriptLock();
  if (!candado.tryLock(20000)) error_('Hay mucha actividad en este momento. Intenta de nuevo.');
  olvidar_({ enApi: true, directo: true });
  try {
    u.usuario = usuario_(d.usuario);
    correoLibre_(correo);
    if (solicitudes_().length >= MAX_SOLICITUDES) error_('Hay muchas solicitudes por revisar. Avísale al administrador.');
    escribir_('Usuarios', u);
    ponerFoto_(u.id, d.foto);
  } finally { soltar_(candado); }
  return true;
}
/** La foto llega ya reducida desde el celular. */
function foto_(f) {
  if (!f) error_('Falta la foto.');
  if (typeof f !== 'string' || f.length >= 45000 || !/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(f)) error_('No se pudo usar esa foto. Prueba con otra.');
  return f;
}
function ponerFoto_(id, foto) { borrar_('Fotos', x => x.persona === id); if (foto) agregar_('Fotos', [{ persona: id, foto }]); }
const solicitudes_ = () => leer_('Usuarios').filter(u => u.activo === 'pendiente').map(publico_);
/** El usuario se guarda como se escribió, pero JESÚS, Jesus y jesus son el mismo: para entrar da igual cómo se escriba. */
function llaveUsuario_(v) { return texto_(v, 40).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }
/** Nombre para entrar: revisa que sea válido y que no lo tenga otra persona. */
function usuario_(v, id) {
  const usuario = texto_(v, 40).normalize('NFC'), k = llaveUsuario_(usuario);
  if (!/^[a-z0-9._-]{3,}$/.test(k)) error_('El usuario debe tener 3 o más letras o números, sin espacios.');
  if (leer_('Usuarios').some(x => x.id !== id && llaveUsuario_(x.usuario) === k)) error_('Ese nombre de usuario ya está en uso. Elige otro.');
  return usuario;
}

function abrirSesion_(token, u) {
  CacheService.getScriptCache().put('s:' + token, JSON.stringify({ id: u.id, sal: u.sal }), 21600);
}

function sesion_(token) {
  const t = String(token || ''), dato = t.length > 60 && t.length < 100 && CacheService.getScriptCache().get('s:' + t);
  const s = dato ? JSON.parse(dato) : null;
  // La sal cambia con cada clave: una clave nueva cierra las sesiones anteriores.
  const u = s && leer_('Usuarios').find(x => x.id === s.id && x.sal === s.sal && x.activo === 'si');
  if (!u) { const e = new Error('Tu sesión terminó. Entra de nuevo.'); e.visible = e.sesion = true; throw e; }
  abrirSesion_(t, u);
  return u;
}

function ponerClave_(u, clave) { u.sal = Utilities.getUuid(); u.clave = hash_(u.sal, clave); }
function claveTemporal_() { return Utilities.getUuid().replace(/-/g, '').slice(0, 10); }
function hash_(sal, clave) {
  const secreto = prop_('SECRETO');
  if (!secreto) error_('Falta instalar la app: en la hoja, menú BSG KIDS > Instalar.');
  // Son 300 vueltas. Se calculan aquí mismo: pedirle cada una a Google (Utilities) demoraba la entrada. El resultado es idéntico al de antes.
  let h = clave;
  for (let i = 0; i < 300; i++) h = sha256_(sal + h + secreto);
  return h;
}
const SHA_K_ = (() => {
  const k = [];
  for (let n = 2; k.length < 64; n++) { let primo = true; for (let i = 2; i * i <= n; i++) if (n % i === 0) { primo = false; break; } if (primo) { const c = Math.cbrt(n); k.push((c - Math.floor(c)) * 4294967296 | 0); } }
  return k;
})();
/** SHA-256 de un texto en UTF-8, en base64. */
function sha256_(texto) {
  const t = unescape(encodeURIComponent(texto.replace(/[\ud800-\udbff](?![\udc00-\udfff])|(^|[^\ud800-\udbff])[\udc00-\udfff]/g, '$1?'))), largo = t.length, n = ((largo + 8) >> 6) + 1, m = new Int32Array(n * 16), w = new Int32Array(64);
  for (let i = 0; i < largo; i++) m[i >> 2] |= t.charCodeAt(i) << (24 - (i & 3) * 8);
  m[largo >> 2] |= 0x80 << (24 - (largo & 3) * 8);
  m[n * 16 - 1] = largo * 8;
  const H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19].map(x => x | 0), r = (x, k) => (x >>> k) | (x << (32 - k));
  for (let j = 0; j < m.length; j += 16) {
    let [a, b, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i++) {
      if (i < 16) w[i] = m[j + i];
      else { const x = w[i - 15], y = w[i - 2]; w[i] = w[i - 16] + (r(x, 7) ^ r(x, 18) ^ (x >>> 3)) + w[i - 7] + (r(y, 17) ^ r(y, 19) ^ (y >>> 10)); }
      const p = (h + (r(e, 6) ^ r(e, 11) ^ r(e, 25)) + ((e & f) ^ (~e & g)) + SHA_K_[i] + w[i]) | 0, q = ((r(a, 2) ^ r(a, 13) ^ r(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
      h = g; g = f; f = e; e = (d + p) | 0; d = c; c = b; b = a; a = (p + q) | 0;
    }
    [a, b, c, d, e, f, g, h].forEach((x, i) => { H[i] = (H[i] + x) | 0; });
  }
  const o = []; H.forEach(x => o.push(x >>> 24, x >>> 16 & 255, x >>> 8 & 255, x & 255));
  const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  let s = '';
  for (let i = 0; i < 32; i += 3) { const v = o[i] << 16 | (o[i + 1] || 0) << 8 | (o[i + 2] || 0); s += A[v >> 18] + A[v >> 12 & 63] + (i + 1 < 32 ? A[v >> 6 & 63] : '=') + (i + 2 < 32 ? A[v & 63] : '='); }
  return s;
}
function iguales_(a, b) {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

/* ---------- Reglas de datos ---------- */

function ordenadas_() { return leer_('Personas').sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')); }
function misGrupos_(yo) { return (yo.grupos || '').split(',').filter(Boolean); }
function visibles_(yo) {
  if (yo.rol === 'asistencia') return [];  // un asistente no ve fichas, aunque tenga cursos: solo la lista
  const mios = misGrupos_(yo);
  return ordenadas_().filter(p => manda_(yo) || mios.includes(p.grupo));
}
/** A quiénes puede marcar: un asistente, solo a los de sus cursos; los demás, a todos. */
function deSuLista_(yo) { const mios = misGrupos_(yo); return ordenadas_().filter(p => yo.rol !== 'asistencia' || mios.includes(p.grupo)); }
/** Llegada y salida de un niño. entero: tal como está en la hoja; si no, solo la hora. */
function paso_(a, entero) { const h = v => entero ? v || '' : (v || '').slice(11, 16); return { trajo: a.trajo || '', llego: h(a.llego), recibio: a.recibio || '', recogio: a.recogio || '', salio: h(a.salio), entrego: a.entrego || '', novedad: a.novedad || '', horario: a.horario || '', [entero ? 'codigo' : 'conCodigo']: entero ? a.codigo || '' : !!a.codigo }; }
/** Un código nuevo de 6 cifras, distinto de los de ese día. Los hermanos que trae la misma persona comparten uno solo. */
function codigoPara_(id, fila, delDia) {
  const gente = {}; leer_('Personas').forEach(p => { gente[p.id] = p; }); const yo = gente[id] || {};
  const hermano = delDia.find(x => x.codigo && !x.recogio && x.persona !== id && yo.telefono && (gente[x.persona] || {}).telefono === yo.telefono && llaveNombre_(x.trajo) === llaveNombre_(fila.trajo));
  if (hermano) return hermano.codigo;
  for (;;) { const c = String(100000 + Math.floor(Math.random() * 900000)); if (!delDia.some(x => x.codigo === c)) return c; }
}
/** El celular del acudiente va solo a quien ya puede ver su ficha; un asistente no lo recibe. */
function verCodigo_(yo, id, codigo) { const p = visibles_(yo).find(x => x.id === id); return { id, codigo, telefono: p ? p.telefono : '', whatsapp: p ? p.whatsapp : '' }; }
/** Mamá y papá, si están registrados así en la ficha: los únicos que pueden recoger sin el código. */
function padres_(p) { return [[p.acudiente, p.parentesco], [p.acudiente2, p.parentesco2]].filter(([n, q]) => n && ['Mamá', 'Papá'].includes(q)).map(([n, q]) => n + ' (' + q.toLowerCase() + ')'); }
/** Un parentesco de la lista o, si es Otro, el que se escribió. Si se escribió uno de la lista (o padre, madre), queda como el de la lista. */
function parentesco_(v, cual) {
  const t = texto_(cual, 40).replace(/[,;()\n]/g, ' ').replace(/\s+/g, ' ').trim(), k = llaveNombre_(t);
  if (v !== 'Otro') return PARENTESCOS.includes(v) ? v : '';
  return { madre: 'Mamá', padre: 'Papá' }[k] || PARENTESCOS.find(x => llaveNombre_(x) === k) || (t ? t[0].toUpperCase() + t.slice(1) : 'Otro');
}
function llaveNombre_(n) { return n.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim(); }
const YA_PASO = 'Esta clase ya pasó: su tema y sus actividades ya no se pueden cambiar.';
const CARPETA_MATERIAL = 'Material de apoyo de BSG KIDS', MAX_ARCHIVO = 10 * 1024 * 1024, MAX_MATERIAL = 2000;
// firma: cómo empieza de verdad cada tipo de archivo, ya en base64
const ARCHIVOS = { pdf: { mime: 'application/pdf', firma: 'JVBER' }, doc: { mime: 'application/msword', firma: '0M8R4' }, docx: { mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', firma: 'UEsDB' } };
/** Quién da un curso en cada horario de esa clase. Sin horarios o con uno solo, h queda vacío. */
function quienDa_(p, r) {
  const hs = horasDe_(r), v = p.maestro || '', por = {}, varios = v.includes('=');
  v.split(',').filter(Boolean).forEach(x => { const [h, id] = x.split('='); por[h] = id; });
  return hs.length > 1 ? hs.map(h => ({ h, id: varios ? por[h] || '' : v })) : [{ h: '', id: varios ? por[hs[0]] || Object.values(por)[0] : v }];
}
function daTxt_(da, n) {
  const van = da.filter(x => n[x.id]);
  return van.length === da.length && van.every(x => x.id === van[0].id) ? n[van[0].id] : van.map(x => `${n[x.id]} (${horaTxt_(x.h)})`).join(' y ');
}
/** Lo que se elige en Clases, para recordárselo a cada uno en Esta semana: coordinador y maestros. */
function claseDe_(r, yo) {
  const n = nombres_(), planes = leer_('Planes').filter(p => p.reunion === r.id), l = n[r.coordina] ? [{ funcion: 'Coordinador general', id: r.coordina, cursos: [] }] : [];
  leer_('Grupos').forEach(g => { const p = planes.find(x => x.grupo === g.id); if (!p) return;
    const da = quienDa_(p, r).filter(x => n[x.id]), uno = da.length === quienDa_(p, r).length && da.every(x => x.id === da[0].id);
    (uno ? da.slice(0, 1) : da).forEach(x => l.push({ funcion: `Clase de ${g.nombre}${uno ? '' : ` (${horaTxt_(x.h)})`}`, id: x.id, cursos: [g.id], tema: p.tema })); });
  return l.map(x => Object.assign(x, { nombre: n[x.id], yo: x.id === yo.id }));
}
/** Los que están en la clase sin ser del equipo del día: coordinador general, maestros y asistentes de los cursos, y si cumplieron. */
function fijos_(r) {
  const n = quienes_(), hoy = hoy_(), gs = leer_('Grupos'), notas = leer_('Cumplimiento').filter(c => c.reunion === r.id), l = claseDe_(r, {}).map(x => ({ funcion: x.funcion, id: x.id, cursos: x.cursos }));
  // Los asistentes son los que tienen hoy los cursos; de una clase pasada, solo los que se anotaron.
  if (r.fecha >= hoy) leer_('Usuarios').filter(u => u.activo === 'si' && u.rol === 'asistencia').forEach(u => { const g = misGrupos_(u).filter(x => gs.some(y => y.id === x)); if (g.length) l.push({ funcion: 'Asistente', id: u.id, cursos: g }); });
  notas.filter(c => c.estado && !l.some(x => x.funcion === c.funcion && x.id === c.quien)).forEach(c => l.push({ funcion: c.funcion, id: c.quien, cursos: [] }));
  return l.filter(x => n['u:' + x.id]).map(x => { const c = notas.find(y => y.funcion === x.funcion && y.quien === x.id) || {}; return Object.assign(x, { nombre: n['u:' + x.id], estado: c.estado || '', motivo: c.motivo || '', relevo: c.relevo ? quien_(n, c.relevo) || 'otra persona' : '' }); });
}
function maestrosDe_(us, grupo) { return us.filter(u => u.activo === 'si' && u.rol !== 'asistencia' && misGrupos_(u).includes(grupo)).map(u => ({ id: u.id, nombre: u.nombre })); }
function material_(yo) { const mios = misGrupos_(yo); return leer_('Material').filter(m => manda_(yo) || !m.grupo || mios.includes(m.grupo)); }
function quitaMaterial_(yo, m) { return manda_(yo) || yo.rol !== 'asistencia' && m.usuario === yo.id; }
function archivoDe_(m) { return (m.titulo.replace(/[\\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' ').trim() || 'Material') + '.' + m.tipo; }
/** A la papelera de Drive, donde Google lo conserva 30 días. */
function botar_(m) { if (m.archivo) try { DriveApp.getFileById(m.archivo).setTrashed(true); } catch (e) { console.error(e); } }
function enlace_(v) {
  let t = texto_(v, 500);
  if (t && !/^[a-z][a-z0-9+.-]*:/i.test(t)) t = 'https://' + t;
  if (!/^https?:\/\/([a-z0-9-]+\.)+[a-z]{2,}(:\d+)?([/?#][^\s"'<>]*)?$/i.test(t)) error_('Revisa el enlace del video: cópialo completo, por ejemplo https://youtu.be/...');
  return t;
}
function autorizados_(p) { return [p.acudiente && p.acudiente + (p.parentesco ? ' (' + p.parentesco.toLowerCase() + ')' : ''), p.acudiente2 && p.acudiente2 + (p.parentesco2 ? ' (' + p.parentesco2.toLowerCase() + ')' : '')].concat((p.recogen || '').split(/[,;\n]/)).map(x => (x || '').trim()).filter((x, i, l) => x && l.indexOf(x) === i); }
function grupos_(yo) {
  const mios = misGrupos_(yo);
  return leer_('Grupos').filter(g => manda_(yo) || mios.includes(g.id)).map(limpio_).sort((a, b) => (a.desde === '' ? 99 : a.desde) - (b.desde === '' ? 99 : b.desde));  // de menor a mayor; los que no tienen edades, en el orden en que se crearon
}
/** Años cumplidos hoy. Sin fecha de nacimiento, la edad que traía el listado de Excel; -1 si no se sabe. */
function edad_(p) {
  const h = hoy_(), n = p.nacimiento, l = /Edad en el listado: (\d{1,2})\b/.exec(p.notas || '');
  return n ? h.slice(0, 4) - n.slice(0, 4) - (h.slice(5) < n.slice(5) ? 1 : 0) : l ? Number(l[1]) : -1;
}
/** Cursos que reciben esa edad. */
function gruposDe_(edad) { return edad < 0 ? [] : leer_('Grupos').filter(g => g.desde !== '' && edad >= Number(g.desde) && edad <= Number(g.hasta)).map(g => g.id); }
function cuantas_() {
  return leer_('Personas').reduce((n, p) => { if (p.activo === 'si' && p.grupo) n[p.grupo] = (n[p.grupo] || 0) + 1; return n; }, {});
}
/** El curso de su edad con menos niños; vacío si no hay ninguno. */
function elegirGrupo_(p) { return menor_(gruposDe_(edad_(p)), cuantas_()); }
function menor_(grupos, n) { return grupos.reduce((m, g) => !m || (n[g] || 0) < (n[m] || 0) ? g : m, ''); }
/** Ubica a quien no tiene curso en el de su edad con menos niños. A quien ya tiene curso no lo mueve, aunque cumpla años. */
function ubicar_() {
  const hay = leer_('Grupos').map(g => g.id), sueltas = leer_('Personas').filter(p => p.activo === 'si' && !hay.includes(p.grupo));
  let ubicadas = 0, sinEdad = 0, sinSalon = 0;
  if (sueltas.length) {
    const n = cuantas_();
    sueltas.forEach(p => {
      const e = edad_(p), a = menor_(gruposDe_(e), n);
      if (!a) { if (e < 0) sinEdad++; else sinSalon++; return; }
      n[a] = (n[a] || 0) + 1; p.grupo = a; escribir_('Personas', p); ubicadas++;
    });
  }
  return { ubicadas, sinEdad, sinSalon };
}
/**
 * Sube muchos niños a la vez. Basta con el nombre y el celular del acudiente: lo demás se completa después en su ficha.
 * Quien ya está (mismo nombre y mismo celular) no se repite: solo se le llenan los datos que tenía vacíos. Cada niño nuevo entra al curso de su edad que tenga menos.
 */
const MAX_LISTADO = 1500;
function listado_(d, guardar) {
  const filas = Array.isArray(d.filas) ? d.filas : [];
  if (!filas.length) error_('El archivo no trae niños.');
  if (filas.length > MAX_LISTADO) error_('El listado es muy largo. Súbelo en partes de hasta ' + MAX_LISTADO + ' niños.');
  const ind = config_().indicativo, llave = (nombre, tel) => palabras_(nombre).join(' ') + '|' + internacional_(tel, ind), gente = leer_('Personas'), hay = {}, hoy = hoy_(), cuando = ahora_();
  gente.forEach(p => { [p.telefono, p.whatsapp].filter(Boolean).forEach(t => { hay[llave(p.nombre, t)] = p; }); });
  const cursos = {}; leer_('Grupos').forEach(g => { cursos[palabras_(g.nombre).join(' ')] = g.id; });
  const nuevas = [], malas = [], cambian = {}; let ya = 0;
  filas.forEach(x => {
    x = x || {};
    const nombre = texto_(x.nombre, 120).replace(/\s+/g, ' ');
    try {
      if (!palabras_(nombre).length) error_('Falta el nombre.');
      if (!texto_(x.telefono, 40)) error_('Falta el celular.');
      const telefono = telefono_(x.telefono), sexo = ['F', 'M'].includes(x.sexo) ? x.sexo : '', nacimiento = x.nacimiento ? fecha_(x.nacimiento) : '';
      revisarNumero_(telefono, /^3\d{9}$/, 'El celular debe tener 10 números y empezar por 3.');
      if (nacimiento > hoy) error_('La fecha de nacimiento no puede ser futura.');
      if (edad_({ nacimiento, notas: x.notas }) > EDAD_MAX) error_('Revisa la edad: es mayor de ' + EDAD_MAX + ' años.');
      const datos = { direccion: texto_(x.direccion, 200), nacimiento, sexo, acudiente: texto_(x.acudiente, 120), salud: texto_(x.salud, 500), recogen: texto_(x.recogen, 300), grupo: cursos[palabras_(texto_(x.curso, 80)).join(' ')] || '' }, k = llave(nombre, telefono), p = hay[k];
      if (p) {
        ya++;
        Object.keys(datos).forEach(c => { if (!p[c] && datos[c]) { p[c] = datos[c]; if (p._f) cambian[p.id] = true; } });
        return;
      }
      const n = Object.assign({ id: id_(), nombre, telefono, grupo: '', notas: texto_(x.notas, 2000), activo: 'si', creado: cuando, whatsapp: '', verificado: '', bienvenida: 'antes' }, datos);
      hay[k] = n; nuevas.push(n);
    } catch (e) { if (!e.visible) throw e; malas.push({ nombre: nombre || '(sin nombre)', porque: e.message }); }
  });
  const n = cuantas_(), nombres = {}, reparto = {}; let sin = 0;
  leer_('Grupos').forEach(g => { nombres[g.id] = g.nombre; });
  nuevas.forEach(p => {
    p.grupo = p.grupo || menor_(gruposDe_(edad_(p)), n);
    if (!p.grupo) { sin++; return; }
    n[p.grupo] = (n[p.grupo] || 0) + 1;
    const r = reparto[p.grupo] = reparto[p.grupo] || { grupo: nombres[p.grupo], entran: 0 }; r.entran++;
  });
  if (guardar) {
    if (Object.keys(cambian).length) {
      // De una sola vez si la hoja no tiene filas vacías en medio; así no tarda con muchas personas.
      if (gente.every((p, i) => p._f === i + 2)) { poner_(hoja_('Personas'), 2, gente.map(p => fila_('Personas', p))); cambio_('Personas'); }
      else gente.filter(p => cambian[p.id]).forEach(p => escribir_('Personas', p));
    }
    agregar_('Personas', nuevas);
  }
  return { nuevas: nuevas.length, ya, completadas: Object.keys(cambian).length, malas, reparto: Object.keys(reparto).map(k => reparto[k]).sort((a, b) => a.grupo < b.grupo ? -1 : 1), sin };
}
function lista_(v) { return (Array.isArray(v) ? v : []).map(String); }
function ponerGrupo_(u, id, va) {
  const g = misGrupos_(u);
  if (g.includes(id) === va) return;
  u.grupos = (va ? g.concat(id) : g.filter(x => x !== id)).join(',');
  escribir_('Usuarios', u);
}
function persona_(yo, id) { return visibles_(yo).find(p => p.id === id) || error_('No tienes acceso a esa ficha o ya no existe.'); }
function buscar_(tabla, id) { return leer_(tabla).find(x => x.id === id) || error_('Ese registro ya no existe.'); }
function grupoValido_(yo, id) {
  const g = grupos_(yo);
  if (!id && manda_(yo)) return '';
  if (!id && g.length === 1) return g[0].id;
  if (!g.some(x => x.id === id)) error_(g.length ? 'Elige un curso de la lista.' : 'El administrador aún no te ha asignado un curso.');
  return id;
}
/**
 * Marcas de asistencia por persona y reunión. Terminado el día de la reunión, quien no fue marcado cuenta como falta.
 * Antes de que termine el día nadie figura como falta.
 * No aplica si en esa reunión nadie fue marcado como asistente (no se pasó lista) ni a quien se inscribió después.
 */
function marcas_() {
  const m = {}, conLista = {}, hoy = hoy_(), reuniones = leer_('Reuniones').filter(r => !r.cancelada), abiertas = {}, valen = {};
  reuniones.forEach(r => { if (r.fecha >= hoy) abiertas[r.id] = true; });
  reuniones.forEach(r => { valen[r.id] = true; });
  leer_('Asistencia').forEach(a => {
    if (!valen[a.reunion] || !a.estado || (a.estado === 'F' && abiertas[a.reunion])) return;
    (m[a.persona] = m[a.persona] || {})[a.reunion] = a.estado;
    if (a.estado === 'A') conLista[a.reunion] = true;
  });
  const cerradas = reuniones.filter(r => !abiertas[r.id] && conLista[r.id]);
  leer_('Personas').forEach(p => {
    if (p.activo !== 'si') return;
    const x = m[p.id] = m[p.id] || {}, alta = p.creado.slice(0, 10);
    cerradas.forEach(r => { if (!x[r.id] && alta <= r.fecha) x[r.id] = 'F'; });
  });
  return m;
}
/** Faltas seguidas, de la reunión más reciente hacia atrás. Las excusas no suman ni cortan la racha. */
function racha_(reuniones, m) {
  let n = 0;
  for (const r of reuniones) { const e = m[r.id]; if (e === 'F') n++; else if (e === 'A') break; }
  return n;
}
/** Fecha del cumpleaños si cae entre las dos fechas. El 29 de febrero se celebra el 28 en años no bisiestos. */
function cumple_(nacimiento, desde, hasta) {
  if (!nacimiento) return '';
  for (let a = Number(desde.slice(0, 4)); a <= Number(hasta.slice(0, 4)); a++) {
    const bisiesto = new Date(Date.UTC(a, 1, 29)).getUTCMonth() === 1;
    const f = a + (nacimiento.slice(5) === '02-29' && !bisiesto ? '-02-28' : nacimiento.slice(4));
    if (f >= desde && f <= hasta) return f;
  }
  return '';
}
/** Revisa y ordena los horarios: cada uno termina después de empezar y ninguno se cruza con otro. */
function horarios_(l) {
  const r = l.map(h => texto_(h, 11)).filter(Boolean).sort();
  r.forEach((h, i) => {
    if (!/^([01]\d|2[0-3]):[0-5]\d-([01]\d|2[0-3]):[0-5]\d$/.test(h)) error_('Completa la hora de inicio y la de fin de cada horario.');
    if (h.slice(0, 5) >= h.slice(6)) error_('En cada horario, la hora de fin debe ser después de la de inicio.');
    if (i && r[i - 1].slice(6) > h.slice(0, 5)) error_('Hay dos horarios que se cruzan.');
  });
  if (r.length > 4) error_('Puedes tener hasta cuatro horarios.');
  return r;
}
/** Los horarios de una clase: los que se le pusieron a ese día o los de siempre para ese día de la semana. */
function horasDe_(r) { return r.horarios ? r.horarios.split(',') : (config_().horarios || {})[diaSemana_(r.fecha)] || []; }
/** 07:00-09:00 se lee "7 a 9". */
function horaTxt_(h) { const [a, b] = h.split('-').map(x => { const [n, m] = x.split(':'); return (+n % 12 || 12) + (m === '00' ? '' : ':' + m); }); return a + ' a ' + b + (+h.slice(0, 2) >= 12 ? ' p. m.' : ''); }
function funciones_(l) { return l.map(f => texto_(f, 60)).filter((f, i, t) => f && t.findIndex(x => x.toLowerCase() === f.toLowerCase()) === i); }
/** Nombres de usuarios (u:id) y de personas inscritas (p:id). */
function quienes_() {
  const n = {};
  leer_('Usuarios').forEach(u => { n['u:' + u.id] = u.nombre; });
  leer_('Personas').forEach(p => { n['p:' + p.id] = p.nombre; });
  return n;
}
/** Quienes faltaron en una asignación y fueron reemplazados, del primero al último. */
function cadena_(v) { return (v.previos || []).concat(v.falto ? [{ antes: v.antes, falto: v.falto, cambio: v.cambio }] : []); }
function nov_(a) { try { return JSON.parse(a.novedades || '{}') || {}; } catch (e) { return {}; } }
/** Quién ya tiene asignación en otra reunión de la misma fecha. */
function ocupadasDia_(r) {
  const o = {}, otras = leer_('Reuniones').filter(x => x.id !== r.id && x.fecha === r.fecha && !x.cancelada).map(x => x.id);
  leer_('Asignaciones').filter(a => otras.includes(a.reunion)).forEach(a => a.quienes.split(',').forEach(q => { o[q.toLowerCase()] = a.funcion; }));
  return o;
}
function quien_(n, q) { return q.startsWith('t:') ? q.slice(2) : n[q]; }
/** Reuniones de hoy con asignaciones sin anotar si se cumplieron. Mañana ya no se podrá. */
function porRevisar_() {
  const hoy = hoy_(), n = quienes_(), asg = leer_('Asignaciones');
  return leer_('Reuniones').filter(r => r.fecha === hoy && !r.cancelada).map(r => {
    const todos = asg.filter(a => a.reunion === r.id).flatMap(a => a.quienes.split(',').filter(q => quien_(n, q)).map(q => (nov_(a)[q] || {}).estado)).concat(fijos_(r).map(x => x.estado));
    return { id: r.id, nombre: r.nombre, total: todos.length, faltan: todos.filter(e => !e).length };
  }).filter(r => r.faltan);
}
/** Lo que este usuario tiene a cargo desde hoy hasta el domingo de esta semana. */
function tareas_(yo) {
  const mio = 'u:' + yo.id, hoy = hoy_(), n = quienes_(), asignadas = leer_('Asignaciones').filter(a => a.quienes.split(',').includes(mio));
  return leer_('Reuniones').filter(r => !r.cancelada && r.fecha >= hoy && r.fecha <= sumar_(lunes_(hoy), 6)).sort((a, b) => a.fecha < b.fecha ? -1 : 1)
    .map(r => ({ fecha: r.fecha, nombre: r.nombre, funciones: asignadas.filter(a => a.reunion === r.id).map(a => ({ funcion: a.funcion, con: a.quienes.split(',').filter(q => q !== mio && quien_(n, q)).map(q => quien_(n, q)) }))
      .concat(claseDe_(r, yo).filter(x => x.yo).map(x => ({ funcion: x.funcion + (x.tema ? ': ' + x.tema : ''), con: [] }))) }))
    .filter(r => r.funciones.length);
}
function nombres_() { const n = {}; leer_('Usuarios').forEach(u => { n[u.id] = u.nombre; }); return n; }
function verSeg_(s, nombres) {
  return { cuando: s.cuando, semana: s.semana, canal: s.canal, resultado: s.resultado, nota: s.nota, motivo: s.motivo, por: nombres[s.usuario] || 'Usuario eliminado' };
}
function publico_(u) { return { id: u.id, nombre: u.nombre, usuario: u.usuario, rol: u.rol, telefono: u.telefono, correo: u.correo, activo: u.activo, grupos: misGrupos_(u) }; }
function limpio_(o) { const c = Object.assign({}, o); delete c._f; delete c.distintas; return c; }
function config_() {
  const c = prop_('CONFIG');
  const r = Object.assign({}, CONFIG_INICIAL, c ? JSON.parse(c) : {});

  return r;
}
/** Tildes y emojis van en código, para que se guarden igual en cualquier caso. */
function ascii_(t) { return t.replace(/[^\x00-\x7f]/g, x => '\\u' + x.charCodeAt(0).toString(16).padStart(4, '0')); }
function guardaConfig_(c) { ponProp_('CONFIG', ascii_(JSON.stringify(c))); }
function error_(m) { const e = new Error(m); e.visible = true; throw e; }
function id_() { return Utilities.getUuid(); }
function texto_(v, max) { return String(v === undefined || v === null ? '' : v).trim().slice(0, max); }
/* Personas repetidas: se reconocen por nombre, celular y fecha de nacimiento, sin pedir documento. */
function palabras_(nombre) { return nombre.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/[^a-z0-9]+/).filter(x => x.length > 1 && !['de', 'del', 'la', 'las', 'los'].includes(x)); }
/** La misma palabra, o casi: una letra de diferencia (Yuliana, Juliana) o letras cambiadas de lugar (Jhon, John). */
function casiIgual_(a, b) {
  if (a === b) return true;
  if (Math.min(a.length, b.length) < 4 || Math.abs(a.length - b.length) > 1) return false;
  if (a.length === b.length && a.split('').sort().join('') === b.split('').sort().join('')) return true;
  let i = 0, j = a.length - 1, k = b.length - 1;
  while (i < a.length && a[i] === b[i]) i++;
  while (j >= i && k >= i && a[j] === b[k]) { j--; k--; }
  return j - i < 1 && k - i < 1;
}
/** Lo que se compara de cada ficha. Se calcula una vez por persona para que la búsqueda sea rápida. */
function rasgos_(p, indicativo) {
  return { palabras: palabras_(p.nombre), nacimiento: p.nacimiento, numeros: [p.telefono, p.whatsapp].map(t => internacional_(t, indicativo)).filter(n => n.length >= 10) };
}
/** En qué coinciden dos fichas; null si no se parecen. */
function comparar_(a, b) {
  const x = a.palabras, y = b.palabras;
  if (!x.length || !y.length) return null;
  const corto = x.length <= y.length ? x : y, largo = corto === x ? y : x, identico = x.join(' ') === y.join(' ');
  const nombre = identico || (corto.length > 1 && corto.every(m => largo.some(n => casiIgual_(m, n)))), primero = casiIgual_(x[0], y[0]);
  const nacio = !!a.nacimiento && a.nacimiento === b.nacimiento, celular = b.numeros.some(n => a.numeros.includes(n));
  if (!nombre && !(nacio && primero)) return null;  // el mismo celular no basta: es el del acudiente y lo comparten los hermanos
  return { igual: nacio && identico, porque: [(nombre || primero) && 'nombre parecido', celular && 'mismo celular', nacio && 'misma fecha de nacimiento'].filter(Boolean) };
}
function distintas_(a, b) { return !!a.id && !!b.id && ((a.distintas || '').split(',').includes(b.id) || (b.distintas || '').split(',').includes(a.id)); }
function parecidas_(p) {
  const i = config_().indicativo, mios = rasgos_(p, i), grupos = {};
  if (!mios.palabras.length) return [];
  leer_('Grupos').forEach(g => { grupos[g.id] = g.nombre; });
  return leer_('Personas').filter(x => x.id !== p.id && !distintas_(p, x)).map(x => {
    const c = comparar_(mios, rasgos_(x, i));
    return c && { nombre: x.nombre, grupo: grupos[x.grupo] || 'Sin curso', retirada: x.activo !== 'si', igual: c.igual, porque: c.porque };
  }).filter(Boolean).sort((a, b) => b.porque.length - a.porque.length).slice(0, 5);
}
function telefono_(v) {
  const t = texto_(v, 40), n = t.replace(/\D/g, '');
  if (t && (n.length < 7 || n.length > 15)) error_('Revisa el teléfono: debe tener entre 7 y 15 números.');
  return (t[0] === '+' ? '+' : '') + n;
}
/** Número completo con indicativo, solo dígitos. */
function internacional_(t, indicativo) {
  const n = (t || '').replace(/\D/g, ''), i = indicativo || config_().indicativo;
  if (!n || t[0] === '+') return n;
  return n.startsWith(i) && n.length > 10 ? n : i + n;
}
/** Para Colombia revisa la forma del número; los de otros países se escriben con + y su indicativo. */
function revisarNumero_(t, forma, mensaje) {
  const n = internacional_(t);
  if (config_().indicativo === '57' && !(t[0] === '+' && !n.startsWith('57')) && !forma.test(n.slice(2)))
    error_(mensaje + ' Si es de otro país, escríbelo con + y su indicativo.');
}
function fecha_(v) {
  const t = String(v || '');
  const d = /^\d{4}-\d{2}-\d{2}$/.test(t) ? new Date(t + 'T00:00:00Z') : new Date(NaN);
  if (isNaN(d) || d.toISOString().slice(0, 10) !== t) error_('La fecha no es válida.');
  return t;
}
function sumar_(f, dias) { const d = new Date(f + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + dias); return d.toISOString().slice(0, 10); }
function lunes_(f) { return sumar_(f, -((new Date(f + 'T00:00:00Z').getUTCDay() + 6) % 7)); }
function ahora_() { return MEMO_.ahora = MEMO_.ahora || Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm'); }
function hoy_() { return ahora_().slice(0, 10); }

/* ---------- Lectura y escritura en la hoja ---------- */

/* Consultar la hoja es lo que más demora. Cada consulta de la app lee una hoja una sola vez y la recuerda hasta que termina o se escribe en ella. */
let MEMO_ = { tablas: {}, hojas: {}, cambiadas: {} };
/** enApi: los avisos de cambio se dan al final. directo: leer la hoja misma, sin copia rápida. */
function olvidar_(m) { MEMO_ = Object.assign({ tablas: {}, hojas: {}, cambiadas: {} }, m); }

/*
 * Copia rápida: entre una consulta y otra, lo leído queda hasta media hora en la memoria privada de Google (CacheService), y si nada cambió no se abre la hoja.
 * Cada hoja tiene una versión (V:hoja). Al guardar cambia la versión y la copia anterior deja de servir. La versión se mira antes de leer la hoja,
 * así una lectura que coincida con un guardado nunca deja una copia vieja como si fuera nueva.
 */
const EN_CACHE = ['Personas', 'Usuarios', 'Grupos', 'Reuniones', 'Asistencia', 'Asignaciones', 'Seguimientos', 'Material', 'Planes', 'Cumplimiento'], TROZO = 90000;
function olvidarCache_() { CacheService.getScriptCache().removeAll(EN_CACHE.map(t => 'V:' + t)); }
function cambio_(t) { delete MEMO_.tablas[t]; MEMO_.cache = null; if (MEMO_.enApi) MEMO_.cambiadas[t] = true; else publicar_([t]); }
function publicar_(ts) {
  const v = {};
  ts.filter(t => EN_CACHE.includes(t)).forEach(t => { v['V:' + t] = Utilities.getUuid(); });
  if (Object.keys(v).length) CacheService.getScriptCache().putAll(v, 21600);
}
/** Termina un guardado: primero queda en la hoja, después se avisa que cambió y al final se da el turno. */
function soltar_(candado) { try { SpreadsheetApp.flush(); publicar_(Object.keys(MEMO_.cambiadas)); } finally { candado.releaseLock(); } }
function tabla_(t) {
  const leida = () => hoja_(t).getDataRange().getDisplayValues();
  if (MEMO_.directo || MEMO_.cambiadas[t] || !EN_CACHE.includes(t)) return leida();
  const cache = CacheService.getScriptCache();
  let v = '';
  try {
    const c = MEMO_.cache = MEMO_.cache || cache.getAll(EN_CACHE.flatMap(x => ['V:' + x, 'T:' + x + ':0']));
    v = c['V:' + t];
    const [, suya, n, texto] = /^([^|]*)\|(\d+)\|([^]*)$/.exec(c['T:' + t + ':0'] || '') || [];
    if (v && suya === v) {
      const llaves = Array.from({ length: n - 1 }, (_, i) => 'T:' + t + ':' + (i + 1)), resto = llaves.length ? cache.getAll(llaves) : {};
      if (llaves.every(k => (resto[k] || '').startsWith(v + '|'))) return JSON.parse(texto + llaves.map(k => resto[k].slice(v.length + 1)).join(''));
    }
    if (!v) { v = Utilities.getUuid(); cache.put('V:' + t, v, 21600); }
  } catch (e) { console.error(e); v = ''; }
  const filas = leida();
  try {
    const texto = ascii_(JSON.stringify(filas)), n = Math.ceil(texto.length / TROZO), o = {};
    for (let i = 0; i < n; i++) o['T:' + t + ':' + i] = v + '|' + (i ? '' : n + '|') + texto.slice(i * TROZO, (i + 1) * TROZO);
    if (v && n <= 40) cache.putAll(o, 1800);
  } catch (e) { console.error(e); }
  return filas;
}
function prop_(k) { const p = MEMO_.props = MEMO_.props || PropertiesService.getScriptProperties().getProperties(); return p[k] === undefined ? null : p[k]; }
function ponProp_(k, v) { PropertiesService.getScriptProperties().setProperty(k, v); MEMO_.props = null; }
/** Una hoja que llegó con una versión nueva de la app se crea sola la primera vez que se necesita. */
function nueva_(t) {
  if (!['Material', 'Planes', 'Cumplimiento'].includes(t) || !MEMO_.libro.getSheetByName('Grupos')) return null;
  try { const h = MEMO_.libro.insertSheet(t); h.setFrozenRows(1); h.getRange(1, 1, 1, TABLAS[t].length).setValues([TABLAS[t]]).setFontWeight('bold'); return h; }
  catch (e) { return MEMO_.libro.getSheetByName(t); }  // otra persona la creó en ese mismo momento
}
function hoja_(t) {
  const id = prop_('LIBRO');
  if (id && !MEMO_.libro) MEMO_.libro = SpreadsheetApp.openById(id);
  const h = MEMO_.hojas[t] = MEMO_.hojas[t] || (id && (MEMO_.libro.getSheetByName(t) || nueva_(t)));
  return h || error_('Falta instalar la app: en la hoja, menú BSG KIDS > Instalar.');
}
function leer_(t) {
  const cols = TABLAS[t], filas = MEMO_.tablas[t] = MEMO_.tablas[t] || tabla_(t);
  // Siempre objetos nuevos: quien los cambie sin guardar no altera lo recordado.
  return filas.slice(1).map((f, i) => {
    const o = { _f: i + 2 };
    cols.forEach((c, j) => { o[c] = (f[j] || '').trim(); });
    return o;
  }).filter(o => o[cols[0]]);
}
/** Siempre como texto: así Google no convierte teléfonos ni fechas, ni ejecuta fórmulas escritas en un campo. */
function fila_(t, o) {
  return TABLAS[t].map(c => { const v = String(o[c] === undefined ? '' : o[c]); return v[0] === '=' ? ' ' + v : v; });
}
function poner_(h, desde, filas) {
  const falta = desde + filas.length - 1 - h.getMaxRows();
  if (falta > 0) h.insertRowsAfter(h.getMaxRows(), falta + 200);
  h.getRange(desde, 1, filas.length, filas[0].length).setNumberFormat('@').setValues(filas);
}
function escribir_(t, o) { if (!o._f) return agregar_(t, [o]); poner_(hoja_(t), o._f, [fila_(t, o)]); cambio_(t); }
function agregar_(t, lista) {
  if (!lista.length) return;
  const h = hoja_(t);
  poner_(h, h.getLastRow() + 1, lista.map(o => fila_(t, o)));
  cambio_(t);
}
function borrar_(t, cond) {
  const h = hoja_(t);
  leer_(t).filter(cond).reverse().forEach(o => h.deleteRow(o._f));
  cambio_(t);
}
