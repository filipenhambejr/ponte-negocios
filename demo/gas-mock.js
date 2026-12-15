/* Simulador do Google Apps Script (SpreadsheetApp, PropertiesService, CacheService, Utilities, DriveApp…).
 * Usado em dois sítios:
 *  - testes no computador (node testes/correr-testes.js);
 *  - modo demonstração da app: o MESMO código do backend corre no telemóvel, com dados fictícios em memória.
 * Nada aqui fala com a Google. */
(function (G) {
  'use strict';

  /* ---------- SHA-256 em JavaScript puro (síncrono) ---------- */
  const K = [0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3,
    0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13,
    0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208,
    0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2];
  function utf8(s) { return unescape(encodeURIComponent(s)).split('').map((c) => c.charCodeAt(0)); }
  function sha256(texto) {
    const b = utf8(String(texto));
    const l = b.length * 8;
    b.push(0x80);
    while (b.length % 64 !== 56) b.push(0);
    for (let i = 7; i >= 0; i--) b.push(i > 3 ? 0 : (l >>> (i * 8)) & 0xff);
    const H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
    const w = new Array(64);
    const r = (x, n) => (x >>> n) | (x << (32 - n));
    for (let o = 0; o < b.length; o += 64) {
      for (let i = 0; i < 16; i++) w[i] = (b[o + i * 4] << 24) | (b[o + i * 4 + 1] << 16) | (b[o + i * 4 + 2] << 8) | b[o + i * 4 + 3];
      for (let i = 16; i < 64; i++) {
        const s0 = r(w[i - 15], 7) ^ r(w[i - 15], 18) ^ (w[i - 15] >>> 3);
        const s1 = r(w[i - 2], 17) ^ r(w[i - 2], 19) ^ (w[i - 2] >>> 10);
        w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0;
      }
      let [a, bb, c, d, e, f, g, h] = H;
      for (let i = 0; i < 64; i++) {
        const t1 = (h + (r(e, 6) ^ r(e, 11) ^ r(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0;
        const t2 = ((r(a, 2) ^ r(a, 13) ^ r(a, 22)) + ((a & bb) ^ (a & c) ^ (bb & c))) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = bb; bb = a; a = (t1 + t2) | 0;
      }
      H[0] = (H[0] + a) | 0; H[1] = (H[1] + bb) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0;
      H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0;
    }
    const out = [];
    H.forEach((x) => { for (let i = 3; i >= 0; i--) { const v = (x >>> (i * 8)) & 0xff; out.push(v > 127 ? v - 256 : v); } });
    return out; // bytes com sinal, como no Apps Script
  }

  /* ---------- Objetos "faz-nada" encadeáveis (formatação, validações…) ---------- */
  function nada(extra) {
    const alvo = function () {};
    return new Proxy(alvo, {
      get(t, k) {
        if (extra && k in extra) return extra[k];
        if (k === 'build') return () => nada();
        if (k === 'then') return undefined;
        return (..._a) => nada(extra);
      },
      apply() { return nada(extra); }
    });
  }

  /* ---------- Folha de cálculo em memória ---------- */
  let contadorIds = 1;
  const PLANILHAS = {};

  function vazio(v) { return v === '' || v === null || v === undefined; }
  function clonar(v) { return v instanceof Date ? new Date(v.getTime()) : v; }

  function criarSheet(ss, nome, linhasIniciais) {
    const dados = linhasIniciais || []; // dados[r][c], base 0
    const sh = {
      _dados: dados,
      getName: () => nome,
      getSheetId: () => ss._abas.indexOf(sh),
      getLastRow() { for (let i = dados.length - 1; i >= 0; i--) if (dados[i] && dados[i].some((v) => !vazio(v))) return i + 1; return 0; },
      getMaxRows: () => Math.max(1000, dados.length),
      getMaxColumns: () => 26,
      getRange(a, b, c, d) {
        if (typeof a === 'string') return nada();
        return intervalo(dados, a, b, c || 1, d || 1);
      },
      appendRow(v) { dados[sh.getLastRow()] = v.slice(); return sh; },
      deleteRow(r) { dados.splice(r - 1, 1); },
      deleteRows(r, n) { dados.splice(r - 1, n); },
      getBandings: () => [],
      setConditionalFormatRules() {},
      insertColumnsAfter() {}, hideColumns() {}, setFrozenRows() {}, setRowHeight() {}, setTabColor() {}, setColumnWidth() {}
    };
    return sh;
  }

  function intervalo(dados, r, c, nr, nc) {
    const garantir = (i) => { while (dados.length <= i) dados.push([]); };
    const rg = nada({
      getValues() {
        const out = [];
        for (let i = 0; i < nr; i++) {
          const l = dados[r - 1 + i] || [];
          const linha = [];
          for (let j = 0; j < nc; j++) { const v = l[c - 1 + j]; linha.push(vazio(v) ? '' : clonar(v)); }
          out.push(linha);
        }
        return out;
      },
      getValue() { return rg.getValues()[0][0]; },
      setValues(v) {
        if (v.length !== nr || v[0].length !== nc) throw new Error('Dimensões erradas em setValues: ' + v.length + 'x' + v[0].length + ' vs ' + nr + 'x' + nc);
        for (let i = 0; i < nr; i++) { garantir(r - 1 + i); for (let j = 0; j < nc; j++) dados[r - 1 + i][c - 1 + j] = clonar(v[i][j]); }
        return rg;
      },
      setValue(v) { garantir(r - 1); dados[r - 1][c - 1] = clonar(v); return rg; },
      clearContent() { for (let i = 0; i < nr; i++) { const l = dados[r - 1 + i]; if (l) for (let j = 0; j < nc; j++) l[c - 1 + j] = ''; } return rg; }
    });
    return rg;
  }

  function criarPlanilha(nome, copiaDe) {
    const id = 'ss-' + (contadorIds++);
    const ss = {
      _abas: [], _nome: nome,
      getId: () => id,
      getName: () => nome,
      getSheetByName: (n) => ss._abas.find((s) => s.getName() === n) || null,
      getSheets: () => ss._abas.slice(),
      insertSheet(n) { const s = criarSheet(ss, n); ss._abas.push(s); return s; },
      deleteSheet(s) { ss._abas.splice(ss._abas.indexOf(s), 1); },
      setSpreadsheetTimeZone() {}, setSpreadsheetLocale() {}, setActiveSheet() {}
    };
    if (copiaDe) copiaDe._abas.forEach((s) => ss._abas.push(criarSheet(ss, s.getName(), s._dados.map((l) => (l || []).map(clonar)))));
    else ss._abas.push(criarSheet(ss, 'Página1'));
    PLANILHAS[id] = ss;
    return ss;
  }

  const ATIVA = criarPlanilha('PONTE DA RIQUEZA Negócios');

  G.SpreadsheetApp = {
    getActiveSpreadsheet: () => ATIVA,
    openById: (id) => { if (!PLANILHAS[id]) throw new Error('Folha não encontrada: ' + id); return PLANILHAS[id]; },
    getUi: () => { throw new Error('Sem interface (simulador)'); },
    newDataValidation: () => nada(),
    newConditionalFormatRule: () => nada(),
    BandingTheme: { GREEN: 'GREEN' },
    flush() {}
  };

  /* ---------- Propriedades, cache, bloqueio ---------- */
  function guardaChaves() {
    const m = {};
    return {
      getProperty: (k) => (k in m ? m[k] : null),
      setProperty(k, v) { m[k] = String(v); return this; },
      setProperties(o) { Object.keys(o).forEach((k) => (m[k] = String(o[k]))); return this; },
      deleteProperty(k) { delete m[k]; return this; },
      getProperties: () => Object.assign({}, m)
    };
  }
  const PROPS = guardaChaves();
  G.PropertiesService = { getScriptProperties: () => PROPS };
  const CACHE = {};
  G.CacheService = { getScriptCache: () => ({ get: (k) => (k in CACHE ? CACHE[k] : null), put(k, v) { CACHE[k] = String(v); }, remove(k) { delete CACHE[k]; } }) };
  G.LockService = { getScriptLock: () => ({ tryLock: () => true, releaseLock() {} }) };

  /* ---------- Utilities ---------- */
  const DIAS = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
  function p2(n) { return (n < 10 ? '0' : '') + n; }
  function formatDate(d, _tz, padrao) {
    const v = {
      yyyy: String(d.getFullYear()), yy: String(d.getFullYear()).slice(2), MM: p2(d.getMonth() + 1), dd: p2(d.getDate()), d: String(d.getDate()),
      HH: p2(d.getHours()), mm: p2(d.getMinutes()), ss: p2(d.getSeconds()), EEEE: DIAS[d.getDay()]
    };
    let out = '';
    let i = 0;
    while (i < padrao.length) {
      if (padrao[i] === "'") { const j = padrao.indexOf("'", i + 1); out += padrao.slice(i + 1, j); i = j + 1; continue; }
      const tok = ['yyyy', 'EEEE', 'yy', 'MM', 'dd', 'HH', 'mm', 'ss', 'd'].find((t) => padrao.startsWith(t, i));
      if (tok) { out += v[tok]; i += tok.length; } else { out += padrao[i]; i++; }
    }
    return out;
  }
  function uuid() {
    const h = '0123456789abcdef';
    let s = '';
    for (let i = 0; i < 36; i++) s += [8, 13, 18, 23].indexOf(i) >= 0 ? '-' : h[Math.floor(Math.random() * 16)];
    return s;
  }
  G.Utilities = {
    formatDate, getUuid: uuid, computeDigest: (_a, t) => sha256(t),
    DigestAlgorithm: { SHA_256: 'SHA_256' }, Charset: { UTF_8: 'UTF_8' },
    newBlob: (c, t, n) => blob(c, t, n)
  };
  G.Logger = { log() {} };
  G.Session = { getEffectiveUser: () => ({ getEmail: () => 'demo@exemplo.local' }) };

  /* ---------- Drive, HTML, e-mail, gatilhos, rede ---------- */
  function blob(conteudo, tipo, nome) {
    const b = { _c: conteudo, _t: tipo || 'text/plain', _n: nome || 'ficheiro', getAs(t) { return blob(conteudo, t, b._n); }, setName(n) { b._n = n; return b; }, getName: () => b._n, getDataAsString: () => String(conteudo) };
    return b;
  }
  const FICHEIROS = {};
  function ficheiro(nome, conteudo, pasta) {
    const id = 'f-' + (contadorIds++);
    const criado = new Date();
    const f = { getId: () => id, getName: () => nome, getUrl: () => 'https://drive.google.com/demo/' + id, getDateCreated: () => criado, setTrashed() { if (pasta) pasta._f.splice(pasta._f.indexOf(f), 1); }, _conteudo: conteudo,
      makeCopy(n, destino) { const copia = criarPlanilha(n, ATIVA); const fc = ficheiroDe(copia.getId(), n, destino); return fc; } };
    FICHEIROS[id] = f;
    return f;
  }
  function ficheiroDe(id, nome, pasta) {
    const criado = new Date();
    const f = { getId: () => id, getName: () => nome, getUrl: () => 'https://drive.google.com/demo/' + id, getDateCreated: () => criado, setTrashed() { pasta._f.splice(pasta._f.indexOf(f), 1); } };
    pasta._f.push(f);
    return f;
  }
  const PASTAS = {};
  function pasta(nome) {
    const id = 'p-' + (contadorIds++);
    const p = { _f: [], getId: () => id, getName: () => nome,
      createFile(b) { const f = ficheiro(b.getName(), b._c, p); p._f.push(f); return f; },
      getFiles() { let i = 0; const l = p._f.slice(); return { hasNext: () => i < l.length, next: () => l[i++] }; } };
    PASTAS[id] = p;
    return p;
  }
  G.DriveApp = {
    createFolder: pasta,
    getFolderById: (id) => { if (!PASTAS[id]) throw new Error('pasta'); return PASTAS[id]; },
    getFileById: (id) => (id === ATIVA.getId() ? { makeCopy: (n, destino) => { const c = criarPlanilha(n, ATIVA); return ficheiroDe(c.getId(), n, destino); } } : FICHEIROS[id])
  };
  G.HtmlService = { createHtmlOutput: (h) => ({ getBlob: () => blob(h, 'text/html', 'pagina.html'), getContent: () => h }) };
  G.MailApp = { enviados: [], sendEmail(o) { G.MailApp.enviados.push(o); } };
  G.ScriptApp = { getProjectTriggers: () => [], deleteTrigger() {}, newTrigger: () => nada(), getOAuthToken: () => 'demo' };
  G.UrlFetchApp = { resposta: null, fetch() { if (G.UrlFetchApp.resposta) return G.UrlFetchApp.resposta(...arguments); throw new Error('Sem rede no simulador'); } };
  G.ContentService = { MimeType: { JSON: 'json' }, createTextOutput: (s) => { const o = { _s: s, setMimeType() { return o; }, getContent: () => s }; return o; } };
  G.__simulador = { planilha: ATIVA, props: PROPS, cache: CACHE };
})(typeof globalThis !== 'undefined' ? globalThis : this);
