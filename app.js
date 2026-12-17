/* PONTE DA RIQUEZA Negócios — aplicação (PWA) para Android e iPhone.
 * Sem dependências externas. Fala com o Google Apps Script por HTTPS.
 * Cada loja tem a sua sessão (token); trocar de loja não mistura dados.
 * Tudo o que vem do servidor é escapado antes de ser mostrado (proteção XSS). */
'use strict';

/* =========================== Estado =========================== */
const LS = {
  get: (k, d) => { try { const v = localStorage.getItem('ponte_' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set: (k, v) => { try { localStorage.setItem('ponte_' + k, JSON.stringify(v)); } catch (e) { /* cheio */ } },
  del: (k) => localStorage.removeItem('ponte_' + k)
};
const S = {
  url: LS.get('url', ''),
  tokens: LS.get('tokens', {}),
  loja: LS.get('loja', ''),
  demo: LS.get('demo', false),
  painel: null,
  ocultar: LS.get('ocultar', false),
  aba: 'inicio',
  sub: { vendas: 'vendas', stock: 'produtos', pedidos: 'pedidos', mais: '' },
  cache: {},
  chat: [],
  lojas: LS.get('lojas', [])
};
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const CORES = ['#0B3B32', '#C9A227', '#23806A', '#E3C35A', '#5FA37F', '#8C6D1F', '#A8D5BA', '#B5651D'];

/* =========================== Utilitários =========================== */
function esc(s) { return String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function mt(n, semMoeda) {
  if (S.ocultar) return '•••••' + (semMoeda ? '' : ' MT');
  const v = Math.round((Number(n) || 0) * 100) / 100;
  const [i, d] = Math.abs(v).toFixed(2).split('.');
  return (v < 0 ? '-' : '') + i.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ',' + d + (semMoeda ? '' : ' MT');
}
function mtCurto(n) { const v = Number(n) || 0; if (Math.abs(v) >= 1e6) return (v / 1e6).toFixed(1).replace('.', ',') + 'M'; if (Math.abs(v) >= 1e3) return Math.round(v / 1e3) + 'k'; return String(Math.round(v)); }
function num(v) { const n = Number(String(v === undefined || v === null ? '' : v).replace(/\s/g, '').replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.')); return isFinite(n) ? n : 0; }
function hojeISO() { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); }
function dataPT(iso) { if (!iso) return ''; const [y, m, d] = String(iso).slice(0, 10).split('-'); return d + '/' + m + '/' + y; }
function dataRel(iso) {
  const h = hojeISO();
  const o = new Date(Date.now() - 86400000); const ontem = new Date(o.getTime() - o.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  if (iso === h) return 'Hoje'; if (iso === ontem) return 'Ontem';
  const meses = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  const [y, m, d] = iso.split('-'); return Number(d) + ' ' + meses[Number(m) - 1] + (y !== h.slice(0, 4) ? ' ' + y : '');
}
function nomeMes(ym) { return ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'][Number(ym.slice(5, 7)) - 1]; }
function formatarMsg(t) { return esc(t).replace(/\*([^*\n]+)\*/g, '<strong>$1</strong>').replace(/(^|\s)_([^_\n]+)_/g, '$1<em>$2</em>'); }
function sigla(nome) { return String(nome || '').split(/\s+/).filter((p) => !/^(do|da|de|e)$/i.test(p)).map((p) => p.normalize('NFD').replace(/[^A-Za-z0-9]/g, '').charAt(0).toUpperCase()).join('').slice(0, 2) || '?'; }
function toast(msg, erro) {
  $$('.aviso-toast').forEach((e) => e.remove());
  const t = document.createElement('div'); t.className = 'aviso-toast' + (erro ? ' erro' : ''); t.textContent = msg;
  document.body.appendChild(t); setTimeout(() => t.remove(), erro ? 5000 : 2800);
}
let carregamentos = 0;
function carregando(on) {
  carregamentos += on ? 1 : -1;
  let b = $('.carregando');
  if (carregamentos > 0 && !b) { b = document.createElement('div'); b.className = 'carregando'; document.body.appendChild(b); }
  if (carregamentos <= 0 && b) { b.remove(); carregamentos = 0; }
}
function icone(cat) { const c = (S.painel && S.painel.categorias || []).find((x) => x.nome === cat); return c && c.icone ? c.icone : '💰'; }

/* =========================== Tema de cada loja ===========================
 * Cada loja tem as cores da sua marca (aba LOJAS: Cor Principal, Cor Destaque, Cor Fundo).
 * Daqui saem todas as variáveis de cor do CSS. */
const TEMA_PADRAO = { principal: '#0B3B32', destaque: '#C9A227', fundo: '#F5F8F6' };
function rgb(h) { const n = parseInt(String(h).slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
function hex(c) { return '#' + c.map((x) => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0')).join(''); }
function misturar(a, b, t) { const x = rgb(a), y = rgb(b); return hex(x.map((v, i) => v + (y[i] - v) * t)); }
function luz(h) { const c = rgb(h).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; }
function aplicarTema(cores) {
  const c = Object.assign({}, TEMA_PADRAO);
  Object.keys(cores || {}).forEach((k) => { if (/^#[0-9A-Fa-f]{6}$/.test(cores[k] || '')) c[k] = cores[k]; });
  const P = c.principal, D = c.destaque, r = document.documentElement.style;
  const v = {
    '--verde': P, '--verde-2': misturar(P, '#FFFFFF', 0.14), '--verde-3': misturar(P, '#FFFFFF', 0.3), '--verde-claro': misturar(P, '#FFFFFF', 0.9),
    '--dourado': D, '--dourado-2': misturar(D, '#FFFFFF', 0.3), '--dourado-claro': misturar(D, '#FFFFFF', 0.85),
    // Texto em cima do destaque: escuro e legível (a principal escurecida, ou quase preto).
    '--sobre-dourado': luz(D) > 0.35 ? (luz(P) < 0.08 ? P : misturar(P, '#000000', 0.55)) : '#FFFFFF',
    '--fundo': c.fundo, '--linha': misturar(P, '#FFFFFF', 0.86)
  };
  // Estilo extra da marca (topo claro com logótipo, cartão em gradiente…). Vazio = estilo normal.
  const e = estiloDe(cores);
  ['topo-bg', 'topo-txt', 'topo-btn', 'topo-chip', 'topo-borda', 'saldo-bg', 'saldo-sombra', 'saldo-acento', 'fab-bg', 'fab-txt'].forEach((k) => (e[k] ? r.setProperty('--' + k, e[k]) : r.removeProperty('--' + k)));
  if (e.fundo) v['--fundo'] = e.fundo;
  if (e['sobre-dourado']) v['--sobre-dourado'] = e['sobre-dourado'];
  Object.keys(v).forEach((k) => r.setProperty(k, v[k]));
  const m = $('meta[name=theme-color]'); if (m) m.setAttribute('content', P);
}
/* Estilos de marca (coluna "Estilo" da aba LOJAS). A Ninho usa o "Doce", escolhido pelo Filipe a 15/12/2026:
 * topo branco com o logótipo, fundo creme, cartão do dinheiro magenta → turquesa, botões amarelos e + turquesa. */
const ESTILOS = {
  'NINHO-DOCE': { logo: 'icons/lojas/ninho-logo.png', 'topo-bg': '#FFFFFF', 'topo-txt': '#2B2B3A', 'topo-btn': '#FFF3D6', 'topo-chip': '#0DA7C5', 'topo-borda': '1px solid #F6EBD6', 'saldo-bg': 'linear-gradient(135deg,#E6117B 0%,#B43DA0 50%,#0DA7C5 100%)', 'saldo-acento': '#FFD86B', 'fab-bg': '#0DA7C5', 'fab-txt': '#FFFFFF', 'sobre-dourado': '#7A0F45' }
};
function estiloDe(cores) { const e = cores && cores.estilo; return (typeof e === 'string' ? ESTILOS[e] : e) || {}; }
function estiloLoja() { return estiloDe((S.painel && S.painel.loja && S.painel.loja.cores) || infoLoja().cores); }
function infoLoja(nome) { return S.lojas.find((l) => l.nome === (nome || S.loja)) || {}; }
function servicos() { return ((S.painel && S.painel.loja && S.painel.loja.tipo) || infoLoja().tipo) === 'SERVIÇOS'; }
function cor(nome) { return getComputedStyle(document.documentElement).getPropertyValue(nome).trim(); }

/* =========================== API =========================== */
async function api(acao, dados, silencioso) {
  if (S.demo) { await Demo.pronto(); return Demo.api(acao, dados || {}, S.tokens[S.loja]); }
  if (!silencioso) carregando(true);
  try {
    const r = await fetch(S.url, {
      method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ acao, token: S.tokens[S.loja] || '', dados: dados || {} }), redirect: 'follow', credentials: 'omit'
    });
    let j;
    try { j = await r.json(); } catch (e) { throw new Error('Resposta inválida do servidor. Confirma o endereço da Aplicação Web.'); }
    if (!j.ok) { const err = new Error(j.erro || 'Erro desconhecido'); err.duplicado = j.duplicado; if (j.sessao) sair(true); throw err; }
    return j.dados;
  } catch (e) {
    if (e instanceof TypeError) throw new Error('Sem ligação ao servidor. Verifica a internet.');
    throw e;
  } finally { if (!silencioso) carregando(false); }
}

/* =========================== Demonstração ===========================
 * Corre o MESMO código do servidor dentro do telemóvel, com dados fictícios em memória. */
const Demo = {
  _p: null,
  pronto() {
    if (this._p) return this._p;
    const carregar = (src) => new Promise((ok, falha) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => falha(new Error('Falha ao carregar a demonstração.')); document.head.appendChild(s); });
    this._p = carregar('demo/gas-mock.js?v=1.4.0').then(() => carregar('demo/backend.js?v=1.4.0')).then(() => this.semear());
    return this._p;
  },
  chamar(acao, dados, token) {
    const r = JSON.parse(window.doPost({ postData: { contents: JSON.stringify({ acao, dados, token }) } }).getContent());
    if (!r.ok) { const e = new Error(r.erro); e.duplicado = r.duplicado; throw e; }
    return r.dados;
  },
  semear() {
    window.instalar();
    window.importarProdutosNinho();
    window.definirSenha_('Ninho do bebê', 'demo-ninho-123');
    window.definirSenha_('Kairós Baby', 'demo-kairos-123');
    const tN = this.chamar('login', { loja: 'Ninho do bebê', senha: 'demo-ninho-123' }).token;
    const tK = this.chamar('login', { loja: 'Kairós Baby', senha: 'demo-kairos-123' }).token;
    window.definirSenha_('Chesed Convites', 'demo-chesed-123');
    const tC = this.chamar('login', { loja: 'Chesed Convites', senha: 'demo-chesed-123' }).token;
    this.tokens = { 'Ninho do bebê': tN, 'Kairós Baby': tK, 'Chesed Convites': tC };
    this.lojas = this.chamar('estado', {}).lojas;
    const c = (a, d, t) => { try { return this.chamar(a, d, t || tN); } catch (e) { console.warn('demo', a, e.message); return null; } };
    // Meus produtos (stock próprio) — como na loja real: o Livro Falante e a Escada redutora. O resto da Ninho é de fornecedores.
    c('criarProduto', { nome: 'Livro Falante bilíngue', apelidos: 'livro falante,livro bilingue', categoria: 'Brinquedos', custo: 600, preco: 1350, precoRevenda: 900, stock: 43, minimo: 5, cores: 'Rosa, Azul' });
    c('criarProduto', { nome: 'Escada redutor 2 em 1', apelidos: 'escada redutora,redutor de vaso', categoria: 'Higiene e banho', custo: 1200, preco: 2400, precoRevenda: 1550, stock: 16, minimo: 3, cores: 'Branco, Azul, Rosa' });
    const forn = c('fornecedores', {}) || [];
    const pf = (n) => (forn.find((x) => x.produto === n) || {});
    const dono = { 'Banheira dobrável': ['Paulo', 'Rosa, Azul, Verde'], 'Andarinho': ['Paulo', 'Azul, Rosa'], 'Berço móvel': ['Paulo', ''], 'Carrinho para bebê 3 em 1 (Kidilo)': ['Fátima', 'Preto, Cinza'], 'Sling': ['Fátima', 'Bege, Cinza'] };
    Object.keys(dono).forEach((n) => { const x = pf(n); if (x.id) c('guardarProdutoFornecedor', { id: x.id, precoFornecedor: x.precoFornecedor, meuPreco: x.meuPreco, fornecedor: dono[n][0], telefone: dono[n][0] === 'Paulo' ? '84 000 1111' : '', cores: dono[n][1] }); });
    c('guardarContacto', { nome: 'Loja da Maria', tipo: 'REVENDEDOR', telefone: '86 000 2222' });
    c('vender', { itens: [{ produto: 'Livro Falante bilíngue', quantidade: 1, cor: 'Rosa' }], cliente: 'Hulene B', conta: 'M-Pesa', desconto: 50 });
    c('vender', { itens: [{ produto: 'Escada redutor 2 em 1', quantidade: 1, cor: 'Branco' }, { produto: 'Livro Falante bilíngue', quantidade: 1, cor: 'Azul' }], cliente: 'Munucipio', conta: 'Banco' });
    c('vender', { itens: [{ produtoId: pf('Banheira dobrável').id, quantidade: 1, cor: 'Verde' }], cliente: 'Ana Poudeca', conta: 'e-Mola' });
    c('vender', { itens: [{ produto: 'Livro Falante bilíngue', quantidade: 3, cor: 'Azul' }], cliente: 'Loja da Maria', conta: 'M-Pesa' });
    c('vender', { itens: [{ produtoId: pf('Sling').id, quantidade: 1, cor: 'Bege' }], cliente: 'Graça Lopes', pago: 1000, conta: 'Carteira' });
    c('vender', { itens: [{ produtoId: pf('Carrinho para bebê 3 em 1 (Kidilo)').id, quantidade: 1, cor: 'Cinza' }], cliente: 'Cildia', conta: 'M-Pesa' });
    c('entregarAmigo', { amigo: 'Joana', produto: 'Livro Falante bilíngue', quantidade: 5, telefone: '84 555 0000' });
    c('vender', { vendidoPor: 'Joana', itens: [{ produto: 'Livro Falante bilíngue', quantidade: 2, preco: 1350, cor: 'Rosa' }] });
    c('registar', { tipo: 'SAÍDA', valor: 286.99, categoria: 'Anúncios', conta: 'M-Pesa', descricao: 'TikTok' });
    c('registar', { tipo: 'SAÍDA', valor: 157, categoria: 'Entregas e transporte', conta: 'Carteira', descricao: 'Delivery' });
    c('registar', { tipo: 'SAÍDA', valor: 200, categoria: 'Embalagens', conta: 'Carteira', descricao: 'Empacotar' });
    c('registar', { tipo: 'SAÍDA', valor: 2000, categoria: 'Levantamento do dono', conta: 'Banco', descricao: 'Para casa' });
    const ck = c('contas', {}, tK);
    const mp = ck && ck.contas.find((x) => x.nome === 'M-Pesa');
    if (mp) c('atualizarConta', { id: mp.id, saldoInicial: 8000 }, tK);
    c('comprar', { fornecedor: 'Sr. Abdul', itens: [{ produto: 'Mantinha bordada', quantidade: 12, custo: 450, preco: 850 }], conta: 'M-Pesa' }, tK);
    c('vender', { itens: [{ produto: 'Mantinha bordada', quantidade: 3 }], cliente: 'Rita', conta: 'M-Pesa' }, tK);
    // Chesed (convites): preços de EXEMPLO, só para a demonstração.
    const servs = c('produtos', {}, tC) || [];
    const precos = { 'Convite Essência': 2500, 'Convite Encanto': 4000, 'Convite Eterno': 6500 };
    servs.forEach((sv) => c('atualizarProduto', { id: sv.id, preco: precos[sv.nome] || 0, custo: 200 }, tC));
    const sid = (n) => (servs.find((x) => x.nome === n) || {}).id;
    const dia = (n) => new Date(Date.now() + n * 86400000).toISOString().slice(0, 10);
    const p1 = c('criarPedido', { cliente: 'Maura & Preto', telefone: '84 111 2222', servicoId: sid('Convite Eterno'), evento: 'Casamento', dataEvento: dia(40), prazo: dia(5), sinal: 3000, conta: 'M-Pesa' }, tC);
    const p2 = c('criarPedido', { cliente: 'Lúcia Mabote', servicoId: sid('Convite Encanto'), evento: 'Kitchen party', dataEvento: dia(12), prazo: dia(2), sinal: 4000, conta: 'e-Mola' }, tC);
    c('criarPedido', { cliente: 'Sr. Tembe', servicoId: sid('Convite Essência'), evento: 'Aniversário (60 anos)', dataEvento: dia(25), sinal: 1000, conta: 'Carteira' }, tC);
    if (p1) c('atualizarPedido', { numero: p1.numero, estado: 'EM PRODUÇÃO' }, tC);
    if (p2) c('atualizarPedido', { numero: p2.numero, estado: 'PARA APROVAÇÃO', link: 'https://convites-filipe.pages.dev/demos/' }, tC);
    c('registar', { tipo: 'SAÍDA', valor: 450, categoria: 'Ferramentas e domínios', conta: 'M-Pesa', descricao: 'Domínio' }, tC);
    c('registar', { tipo: 'SAÍDA', valor: 300, categoria: 'Anúncios', conta: 'M-Pesa', descricao: 'Instagram' }, tC);
  },
  api(acao, dados, token) {
    if (acao === 'login') {
      const t = this.tokens[dados.loja];
      if (!t) throw new Error('Loja desconhecida.');
      return { token: t, loja: dados.loja };
    }
    if (acao === 'logout') return { ok: true };
    return this.chamar(acao, dados, token);
  }
};

/* =========================== Entrada =========================== */
async function renderEntrada(erro) {
  aplicarTema(null);
  const lojas = S.lojas.length ? S.lojas : [];
  $('#raiz').innerHTML = `
  <div class="entrada">
    <div class="marca">
      <img src="icons/icon-192.png" alt="">
      <h1>PONTE DA <span>RIQUEZA</span></h1>
      <p class="slogan">Negócios · O teu negócio, o teu controlo, o teu lucro.</p>
    </div>
    <form class="cartao-entrada" id="form-entrada" autocomplete="on">
      <h2>Entrar numa loja</h2>
      <details ${S.url ? '' : 'open'} style="margin-bottom:12px">
        <summary style="font-size:13px;color:var(--texto-2);cursor:pointer">Endereço do servidor ${S.url ? '✅' : ''}</summary>
        <label class="campo" style="margin-top:10px"><span>URL da Aplicação Web (Google Apps Script)</span>
          <input name="url" type="url" inputmode="url" placeholder="https://script.google.com/macros/s/.../exec" value="${esc(S.url)}"></label>
        <button type="button" class="btn contorno pequeno" id="ver-lojas">Procurar lojas</button>
      </details>
      <div class="lojas-escolha" id="lojas">${lojas.map((l) => botaoLoja(l)).join('') || '<p class="ajuda">Cola o endereço e toca em "Procurar lojas".</p>'}</div>
      <label class="campo"><span>Senha da loja</span>
        <input name="senha" type="password" minlength="8" autocomplete="current-password" placeholder="A senha desta loja (não é o PIN do banco)"></label>
      ${erro ? `<div class="alerta alto">${esc(erro)}</div>` : ''}
      <button class="btn dourado" type="submit">Entrar</button>
    </form>
    <div style="text-align:center"><button class="link-claro" id="ver-demo">Ver demonstração (dados fictícios)</button></div>
  </div>`;
  const marcar = () => $$('.loja-btn').forEach((b) => (b.onclick = () => { S.loja = b.dataset.loja; $$('.loja-btn').forEach((x) => x.classList.toggle('ativo', x === b)); $('[name=senha]').focus(); }));
  marcar();
  const procurar = async () => {
    const url = limparUrl($('[name=url]').value);
    if (!url) { toast('O endereço deve começar por https://script.google.com/macros/s/ e terminar em /exec.', true); return; }
    S.url = url; LS.set('url', url); S.demo = false; LS.set('demo', false);
    try {
      const r = await api('estado');
      S.lojas = r.lojas; LS.set('lojas', r.lojas);
      $('#lojas').innerHTML = r.lojas.map((l) => botaoLoja(l)).join('');
      marcar();
    } catch (e) { toast(e.message, true); }
  };
  $('#ver-lojas').onclick = procurar;
  if (S.url && !lojas.length) procurar();
  $('#form-entrada').onsubmit = async (ev) => {
    ev.preventDefault();
    const url = limparUrl($('[name=url]').value) || S.url;
    if (!url) { renderEntrada('Indica o endereço do servidor.'); return; }
    if (!S.loja) { toast('Escolhe a loja.', true); return; }
    S.url = url; LS.set('url', url); S.demo = false; LS.set('demo', false);
    const btn = ev.target.querySelector('button[type=submit]'); btn.disabled = true; btn.textContent = 'A entrar…';
    try {
      const r = await api('login', { loja: S.loja, senha: $('[name=senha]').value, dispositivo: dispositivo() });
      S.tokens[r.loja] = r.token; S.loja = r.loja; LS.set('tokens', S.tokens); LS.set('loja', r.loja);
      abrirApp();
    } catch (e) {
      renderEntrada(/Sem ligação/.test(e.message) && navigator.onLine ? 'Não consegui falar com o servidor. Confirma que o endereço termina em …/exec.' : e.message);
    }
  };
  $('#ver-demo').onclick = async () => {
    S.demo = true; LS.set('demo', true); S.loja = 'Ninho do bebê';
    carregando(true);
    try { await Demo.pronto(); S.tokens = Object.assign({}, Demo.tokens); S.lojas = Demo.lojas; abrirApp(); }
    catch (e) { toast(e.message, true); S.demo = false; } finally { carregando(false); }
  };
}
function botaoLoja(l) {
  return `<button type="button" class="loja-btn ${l.nome === S.loja ? 'ativo' : ''}" data-loja="${esc(l.nome)}"><span class="bola" ${l.cores && l.cores.principal ? `style="background:${esc(l.cores.principal)};color:${esc(l.cores.destaque || '#fff')}"` : ''}>${esc(sigla(l.nome))}</span>
    <span><b>${esc(l.nome)}</b><small>${S.tokens[l.nome] ? 'Sessão aberta neste telemóvel' : (l.senha === false ? 'Senha ainda não definida na folha' : 'Entrar com a senha da loja')}</small></span></button>`;
}
function limparUrl(v) { const m = String(v || '').replace(/\s+/g, '').match(/https:\/\/script\.google\.com\/(?:a\/[^/]+\/)?macros\/s\/[A-Za-z0-9_-]{20,}\/exec/); return m ? m[0] : ''; }
function dispositivo() { const ua = navigator.userAgent; return (/iPhone|iPad/.test(ua) ? 'iPhone/iPad' : /Android/.test(ua) ? 'Android' : 'Computador') + ' · ' + (matchMedia('(display-mode: standalone)').matches ? 'app' : 'navegador'); }

async function sair(expirou) {
  if (!expirou && !S.demo) { try { await api('logout', {}, true); } catch (e) { /* ignora */ } }
  delete S.tokens[S.loja]; LS.set('tokens', S.tokens); S.painel = null; S.cache = {}; S.chat = [];
  LS.del('painel_' + S.loja);
  if (S.demo) { S.demo = false; LS.set('demo', false); S.tokens = {}; LS.set('tokens', {}); location.hash = ''; location.reload(); return; }
  renderEntrada(expirou ? 'A sessão expirou. Entra de novo.' : '');
}

function trocarLoja() {
  const outras = (S.lojas.length ? S.lojas : Object.keys(S.tokens).map((n) => ({ nome: n }))).filter((l) => l.nome !== S.loja);
  folha(`<h3>Trocar de loja</h3><p class="ajuda" style="color:var(--texto-2);font-size:14px;margin-top:-6px">Cada loja tem os seus próprios produtos, vendas e dinheiro.</p>
    <div class="lojas-escolha">${outras.map((l) => botaoLoja(l)).join('')}</div>
    <button class="btn contorno" id="tl-outra">Entrar com senha noutra loja</button>`, (f) => {
    $$('.loja-btn', f).forEach((b) => (b.onclick = () => {
      fecharFolha();
      if (S.tokens[b.dataset.loja]) { S.loja = b.dataset.loja; LS.set('loja', S.loja); abrirApp(); }
      else { S.loja = b.dataset.loja; renderEntrada(); }
    }));
    $('#tl-outra', f).onclick = () => { fecharFolha(); renderEntrada(); };
  });
}

/* =========================== Estrutura =========================== */
const ABAS = [['inicio', '🏠', 'Início'], ['vendas', '🛍️', 'Vendas'], ['assistente', '💬', 'Assistente'], ['stock', '📦', 'Stock'], ['mais', '☰', 'Mais']];
// Na loja de serviços (convites) o separador "Stock" passa a "Pedidos".
function abas() { return servicos() ? ABAS.map((a) => (a[0] === 'stock' ? ['stock', '💌', 'Pedidos'] : a)) : ABAS; }
function abrirApp() {
  S.painel = LS.get('painel_' + S.loja, null); S.cache = {}; S.chat = S.demo ? [] : LS.get('chat_' + S.loja, []);
  aplicarTema((S.painel && S.painel.loja.cores) || infoLoja().cores);
  renderApp(); ir((location.hash.replace('#', '') || 'inicio')); carregarPainel(true);
}
function renderApp() {
  $('#raiz').innerHTML = `
  <div class="app">
    ${S.demo ? '<div class="faixa-demo">Demonstração — dados fictícios, nada é guardado.</div>' : ''}
    <header class="topo">
      ${estiloLoja().logo ? `<img class="logo-loja" src="${esc(estiloLoja().logo)}" alt="${esc(S.loja)}">` : '<img src="icons/icon-192.png" alt="">'}
      <div class="titulo">${estiloLoja().logo ? '<span class="marca-app">PONTE DA RIQUEZA Negócios</span>' : '<b>PONTE DA RIQUEZA <span style="color:var(--topo-chip, var(--dourado-2))">Negócios</span></b>'}
        <button class="loja-chip" id="btn-loja" aria-label="Trocar de loja">🏬 ${esc(S.loja)} ▾</button></div>
      <button class="icone-btn" id="btn-ocultar" aria-label="Ocultar valores">${S.ocultar ? '🙈' : '👁️'}</button>
      <button class="icone-btn" id="btn-atualizar" aria-label="Atualizar">⟳</button>
    </header>
    <main class="conteudo" id="conteudo"></main>
    <button class="fab" id="fab" aria-label="Registar">+</button>
    <nav class="nav">${abas().map(([id, i, n]) => `<button data-aba="${id}" class="${id === 'assistente' ? 'central' : ''}"><span class="i">${i}</span>${n}</button>`).join('')}</nav>
  </div>`;
  $$('.nav button').forEach((b) => (b.onclick = () => ir(b.dataset.aba)));
  $('#fab').onclick = () => menuRegistar();
  $('#btn-loja').onclick = trocarLoja;
  $('#btn-ocultar').onclick = () => { S.ocultar = !S.ocultar; LS.set('ocultar', S.ocultar); $('#btn-ocultar').textContent = S.ocultar ? '🙈' : '👁️'; ir(S.aba); };
  $('#btn-atualizar').onclick = () => { S.cache = {}; carregarPainel(true); if (S.aba !== 'inicio') ir(S.aba); };
}
function ir(aba) {
  if (aba === 'vender') { aba = 'inicio'; setTimeout(() => modalVenda(), 50); }
  if (!abas().some((a) => a[0] === aba)) aba = 'inicio';
  S.aba = aba;
  history.replaceState(null, '', '#' + aba);
  $$('.nav button').forEach((b) => b.classList.toggle('ativo', b.dataset.aba === aba));
  $('#fab').classList.toggle('oculto', aba === 'assistente');
  const c = $('#conteudo');
  c.style.padding = aba === 'assistente' ? '0' : ''; c.style.maxWidth = aba === 'assistente' ? 'none' : '';
  ({ inicio: viewInicio, vendas: viewVendas, assistente: viewAssistente, stock: servicos() ? viewPedidos : viewStock, mais: viewMais })[aba]();
  window.scrollTo(0, 0);
}
async function carregarPainel(forcar) {
  if (S.painel && S.aba === 'inicio') viewInicio();
  if (!forcar && S.painel) return;
  try {
    const eraServ = servicos();
    S.painel = await api('painel', {}, !!S.painel); LS.set('painel_' + S.loja, S.painel);
    const l = infoLoja(); if (l.nome) { l.tipo = S.painel.loja.tipo; l.cores = S.painel.loja.cores; LS.set('lojas', S.lojas); }
    aplicarTema(S.painel.loja.cores);
    if (eraServ !== servicos()) { renderApp(); ir(S.aba); } else if (S.aba === 'inicio') viewInicio();
  }
  catch (e) { toast(e.message, true); }
}
async function obter(chave, acao, dados, forcar) {
  if (!forcar && S.cache[chave]) return S.cache[chave];
  S.cache[chave] = await api(acao, dados || {});
  return S.cache[chave];
}
function invalidar() { S.cache = {}; carregarPainel(true); }

/* =========================== Folhas (modais) =========================== */
function folha(html, depois) {
  fecharFolha();
  const f = document.createElement('div');
  f.className = 'fundo-modal';
  f.innerHTML = `<div class="folha" role="dialog" aria-modal="true"><div class="pega"></div>${html}</div>`;
  f.addEventListener('click', (e) => { if (e.target === f) fecharFolha(); });
  document.body.appendChild(f);
  if (depois) depois(f.querySelector('.folha'));
  return f.querySelector('.folha');
}
function fecharFolha() { $$('.fundo-modal').forEach((e) => e.remove()); }
function confirmar(texto, botao, perigo) {
  return new Promise((ok) => {
    folha(`<h3>${esc(texto)}</h3><div class="grupo-btn"><button class="btn contorno" id="cf-nao">Cancelar</button><button class="btn ${perigo ? 'perigo' : ''}" id="cf-sim">${esc(botao || 'Confirmar')}</button></div>`, (f) => {
      $('#cf-nao', f).onclick = () => { fecharFolha(); ok(false); };
      $('#cf-sim', f).onclick = () => { fecharFolha(); ok(true); };
    });
  });
}
function opcoesContas(sel) { return ((S.painel && S.painel.saldos.contas) || []).map((c) => `<option ${c.nome === sel ? 'selected' : ''}>${esc(c.nome)}</option>`).join(''); }
function menuRegistar() {
  if (servicos()) return menuRegistarServicos();
  folha(`<h3>Registar</h3><div class="acoes-grelha">
    <button class="principal" data-a="venda"><span>🛍️</span> Nova venda</button>
    <button data-a="compra"><span>📦</span>Compra de stock</button>
    <button data-a="despesa"><span>🔴</span>Despesa</button>
    <button data-a="levantamento"><span>🏠</span>Tirar p/ mim</button>
    <button data-a="amigo"><span>🤝</span>Deixar c/ amigo</button>
    <button data-a="fiado"><span>📥</span>Receber fiado</button>
    <button data-a="transferencia"><span>🔁</span>Transferência</button>
    <button data-a="entrada"><span>🟢</span>Meti dinheiro</button>
    <button data-a="produto"><span>➕</span>Produto novo</button>
    <button data-a="fornecedor"><span>🧾</span>Produto de fornecedor</button>
    <button data-a="sms"><span>📩</span>Colar SMS M-Pesa</button>
    <button data-a="conferir"><span>🔍</span>Conferir dinheiro</button>
  </div>`, (f) => $$('[data-a]', f).forEach((b) => (b.onclick = () => {
    const a = b.dataset.a;
    ({ venda: () => modalVenda(), compra: () => modalCompra(), despesa: () => modalMovimento('despesa'), levantamento: () => modalMovimento('levantamento'),
      entrada: () => modalMovimento('entrada'), transferencia: () => modalMovimento('transferencia'), amigo: () => modalEntregarAmigo(),
      fiado: () => irFiado(), produto: () => modalProduto(), fornecedor: () => modalProdutoFornecedor(), sms: () => modalSms(), conferir: () => irConferir() })[a]();
  })));
}
function irFiado() { fecharFolha(); S.sub.vendas = 'fiado'; ir('vendas'); }

/* =========================== Início =========================== */
function viewInicio() {
  const c = $('#conteudo');
  const p = S.painel;
  if (!p) { c.innerHTML = '<div class="vazio">A carregar…</div>'; return; }
  const m = p.mes;
  const varV = p.mesAnterior.vendas ? Math.round((m.vendas - p.mesAnterior.vendas) / p.mesAnterior.vendas * 100) : null;
  c.innerHTML = `
    <section class="saldo">
      <div class="rotulo">Dinheiro da ${esc(p.loja.nome)}</div>
      <div class="valor num">${mt(p.saldos.total, true)} <small>MT</small></div>
      <div class="mini">
        <div><span>Vendas hoje</span><b class="num">${mt(p.hoje.vendas)}</b><div class="var">${p.hoje.nVendas} venda(s)</div></div>
        <div><span>Lucro do mês</span><b class="num">${mt(m.lucro)}</b><div class="var">margem ${String(m.margem).replace('.', ',')}%</div></div>
      </div>
    </section>
    <div class="kpis">
      <div class="kpi"><span>Vendas do mês</span><b class="num">${mt(m.vendas)}</b><small>${m.nVendas} vendas${varV !== null ? ' · ' + (varV >= 0 ? '▲ ' : '▼ ') + Math.abs(varV) + '% vs mês passado' : ''}</small></div>
      <div class="kpi"><span>Despesas do mês</span><b class="num">${mt(m.despesas)}</b><small>custo produtos ${mt(m.custo)}</small></div>
      <div class="kpi rec clicavel" id="k-rec"><span>📥 Quem me deve</span><b class="num">${mt(p.aReceber)}</b><small>toca para ver</small></div>
      <div class="kpi pag clicavel" id="k-pag"><span>📤 Eu devo</span><b class="num">${mt(p.aPagar)}</b><small>fornecedores</small></div>
    </div>
    ${m.reservaAnuncios && m.reservaAnuncios.pct > 0 ? `<div class="reserva">📣 <div>Reserva p/ anúncios (${m.reservaAnuncios.pct}% do lucro bruto): <b>${mt(m.reservaAnuncios.reservado)}</b> · gasto ${mt(m.reservaAnuncios.gasto)} · sobra <b>${mt(m.reservaAnuncios.saldo)}</b></div></div>` : ''}
    ${p.alertas.length ? `<div class="secao-titulo"><h3>Avisos</h3></div>${p.alertas.slice(0, 5).map((a) => `<div class="alerta ${a.nivel}">${esc(a.texto)}</div>`).join('')}` : ''}
    <div class="secao-titulo"><h3>Contas</h3></div>
    <div class="contas">${p.saldos.contas.map((x) => `<div class="conta"><span>${esc(x.nome)}</span><b class="num ${x.saldo < 0 ? 'neg' : ''}">${mt(x.saldo)}</b></div>`).join('')}</div>
    <div class="secao-titulo"><h3>Últimos 6 meses</h3></div>
    <div class="cartao barras">${graficoMeses(p.meses)}</div>
    ${p.pedidos ? blocoPedidosInicio(p.pedidos) : `<div class="secao-titulo"><h3>Stock</h3><button id="ver-stock">Ver tudo</button></div>
    <div class="cartao">
      <div class="linha-flex"><span>Peças comigo</span><b>${p.stock.pecasComigo}</b></div>
      <div class="linha-flex"><span>Peças com amigos</span><b>${p.stock.pecasComAmigos}</b></div>
      <div class="linha-flex"><span>Valor do stock (a preço de venda)</span><b>${mt(p.stock.valorVenda)}</b></div>
      ${p.stock.baixo.length ? `<div style="margin-top:8px">${p.stock.baixo.slice(0, 6).map((s) => `<span class="etiqueta ${s.stock <= 0 ? 'verm' : 'ouro'}" style="margin:2px">${esc(s.nome)}: ${s.stock}</span>`).join('')}</div>` : ''}
    </div>`}
    ${p.amigos.length ? `<div class="secao-titulo"><h3>Stock com amigos</h3><button id="ver-amigos">Ver</button></div>
    <div class="cartao"><ul class="lista">${p.amigos.map((a) => `<li class="item"><div class="ico">🤝</div><div class="info"><b>${esc(a.amigo)}</b><small>${a.pecas} peça(s) · ${mt(a.valor)}</small></div><div class="val ${a.deve > 0 ? 'des' : ''}">${a.deve > 0 ? 'deve ' + mt(a.deve) : '—'}</div></li>`).join('')}</ul></div>` : ''}
    <div class="secao-titulo"><h3>Últimas vendas</h3><button id="ver-vendas">Ver todas</button></div>
    <div class="cartao">${listaVendas(p.ultimasVendas)}</div>
    <p style="text-align:center;color:var(--texto-2);font-size:12px">Atualizado ${esc(dataPT(p.atualizado))} ${esc(p.atualizado.slice(11, 16))}</p>`;
  $('#k-rec').onclick = irFiado; $('#k-pag').onclick = irFiado;
  if ($('#ver-stock')) $('#ver-stock').onclick = () => { S.sub.stock = 'produtos'; ir('stock'); };
  if ($('#ver-pedidos')) $('#ver-pedidos').onclick = () => { S.sub.pedidos = 'pedidos'; ir('stock'); };
  $$('[data-pedido]', c).forEach((li) => (li.onclick = () => detalhePedido(li.dataset.pedido)));
  $('#ver-vendas').onclick = () => { S.sub.vendas = 'vendas'; ir('vendas'); };
  if ($('#ver-amigos')) $('#ver-amigos').onclick = () => { S.sub.stock = 'amigos'; ir('stock'); };
  ligarVendas(c);
}
function graficoMeses(meses) {
  const max = Math.max(1, ...meses.map((x) => Math.max(x.vendas, x.lucro)));
  const C1 = cor('--verde') || '#0B3B32', C2 = cor('--dourado') || '#C9A227';
  const W = 320, H = 150, bw = 18, passo = W / meses.length;
  const barras = meses.map((x, i) => {
    const hv = Math.round(x.vendas / max * 110), hl = Math.round(Math.max(0, x.lucro) / max * 110);
    const cx = i * passo + passo / 2;
    return `<rect x="${cx - bw - 1}" y="${125 - hv}" width="${bw}" height="${hv}" rx="4" fill="${C1}"/>
      <rect x="${cx + 1}" y="${125 - hl}" width="${bw}" height="${hl}" rx="4" fill="${C2}"/>
      <text x="${cx}" y="142" font-size="11" text-anchor="middle" fill="#5B6E65">${nomeMes(x.mes)}</text>
      ${x.vendas ? `<text x="${cx}" y="${120 - hv}" font-size="9" text-anchor="middle" fill="#5B6E65">${S.ocultar ? '' : mtCurto(x.vendas)}</text>` : ''}`;
  }).join('');
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Vendas e lucro por mês">${barras}</svg><div class="leg"><span><i style="background:${C1}"></i>Vendas</span><span><i style="background:${C2}"></i>Lucro</span></div>`;
}

/* =========================== Vendas =========================== */
function listaVendas(lista) {
  if (!lista || !lista.length) return '<div class="vazio">Ainda não há vendas. Toca em <b>+</b> → Nova venda.</div>';
  return `<ul class="lista">${lista.map((v) => `<li class="item clicavel ${v.estado === 'ANULADA' ? 'apagado' : ''}" data-venda="${esc(v.numero)}">
    <div class="ico">${v.vendidoPor !== 'Eu' ? '🤝' : '🛍️'}</div>
    <div class="info"><b>${esc(v.itens.map((i) => i.qtd + '× ' + i.produto).join(', '))}</b>
      <small>${esc(v.numero)} · ${esc(dataRel(v.data))}${v.cliente ? ' · ' + esc(v.cliente) : ''}${v.vendidoPor !== 'Eu' ? ' · por ' + esc(v.vendidoPor) : ''}</small></div>
    <div class="val rec">${mt(v.total)}${v.emFalta > 0 ? `<br><span class="etiqueta verm">falta ${mt(v.emFalta)}</span>` : ''}${v.desconto > 0 ? `<br><span class="etiqueta ouro">-${mt(v.desconto)}</span>` : ''}</div></li>`).join('')}</ul>`;
}
function ligarVendas(raiz) { $$('[data-venda]', raiz).forEach((li) => (li.onclick = () => detalheVenda(li.dataset.venda))); }

async function viewVendas() {
  const c = $('#conteudo');
  const sub = S.sub.vendas;
  c.innerHTML = `<div class="segmentos">${[['vendas', 'Vendas'], ['fiado', 'Fiado'], ['clientes', 'Clientes']].map(([k, n]) => `<button data-s="${k}" class="${sub === k ? 'ativo' : ''}">${n}</button>`).join('')}</div><div id="sub" style="margin-top:12px"></div>`;
  $$('[data-s]', c).forEach((b) => (b.onclick = () => { S.sub.vendas = b.dataset.s; viewVendas(); }));
  const alvo = $('#sub');
  try {
    if (sub === 'vendas') await subVendas(alvo);
    else if (sub === 'fiado') await subFiado(alvo);
    else await subContactos(alvo);
  } catch (e) { alvo.innerHTML = `<div class="alerta alto">${esc(e.message)}</div>`; }
}
async function subVendas(alvo) {
  const f = S.filtroVendas || (S.filtroVendas = { periodo: 'mes', texto: '' });
  alvo.innerHTML = `<div class="filtros">
      <label class="campo"><select id="fv-p">${[['hoje', 'Hoje'], ['semana', '7 dias'], ['mes', 'Este mês'], ['mes_passado', 'Mês passado'], ['ano', 'Este ano'], ['tudo', 'Tudo']].map(([k, n]) => `<option value="${k}" ${f.periodo === k ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
      <button class="btn dourado" id="fv-nova">+ Nova venda</button>
      <label class="campo busca"><input id="fv-t" placeholder="Procurar cliente, produto ou nº" value="${esc(f.texto)}"></label></div>
    <div class="cartao" id="fv-res"><div class="vazio">A carregar…</div></div><div class="cartao" id="fv-lista"></div>`;
  $('#fv-nova').onclick = () => modalVenda();
  const carregar = async () => {
    const [lista, res] = await Promise.all([obter('vendas_' + f.periodo, 'vendas', { periodo: f.periodo, anuladas: true, limite: 500 }), obter('resumo_' + f.periodo, 'resumo', { periodo: f.periodo })]);
    const t = f.texto.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    const filtrada = t ? lista.filter((v) => (v.numero + ' ' + v.cliente + ' ' + v.vendidoPor + ' ' + v.itens.map((i) => i.produto).join(' ')).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').includes(t)) : lista;
    $('#fv-res').innerHTML = `<div class="linha-flex"><span>Vendas ${esc(res.rotulo)}</span><b>${mt(res.vendas)}</b></div>
      <div class="linha-flex"><span>Nº de vendas · ticket médio</span><b>${res.nVendas} · ${mt(res.ticketMedio)}</b></div>
      <div class="linha-flex"><span>Lucro bruto</span><b>${mt(res.lucroBruto)}</b></div>
      ${res.descontos ? `<div class="linha-flex"><span>Descontos dados</span><b>${mt(res.descontos)}</b></div>` : ''}`;
    $('#fv-lista').innerHTML = listaVendas(filtrada);
    ligarVendas($('#fv-lista'));
  };
  $('#fv-p').onchange = (e) => { f.periodo = e.target.value; carregar().catch((er) => toast(er.message, true)); };
  $('#fv-t').oninput = (e) => { f.texto = e.target.value; clearTimeout(S._t); S._t = setTimeout(() => carregar(), 250); };
  await carregar();
}

async function detalheVenda(numero) {
  try {
    const v = await api('venda', { numero });
    folha(`<h3>Venda ${esc(v.numero)} ${v.estado === 'ANULADA' ? '<span class="etiqueta verm">ANULADA</span>' : ''}</h3>
      <div class="detalhe"><dl>
        <dt>Data</dt><dd>${esc(dataPT(v.data))}</dd>
        ${v.cliente ? `<dt>Cliente</dt><dd>${esc(v.cliente)}${v.telefone ? ' · ' + esc(v.telefone) : ''}</dd>` : ''}
        <dt>Vendido por</dt><dd>${esc(v.vendidoPor)}</dd><dt>Conta</dt><dd>${esc(v.conta)}</dd></dl></div>
      <table class="tabela"><tr><th>Produto</th><th class="n">Qtd</th><th class="n">Preço</th><th class="n">Lucro</th></tr>
        ${v.itens.map((i) => `<tr><td>${esc(i.produto)}${i.cor ? ' ' + bolaCor(i.cor) + '<small>' + esc(i.cor) + '</small>' : ''} ${i.tipo === 'FORNECEDOR' ? `<span class="etiqueta ouro">de ${esc(i.fornecedor)}</span>` : i.tipo === 'COM AMIGO' ? '<span class="etiqueta">amigo</span>' : ''}</td><td class="n">${i.qtd}</td><td class="n">${mt(i.preco)}</td><td class="n">${mt(i.lucro)}</td></tr>`).join('')}
        ${v.desconto > 0 ? `<tr><td colspan="3">Subtotal</td><td class="n">${mt(v.subtotal)}</td></tr><tr><td colspan="3">Desconto</td><td class="n">-${mt(v.desconto)}</td></tr>` : ''}
        <tr class="total"><td colspan="3">Total</td><td class="n">${mt(v.total)}</td></tr>
        <tr><td colspan="3">Lucro desta venda</td><td class="n">${mt(v.lucro)}</td></tr>
        ${v.emFalta > 0 ? `<tr><td colspan="3"><b style="color:var(--vermelho)">Em falta</b></td><td class="n"><b style="color:var(--vermelho)">${mt(v.emFalta)}</b></td></tr>` : ''}
      </table>
      <div class="grupo-btn" style="margin-top:16px">
        <button class="btn dourado" id="dv-recibo">🧾 Recibo</button>
        ${v.estado !== 'ANULADA' ? '<button class="btn contorno" id="dv-anular" style="color:var(--vermelho)">Anular venda</button>' : ''}
      </div>`, (f) => {
      $('#dv-recibo', f).onclick = () => verRecibo(v.numero);
      if ($('#dv-anular', f)) $('#dv-anular', f).onclick = async () => {
        if (!(await confirmar('Anular a venda ' + v.numero + '? O stock volta, o dinheiro sai das contas e o fiado é cancelado.', 'Anular', true))) return;
        try { await api('anularVenda', { numero: v.numero, confirmar: true }); toast('Venda anulada.'); invalidar(); ir(S.aba); } catch (e) { toast(e.message, true); }
      };
    });
  } catch (e) { toast(e.message, true); }
}

async function verRecibo(numero) {
  try {
    const r = await api('recibo', { numero });
    const tel = String(r.telefone || '').replace(/\D/g, '');
    const telWa = tel ? (tel.length === 9 ? '258' + tel : tel) : '';
    folha(`<h3>Recibo ${esc(numero)}</h3>
      <iframe class="recibo-quadro" id="rc-frame" sandbox="allow-modals allow-same-origin" title="Recibo"></iframe>
      <div class="grupo-btn" style="margin-top:12px">
        <button class="btn" id="rc-wa">📲 WhatsApp</button>
        <button class="btn contorno" id="rc-imp">🖨️ Imprimir / PDF</button>
        ${S.demo ? '' : '<button class="btn contorno" id="rc-drive">☁️ Guardar PDF no Drive</button>'}
      </div>`, (f) => {
      $('#rc-frame', f).srcdoc = r.html;
      $('#rc-wa', f).onclick = async () => {
        if (navigator.share && !telWa) { try { await navigator.share({ text: r.texto }); return; } catch (e) { /* cancelou */ } }
        window.open('https://wa.me/' + telWa + '?text=' + encodeURIComponent(r.texto), '_blank', 'noopener');
      };
      $('#rc-imp', f).onclick = () => { try { $('#rc-frame', f).contentWindow.print(); } catch (e) { toast('Usa o menu do navegador para imprimir.', true); } };
      if ($('#rc-drive', f)) $('#rc-drive', f).onclick = async () => {
        try { const p = await api('reciboPdf', { numero }); toast('PDF guardado no Drive.'); window.open(p.url, '_blank', 'noopener'); } catch (e) { toast(e.message, true); }
      };
    });
  } catch (e) { toast(e.message, true); }
}

/* ---------- Nova venda (carrinho) ---------- */
async function modalVenda(pre) {
  let prods, forn, amigos, contactos;
  try {
    [prods, forn, amigos, contactos] = await Promise.all([obter('produtos', 'produtos'), obter('fornecedores', 'fornecedores'), obter('amigos', 'amigos'), obter('contactos', 'contactos')]);
  } catch (e) { toast(e.message, true); return; }
  const V = { itens: [], cliente: '', telefone: '', revenda: false, descTipo: 'mt', desc: '', conta: 'Carteira', pagoTudo: true, pago: '', vendidoPor: (pre && pre.vendidoPor) || '', data: hojeISO(), notas: '' };
  const sms = pre && pre.sms;
  if (sms) Object.assign(V, { cliente: sms.pessoa || '', telefone: sms.telefone || '', conta: sms.conta || 'M-Pesa', data: sms.data || hojeISO(), notas: sms.referencia ? 'SMS ' + sms.referencia : '' });
  const revendedores = contactos.filter((x) => x.tipo === 'REVENDEDOR').map((x) => x.nome.toLowerCase());
  const catalogo = () => {
    if (V.vendidoPor) {
      const a = amigos.find((x) => x.amigo === V.vendidoPor);
      return (a ? a.itens.filter((i) => i.comAmigo > 0) : []).map((i) => ({ id: i.produtoId, nome: i.produto, preco: i.preco, info: 'com ' + V.vendidoPor + ': ' + i.comAmigo, tipo: 'amigo', max: i.comAmigo, cores: ((prods.find((p) => p.id === i.produtoId) || {}).cores) || [] }));
    }
    return prods.filter((p) => p.ativo).map((p) => ({ id: p.id, nome: p.nome, preco: p.preco, revenda: p.precoRevenda, info: p.servico ? 'serviço' : 'stock ' + p.stock + (p.comAmigos ? ' (+' + p.comAmigos + ' amigos)' : ''), tipo: p.servico ? 'serv' : 'stock', max: p.servico ? Infinity : p.stock, cores: p.cores || [] }))
      .concat(forn.filter((p) => p.ativo).map((p) => ({ id: p.id, nome: p.produto, preco: p.meuPreco, info: 'de ' + p.fornecedor + ' · sem stock', tipo: 'forn', custo: p.precoFornecedor, cores: p.cores || [] })));
  };
  const precoBase = (p) => (V.revenda && p.revenda > 0 ? p.revenda : p.preco);
  const f = folha(`<h3>${V.vendidoPor ? 'Venda feita por amigo' : 'Nova venda'}</h3>
    ${sms ? `<div class="alerta medio">📩 Da SMS ${esc(sms.conta || '')}: recebeste <b>${mt(sms.valor)}</b>${sms.pessoa ? ' de ' + esc(sms.pessoa) : ''}. Junta os produtos; o total deve dar ${mt(sms.valor)}.</div>` : ''}
    <label class="campo"><span>Quem vendeu?</span><select id="nv-por"><option value="">Eu (a loja)</option>${amigos.filter((a) => a.itens.some((i) => i.comAmigo > 0)).map((a) => `<option ${a.amigo === V.vendidoPor ? 'selected' : ''}>${esc(a.amigo)}</option>`).join('')}</select></label>
    <div class="busca-linha"><input id="nv-busca" placeholder="🔍 Procurar produto…" autocomplete="off"></div>
    <div class="seletor-produtos" id="nv-lista"></div>
    <div class="carrinho" id="nv-carrinho"></div>
    <div id="nv-resto"></div>`);
  const desenharLista = () => {
    const t = $('#nv-busca', f).value.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    const l = catalogo().filter((p) => !t || p.nome.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').includes(t)).slice(0, 60);
    $('#nv-lista', f).innerHTML = l.length ? `<ul class="lista">${l.map((p, i) => `<li class="item" data-i="${i}"><div class="info"><b>${esc(p.nome)}</b><small>${esc(p.info)}</small>${coresResumo(p.cores)}</div><div class="val">${mt(precoBase(p))}</div></li>`).join('')}</ul>`
      : `<div class="vazio">${V.vendidoPor ? 'Este amigo não tem stock teu.' : 'Nenhum produto. Cria em Stock → + Produto.'}</div>`;
    $$('[data-i]', $('#nv-lista', f)).forEach((li) => (li.onclick = () => {
      const p = l[Number(li.dataset.i)];
      // Com cores: cada cor fica numa linha própria; tocar de novo junta uma linha nova para escolher outra cor.
      const ex = V.itens.find((x) => x.id === p.id && (!p.cores.length || !x.cor));
      if (ex) ex.qtd++; else V.itens.push({ id: p.id, nome: p.nome, qtd: 1, preco: precoBase(p), base: p, max: p.tipo === 'forn' ? Infinity : p.max, serv: p.tipo === 'serv', cores: p.cores, cor: p.cores.length === 1 ? p.cores[0] : '' });
      desenharCarrinho();
    }));
  };
  const totais = () => {
    const sub = V.itens.reduce((s, i) => s + i.qtd * num(i.preco), 0);
    const d = V.descTipo === 'pct' ? Math.round(sub * num(V.desc)) / 100 : num(V.desc);
    return { sub, desc: d, total: Math.max(0, sub - d) };
  };
  const desenharCarrinho = () => {
    $('#nv-carrinho', f).innerHTML = V.itens.map((i, k) => `<div class="linha-item">
      <div><b>${esc(i.nome)}</b><br><small>${i.serv ? 'serviço' : i.max !== Infinity ? 'disponível: ' + i.max : 'produto de fornecedor'}${i.qtd > i.max ? ' · <span style="color:var(--vermelho)">stock insuficiente</span>' : ''}</small></div>
      <div class="qtd"><button data-m="${k}">−</button><span>${i.qtd}</span><button data-p="${k}">+</button></div>
      <button class="remover" data-r="${k}">Remover</button>
      <input class="preco-input" inputmode="decimal" data-pr="${k}" value="${esc(String(i.preco))}" aria-label="Preço unitário">
      ${i.cores && i.cores.length ? `<div class="cores-item">${i.cor ? '' : '<small class="falta-cor">Escolhe a cor:</small>'}${i.cores.map((c) => `<button type="button" class="chip-cor ${i.cor === c ? 'ativo' : ''}" data-ck="${k}" data-cor="${esc(c)}">${bolaCor(c)}${esc(c)}</button>`).join('')}</div>` : ''}</div>`).join('');
    $$('[data-ck]', f).forEach((b) => (b.onclick = () => { const it = V.itens[b.dataset.ck]; it.cor = it.cor === b.dataset.cor ? '' : b.dataset.cor; desenharCarrinho(); }));
    $$('[data-m]', f).forEach((b) => (b.onclick = () => { const i = V.itens[b.dataset.m]; if (i.qtd > 1) i.qtd--; desenharCarrinho(); }));
    $$('[data-p]', f).forEach((b) => (b.onclick = () => { V.itens[b.dataset.p].qtd++; desenharCarrinho(); }));
    $$('[data-r]', f).forEach((b) => (b.onclick = () => { V.itens.splice(Number(b.dataset.r), 1); desenharCarrinho(); }));
    $$('[data-pr]', f).forEach((inp) => (inp.oninput = () => { V.itens[inp.dataset.pr].preco = inp.value; desenharResumo(); }));
    desenharResto();
  };
  const desenharResumo = () => {
    const t = totais();
    const r = $('#nv-resumo', f);
    if (r) r.innerHTML = `<div class="linha-flex"><span>Subtotal</span><b>${mt(t.sub)}</b></div>${t.desc ? `<div class="linha-flex"><span>Desconto</span><b>-${mt(t.desc)}</b></div>` : ''}<div class="linha-flex"><span>Total</span><span class="total num">${mt(t.total)}</span></div>`;
  };
  const desenharResto = () => {
    if (!V.itens.length) { $('#nv-resto', f).innerHTML = '<p style="color:var(--texto-2);font-size:13px;text-align:center">Toca nos produtos acima para os juntar à venda.</p>'; return; }
    $('#nv-resto', f).innerHTML = `
      <label class="campo" style="margin-top:12px"><span>Cliente (opcional; obrigatório se ficar fiado)</span>
        <input id="nv-cli" list="nv-clis" value="${esc(V.cliente)}" placeholder="Nome do cliente"><datalist id="nv-clis">${contactos.filter((x) => x.tipo === 'CLIENTE' || x.tipo === 'REVENDEDOR').map((x) => `<option value="${esc(x.nome)}">`).join('')}</datalist></label>
      <label class="campo"><span>Telefone do cliente (para enviar o recibo)</span><input id="nv-tel" inputmode="tel" value="${esc(V.telefone)}" placeholder="84 123 4567"></label>
      <label class="alternar">🔁 Preço de revenda (revendedor)<input type="checkbox" id="nv-rev" ${V.revenda ? 'checked' : ''}></label>
      <div class="linha-campos"><label class="campo"><span>Desconto</span><input id="nv-desc" inputmode="decimal" value="${esc(V.desc)}" placeholder="0"></label>
        <label class="campo"><span>em</span><select id="nv-dt"><option value="mt" ${V.descTipo === 'mt' ? 'selected' : ''}>MT</option><option value="pct" ${V.descTipo === 'pct' ? 'selected' : ''}>%</option></select></label></div>
      <div class="linha-campos"><label class="campo"><span>${V.vendidoPor ? 'Dinheiro entrou em' : 'Pago por'}</span><select id="nv-conta">${opcoesContas(V.conta)}</select></label>
        <label class="campo"><span>Data</span><input id="nv-data" type="date" value="${esc(V.data)}" max="${hojeISO()}"></label></div>
      <label class="alternar">${V.vendidoPor ? '💵 ' + esc(V.vendidoPor) + ' já me entregou o dinheiro' : '✅ O cliente pagou tudo'}<input type="checkbox" id="nv-tudo" ${V.pagoTudo ? 'checked' : ''}></label>
      <label class="campo ${V.pagoTudo ? 'oculto' : ''}" id="nv-pago-c"><span>Quanto pagou agora? (o resto fica fiado)</span><input id="nv-pago" inputmode="decimal" value="${esc(V.pago)}" placeholder="0"></label>
      <div class="resumo-venda" id="nv-resumo"></div>
      <button class="btn dourado" id="nv-ok">Registar venda</button>`;
    const sync = () => {
      V.cliente = $('#nv-cli', f).value; V.telefone = $('#nv-tel', f).value; V.desc = $('#nv-desc', f).value; V.descTipo = $('#nv-dt', f).value;
      V.conta = $('#nv-conta', f).value; V.data = $('#nv-data', f).value; V.pago = $('#nv-pago', f).value; desenharResumo();
    };
    $$('#nv-resto input, #nv-resto select', f).forEach((el) => (el.oninput = el.onchange = sync));
    $('#nv-cli', f).onchange = () => {
      sync();
      const rev = revendedores.includes(V.cliente.toLowerCase());
      const ct = contactos.find((x) => x.nome.toLowerCase() === V.cliente.toLowerCase());
      if (ct && ct.telefone && !V.telefone) { V.telefone = ct.telefone; $('#nv-tel', f).value = ct.telefone; }
      if (rev && !V.revenda) { V.revenda = true; V.itens.forEach((i) => (i.preco = precoBase(i.base))); toast('Revendedor: aplicado o preço de revenda.'); desenharCarrinho(); }
    };
    $('#nv-rev', f).onchange = (e) => { sync(); V.revenda = e.target.checked; V.itens.forEach((i) => (i.preco = precoBase(i.base))); desenharCarrinho(); };
    $('#nv-tudo', f).onchange = (e) => { V.pagoTudo = e.target.checked; $('#nv-pago-c', f).classList.toggle('oculto', V.pagoTudo); };
    $('#nv-ok', f).onclick = registar;
    desenharResumo();
  };
  const registar = async () => {
    const semCor = V.itens.find((i) => i.cores && i.cores.length && !i.cor);
    if (semCor) { toast('Escolhe a cor de ' + semCor.nome + '.', true); return; }
    const b = $('#nv-ok', f); b.disabled = true; b.textContent = 'A registar…';
    const dados = {
      itens: V.itens.map((i) => ({ produtoId: i.id, quantidade: i.qtd, preco: num(i.preco), cor: i.cor || undefined })), cliente: V.cliente.trim(), telefone: V.telefone.trim(),
      revenda: V.revenda, conta: V.conta, data: V.data, vendidoPor: V.vendidoPor || undefined, notas: V.notas || undefined,
      desconto: V.descTipo === 'mt' ? num(V.desc) : undefined, descontoPct: V.descTipo === 'pct' ? num(V.desc) : undefined,
      pago: V.pagoTudo ? undefined : num(V.pago), recebido: V.vendidoPor ? V.pagoTudo : undefined
    };
    try {
      let v;
      try { v = await api('vender', dados); }
      catch (e) { if (!e.duplicado) throw e; if (!(await confirmar(e.message + ' Registar mesmo assim?', 'Registar'))) return; v = await api('vender', Object.assign(dados, { forcar: true })); }
      invalidar();
      vendaFeita(v);
    } catch (e) { toast(e.message, true); b.disabled = false; b.textContent = 'Registar venda'; }
  };
  $('#nv-por', f).onchange = (e) => { V.vendidoPor = e.target.value; V.itens = []; V.pagoTudo = !V.vendidoPor; desenharLista(); desenharCarrinho(); };
  $('#nv-busca', f).oninput = desenharLista;
  desenharLista(); desenharCarrinho();
}
function vendaFeita(v) {
  folha(`<div style="text-align:center"><div style="font-size:46px">✅</div><h3>Venda ${esc(v.numero)} registada</h3>
    <p class="num" style="font-size:26px;font-weight:800;color:var(--verde);margin:4px 0">${mt(v.total)}</p>
    <p style="color:var(--texto-2);margin:0 0 6px">Lucro: <b>${mt(v.lucro)}</b>${v.desconto ? ' · desconto ' + mt(v.desconto) : ''}</p>
    ${v.emFalta > 0 ? `<div class="alerta medio">📥 Em falta ${mt(v.emFalta)} — ${esc(v.vendidoPor !== 'Eu' ? v.vendidoPor : v.cliente)}</div>` : ''}
    ${v.itens.filter((i) => i.tipo === 'FORNECEDOR').map((i) => `<div class="alerta medio">📤 Deves a ${esc(i.fornecedor)}: ${mt(i.qtd * i.custo)}</div>`).join('')}</div>
    <div class="grupo-btn" style="margin-top:12px"><button class="btn dourado" id="vf-rec">🧾 Recibo</button><button class="btn contorno" id="vf-nova">Outra venda</button></div>`, (f) => {
    $('#vf-rec', f).onclick = () => verRecibo(v.numero);
    $('#vf-nova', f).onclick = () => modalVenda();
  });
}

/* ---------- Fiado ---------- */
async function subFiado(alvo) {
  const lista = await obter('fiados', 'fiados');
  const grupo = (tipo) => {
    const m = {};
    lista.filter((x) => x.tipo === tipo).forEach((x) => { (m[x.pessoa] = m[x.pessoa] || []).push(x); });
    return Object.keys(m).map((k) => ({ pessoa: k, itens: m[k], total: m[k].reduce((s, x) => s + x.restante, 0) })).sort((a, b) => b.total - a.total);
  };
  const bloco = (tipo, titulo, vazio) => {
    const g = grupo(tipo);
    return `<div class="secao-titulo"><h3>${titulo}</h3><b class="num">${mt(g.reduce((s, x) => s + x.total, 0))}</b></div><div class="cartao">${g.length ? `<ul class="lista">${g.map((x) => `<li class="item clicavel" data-pessoa="${esc(x.pessoa)}" data-tipo="${tipo}">
      <div class="ico">${tipo === 'A RECEBER' ? '📥' : '📤'}</div><div class="info"><b>${esc(x.pessoa)}</b><small>${esc(x.itens.map((i) => i.descricao).join(' · ').slice(0, 90))}</small></div>
      <div class="val ${tipo === 'A RECEBER' ? 'rec' : 'des'}">${mt(x.total)}</div></li>`).join('')}</ul>` : `<div class="vazio">${vazio}</div>`}</div>`;
  };
  alvo.innerHTML = bloco('A RECEBER', 'Quem me deve', 'Ninguém te deve. 🎉') + bloco('A PAGAR', 'A quem devo', 'Não deves nada. 🎉') +
    '<button class="btn contorno" id="fi-novo" style="margin-top:6px">+ Registar dívida sem venda</button>';
  $$('[data-pessoa]', alvo).forEach((li) => (li.onclick = () => modalPagarFiado(li.dataset.pessoa, li.dataset.tipo, lista.filter((x) => x.pessoa === li.dataset.pessoa && x.tipo === li.dataset.tipo))));
  $('#fi-novo').onclick = modalNovoFiado;
}
function modalPagarFiado(pessoa, tipo, itens) {
  const total = itens.reduce((s, x) => s + x.restante, 0);
  folha(`<h3>${tipo === 'A RECEBER' ? '📥 ' + esc(pessoa) + ' deve-te' : '📤 Deves a ' + esc(pessoa)}</h3>
    <p class="num" style="font-size:24px;font-weight:800;margin:0 0 10px">${mt(total)}</p>
    <ul class="lista" style="margin-bottom:12px">${itens.map((i) => `<li class="item"><div class="info"><b>${esc(i.descricao || '—')}</b><small>desde ${esc(dataPT(i.criado))} · total ${mt(i.valor)} · pago ${mt(i.pago)}</small></div><div class="val">${mt(i.restante)}</div></li>`).join('')}</ul>
    <label class="campo"><span>Valor ${tipo === 'A RECEBER' ? 'recebido' : 'pago'} (vazio = tudo)</span><input id="pf-v" inputmode="decimal" placeholder="${esc(mt(total, true))}"></label>
    <label class="campo"><span>Conta</span><select id="pf-c">${opcoesContas('Carteira')}</select></label>
    <button class="btn dourado" id="pf-ok">${tipo === 'A RECEBER' ? 'Registar recebimento' : 'Registar pagamento'}</button>
    ${itens.length === 1 ? '<button class="btn contorno" id="pf-canc" style="margin-top:8px;color:var(--vermelho)">Perdoar / cancelar esta dívida</button>' : ''}`, (f) => {
    $('#pf-ok', f).onclick = async () => {
      try {
        const r = await api('pagarFiado', { pessoa, tipo, valor: num($('#pf-v', f).value) || undefined, conta: $('#pf-c', f).value });
        fecharFolha(); toast(r.restante > 0 ? 'Registado. Ainda em aberto: ' + mt(r.restante) : 'Tudo acertado com ' + r.pessoa + '!'); invalidar(); ir(S.aba);
      } catch (e) { toast(e.message, true); }
    };
    if ($('#pf-canc', f)) $('#pf-canc', f).onclick = async () => {
      if (!(await confirmar('Cancelar a dívida de ' + mt(total) + ' (' + pessoa + ')? Não entra nem sai dinheiro.', 'Cancelar dívida', true))) return;
      try { await api('cancelarFiado', { id: itens[0].id, confirmar: true }); toast('Cancelada.'); invalidar(); ir(S.aba); } catch (e) { toast(e.message, true); }
    };
  });
}
function modalNovoFiado() {
  folha(`<h3>Dívida sem venda</h3>
    <div class="tipos" style="grid-template-columns:1fr 1fr"><button data-t="A RECEBER" class="ativo">📥 Devem-me</button><button data-t="A PAGAR">📤 Eu devo</button></div>
    <label class="campo"><span>Pessoa</span><input id="nf-p" placeholder="Nome"></label>
    <label class="campo"><span>Valor</span><input id="nf-v" inputmode="decimal"></label>
    <label class="campo"><span>Descrição</span><input id="nf-d" placeholder="Ex.: empréstimo"></label>
    <button class="btn dourado" id="nf-ok">Registar</button>`, (f) => {
    let tipo = 'A RECEBER';
    $$('[data-t]', f).forEach((b) => (b.onclick = () => { tipo = b.dataset.t; $$('[data-t]', f).forEach((x) => x.classList.toggle('ativo', x === b)); }));
    $('#nf-ok', f).onclick = async () => {
      try { await api('registarFiado', { tipo, pessoa: $('#nf-p', f).value, valor: num($('#nf-v', f).value), descricao: $('#nf-d', f).value }); fecharFolha(); toast('Registado.'); invalidar(); ir(S.aba); }
      catch (e) { toast(e.message, true); }
    };
  });
}

/* ---------- Contactos ---------- */
async function subContactos(alvo) {
  const lista = await obter('contactos', 'contactos');
  const tipos = { CLIENTE: '👤 Cliente', REVENDEDOR: '🔁 Revendedor', FORNECEDOR: '🧾 Fornecedor', AMIGO: '🤝 Amigo' };
  alvo.innerHTML = `<button class="btn dourado" id="ct-novo" style="margin-bottom:12px">+ Novo contacto</button>
    <div class="cartao">${lista.length ? `<ul class="lista">${lista.sort((a, b) => a.nome.localeCompare(b.nome)).map((x, i) => `<li class="item clicavel" data-c="${i}"><div class="ico">${tipos[x.tipo].slice(0, 2)}</div>
    <div class="info"><b>${esc(x.nome)}</b><small>${esc(tipos[x.tipo].slice(3))}${x.telefone ? ' · ' + esc(x.telefone) : ''}</small></div><div class="seta">›</div></li>`).join('')}</ul>` : '<div class="vazio">Os clientes, fornecedores e amigos aparecem aqui automaticamente quando registas vendas.</div>'}</div>
    <p style="font-size:12px;color:var(--texto-2)">Marca como <b>Revendedor</b> quem compra para revender: na venda o preço de revenda é aplicado sozinho.</p>`;
  $('#ct-novo').onclick = () => modalContacto();
  $$('[data-c]', alvo).forEach((li) => (li.onclick = () => modalContacto(lista[Number(li.dataset.c)])));
}
function modalContacto(c) {
  folha(`<h3>${c ? esc(c.nome) : 'Novo contacto'}</h3>
    ${c ? '' : '<label class="campo"><span>Nome</span><input id="ct-n"></label>'}
    <label class="campo"><span>Tipo</span><select id="ct-t">${['CLIENTE', 'REVENDEDOR', 'FORNECEDOR', 'AMIGO'].map((t) => `<option ${c && c.tipo === t ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
    <label class="campo"><span>Telefone</span><input id="ct-tel" inputmode="tel" value="${esc(c ? c.telefone : '')}"></label>
    <label class="campo"><span>Notas</span><input id="ct-no" value="${esc(c ? c.notas : '')}"></label>
    <button class="btn dourado" id="ct-ok">Guardar</button>`, (f) => {
    $('#ct-ok', f).onclick = async () => {
      try { await api('guardarContacto', { id: c ? c.id : undefined, nome: c ? c.nome : $('#ct-n', f).value, tipo: $('#ct-t', f).value, telefone: $('#ct-tel', f).value, notas: $('#ct-no', f).value }); fecharFolha(); toast('Guardado.'); S.cache = {}; ir(S.aba); }
      catch (e) { toast(e.message, true); }
    };
  });
}

/* =========================== Stock =========================== */
async function viewStock() {
  const c = $('#conteudo');
  const sub = S.sub.stock;
  c.innerHTML = `<div class="segmentos">${[['produtos', 'Meus produtos'], ['fornecedores', 'Fornecedores'], ['amigos', 'Com amigos'], ['compras', 'Compras']].map(([k, n]) => `<button data-s="${k}" class="${sub === k ? 'ativo' : ''}">${n}</button>`).join('')}</div><div id="sub" style="margin-top:12px"></div>`;
  $$('[data-s]', c).forEach((b) => (b.onclick = () => { S.sub.stock = b.dataset.s; viewStock(); }));
  const alvo = $('#sub');
  try {
    if (sub === 'produtos') await subProdutos(alvo);
    else if (sub === 'fornecedores') await subFornecedores(alvo);
    else if (sub === 'amigos') await subAmigos(alvo);
    else await subCompras(alvo);
  } catch (e) { alvo.innerHTML = `<div class="alerta alto">${esc(e.message)}</div>`; }
}
async function subProdutos(alvo) {
  const lista = await obter('produtos', 'produtos');
  const f = S.filtroProd || (S.filtroProd = { texto: '', cat: '' });
  const cats = Array.from(new Set(lista.map((p) => p.categoria).filter(Boolean))).sort();
  alvo.innerHTML = `<div class="busca-linha"><input id="sp-t" placeholder="🔍 Procurar produto" value="${esc(f.texto)}"><button class="btn dourado" id="sp-novo">+ Produto</button></div>
    <div class="segmentos" style="margin-bottom:10px">${[''].concat(cats).map((k) => `<button data-cat="${esc(k)}" class="${f.cat === k ? 'ativo' : ''}">${esc(k || 'Todos')}</button>`).join('')}</div>
    <div class="cartao" id="sp-lista"></div>`;
  const desenhar = () => {
    const t = f.texto.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    const l = lista.filter((p) => (!f.cat || p.categoria === f.cat) && (!t || (p.nome + ' ' + p.apelidos).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').includes(t)))
      .sort((a, b) => (a.ativo === b.ativo ? a.nome.localeCompare(b.nome) : a.ativo ? -1 : 1));
    $('#sp-lista').innerHTML = l.length ? `<ul class="lista">${l.map((p) => `<li class="item clicavel ${p.ativo ? '' : 'apagado'}" data-p="${esc(p.id)}">
      <div class="stock-num ${p.stock <= 0 ? 'zero' : p.stock <= p.minimo ? 'baixo' : ''}">${p.stock}<small>comigo</small></div>
      <div class="info"><b>${esc(p.nome)}</b><small>${mt(p.preco)}${p.precoRevenda ? ' · rev. ' + mt(p.precoRevenda) : ''} · lucro ${mt(p.preco - p.custo)}${p.comAmigos ? ' · 🤝 ' + p.comAmigos + ' c/ amigos' : ''}</small>${coresResumo(p.cores)}</div><div class="seta">›</div></li>`).join('')}</ul>`
      : '<div class="vazio">Nenhum produto.</div>';
    $$('[data-p]', $('#sp-lista')).forEach((li) => (li.onclick = () => modalProduto(lista.find((p) => p.id === li.dataset.p))));
  };
  $('#sp-t').oninput = (e) => { f.texto = e.target.value; desenhar(); };
  $$('[data-cat]', alvo).forEach((b) => (b.onclick = () => { f.cat = b.dataset.cat; subProdutos(alvo); }));
  $('#sp-novo').onclick = () => modalProduto();
  desenhar();
}
/* ---------- Cores dos produtos ---------- */
const CORES_RAPIDAS = { Rosa: '#F4A6C0', Azul: '#7FB3E6', Verde: '#8CCB9B', Amarelo: '#F7D774', Branco: '#FFFFFF', Preto: '#2B2B2B', Cinza: '#A9A9A9',
  Bege: '#E8D8BE', Vermelho: '#E05555', Lilás: '#C3A6E0', Castanho: '#8B5E3C', Laranja: '#F4A259' };
function semAc(t) { return String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
function hexCor(nome) { const k = Object.keys(CORES_RAPIDAS).find((c) => semAc(c) === semAc(nome).replace(/a$/, 'o') || semAc(c) === semAc(nome)); return k ? CORES_RAPIDAS[k] : '#D9D4CC'; }
function bolaCor(nome) { return `<i class="bola-cor" style="background:${hexCor(nome)}" title="${esc(nome)}"></i>`; }
function listaCores(t) { const out = []; String(t || '').split(/[,;\/\n]+/).map((x) => x.trim()).filter(Boolean).forEach((c) => { c = c.charAt(0).toUpperCase() + c.slice(1).toLowerCase(); if (!out.some((o) => semAc(o) === semAc(c))) out.push(c); }); return out.slice(0, 12); }
function coresResumo(cores) { return cores && cores.length ? `<span class="cores-linha">${cores.map(bolaCor).join('')} ${esc(cores.join(', '))}</span>` : ''; }
/** Campo "Cores disponíveis": texto livre + botões rápidos que juntam/tiram a cor. */
function campoCores(id, cores) {
  return `<div class="campo"><span>Cores disponíveis (opcional) — toca para juntar, ou escreve</span>
    <input id="${id}" value="${esc((cores || []).join(', '))}" placeholder="ex.: Rosa, Azul, Verde">
    <div class="cores-rapidas" data-cores-de="${id}">${Object.keys(CORES_RAPIDAS).map((c) => `<button type="button" class="chip-cor" data-cor="${esc(c)}">${bolaCor(c)}${esc(c)}</button>`).join('')}</div></div>`;
}
function ligarCampoCores(f, id) {
  const inp = $('#' + id, f);
  const marcar = () => { const l = listaCores(inp.value).map(semAc); $$('[data-cores-de="' + id + '"] .chip-cor', f).forEach((b) => b.classList.toggle('ativo', l.includes(semAc(b.dataset.cor)))); };
  $$('[data-cores-de="' + id + '"] .chip-cor', f).forEach((b) => (b.onclick = () => {
    const l = listaCores(inp.value); const i = l.findIndex((c) => semAc(c) === semAc(b.dataset.cor));
    if (i >= 0) l.splice(i, 1); else l.push(b.dataset.cor);
    inp.value = l.join(', '); marcar();
  }));
  inp.oninput = marcar; marcar();
}
function modalProduto(p) {
  const cats = ['Alimentação', 'Passeio', 'Descanso', 'Higiene e banho', 'Amamentação', 'Acessórios', 'Roupa', 'Brinquedos', 'Outro'];
  folha(`<h3>${p ? esc(p.nome) : 'Produto novo (meu stock)'}</h3>
    ${p ? `<div class="kpis" style="margin:0 0 14px"><div class="kpi"><span>Comigo</span><b>${p.stock}</b></div><div class="kpi"><span>Com amigos</span><b>${p.comAmigos}</b></div></div>` : ''}
    <label class="campo"><span>Nome</span><input id="pr-n" value="${esc(p ? p.nome : '')}"></label>
    <label class="campo"><span>Outros nomes (para o assistente perceber) — separados por vírgula</span><input id="pr-a" value="${esc(p ? p.apelidos : '')}" placeholder="ex.: mantinha, manta"></label>
    <label class="campo"><span>Categoria</span><input id="pr-c" list="pr-cats" value="${esc(p ? p.categoria : '')}"><datalist id="pr-cats">${cats.map((c) => `<option value="${esc(c)}">`).join('')}</datalist></label>
    ${campoCores('pr-cores', p ? p.cores : [])}
    <div class="linha-campos"><label class="campo"><span>Custo (compra)</span><input id="pr-cu" inputmode="decimal" value="${p ? p.custo : ''}"></label>
      <label class="campo"><span>Preço de venda</span><input id="pr-pv" inputmode="decimal" value="${p ? p.preco : ''}"></label></div>
    <div class="linha-campos"><label class="campo"><span>Preço de revenda</span><input id="pr-pr" inputmode="decimal" value="${p && p.precoRevenda ? p.precoRevenda : ''}" placeholder="opcional"></label>
      <label class="campo"><span>Stock mínimo (aviso)</span><input id="pr-mi" inputmode="numeric" value="${p ? p.minimo : 2}"></label></div>
    ${p ? `<label class="campo"><span>Acertar stock comigo (contagem real)</span><input id="pr-st" inputmode="numeric" placeholder="${p.stock}"></label>` : '<label class="campo"><span>Stock inicial</span><input id="pr-st" inputmode="numeric" value="0"></label>'}
    <div class="resumo-venda" id="pr-luc"></div>
    <button class="btn dourado" id="pr-ok">Guardar</button>
    ${p ? `<div class="mini-acoes"><button class="btn contorno pequeno" id="pr-amigo">🤝 Deixar com amigo</button><button class="btn contorno pequeno" id="pr-comp">📦 Registar compra</button>
      <button class="btn contorno pequeno" id="pr-at">${p.ativo ? 'Desativar' : 'Reativar'}</button></div>` : ''}`, (f) => {
    const luc = () => { const cu = num($('#pr-cu', f).value), pv = num($('#pr-pv', f).value), pr = num($('#pr-pr', f).value);
      $('#pr-luc', f).innerHTML = `<div class="linha-flex"><span>Lucro por unidade</span><b>${mt(pv - cu)}${pv ? ' (' + Math.round((pv - cu) / pv * 100) + '%)' : ''}</b></div>${pr ? `<div class="linha-flex"><span>Lucro na revenda</span><b>${mt(pr - cu)}</b></div>` : ''}`; };
    ['#pr-cu', '#pr-pv', '#pr-pr'].forEach((s) => ($(s, f).oninput = luc)); luc();
    ligarCampoCores(f, 'pr-cores');
    $('#pr-ok', f).onclick = async () => {
      const d = { nome: $('#pr-n', f).value, apelidos: $('#pr-a', f).value, categoria: $('#pr-c', f).value, custo: num($('#pr-cu', f).value), preco: num($('#pr-pv', f).value), precoRevenda: num($('#pr-pr', f).value), minimo: num($('#pr-mi', f).value), cores: $('#pr-cores', f).value };
      const st = $('#pr-st', f).value.trim();
      try {
        if (p) { if (st !== '') { d.stock = num(st); d.motivo = 'Contagem pela app'; } await api('atualizarProduto', Object.assign({ id: p.id }, d)); }
        else await api('criarProduto', Object.assign(d, { stock: num(st) }));
        fecharFolha(); toast('Produto guardado.'); invalidar(); if (S.aba === 'stock') viewStock();
      } catch (e) { toast(e.message, true); }
    };
    if (p) {
      $('#pr-amigo', f).onclick = () => modalEntregarAmigo(p);
      $('#pr-comp', f).onclick = () => modalCompra(p);
      $('#pr-at', f).onclick = async () => { try { await api('atualizarProduto', { id: p.id, ativo: !p.ativo }); fecharFolha(); invalidar(); viewStock(); } catch (e) { toast(e.message, true); } };
    }
  });
}
async function subFornecedores(alvo) {
  const lista = await obter('fornecedores', 'fornecedores');
  const porForn = {};
  lista.forEach((p) => (porForn[p.fornecedor] = porForn[p.fornecedor] || []).push(p));
  alvo.innerHTML = `<div class="alerta medio" style="margin-bottom:10px">🧾 Produtos de amigos/fornecedores que vendes <b>sem ter stock</b>. Quando vendes, o sistema anota quanto deves ao fornecedor.</div>
    <button class="btn dourado" id="sf-novo" style="margin-bottom:12px">+ Produto de fornecedor</button>
    ${porForn['A definir'] ? `<div class="alerta medio" style="margin-bottom:10px">✏️ Há ${porForn['A definir'].length} produtos com fornecedor <b>"A definir"</b>. Toca num produto para pôr o nome do fornecedor certo.</div>` : ''}
    ${Object.keys(porForn).sort((a, b) => (a === 'A definir') - (b === 'A definir') || a.localeCompare(b)).map((f) => `<div class="secao-titulo"><h3>${esc(f)}</h3></div><div class="cartao"><table class="tabela"><tr><th>Produto</th><th class="n">Dele</th><th class="n">Meu</th><th class="n">Lucro</th></tr>
      ${porForn[f].map((p) => `<tr class="clicavel ${p.ativo ? '' : 'apagado'}" data-f="${esc(p.id)}"><td>${esc(p.produto)}${p.cores && p.cores.length ? '<br>' + coresResumo(p.cores) : ''}</td><td class="n">${mt(p.precoFornecedor)}</td><td class="n">${mt(p.meuPreco)}</td><td class="n"><b>${mt(p.lucro)}</b><br><small>${String(p.margem).replace('.', ',')}%</small></td></tr>`).join('')}</table></div>`).join('') || '<div class="cartao vazio">Ainda não tens produtos de fornecedores.</div>'}`;
  $('#sf-novo').onclick = () => modalProdutoFornecedor();
  $$('[data-f]', alvo).forEach((tr) => (tr.onclick = () => modalProdutoFornecedor(lista.find((p) => p.id === tr.dataset.f))));
}
function modalProdutoFornecedor(p) {
  folha(`<h3>${p ? esc(p.produto) : 'Produto de fornecedor'}</h3>
    <label class="campo"><span>Fornecedor (amigo / loja onde compras)</span><input id="pf-f" placeholder="Nome" value="${esc(p && p.fornecedor !== 'A definir' ? p.fornecedor : '')}"></label>
    <label class="campo"><span>Telefone do fornecedor</span><input id="pf-tel" inputmode="tel" value="${esc(p ? p.telefone : '')}"></label>
    ${p ? '' : '<label class="campo"><span>Produto</span><input id="pf-p"></label>'}
    <label class="campo"><span>Outros nomes (opcional)</span><input id="pf-a" value="${esc(p ? p.apelidos : '')}"></label>
    <div class="linha-campos"><label class="campo"><span>Preço do fornecedor</span><input id="pf-pf" inputmode="decimal" value="${p ? p.precoFornecedor : ''}"></label>
      <label class="campo"><span>O meu preço</span><input id="pf-mp" inputmode="decimal" value="${p ? p.meuPreco : ''}"></label></div>
    ${campoCores('pf-cores', p ? p.cores : [])}
    <div class="resumo-venda" id="pf-l"></div>
    <button class="btn dourado" id="pf-ok">Guardar</button>
    ${p ? `<button class="btn contorno" id="pf-at" style="margin-top:8px">${p.ativo ? 'Desativar' : 'Reativar'}</button>` : ''}`, (f) => {
    const l = () => { const a = num($('#pf-pf', f).value), b = num($('#pf-mp', f).value); $('#pf-l', f).innerHTML = `<div class="linha-flex"><span>O meu lucro por unidade</span><b>${mt(b - a)}${b ? ' (' + Math.round((b - a) / b * 100) + '%)' : ''}</b></div>`; };
    $('#pf-pf', f).oninput = l; $('#pf-mp', f).oninput = l; l();
    ligarCampoCores(f, 'pf-cores');
    $('#pf-ok', f).onclick = async () => {
      try {
        const forn = $('#pf-f', f).value.trim();
        if (p && !forn && p.fornecedor !== 'A definir') throw new Error('Indica o fornecedor.');
        await api('guardarProdutoFornecedor', p ? Object.assign({ id: p.id, apelidos: $('#pf-a', f).value, precoFornecedor: num($('#pf-pf', f).value), meuPreco: num($('#pf-mp', f).value), cores: $('#pf-cores', f).value, telefone: $('#pf-tel', f).value }, forn ? { fornecedor: forn } : {})
          : { fornecedor: forn, telefone: $('#pf-tel', f).value, produto: $('#pf-p', f).value, apelidos: $('#pf-a', f).value, precoFornecedor: num($('#pf-pf', f).value), meuPreco: num($('#pf-mp', f).value), cores: $('#pf-cores', f).value });
        fecharFolha(); toast('Guardado.'); S.cache = {}; if (S.aba === 'stock') viewStock();
      } catch (e) { toast(e.message, true); }
    };
    if (p) $('#pf-at', f).onclick = async () => { try { await api('guardarProdutoFornecedor', { id: p.id, precoFornecedor: p.precoFornecedor, meuPreco: p.meuPreco, ativo: !p.ativo }); fecharFolha(); S.cache = {}; viewStock(); } catch (e) { toast(e.message, true); } };
  });
}
async function subAmigos(alvo) {
  const lista = await obter('amigos', 'amigos');
  alvo.innerHTML = `<div class="alerta medio" style="margin-bottom:10px">🤝 Stock teu que deixaste com amigos para venderem. Aqui vês onde está cada peça.</div>
    <button class="btn dourado" id="sa-novo" style="margin-bottom:12px">+ Deixar stock com amigo</button>
    ${lista.map((a) => `<div class="cartao amigo-cartao"><div class="cab"><div><b>${esc(a.amigo)}</b><br><small style="color:var(--texto-2)">${a.pecas} peça(s) · ${mt(a.valor)}${a.telefone ? ' · ' + esc(a.telefone) : ''}</small></div>${a.deve > 0 ? `<span class="etiqueta verm">deve ${mt(a.deve)}</span>` : '<span class="etiqueta">sem dívida</span>'}</div>
      <table class="tabela" style="margin-top:8px"><tr><th>Produto</th><th class="n">Entreg.</th><th class="n">Vend.</th><th class="n">Devol.</th><th class="n">Com ele</th></tr>
      ${a.itens.map((i) => `<tr><td>${esc(i.produto)}</td><td class="n">${i.entregue}</td><td class="n">${i.vendido}</td><td class="n">${i.devolvido}</td><td class="n"><b>${i.comAmigo}</b></td></tr>`).join('')}</table>
      <div class="mini-acoes"><button class="btn pequeno" data-vend="${esc(a.amigo)}">🛍️ Vendeu</button><button class="btn contorno pequeno" data-dev="${esc(a.amigo)}">↩️ Devolveu</button>
        ${a.deve > 0 ? `<button class="btn contorno pequeno" data-pag="${esc(a.amigo)}">💵 Entregou dinheiro</button>` : ''}<button class="btn contorno pequeno" data-ent="${esc(a.amigo)}">➕ Deixar mais</button></div></div>`).join('') || '<div class="cartao vazio">Ainda não deixaste stock com amigos.</div>'}`;
  $('#sa-novo').onclick = () => modalEntregarAmigo();
  $$('[data-vend]', alvo).forEach((b) => (b.onclick = () => modalVenda({ vendidoPor: b.dataset.vend })));
  $$('[data-dev]', alvo).forEach((b) => (b.onclick = () => modalDevolucao(lista.find((a) => a.amigo === b.dataset.dev))));
  $$('[data-ent]', alvo).forEach((b) => (b.onclick = () => modalEntregarAmigo(null, b.dataset.ent)));
  $$('[data-pag]', alvo).forEach((b) => (b.onclick = async () => { const fi = await obter('fiados', 'fiados', {}, true); modalPagarFiado(b.dataset.pag, 'A RECEBER', fi.filter((x) => x.pessoa === b.dataset.pag && x.tipo === 'A RECEBER')); }));
}
async function modalEntregarAmigo(prod, amigo) {
  let prods, amigos;
  try { [prods, amigos] = await Promise.all([obter('produtos', 'produtos'), obter('amigos', 'amigos')]); } catch (e) { toast(e.message, true); return; }
  folha(`<h3>🤝 Deixar stock com amigo</h3>
    <label class="campo"><span>Amigo</span><input id="ea-a" list="ea-as" value="${esc(amigo || '')}" placeholder="Nome"><datalist id="ea-as">${amigos.map((a) => `<option value="${esc(a.amigo)}">`).join('')}</datalist></label>
    <label class="campo"><span>Telefone (opcional)</span><input id="ea-t" inputmode="tel"></label>
    <label class="campo"><span>Produto</span><select id="ea-p">${prods.filter((p) => p.ativo && p.stock > 0).map((p) => `<option value="${esc(p.id)}" ${prod && prod.id === p.id ? 'selected' : ''}>${esc(p.nome)} (tens ${p.stock})</option>`).join('')}</select></label>
    <div class="linha-campos"><label class="campo"><span>Quantidade</span><input id="ea-q" inputmode="numeric" value="1"></label>
      <label class="campo"><span>Preço combinado (opcional)</span><input id="ea-pr" inputmode="decimal" placeholder="preço normal"></label></div>
    <button class="btn dourado" id="ea-ok">Registar entrega</button>`, (f) => {
    $('#ea-ok', f).onclick = async () => {
      try {
        const r = await api('entregarAmigo', { amigo: $('#ea-a', f).value, telefone: $('#ea-t', f).value, produtoId: $('#ea-p', f).value, quantidade: num($('#ea-q', f).value), preco: num($('#ea-pr', f).value) || undefined });
        fecharFolha(); toast(r.amigo + ' tem agora ' + r.comAmigo + ' ' + r.produto + '.'); invalidar(); if (S.aba === 'stock') viewStock();
      } catch (e) { toast(e.message, true); }
    };
  });
}
function modalDevolucao(a) {
  const itens = a.itens.filter((i) => i.comAmigo > 0);
  folha(`<h3>↩️ ${esc(a.amigo)} devolveu</h3>
    <label class="campo"><span>Produto</span><select id="dv-p">${itens.map((i) => `<option value="${esc(i.produtoId)}">${esc(i.produto)} (com ele: ${i.comAmigo})</option>`).join('')}</select></label>
    <label class="campo"><span>Quantidade</span><input id="dv-q" inputmode="numeric" value="1"></label>
    <button class="btn dourado" id="dv-ok">Registar devolução</button>`, (f) => {
    $('#dv-ok', f).onclick = async () => {
      try { await api('devolucaoAmigo', { amigo: a.amigo, produtoId: $('#dv-p', f).value, quantidade: num($('#dv-q', f).value) }); fecharFolha(); toast('Devolução registada: voltou para o teu stock.'); invalidar(); viewStock(); }
      catch (e) { toast(e.message, true); }
    };
  });
}
async function subCompras(alvo) {
  const lista = await obter('compras', 'compras', { limite: 100 });
  alvo.innerHTML = `<button class="btn dourado" id="sc-nova" style="margin-bottom:12px">+ Registar compra de stock</button>
    <div class="cartao">${lista.length ? `<ul class="lista">${lista.map((c) => `<li class="item"><div class="ico">📦</div><div class="info"><b>${esc(c.itens.map((i) => i.qtd + '× ' + i.produto).join(', '))}</b>
      <small>${esc(c.numero)} · ${esc(dataRel(c.data))}${c.fornecedor ? ' · ' + esc(c.fornecedor) : ''}</small></div><div class="val des">${mt(c.total)}${c.emFalta > 0 ? `<br><span class="etiqueta verm">deves ${mt(c.emFalta)}</span>` : ''}</div></li>`).join('')}</ul>` : '<div class="vazio">Sem compras registadas.</div>'}</div>`;
  $('#sc-nova').onclick = () => modalCompra();
}
async function modalCompra(prod) {
  let prods, contactos;
  try { [prods, contactos] = await Promise.all([obter('produtos', 'produtos'), obter('contactos', 'contactos')]); } catch (e) { toast(e.message, true); return; }
  const itens = [{ produto: prod ? prod.nome : '', quantidade: 1, custo: prod ? prod.custo : '', preco: '' }];
  const f = folha(`<h3>📦 Compra de stock</h3>
    <label class="campo"><span>Fornecedor</span><input id="cp-f" list="cp-fs" placeholder="Nome (opcional)"><datalist id="cp-fs">${contactos.filter((x) => x.tipo === 'FORNECEDOR').map((x) => `<option value="${esc(x.nome)}">`).join('')}</datalist></label>
    <datalist id="cp-ps">${prods.map((p) => `<option value="${esc(p.nome)}">`).join('')}</datalist>
    <div id="cp-itens"></div><button class="btn contorno pequeno" id="cp-mais" style="margin:4px 0 12px">+ Outro produto</button>
    <div class="linha-campos"><label class="campo"><span>Pago por</span><select id="cp-c">${opcoesContas('M-Pesa')}</select></label>
      <label class="campo"><span>Data</span><input id="cp-d" type="date" value="${hojeISO()}" max="${hojeISO()}"></label></div>
    <label class="alternar">✅ Paguei tudo<input type="checkbox" id="cp-tudo" checked></label>
    <label class="campo oculto" id="cp-pc"><span>Quanto paguei agora? (o resto fico a dever)</span><input id="cp-p" inputmode="decimal" value="0"></label>
    <div class="resumo-venda" id="cp-tot"></div>
    <button class="btn dourado" id="cp-ok">Registar compra</button>`);
  const desenhar = () => {
    $('#cp-itens', f).innerHTML = itens.map((i, k) => `<div class="cartao" style="padding:12px;box-shadow:none;border:1.5px solid var(--linha)">
      <label class="campo"><span>Produto (novo ou existente)</span><input data-k="${k}" data-c="produto" list="cp-ps" value="${esc(i.produto)}"></label>
      <div class="linha-campos"><label class="campo"><span>Quantidade</span><input data-k="${k}" data-c="quantidade" inputmode="numeric" value="${esc(i.quantidade)}"></label>
        <label class="campo"><span>Custo por unidade</span><input data-k="${k}" data-c="custo" inputmode="decimal" value="${esc(i.custo)}"></label></div>
      ${prods.some((p) => p.nome.toLowerCase() === String(i.produto).toLowerCase()) || !i.produto ? '' : `<label class="campo"><span>Produto novo: preço de venda</span><input data-k="${k}" data-c="preco" inputmode="decimal" value="${esc(i.preco)}"></label>`}
    </div>`).join('');
    $$('[data-k]', f).forEach((inp) => (inp.oninput = () => {
      itens[inp.dataset.k][inp.dataset.c] = inp.value;
      if (inp.dataset.c === 'produto') { const p = prods.find((x) => x.nome.toLowerCase() === inp.value.toLowerCase()); if (p && !itens[inp.dataset.k].custo) itens[inp.dataset.k].custo = p.custo; }
      tot();
    }));
    $$('[data-c=produto]', f).forEach((inp) => (inp.onchange = desenhar));
    tot();
  };
  const tot = () => { const t = itens.reduce((s, i) => s + num(i.quantidade) * num(i.custo), 0); $('#cp-tot', f).innerHTML = `<div class="linha-flex"><span>Total da compra</span><span class="total num">${mt(t)}</span></div>`; };
  $('#cp-mais', f).onclick = () => { itens.push({ produto: '', quantidade: 1, custo: '', preco: '' }); desenhar(); };
  $('#cp-tudo', f).onchange = (e) => $('#cp-pc', f).classList.toggle('oculto', e.target.checked);
  $('#cp-ok', f).onclick = async () => {
    try {
      const c = await api('comprar', { fornecedor: $('#cp-f', f).value, itens: itens.filter((i) => i.produto).map((i) => ({ produto: i.produto, quantidade: num(i.quantidade), custo: num(i.custo), preco: num(i.preco) })),
        conta: $('#cp-c', f).value, data: $('#cp-d', f).value, pago: $('#cp-tudo', f).checked ? undefined : num($('#cp-p', f).value) });
      fecharFolha(); toast('Compra ' + c.numero + ' registada. ' + (c.avisos[0] || '')); invalidar(); if (S.aba === 'stock') viewStock();
    } catch (e) { toast(e.message, true); }
  };
  desenhar();
}

/* =========================== Pedidos (loja de serviços: convites) =========================== */
const FASES = [['PEDIDO', '📝', 'Pedido', 'cinza'], ['EM PRODUÇÃO', '🎨', 'Em produção', 'ouro'], ['PARA APROVAÇÃO', '👀', 'Para aprovação', 'ouro'], ['ENTREGUE', '✅', 'Entregue', ''], ['CANCELADO', '✖️', 'Cancelado', 'verm']];
const EVENTOS = ['Casamento', 'Noivado', 'Lobolo', 'Kitchen party', 'Aniversário', 'Batizado', 'Chá de bebé', 'Graduação', 'Corporativo', 'Funeral / homenagem', 'Outro'];
function fase(e) { return FASES.find((f) => f[0] === e) || FASES[0]; }
function etiquetaFase(e) { const f = fase(e); return `<span class="etiqueta ${f[3]}">${f[1]} ${esc(f[2])}</span>`; }
function diasAte(iso) { if (!iso) return null; return Math.round((new Date(iso + 'T12:00:00') - new Date(hojeISO() + 'T12:00:00')) / 86400000); }
function quando(iso) { const d = diasAte(iso); if (d === null) return 'sem data'; if (d === 0) return 'hoje'; if (d === 1) return 'amanhã'; if (d < 0) return 'há ' + -d + ' dias'; return 'daqui a ' + d + ' dias'; }
function listaPedidos(lista) {
  if (!lista.length) return '<div class="vazio">Sem pedidos. Toca em <b>+</b> → Novo pedido.</div>';
  return `<ul class="lista">${lista.map((p) => `<li class="item clicavel" data-pedido="${esc(p.numero)}"><div class="ico">💌</div>
    <div class="info"><b>${esc(p.cliente)} · ${esc(p.evento || p.servico)}</b><small>${esc(p.servico)} · evento ${esc(p.dataEvento ? dataPT(p.dataEvento) + ' (' + quando(p.dataEvento) + ')' : 'sem data')}</small><div style="margin-top:4px">${etiquetaFase(p.estado)}</div></div>
    <div class="val rec">${mt(p.total)}${p.emFalta > 0 ? `<br><span class="etiqueta verm">falta ${mt(p.emFalta)}</span>` : ''}</div></li>`).join('')}</ul>`;
}
function blocoPedidosInicio(r) {
  return `<div class="secao-titulo"><h3>Pedidos de convites</h3><button id="ver-pedidos">Ver todos</button></div>
    <div class="kpis" style="margin-top:0">${FASES.slice(0, 3).map((f) => `<div class="kpi"><span>${f[1]} ${f[2]}</span><b>${r.porFase[f[0]] || 0}</b></div>`).join('')}
      <div class="kpi rec"><span>📥 Por receber</span><b class="num">${mt(r.porReceber)}</b></div></div>
    <div class="secao-titulo"><h3>Próximos eventos</h3></div><div class="cartao">${listaPedidos(r.proximos)}</div>`;
}
function menuRegistarServicos() {
  folha(`<h3>Registar</h3><div class="acoes-grelha">
    <button class="principal" data-a="pedido"><span>💌</span> Novo pedido</button>
    <button data-a="venda"><span>🛍️</span>Venda rápida</button>
    <button data-a="fiado"><span>📥</span>Receber pagamento</button>
    <button data-a="despesa"><span>🔴</span>Despesa</button>
    <button data-a="levantamento"><span>🏠</span>Tirar p/ mim</button>
    <button data-a="transferencia"><span>🔁</span>Transferência</button>
    <button data-a="entrada"><span>🟢</span>Meti dinheiro</button>
    <button data-a="servico"><span>➕</span>Serviço novo</button>
    <button data-a="sms"><span>📩</span>Colar SMS M-Pesa</button>
    <button data-a="conferir"><span>🔍</span>Conferir dinheiro</button>
  </div>`, (f) => $$('[data-a]', f).forEach((b) => (b.onclick = () => {
    ({ pedido: () => modalPedido(), venda: () => modalVenda(), despesa: () => modalMovimento('despesa'), levantamento: () => modalMovimento('levantamento'),
      entrada: () => modalMovimento('entrada'), transferencia: () => modalMovimento('transferencia'), fiado: () => irFiado(), servico: () => modalServico(), sms: () => modalSms(), conferir: () => irConferir() })[b.dataset.a]();
  })));
}
async function viewPedidos() {
  const c = $('#conteudo');
  const sub = S.sub.pedidos;
  c.innerHTML = `<div class="segmentos">${[['pedidos', 'Em curso'], ['todos', 'Todos'], ['servicos', 'Serviços e preços']].map(([k, n]) => `<button data-s="${k}" class="${sub === k ? 'ativo' : ''}">${n}</button>`).join('')}</div><div id="sub" style="margin-top:12px"></div>`;
  $$('[data-s]', c).forEach((b) => (b.onclick = () => { S.sub.pedidos = b.dataset.s; viewPedidos(); }));
  const alvo = $('#sub');
  try {
    if (sub === 'servicos') return await subServicos(alvo);
    const lista = await obter('pedidos_' + sub, 'pedidos', { todos: sub === 'todos' });
    alvo.innerHTML = `<button class="btn dourado" id="pd-novo" style="margin-bottom:12px">+ Novo pedido</button><div class="cartao">${listaPedidos(lista)}</div>
      <p style="font-size:12px;color:var(--texto-2)">Cada pedido é também uma venda: o sinal entra no dinheiro e o resto fica em "Quem me deve" até o cliente pagar.</p>`;
    $('#pd-novo').onclick = () => modalPedido();
    $$('[data-pedido]', alvo).forEach((li) => (li.onclick = () => detalhePedido(li.dataset.pedido)));
  } catch (e) { alvo.innerHTML = `<div class="alerta alto">${esc(e.message)}</div>`; }
}
async function subServicos(alvo) {
  const lista = (await obter('produtos', 'produtos')).filter((p) => p.servico);
  alvo.innerHTML = `<button class="btn dourado" id="sv-novo" style="margin-bottom:12px">+ Serviço novo</button>
    <div class="cartao">${lista.length ? `<ul class="lista">${lista.map((p) => `<li class="item clicavel ${p.ativo ? '' : 'apagado'}" data-sv="${esc(p.id)}"><div class="ico">💌</div>
      <div class="info"><b>${esc(p.nome)}</b><small>${p.preco ? 'lucro ' + mt(p.preco - p.custo) : '⚠️ sem preço — toca para definir'}</small></div><div class="val">${p.preco ? mt(p.preco) : '—'}</div></li>`).join('')}</ul>` : '<div class="vazio">Sem serviços.</div>'}</div>
    <p style="font-size:12px;color:var(--texto-2)">Serviços não têm stock. O custo é o que gastas por convite (ex.: alojamento, música), para o lucro ficar certo.</p>`;
  $('#sv-novo').onclick = () => modalServico();
  $$('[data-sv]', alvo).forEach((li) => (li.onclick = () => modalServico(lista.find((p) => p.id === li.dataset.sv))));
}
function modalServico(p) {
  folha(`<h3>${p ? esc(p.nome) : 'Serviço novo'}</h3>
    <label class="campo"><span>Nome</span><input id="sv-n" value="${esc(p ? p.nome : '')}" placeholder="ex.: Convite Encanto"></label>
    <label class="campo"><span>Outros nomes (para o assistente) — separados por vírgula</span><input id="sv-a" value="${esc(p ? p.apelidos : '')}" placeholder="ex.: encanto"></label>
    <div class="linha-campos"><label class="campo"><span>Preço</span><input id="sv-p" inputmode="decimal" value="${p && p.preco ? p.preco : ''}"></label>
      <label class="campo"><span>Custo por convite</span><input id="sv-c" inputmode="decimal" value="${p ? p.custo : ''}" placeholder="0"></label></div>
    <button class="btn dourado" id="sv-ok">Guardar</button>
    ${p ? `<button class="btn contorno" id="sv-at" style="margin-top:8px">${p.ativo ? 'Desativar' : 'Reativar'}</button>` : ''}`, (f) => {
    $('#sv-ok', f).onclick = async () => {
      const d = { nome: $('#sv-n', f).value, apelidos: $('#sv-a', f).value, preco: num($('#sv-p', f).value), custo: num($('#sv-c', f).value), categoria: 'Convite digital' };
      try { if (p) await api('atualizarProduto', Object.assign({ id: p.id }, d)); else await api('criarProduto', Object.assign(d, { servico: true })); fecharFolha(); toast('Guardado.'); invalidar(); if (S.aba === 'stock') viewPedidos(); }
      catch (e) { toast(e.message, true); }
    };
    if (p) $('#sv-at', f).onclick = async () => { try { await api('atualizarProduto', { id: p.id, ativo: !p.ativo }); fecharFolha(); invalidar(); viewPedidos(); } catch (e) { toast(e.message, true); } };
  });
}
async function modalPedido() {
  let servs, contactos;
  try { [servs, contactos] = await Promise.all([obter('produtos', 'produtos'), obter('contactos', 'contactos')]); } catch (e) { toast(e.message, true); return; }
  servs = servs.filter((p) => p.servico && p.ativo);
  const f = folha(`<h3>💌 Novo pedido</h3>
    <label class="campo"><span>Cliente (quem encomenda)</span><input id="np-cli" list="np-clis" placeholder="ex.: Ana & João"><datalist id="np-clis">${contactos.map((x) => `<option value="${esc(x.nome)}">`).join('')}</datalist></label>
    <label class="campo"><span>Telefone (WhatsApp)</span><input id="np-tel" inputmode="tel" placeholder="84 123 4567"></label>
    <div class="linha-campos"><label class="campo"><span>Evento</span><input id="np-ev" list="np-evs" placeholder="Casamento"><datalist id="np-evs">${EVENTOS.map((x) => `<option value="${esc(x)}">`).join('')}</datalist></label>
      <label class="campo"><span>Data do evento</span><input id="np-de" type="date" min="${hojeISO()}"></label></div>
    <label class="campo"><span>Serviço</span><select id="np-sv">${servs.map((p) => `<option value="${esc(p.id)}" data-preco="${p.preco}">${esc(p.nome)}${p.preco ? ' — ' + esc(mt(p.preco)) : ' (sem preço)'}</option>`).join('')}</select></label>
    <div class="linha-campos"><label class="campo"><span>Preço</span><input id="np-pr" inputmode="decimal"></label>
      <label class="campo"><span>Desconto (MT)</span><input id="np-ds" inputmode="decimal" placeholder="0"></label></div>
    <div class="linha-campos"><label class="campo"><span>Sinal pago agora</span><input id="np-si" inputmode="decimal" placeholder="0"></label>
      <label class="campo"><span>Pago por</span><select id="np-ct">${opcoesContas('M-Pesa')}</select></label></div>
    <label class="campo"><span>Prazo de entrega do convite</span><input id="np-pz" type="date" min="${hojeISO()}"></label>
    <label class="campo"><span>Notas (nomes, cores, música…)</span><input id="np-no"></label>
    <div class="resumo-venda" id="np-res"></div>
    <button class="btn dourado" id="np-ok">Registar pedido</button>`);
  const preco = () => { const o = $('#np-sv', f).selectedOptions[0]; $('#np-pr', f).value = o && Number(o.dataset.preco) ? o.dataset.preco : ''; res(); };
  const res = () => { const t = Math.max(0, num($('#np-pr', f).value) - num($('#np-ds', f).value)), si = num($('#np-si', f).value);
    $('#np-res', f).innerHTML = `<div class="linha-flex"><span>Total</span><span class="total num">${mt(t)}</span></div><div class="linha-flex"><span>Fica a faltar</span><b>${mt(Math.max(0, t - si))}</b></div>`; };
  $('#np-sv', f).onchange = preco; ['#np-pr', '#np-ds', '#np-si'].forEach((x) => ($(x, f).oninput = res)); preco();
  $('#np-ok', f).onclick = async () => {
    const b = $('#np-ok', f); b.disabled = true;
    try {
      const r = await api('criarPedido', { cliente: $('#np-cli', f).value, telefone: $('#np-tel', f).value, evento: $('#np-ev', f).value, dataEvento: $('#np-de', f).value,
        servicoId: $('#np-sv', f).value, preco: num($('#np-pr', f).value), desconto: num($('#np-ds', f).value), sinal: num($('#np-si', f).value), conta: $('#np-ct', f).value,
        prazo: $('#np-pz', f).value, notas: $('#np-no', f).value });
      invalidar(); toast('Pedido ' + r.numero + ' registado.'); detalhePedido(r.numero);
    } catch (e) { toast(e.message, true); b.disabled = false; }
  };
}
async function detalhePedido(numero) {
  let p;
  try { p = (await api('pedidos', { todos: true })).find((x) => x.numero === numero); } catch (e) { toast(e.message, true); return; }
  if (!p) { toast('Pedido não encontrado.', true); return; }
  const tel = String(p.telefone || '').replace(/\D/g, ''); const telWa = tel ? (tel.length === 9 ? '258' + tel : tel) : '';
  folha(`<h3>💌 ${esc(p.cliente)}</h3>
    <div style="margin:-6px 0 10px">${etiquetaFase(p.estado)}</div>
    <div class="detalhe"><dl>
      <dt>Evento</dt><dd>${esc(p.evento || '—')}${p.dataEvento ? ' · ' + esc(dataPT(p.dataEvento)) + ' (' + quando(p.dataEvento) + ')' : ''}</dd>
      <dt>Serviço</dt><dd>${esc(p.servico)}</dd>
      ${p.prazo ? `<dt>Entregar até</dt><dd>${esc(dataPT(p.prazo))} (${quando(p.prazo)})</dd>` : ''}
      ${p.telefone ? `<dt>Telefone</dt><dd>${esc(p.telefone)}</dd>` : ''}
      ${p.notas ? `<dt>Notas</dt><dd>${esc(p.notas)}</dd>` : ''}
      <dt>Pedido · venda</dt><dd>${esc(p.numero)} · ${esc(p.venda)}</dd></dl></div>
    <table class="tabela"><tr><td>Total</td><td class="n">${mt(p.total)}</td></tr><tr><td>Pago</td><td class="n">${mt(p.pago)}</td></tr>
      <tr class="total"><td>Falta pagar</td><td class="n">${mt(p.emFalta)}</td></tr></table>
    ${p.estado !== 'CANCELADO' ? `<h4 style="margin:16px 0 8px">Fase do trabalho</h4><div class="segmentos">${FASES.slice(0, 4).map((x) => `<button data-fase="${esc(x[0])}" class="${x[0] === p.estado ? 'ativo' : ''}">${x[1]} ${esc(x[2])}</button>`).join('')}</div>
    <label class="campo" style="margin-top:12px"><span>Link do convite</span><input id="dp-link" inputmode="url" value="${esc(p.link)}" placeholder="https://…"></label>
    <div class="grupo-btn"><button class="btn contorno" id="dp-gl">Guardar link</button>${p.link && telWa ? '<button class="btn" id="dp-wa">📲 Enviar link</button>' : ''}</div>` : ''}
    <div class="grupo-btn" style="margin-top:12px">${p.emFalta > 0 ? '<button class="btn dourado" id="dp-pag">📥 Registar pagamento</button>' : ''}<button class="btn contorno" id="dp-rec">🧾 Recibo</button></div>
    ${p.estado !== 'CANCELADO' ? '<button class="btn contorno" id="dp-canc" style="margin-top:8px;color:var(--vermelho)">Cancelar pedido</button>' : ''}`, (f) => {
    $$('[data-fase]', f).forEach((b) => (b.onclick = async () => {
      try { await api('atualizarPedido', { numero: p.numero, estado: b.dataset.fase }); invalidar(); toast('Fase: ' + fase(b.dataset.fase)[2]); detalhePedido(p.numero); if (S.aba === 'stock') viewPedidos(); } catch (e) { toast(e.message, true); }
    }));
    if ($('#dp-gl', f)) $('#dp-gl', f).onclick = async () => { try { await api('atualizarPedido', { numero: p.numero, link: $('#dp-link', f).value }); toast('Link guardado.'); detalhePedido(p.numero); } catch (e) { toast(e.message, true); } };
    if ($('#dp-wa', f)) $('#dp-wa', f).onclick = () => window.open('https://wa.me/' + telWa + '?text=' + encodeURIComponent('Olá! 💌 O vosso convite está pronto: ' + p.link), '_blank', 'noopener');
    if ($('#dp-pag', f)) $('#dp-pag', f).onclick = async () => { const fi = await obter('fiados', 'fiados', {}, true); modalPagarFiado(p.cliente, 'A RECEBER', fi.filter((x) => x.pessoa === p.cliente && x.tipo === 'A RECEBER')); };
    $('#dp-rec', f).onclick = () => verRecibo(p.venda);
    if ($('#dp-canc', f)) $('#dp-canc', f).onclick = async () => {
      if (!(await confirmar('Cancelar o pedido de ' + p.cliente + '? A venda ' + p.venda + ' é anulada: o dinheiro recebido (' + mt(p.pago) + ') sai das contas, como devolução.', 'Cancelar pedido', true))) return;
      try { await api('atualizarPedido', { numero: p.numero, estado: 'CANCELADO', anularVenda: true, confirmar: true }); invalidar(); toast('Pedido cancelado.'); if (S.aba === 'stock') viewPedidos(); } catch (e) { toast(e.message, true); }
    };
  });
}

/* =========================== Dinheiro: despesa, levantamento… =========================== */
function modalMovimento(tipo) {
  const cfg = {
    despesa: { t: '🔴 Despesa do negócio', tipo: 'SAÍDA' }, levantamento: { t: '🏠 Tirar dinheiro para mim', tipo: 'SAÍDA', cat: 'Levantamento do dono' },
    entrada: { t: '🟢 Meti dinheiro meu no negócio', tipo: 'ENTRADA', cat: 'Entrada do dono' }, transferencia: { t: '🔁 Transferência entre contas', tipo: 'TRANSFERÊNCIA' }
  }[tipo];
  const cats = ((S.painel && S.painel.categorias) || []).filter((c) => c.grupo === 'DESPESA');
  folha(`<h3>${cfg.t}</h3>
    ${tipo === 'levantamento' ? '<div class="alerta medio">Não conta como despesa: o lucro da loja não muda, só o dinheiro em caixa.</div>' : ''}
    <label class="campo"><span>Valor (MT)</span><input id="mv-v" inputmode="decimal" placeholder="0,00"></label>
    ${tipo === 'despesa' ? `<label class="campo"><span>Categoria</span><select id="mv-cat">${cats.map((c) => `<option value="${esc(c.nome)}">${esc(c.icone + ' ' + c.nome)}</option>`).join('')}</select></label>` : ''}
    <div class="linha-campos"><label class="campo"><span>${tipo === 'transferencia' ? 'De' : 'Conta'}</span><select id="mv-c">${opcoesContas('Carteira')}</select></label>
      ${tipo === 'transferencia' ? `<label class="campo"><span>Para</span><select id="mv-d">${opcoesContas('Banco')}</select></label>` : `<label class="campo"><span>Data</span><input id="mv-dt" type="date" value="${hojeISO()}" max="${hojeISO()}"></label>`}</div>
    <label class="campo"><span>Descrição</span><input id="mv-ds" placeholder="${tipo === 'despesa' ? 'Ex.: Facebook, delivery…' : ''}"></label>
    <button class="btn dourado" id="mv-ok">Registar</button>`, (f) => {
    $('#mv-ok', f).onclick = async () => {
      const d = { tipo: cfg.tipo, valor: num($('#mv-v', f).value), categoria: cfg.cat || ($('#mv-cat', f) ? $('#mv-cat', f).value : ''), conta: $('#mv-c', f).value,
        contaDestino: $('#mv-d', f) ? $('#mv-d', f).value : '', data: $('#mv-dt', f) ? $('#mv-dt', f).value : '', descricao: $('#mv-ds', f).value };
      try {
        try { await api('registar', d); }
        catch (e) { if (!e.duplicado) throw e; if (!(await confirmar(e.message.replace(' Envia de novo com confirmação se for mesmo outro.', '') + ' Registar mesmo assim?', 'Registar'))) return; await api('registar', Object.assign(d, { forcar: true })); }
        fecharFolha(); toast('Registado.'); invalidar(); ir(S.aba);
      } catch (e) { toast(e.message, true); }
    };
  });
}

/* =========================== Assistente =========================== */
function viewAssistente() {
  const c = $('#conteudo');
  c.innerHTML = `<div class="chat"><div class="mensagens" id="msgs"></div>
    <div class="chips" id="chips">${(servicos() ? ['Vendi 1 convite encanto à Ana por M-Pesa', 'Quanto lucrei este mês?', 'Quem me deve?', 'Mais vendidos', 'Paguei 500 de domínio', 'ajuda'] : ['Vendi 2 nenecas a 2.000 por M-Pesa', 'Quanto lucrei este mês?', 'Quem me deve?', 'Mais vendidos', 'Stock com amigos', 'Paguei 300 de anúncios', 'ajuda']).map((t) => `<button>${esc(t)}</button>`).join('')}</div>
    <form class="compor" id="compor"><button type="button" class="mic" id="mic" aria-label="Falar">🎤</button><input id="txt" autocomplete="off" placeholder="Escreve, fala 🎤 ou cola a SMS…" enterkeyhint="send"><button aria-label="Enviar">➤</button></form></div>`;
  desenharChat();
  $$('#chips button').forEach((b) => (b.onclick = () => enviar(b.textContent)));
  $('#compor').onsubmit = (e) => { e.preventDefault(); const t = $('#txt').value.trim(); if (t) { $('#txt').value = ''; enviar(t); } };
  $('#mic').onclick = ouvir;
}
/** Falar ao assistente: usa o reconhecimento de voz do telemóvel (Chrome/Android; no iPhone, o microfone do teclado). */
function ouvir() {
  const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Rec) { toast('Este telemóvel não deixa a app ouvir. Toca na caixa de texto e usa o 🎤 do teclado.'); $('#txt').focus(); return; }
  if (S.ouvindo) { S.ouvindo.stop(); return; }
  const r = new Rec(); r.lang = 'pt-PT'; r.interimResults = true; r.maxAlternatives = 1;
  const b = $('#mic'); b.classList.add('a-ouvir'); $('#txt').placeholder = 'A ouvir… fala agora';
  let final = '';
  r.onresult = (e) => { let t = ''; for (let i = 0; i < e.results.length; i++) { t += e.results[i][0].transcript; if (e.results[i].isFinal) final = t; } $('#txt').value = t; };
  r.onerror = (e) => { if (e.error === 'not-allowed') toast('Autoriza o microfone para a app (no cadeado da barra de endereço).', true); else if (e.error !== 'no-speech' && e.error !== 'aborted') toast('Não percebi. Tenta outra vez.', true); };
  r.onend = () => { S.ouvindo = null; b.classList.remove('a-ouvir'); $('#txt').placeholder = 'Escreve, fala 🎤 ou cola a SMS…'; const t = (final || $('#txt').value).trim(); if (t) { $('#txt').value = ''; enviar(t); } };
  S.ouvindo = r; r.start();
}
function desenharChat() {
  const m = $('#msgs'); if (!m) return;
  const lista = S.chat.length ? S.chat : [{ de: 'ia', t: '👋 Olá! Sou o assistente da *' + S.loja + '*. Escreve por exemplo:\n_Vendi 3 slings à Ana com 200 de desconto_\n_A Joana vendeu 2 pastas_\n_Quanto lucrei este mês?_' }];
  m.innerHTML = lista.map((x) => `<div class="msg ${x.de}">${formatarMsg(x.t)}</div>`).join('');
  const ult = lista[lista.length - 1];
  if (ult && ult.confirmar) $('#chips').innerHTML = '<button class="sim">✅ SIM</button><button class="nao">❌ NÃO</button>';
  if (ult && ult.sms) { $('#chips').innerHTML = '<button class="sim" id="ch-sms">📩 Registar esta SMS</button>'; $('#ch-sms').onclick = () => modalSms(ult.sms); }
  $$('#chips .sim, #chips .nao').forEach((b) => (b.onclick = () => enviar(b.classList.contains('sim') ? 'sim' : 'não')));
  m.scrollTop = m.scrollHeight;
}
async function enviar(texto) {
  S.chat.push({ de: 'eu', t: texto }); desenharChat();
  const p = document.createElement('div'); p.className = 'msg ia pensando'; p.textContent = 'A pensar…'; $('#msgs').appendChild(p);
  try {
    const r = await api('mensagem', { texto }, true);
    S.chat.push({ de: 'ia', t: r.resposta, confirmar: r.acao === 'confirmar', sms: r.acao === 'sms' && r.dados && !r.dados.jaRegistada ? r.dados.texto : undefined });
    if (['registado', 'apagado'].includes(r.acao)) invalidar();
  } catch (e) { S.chat.push({ de: 'ia', t: '❌ ' + e.message }); }
  S.chat = S.chat.slice(-60); if (!S.demo) LS.set('chat_' + S.loja, S.chat);
  if (S.aba === 'assistente') viewAssistente();
}

/* ====================== Conferir o dinheiro ====================== */
function irConferir() { fecharFolha(); S.sub.mais = 'conferir'; ir('mais'); }
async function subConferir(alvo) {
  const r = await api('conferencias');
  const usadas = r.contas.filter((c) => c.usada);
  const outras = r.contas.filter((c) => !c.usada);
  const cartaoConta = (c) => `<li class="item clicavel" data-cf="${esc(c.conta)}">
      <div class="ico">${c.atrasada ? '🔍' : c.ultima && Math.abs(c.ultima.diferenca) < 0.01 ? '✅' : '🟡'}</div>
      <div class="info"><b>${esc(c.conta)}</b><small>${c.ultima ? 'conferida ' + esc(dataRel(c.ultima.data)) + (Math.abs(c.ultima.diferenca) >= 0.01 ? ' · diferença ' + mt(c.ultima.diferenca) + (c.ultima.acertada ? ' (acertada)' : '') : ' · batia certo') : 'nunca conferida'}</small></div>
      <div class="val">${mt(c.saldo)}<br><small>na app</small></div></li>`;
  alvo.innerHTML = `<div class="alerta medio" style="margin-bottom:10px">🔍 Conta o dinheiro <b>de verdade</b> (abre o M-Pesa, o banco, conta a carteira) e escreve aqui. A app compara com o que está registado. Faz isto pelo menos a cada ${r.dias} dias.</div>
    <div class="cartao"><ul class="lista">${usadas.map(cartaoConta).join('') || '<li class="vazio">Ainda não há movimentos nas contas.</li>'}</ul></div>
    ${outras.length ? `<details class="cartao"><summary>Outras contas (${outras.length})</summary><ul class="lista">${outras.map(cartaoConta).join('')}</ul></details>` : ''}
    <div class="secao-titulo"><h3>Conferências anteriores</h3></div>
    <div class="cartao">${r.historico.length ? `<table class="tabela"><tr><th>Data</th><th>Conta</th><th class="n">Real</th><th class="n">Diferença</th></tr>${r.historico.map((h) => `<tr><td>${esc(dataPT(h.data))}</td><td>${esc(h.conta)}</td><td class="n">${mt(h.saldoReal)}</td><td class="n" style="color:${Math.abs(h.diferenca) < 0.01 ? 'var(--verde)' : 'var(--vermelho)'}">${Math.abs(h.diferenca) < 0.01 ? '✅' : mt(h.diferenca)}${h.acerto ? '<br><small>acertada</small>' : ''}</td></tr>`).join('')}</table>` : '<div class="vazio">Ainda não conferiste nenhuma conta.</div>'}</div>`;
  $$('[data-cf]', alvo).forEach((li) => (li.onclick = () => modalConferir(r.contas.find((c) => c.conta === li.dataset.cf), () => subConferir(alvo))));
}
function modalConferir(c, depois) {
  folha(`<h3>🔍 Conferir ${esc(c.conta)}</h3>
    <div class="kpis" style="margin:0 0 14px"><div class="kpi"><span>Na app</span><b>${mt(c.saldo)}</b></div><div class="kpi"><span>De verdade</span><b id="cf-real-v">—</b></div></div>
    <label class="campo"><span>Quanto tens de verdade em ${esc(c.conta)}? ${/pesa|mola|kesh/i.test(c.conta) ? '(vê o saldo no menu do ' + esc(c.conta) + ' ou na última SMS)' : /banco/i.test(c.conta) ? '(vê na app do banco)' : '(conta as notas e moedas)'}</span><input id="cf-v" inputmode="decimal" placeholder="0,00" autofocus></label>
    <div id="cf-res"></div>
    <label class="campo"><span>Nota (opcional)</span><input id="cf-n" placeholder="Ex.: contei ao fim do dia"></label>
    <div class="grupo-btn"><button class="btn dourado" id="cf-ok">Guardar conferência</button></div>
    <div id="cf-acerto"></div>`, (f) => {
    const calc = () => {
      const txt = $('#cf-v', f).value.trim(); const real = num(txt); const dif = Math.round((real - c.saldo) * 100) / 100;
      $('#cf-real-v', f).textContent = txt ? mt(real) : '—';
      if (!txt) { $('#cf-res', f).innerHTML = ''; $('#cf-acerto', f).innerHTML = ''; return; }
      $('#cf-res', f).innerHTML = Math.abs(dif) < 0.01 ? '<div class="alerta" style="background:#E9F7EE;color:#1E6B3A">✅ Bate certo! Está tudo registado.</div>'
        : `<div class="alerta alto">${dif > 0 ? '⬆️ Tens <b>' + mt(dif) + ' a mais</b> do que a app. Talvez falte registar uma venda ou uma entrada.' : '⬇️ Tens <b>' + mt(-dif) + ' a menos</b> do que a app. Talvez falte registar uma despesa, uma taxa ou um levantamento.'}<br><small>O melhor é procurar e registar o que falta. Se não encontrares, podes acertar a app.</small></div>`;
      $('#cf-acerto', f).innerHTML = Math.abs(dif) < 0.01 ? '' : `<button class="btn contorno" id="cf-ac" style="margin-top:8px">Guardar e acertar a app para ${mt(real)}</button><p style="font-size:12px;color:var(--texto-2)">${dif < 0 ? 'A falta conta como despesa ("Falta na conferência").' : 'A sobra entra como "Sobra na conferência" (não conta como lucro).'}</p>`;
      if ($('#cf-ac', f)) $('#cf-ac', f).onclick = () => guardar(true);
    };
    const guardar = async (acertar) => {
      if (!$('#cf-v', f).value.trim()) { toast('Escreve quanto tens de verdade.', true); return; }
      try {
        const r = await api('conferir', { conta: c.conta, saldoReal: num($('#cf-v', f).value), notas: $('#cf-n', f).value, acertar });
        fecharFolha(); invalidar();
        toast(r.certo ? '✅ ' + c.conta + ' bate certo.' : r.acertado ? 'Conferência guardada e app acertada.' : 'Conferência guardada. Diferença: ' + mt(r.diferenca));
        if (depois) depois();
      } catch (e) { toast(e.message, true); }
    };
    $('#cf-v', f).oninput = calc;
    $('#cf-ok', f).onclick = () => guardar(false);
  });
}

/* ====================== SMS do M-Pesa / e-Mola ====================== */
async function modalSms(texto) {
  const podeColar = navigator.clipboard && navigator.clipboard.readText;
  folha(`<h3>📩 Registar pela SMS</h3>
    <p style="margin-top:-6px;color:var(--texto-2);font-size:13px">Copia a SMS do M-Pesa, e-Mola, mKesh ou do banco e cola aqui. A app lê o valor, a pessoa, a taxa e o saldo. <b>Nada é registado sem escolheres.</b></p>
    <label class="campo"><span>Texto da SMS</span><textarea id="sm-t" rows="4" placeholder="Confirmado ABC123. Recebeste 1,500.00MT de …">${esc(texto || '')}</textarea></label>
    <div class="grupo-btn">${podeColar ? '<button class="btn contorno" id="sm-colar">📋 Colar</button>' : ''}<button class="btn dourado" id="sm-ler">Ler SMS</button></div>
    <div id="sm-r"></div>`, (f) => {
    const ler = async () => {
      const t = $('#sm-t', f).value.trim(); if (!t) { toast('Cola o texto da SMS.', true); return; }
      try { mostrarSms(f, t, await api('lerSms', { texto: t })); } catch (e) { toast(e.message, true); }
    };
    if ($('#sm-colar', f)) $('#sm-colar', f).onclick = async () => { try { $('#sm-t', f).value = await navigator.clipboard.readText(); ler(); } catch (e) { toast('Não consegui colar: carrega na caixa e escolhe Colar.', true); } };
    $('#sm-ler', f).onclick = ler;
    if (texto) ler();
  });
}
function mostrarSms(f, texto, s) {
  const alvo = $('#sm-r', f);
  if (!s.ok) { alvo.innerHTML = `<div class="alerta alto">🤔 ${esc(s.erro)}</div>`; return; }
  const entrou = s.tipo === 'ENTRADA';
  const catsD = ((S.painel && S.painel.categorias) || []).filter((c) => c.grupo === 'DESPESA');
  const catsE = ((S.painel && S.painel.categorias) || []).filter((c) => c.tipo === 'ENTRADA' && !['Vendas', 'Recebimento de fiado', 'Sobra na conferência'].includes(c.nome));
  alvo.innerHTML = `<div class="cartao sms-lida">
      <div class="linha-flex"><span>${entrou ? '📥 Entrou' : '📤 Saiu'}${s.pessoa ? (entrou ? ' de ' : ' para ') + '<b>' + esc(s.pessoa) + '</b>' : ''}</span><b class="num" style="font-size:20px;color:${entrou ? 'var(--verde)' : 'var(--vermelho)'}">${mt(s.valor)}</b></div>
      <small>${esc(s.conta || 'conta?')} · ${esc(dataPT(s.data))}${s.referencia ? ' · ref ' + esc(s.referencia) : ''}${s.taxa ? ' · taxa ' + mt(s.taxa) + ' (registada como despesa)' : ''}</small>
      ${s.saldo !== null && s.saldo !== undefined ? `<small>Saldo na SMS: <b>${mt(s.saldo)}</b>${s.saldoApp !== null && s.saldoApp !== undefined ? ' · na app agora: ' + mt(s.saldoApp) : ''}</small>` : ''}
    </div>
    ${s.jaRegistada ? '<div class="alerta alto">⚠️ Esta SMS já foi registada. Se registares de novo fica duplicado.</div>' : ''}
    ${!s.conta ? `<label class="campo"><span>De que conta é?</span><select id="sm-conta">${opcoesContas('M-Pesa')}</select></label>` : ''}
    <h4 style="margin:14px 0 6px">O que é esta operação?</h4>
    <div class="opcoes-sms">${s.sugestoes.map((o, i) => `<button class="btn ${i === 0 ? 'dourado' : 'contorno'}" data-op="${i}">${esc(o.titulo)}</button>`).join('')}</div>
    <div id="sm-extra"></div>`;
  $$('[data-op]', alvo).forEach((b) => (b.onclick = () => {
    const o = s.sugestoes[Number(b.dataset.op)];
    const conta = $('#sm-conta', f) ? $('#sm-conta', f).value : s.conta;
    if (o.como === 'venda') { modalVenda({ sms: Object.assign({}, s, { conta }) }); return; }
    const extra = $('#sm-extra', f);
    const enviarSms = async (d) => {
      const dados = Object.assign({ texto, como: o.como, conta, pessoa: o.pessoa }, d);
      try {
        let r;
        try { r = await api('registarSms', dados); }
        catch (e) { if (!e.duplicado) throw e; if (!(await confirmar(e.message + ' Registar mesmo assim?', 'Registar'))) return; r = await api('registarSms', Object.assign(dados, { forcar: true })); }
        invalidar(); smsFeita(r);
      } catch (e) { toast(e.message, true); }
    };
    if (o.como === 'despesa' && !o.categoria) {
      extra.innerHTML = `<label class="campo"><span>Categoria da despesa</span><select id="sm-cat">${catsD.map((c) => `<option value="${esc(c.nome)}">${esc(c.icone + ' ' + c.nome)}</option>`).join('')}</select></label>
        <label class="campo"><span>Descrição (opcional)</span><input id="sm-ds" placeholder="Ex.: anúncio TikTok"></label><button class="btn dourado" id="sm-ok">Registar despesa</button>`;
      $('#sm-ok', f).onclick = () => enviarSms({ categoria: $('#sm-cat', f).value, descricao: $('#sm-ds', f).value });
    } else if (o.como === 'entrada') {
      extra.innerHTML = `<label class="campo"><span>Tipo de entrada</span><select id="sm-cat">${catsE.map((c) => `<option value="${esc(c.nome)}">${esc(c.icone + ' ' + c.nome)}</option>`).join('')}</select></label>
        <label class="campo"><span>Descrição (opcional)</span><input id="sm-ds"></label><button class="btn dourado" id="sm-ok">Registar entrada</button>`;
      $('#sm-ok', f).onclick = () => enviarSms({ categoria: $('#sm-cat', f).value, descricao: $('#sm-ds', f).value });
    } else if (o.como === 'transferencia') {
      extra.innerHTML = `<label class="campo"><span>${entrou ? 'Veio de que conta tua?' : 'Para que conta tua?'}</span><select id="sm-dest">${opcoesContas(s.subtipo === 'levantamento' ? 'Carteira' : 'Banco')}</select></label><button class="btn dourado" id="sm-ok">Registar transferência</button>`;
      $('#sm-ok', f).onclick = () => enviarSms({ contaDestino: $('#sm-dest', f).value });
    } else enviarSms({ categoria: o.categoria });
  }));
}
function smsFeita(r) {
  const bate = r.bate === true, temSaldo = r.saldoSms !== null && r.saldoSms !== undefined;
  folha(`<div style="text-align:center"><div style="font-size:46px">✅</div><h3>SMS registada</h3>
    <p style="color:var(--texto-2);margin:0 0 6px">${mt(r.valor)} · ${esc(r.conta)}${r.taxa ? ' · taxa ' + mt(r.taxa) : ''}</p></div>
    ${temSaldo ? (bate ? `<div class="alerta" style="background:#E9F7EE;color:#1E6B3A">✅ O saldo da SMS (${mt(r.saldoSms)}) bate com a app.</div>`
      : `<div class="alerta alto">🔍 Saldo na SMS: <b>${mt(r.saldoSms)}</b> · na app: <b>${mt(r.saldoApp)}</b>. Falta registar alguma coisa no ${esc(r.conta)}?</div><button class="btn contorno" id="sf-conf">🔍 Conferir ${esc(r.conta)}</button>`) : ''}
    <div class="grupo-btn" style="margin-top:12px"><button class="btn dourado" id="sf-outra">📩 Outra SMS</button><button class="btn contorno" id="sf-fim">Fechar</button></div>`, (f) => {
    $('#sf-outra', f).onclick = () => modalSms();
    $('#sf-fim', f).onclick = () => { fecharFolha(); ir(S.aba); };
    if ($('#sf-conf', f)) $('#sf-conf', f).onclick = async () => { const est = await api('conferencias'); modalConferir(est.contas.find((c) => c.conta === r.conta)); setTimeout(() => { const i = $('#cf-v'); if (i) { i.value = String(r.saldoSms); i.dispatchEvent(new Event('input')); } }, 50); };
  });
}

/* =========================== Mais =========================== */
function viewMais() {
  const c = $('#conteudo');
  const sub = S.sub.mais;
  if (sub) { const voltar = `<button class="btn contorno pequeno" id="voltar" style="margin-bottom:12px">‹ Voltar</button>`;
    c.innerHTML = voltar + '<div id="sub"></div>'; $('#voltar').onclick = () => { S.sub.mais = ''; viewMais(); };
    ({ conferir: subConferir, relatorios: subRelatorios, caixa: subCaixa, contas: subContas, loja: subLoja, exportar: subExportar, backups: subBackups, seguranca: subSeguranca, config: subConfig })[sub]($('#sub')).catch((e) => toast(e.message, true));
    return; }
  const itens = [['conferir', '🔍', 'Conferir contas', 'O dinheiro real bate com o que está registado?'], ['relatorios', '📈', 'Relatórios', 'Lucro por mês e por produto, despesas, fluxo de caixa'], ['caixa', '🏦', 'Dinheiro (caixa)', 'Todas as entradas e saídas'],
    ['contas', '💳', 'Contas', 'M-Pesa, e-Mola, Banco… e saldos iniciais'], ['loja', '🏬', 'Dados da loja', 'Telefone, morada e nota do recibo'],
    ['exportar', '📤', 'Exportar', 'Vendas, caixa e produtos em CSV (Excel)'], ['backups', '☁️', 'Cópias de segurança', 'Backups diários no teu Google Drive'],
    ['seguranca', '🔒', 'Segurança', 'Senha da loja e registo de atividade'], ['config', '⚙️', 'Configurações', 'Assistente, alertas, reserva de anúncios']];
  c.innerHTML = `<div class="cartao menu-mais"><ul class="lista">${itens.map(([k, i, n, d]) => `<li class="item" data-m="${k}"><div class="ico">${i}</div><div class="info"><b>${n}</b><small>${d}</small></div><div class="seta">›</div></li>`).join('')}</ul></div>
    <div class="grupo-btn"><button class="btn contorno" id="m-trocar">🏬 Trocar de loja</button><button class="btn contorno" id="m-sair" style="color:var(--vermelho)">Sair desta loja</button></div>
    <p style="text-align:center;color:var(--texto-2);font-size:12px;margin-top:18px">PONTE DA RIQUEZA Negócios v1.4.0<br>Os teus dados ficam na tua folha Google, na tua conta.</p>`;
  $$('[data-m]', c).forEach((li) => (li.onclick = () => { S.sub.mais = li.dataset.m; viewMais(); }));
  $('#m-trocar').onclick = trocarLoja;
  $('#m-sair').onclick = async () => { if (await confirmar('Sair da loja ' + S.loja + ' neste telemóvel?', 'Sair')) sair(); };
}
async function subRelatorios(alvo) {
  const per = S.perRel || 'mes';
  alvo.innerHTML = `<label class="campo"><select id="rl-p">${[['mes', 'Este mês'], ['mes_passado', 'Mês passado'], ['semana', '7 dias'], ['ano', 'Este ano'], ['tudo', 'Desde o início']].map(([k, n]) => `<option value="${k}" ${per === k ? 'selected' : ''}>${n}</option>`).join('')}</select></label><div id="rl"><div class="vazio">A carregar…</div></div>`;
  $('#rl-p').onchange = (e) => { S.perRel = e.target.value; subRelatorios(alvo); };
  const [r, meses] = await Promise.all([api('resumo', { periodo: per }), api('meses', { n: 12 })]);
  const cats = Object.keys(r.porCategoria).sort((a, b) => r.porCategoria[b] - r.porCategoria[a]);
  $('#rl').innerHTML = `<div class="cartao"><h4>Resultado ${esc(r.rotulo)}</h4><table class="tabela">
      <tr><td>Vendas (${r.nVendas})</td><td class="n">${mt(r.vendas)}</td></tr>
      ${r.descontos ? `<tr><td>  dos quais descontos dados</td><td class="n">-${mt(r.descontos)}</td></tr>` : ''}
      <tr><td>Custo dos produtos vendidos</td><td class="n">-${mt(r.custo)}</td></tr>
      <tr><td><b>Lucro bruto</b></td><td class="n"><b>${mt(r.lucroBruto)}</b></td></tr>
      <tr><td>Despesas</td><td class="n">-${mt(r.despesas)}</td></tr>
      <tr class="total"><td>LUCRO</td><td class="n">${mt(r.lucro)}</td></tr>
      <tr><td>Margem</td><td class="n">${String(r.margem).replace('.', ',')}%</td></tr></table>
      ${r.reservaAnuncios.pct ? `<div class="reserva">📣 <div>Reserva p/ anúncios ${r.reservaAnuncios.pct}%: <b>${mt(r.reservaAnuncios.reservado)}</b> · gasto ${mt(r.reservaAnuncios.gasto)} · sobra <b>${mt(r.reservaAnuncios.saldo)}</b></div></div>` : ''}</div>
    <div class="cartao"><h4>Fluxo de caixa</h4><table class="tabela"><tr><td>Entradas</td><td class="n">${mt(r.entradas)}</td></tr><tr><td>Saídas (inclui compras ${mt(r.compras)})</td><td class="n">-${mt(r.saidas)}</td></tr>
      <tr class="total"><td>Diferença</td><td class="n">${mt(r.fluxo)}</td></tr><tr><td>Tiraste para ti</td><td class="n">${mt(r.levantamentos)}</td></tr></table></div>
    <div class="cartao"><h4>Lucro por produto</h4>${r.produtos.length ? `<table class="tabela"><tr><th>Produto</th><th class="n">Qtd</th><th class="n">Vendas</th><th class="n">Lucro</th></tr>${r.produtos.map((p) => `<tr><td>${esc(p.produto)}</td><td class="n">${p.qtd}</td><td class="n">${mt(p.vendas)}</td><td class="n"><b>${mt(p.lucro)}</b></td></tr>`).join('')}</table>` : '<div class="vazio">Sem vendas.</div>'}</div>
    <div class="cartao"><h4>Despesas por categoria</h4>${cats.length ? `<table class="tabela">${cats.map((k) => `<tr><td>${esc(icone(k) + ' ' + k)}</td><td class="n">${mt(r.porCategoria[k])}</td></tr>`).join('')}</table>` : '<div class="vazio">Sem despesas.</div>'}</div>
    <div class="cartao"><h4>Últimos 12 meses</h4><table class="tabela"><tr><th>Mês</th><th class="n">Vendas</th><th class="n">Despesas</th><th class="n">Lucro</th></tr>
      ${meses.slice().reverse().map((m) => `<tr><td>${nomeMes(m.mes)} ${m.mes.slice(2, 4)}</td><td class="n">${mt(m.vendas)}</td><td class="n">${mt(m.despesas)}</td><td class="n"><b>${mt(m.lucro)}</b></td></tr>`).join('')}</table></div>`;
}
async function subCaixa(alvo) {
  const lista = await api('movimentos', { periodo: S.perCx || 'mes', apagados: true, limite: 300 });
  alvo.innerHTML = `<label class="campo"><select id="cx-p">${[['hoje', 'Hoje'], ['semana', '7 dias'], ['mes', 'Este mês'], ['mes_passado', 'Mês passado'], ['tudo', 'Tudo']].map(([k, n]) => `<option value="${k}" ${(S.perCx || 'mes') === k ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
    <div class="cartao">${lista.length ? `<ul class="lista">${lista.map((m) => `<li class="item ${m.estado !== 'ATIVO' ? 'apagado' : ''} ${m.referencia ? '' : 'clicavel'}" data-id="${esc(m.id)}" data-ref="${esc(m.referencia)}" data-est="${esc(m.estado)}">
      <div class="ico">${esc(m.tipo === 'TRANSFERÊNCIA' ? '🔁' : icone(m.categoria))}</div><div class="info"><b>${esc(m.descricao || m.categoria)}</b><small>${esc(dataRel(m.data))} · ${esc(m.categoria)} · ${esc(m.conta)}${m.contaDestino ? '→' + esc(m.contaDestino) : ''}</small></div>
      <div class="val ${m.tipo === 'ENTRADA' ? 'rec' : m.tipo === 'SAÍDA' ? 'des' : 'trf'}">${m.tipo === 'ENTRADA' ? '+' : m.tipo === 'SAÍDA' ? '-' : ''}${mt(m.valor)}</div></li>`).join('')}</ul>` : '<div class="vazio">Sem movimentos.</div>'}</div>
    <p style="font-size:12px;color:var(--texto-2)">Movimentos de vendas e compras corrigem-se anulando a venda/compra. Toca numa despesa para a apagar ou restaurar.</p>`;
  $('#cx-p').onchange = (e) => { S.perCx = e.target.value; subCaixa(alvo); };
  $$('[data-id]', alvo).forEach((li) => (li.onclick = async () => {
    if (li.dataset.ref) return;
    const apagado = li.dataset.est !== 'ATIVO';
    if (!(await confirmar(apagado ? 'Restaurar este movimento?' : 'Apagar este movimento? (pode ser restaurado)', apagado ? 'Restaurar' : 'Apagar', !apagado))) return;
    try { await api(apagado ? 'restaurar' : 'apagar', { id: li.dataset.id, confirmar: true }); invalidar(); subCaixa(alvo); } catch (e) { toast(e.message, true); }
  }));
}
async function subContas(alvo) {
  const s = await api('contas');
  alvo.innerHTML = `<div class="cartao"><h4>Contas da ${esc(S.loja)}</h4><ul class="lista">${s.contas.map((c) => `<li class="item clicavel" data-c="${esc(c.id)}"><div class="info"><b>${esc(c.nome)}</b><small>saldo inicial ${mt(c.inicial)}</small></div><div class="val">${mt(c.saldo)}</div></li>`).join('')}</ul></div>
    <p style="font-size:13px;color:var(--texto-2)">Toca numa conta para pôr o saldo inicial (o dinheiro que lá estava antes de começares a usar a app).</p>
    <button class="btn contorno" id="ct-nova">+ Nova conta</button>`;
  $$('[data-c]', alvo).forEach((li) => (li.onclick = () => {
    const c = s.contas.find((x) => x.id === li.dataset.c);
    folha(`<h3>${esc(c.nome)}</h3><label class="campo"><span>Saldo inicial</span><input id="sc-v" inputmode="decimal" value="${c.inicial}"></label><button class="btn dourado" id="sc-ok">Guardar</button>`, (f) => {
      $('#sc-ok', f).onclick = async () => { try { await api('atualizarConta', { id: c.id, saldoInicial: num($('#sc-v', f).value) }); fecharFolha(); invalidar(); subContas(alvo); } catch (e) { toast(e.message, true); } };
    });
  }));
  $('#ct-nova').onclick = () => folha(`<h3>Nova conta</h3><label class="campo"><span>Nome</span><input id="nc-n"></label><label class="campo"><span>Tipo</span><select id="nc-t"><option>Dinheiro</option><option>Carteira Móvel</option><option>Banco</option><option>Outra</option></select></label>
    <label class="campo"><span>Saldo inicial</span><input id="nc-v" inputmode="decimal" value="0"></label><button class="btn dourado" id="nc-ok">Criar</button>`, (f) => {
    $('#nc-ok', f).onclick = async () => { try { await api('criarConta', { nome: $('#nc-n', f).value, tipo: $('#nc-t', f).value, saldoInicial: num($('#nc-v', f).value) }); fecharFolha(); invalidar(); subContas(alvo); } catch (e) { toast(e.message, true); } };
  });
}
async function subLoja(alvo) {
  const l = await api('loja');
  alvo.innerHTML = `<div class="cartao"><h4>${esc(l.nome)}</h4>
    <label class="campo"><span>Telefone (aparece no recibo)</span><input id="lj-t" value="${esc(l.telefone)}"></label>
    <label class="campo"><span>Morada</span><input id="lj-m" value="${esc(l.morada)}"></label>
    <label class="campo"><span>Mensagem no fim do recibo</span><input id="lj-n" value="${esc(l.notaRecibo)}"></label>
    <button class="btn dourado" id="lj-ok">Guardar</button></div>`;
  $('#lj-ok').onclick = async () => { try { await api('guardarLoja', { telefone: $('#lj-t').value, morada: $('#lj-m').value, notaRecibo: $('#lj-n').value }); toast('Guardado.'); } catch (e) { toast(e.message, true); } };
}
async function subExportar(alvo) {
  alvo.innerHTML = `<div class="cartao"><h4>Exportar para Excel (CSV)</h4><div class="grupo-btn">${[['vendas', '🛍️ Vendas'], ['caixa', '🏦 Caixa'], ['produtos', '📦 Produtos']].map(([k, n]) => `<button class="btn contorno" data-x="${k}">${n}</button>`).join('')}</div>
    <label class="campo" style="margin-top:12px"><span>Período (vendas e caixa)</span><select id="ex-p"><option value="mes">Este mês</option><option value="mes_passado">Mês passado</option><option value="ano">Este ano</option><option value="tudo">Tudo</option></select></label></div>`;
  $$('[data-x]', alvo).forEach((b) => (b.onclick = async () => {
    try {
      const r = await api('exportar', { tipo: b.dataset.x, periodo: $('#ex-p').value });
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([r.conteudo], { type: 'text/csv;charset=utf-8' })); a.download = r.nome; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    } catch (e) { toast(e.message, true); }
  }));
}
async function subBackups(alvo) {
  const lista = await api('backups');
  alvo.innerHTML = `<div class="alerta medio">☁️ Todos os dias às 06h é feita uma cópia completa da folha no teu Google Drive (pasta "PONTE Negócios — Backups"). Restaurar só mexe nos dados da ${esc(S.loja)}.</div>
    <button class="btn dourado" id="bk-novo" style="margin:10px 0">Fazer backup agora</button>
    <div class="cartao">${lista.length ? `<ul class="lista">${lista.map((b) => `<li class="item"><div class="info"><b>${esc(b.nome)}</b><small>${esc(dataPT(b.data))} ${esc(b.data.slice(11, 16))}</small></div><button class="btn contorno pequeno" data-b="${esc(b.id)}">Restaurar</button></li>`).join('')}</ul>` : '<div class="vazio">Ainda sem backups.</div>'}</div>`;
  $('#bk-novo').onclick = async () => { try { await api('backupAgora'); toast('Backup feito.'); subBackups(alvo); } catch (e) { toast(e.message, true); } };
  $$('[data-b]', alvo).forEach((b) => (b.onclick = async () => {
    if (!(await confirmar('Repor os dados da ' + S.loja + ' como estavam neste backup? Antes disso é feito um backup do estado atual.', 'Restaurar', true))) return;
    try { await api('restaurarBackup', { id: b.dataset.b, confirmar: true }); toast('Restaurado.'); invalidar(); } catch (e) { toast(e.message, true); }
  }));
}
async function subSeguranca(alvo) {
  const aud = await api('auditoria', { limite: 80 });
  alvo.innerHTML = `<div class="cartao"><h4>Mudar a senha da ${esc(S.loja)}</h4>
    <label class="campo"><span>Senha atual</span><input id="sg-a" type="password" autocomplete="current-password"></label>
    <label class="campo"><span>Senha nova (mín. 8)</span><input id="sg-n" type="password" autocomplete="new-password"></label>
    <button class="btn dourado" id="sg-ok">Mudar senha</button></div>
    <div class="cartao"><h4>Registo de atividade</h4><ul class="lista">${aud.map((a) => `<li class="item"><div class="info"><b>${esc(a.acao)} · ${esc(a.entidade)}</b><small>${esc(dataPT(a.data))} ${esc(a.data.slice(11, 16))} · ${esc(a.detalhes)}</small></div></li>`).join('')}</ul></div>`;
  $('#sg-ok').onclick = async () => { try { const r = await api('alterarSenha', { atual: $('#sg-a').value, nova: $('#sg-n').value }); toast(r.mensagem); sair(true); } catch (e) { toast(e.message, true); } };
}
async function subConfig(alvo) {
  const c = await api('config');
  const campos = [['RESERVA_ANUNCIOS_PCT', '% do lucro bruto reservado para anúncios', 'number'], ['ALERTA_FIADO_DIAS', 'Avisar fiado com mais de N dias', 'number'],
    ['CONTA_PADRAO', 'Conta usada quando não dizes qual', 'text'], ['PERMITIR_STOCK_NEGATIVO', 'Vender sem stock registado (SIM/NÃO)', 'text'],
    ['GEMINI_ATIVO', 'Usar Gemini no assistente (SIM/NÃO)', 'text'], ['ALERTA_STOCK', 'Avisos de stock baixo (SIM/NÃO)', 'text'], ['ALERTAS_EMAIL', 'Alertas diários por e-mail (SIM/NÃO)', 'text']];
  alvo.innerHTML = `<div class="cartao">${campos.map(([k, n, t]) => `<label class="campo"><span>${n}</span><input data-k="${k}" type="${t}" value="${esc(c[k])}"></label>`).join('')}
    <p style="font-size:13px;color:var(--texto-2)">Gemini: ${c.geminiConfigurado ? '✅ ligado' : '— sem chave (usa o motor de regras)'} · Backups automáticos: ${c.automatismos ? '✅ ativos' : '— por ativar na folha'}</p></div>`;
  $$('[data-k]', alvo).forEach((inp) => (inp.onchange = async () => { try { await api('guardarConfig', { chave: inp.dataset.k, valor: inp.value }); toast('Guardado.'); } catch (e) { toast(e.message, true); } }));
}

/* =========================== Arranque =========================== */
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
if (S.demo) {
  carregando(true);
  Demo.pronto().then(() => { S.tokens = Object.assign({}, Demo.tokens); if (!S.loja) S.loja = 'Ninho do bebê'; S.lojas = Demo.lojas; abrirApp(); })
    .catch((e) => { S.demo = false; LS.set('demo', false); renderEntrada(e.message); }).finally(() => carregando(false));
} else if (S.loja && S.tokens[S.loja]) abrirApp();
else renderEntrada();
