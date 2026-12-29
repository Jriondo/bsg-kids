// Imita en memoria los servicios de Google que usa Codigo.gs (para la demo y las pruebas).
window.viajes = 0;  // consultas a la hoja, para medir la rapidez
const _hojas = {}, _props = {}, _cache = {};
const _uuid = () => 'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g, () => (Math.random() * 16 | 0).toString(16));
function _hoja() {
  const f = []; let max = 1000;
  const o2 = () => ({ getDisplayValues: () => { window.viajes++; const m = Math.max(1, ...f.map(x => x.length)); return Array.from({ length: Math.max(1, f.length) }, (_, i) => Array.from({ length: m }, (_, j) => (f[i] || [])[j] ?? '')); } });
  return {
    getLastRow: () => (window.viajes++, f.length), getDataRange: () => o2(), getMaxRows: () => max, setFrozenRows() {},
    insertRowsAfter(_, n) { max += n; }, deleteRow(n) { f.splice(n - 1, 1); max--; }, deleteRows(n, k) { f.splice(n - 1, k); max -= k; },
    getRange(r, c, n, m) {
      if (r + n - 1 > max) throw new Error('Rango fuera de la hoja');
      const o = {
        setNumberFormat: () => o, setFontWeight: () => o,
        getDisplayValues: () => window.viajes++ && 0 || Array.from({ length: n }, (_, i) => Array.from({ length: m }, (_, j) => (f[r - 1 + i] || [])[j] ?? '')),
        setValues(v) { v.forEach((x, i) => { f[r - 1 + i] = x.map(y => { if (typeof y !== 'string' || y[0] === '=') throw new Error('valor no texto'); return y; }); }); return o; }
      };
      return o;
    }
  };
}
const _libro = { getId: () => 'demo', getSheetByName: t => _hojas[t] || null, insertSheet: t => (_hojas[t] = _hoja()) };
const SpreadsheetApp = { getActiveSpreadsheet: () => _libro, openById: () => (window.viajes++, _libro), flush() {} };
const PropertiesService = { getScriptProperties: () => ({ getProperty: k => (window.viajes++, _props[k] ?? null), getProperties: () => (window.viajes++, { ..._props }), setProperty: (k, v) => { _props[k] = v; } }) };
const CacheService = { getScriptCache: () => ({ get: k => _cache[k] ?? null, put: (k, v) => { _cache[k] = v; }, remove: k => { delete _cache[k]; }, removeAll: l => l.forEach(k => { delete _cache[k]; }), getAll: l => Object.fromEntries(l.filter(k => k in _cache).map(k => [k, _cache[k]])), putAll: o => Object.entries(o).forEach(([k, v]) => { if (typeof v !== 'string' || (k[0] === 'T' && /[^\x00-\x7f]/.test(v)) || new Blob([v]).size > 1e5) throw new Error('valor muy grande'); _cache[k] = v; }) }) };
const LockService = { getScriptLock: () => ({ tryLock: () => true, waitLock() {}, releaseLock() {} }) };
const Session = { getScriptTimeZone: () => '' };
const Utilities = {
  DigestAlgorithm: {}, Charset: {}, getUuid: _uuid,
  computeDigest: (_, s) => { let a = 7, b = 11; for (const c of s) { a = (a * 31 + c.charCodeAt(0)) | 0; b = (b * 37 ^ c.charCodeAt(0)) | 0; } return a + ':' + b; },
  base64Encode: x => String(x), base64Decode: x => x, newBlob: (bytes, tipo, nombre) => ({ bytes, tipo, nombre, getBytes: () => bytes }),
  formatDate: d => { const p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`; }
};

// Drive y programación, para las copias de seguridad.
const _drive = {}, _disparadores = [];
const _archivo = (id, nombre, en) => (_drive[id] = { nombre, en, basura: false, getId: () => id, isTrashed: () => _drive[id].basura, setTrashed(v) { _drive[id].basura = v; }, createFile(b) { if (window.sinDrive) throw new Error('sin permiso'); const a = _archivo(_uuid(), b.nombre, id); a.blob = b; return a; }, getBlob: () => _drive[id].blob, makeCopy: (n, c) => { if (window.sinDrive) throw new Error('sin permiso'); return _archivo(_uuid(), n, c.getId()); } });
_archivo('demo', 'Asistencia', '');
const DriveApp = { getFileById: id => { if (!_drive[id]) throw new Error('no existe'); return _drive[id]; }, getFolderById: id => { if (!_drive[id]) throw new Error('no existe'); return _drive[id]; }, createFolder: n => _archivo(_uuid(), n, '') };
const ScriptApp = { getProjectTriggers: () => _disparadores.slice(), deleteTrigger: t => _disparadores.splice(_disparadores.indexOf(t), 1),
  newTrigger: f => { const id = _uuid(), t = { getHandlerFunction: () => f, getUniqueId: () => id }, o = { timeBased: () => o, everyDays: () => o, atHour: () => o, create: () => { _disparadores.push(t); return t; } }; return o; } };
