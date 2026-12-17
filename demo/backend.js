/**
 * PONTE DA RIQUEZA Negócios — backend completo (Google Apps Script)
 * O teu negócio, o teu controlo, o teu lucro.
 * Ficheiro gerado automaticamente a partir da pasta backend/ (python juntar.py).
 * Cola TODO este conteúdo no ficheiro Código.gs do editor Apps Script.
 */

// ======================================================================
// Config.gs
// ======================================================================
/**
 * PONTE DA RIQUEZA Negócios — o teu negócio, o teu controlo, o teu lucro.
 * Config.gs — constantes, definição das abas e utilitários partilhados.
 *
 * Várias lojas na mesma folha, TOTALMENTE separadas: cada linha tem a coluna "Loja" e cada
 * pedido da app só vê e altera os dados da loja com que se entrou (LOJA_ATUAL_).
 */

const APP = {
  NOME: 'PONTE DA RIQUEZA Negócios',
  SLOGAN: 'O teu negócio, o teu controlo, o teu lucro.',
  VERSAO: '1.4.0',
  MOEDA: 'MZN',
  SIMBOLO: 'MT',
  FUSO: 'Africa/Maputo'
};

const ABA = {
  LOJ: 'LOJAS',
  PRO: 'PRODUTOS',
  FOR: 'PRODUTOS DE FORNECEDORES',
  AMI: 'STOCK COM AMIGOS',
  VEN: 'VENDAS',
  IVE: 'ITENS VENDA',
  COM: 'COMPRAS',
  ICO: 'ITENS COMPRA',
  CAI: 'CAIXA',
  FIA: 'A RECEBER E A PAGAR',
  CTT: 'CONTACTOS',
  CON: 'CONTAS',
  CAT: 'CATEGORIAS',
  CFG: 'CONFIGURAÇÕES',
  HIS: 'HISTÓRICO',
  REL: 'RELATÓRIOS',
  PED: 'PEDIDOS',
  CONF: 'CONFERÊNCIAS'
};

/** Cabeçalhos de cada aba. A ordem das colunas é usada em todo o código. */
const CAB = {};
CAB[ABA.LOJ] = ['ID', 'Nome', 'Telefone', 'Morada', 'Nota Recibo', 'Ativa', 'Criado Em', 'Tipo', 'Cor Principal', 'Cor Destaque', 'Cor Fundo', 'Estilo'];
CAB[ABA.PRO] = ['ID', 'Loja', 'Nome', 'Apelidos', 'Categoria', 'Custo', 'Preço', 'Preço Revenda', 'Stock', 'Stock Mínimo', 'Com Amigos', 'Stock Total', 'Ativo', 'Criado Em', 'Serviço', 'Cores'];
CAB[ABA.FOR] = ['ID', 'Loja', 'Fornecedor', 'Telefone', 'Produto', 'Apelidos', 'Preço Fornecedor', 'Meu Preço', 'Lucro Unid.', 'Margem %', 'Ativo', 'Criado Em', 'Cores'];
CAB[ABA.AMI] = ['ID', 'Loja', 'Amigo', 'Telefone', 'Produto ID', 'Produto', 'Entregue', 'Vendido', 'Devolvido', 'Com o Amigo', 'Preço Combinado', 'Última Atualização', 'Notas'];
CAB[ABA.VEN] = ['Nº', 'Loja', 'Data', 'Cliente', 'Telefone', 'Subtotal', 'Desconto', 'Total', 'Custo', 'Lucro', 'Pago na Hora', 'Em Falta', 'Conta', 'Vendido Por', 'Estado', 'Notas', 'Origem', 'Criado Em'];
CAB[ABA.IVE] = ['Nº Venda', 'Loja', 'Data', 'Produto ID', 'Produto', 'Tipo', 'Fornecedor', 'Qtd', 'Preço Unit.', 'Desconto', 'Total', 'Custo Unit.', 'Lucro', 'Estado', 'Cor'];
CAB[ABA.COM] = ['Nº', 'Loja', 'Data', 'Fornecedor', 'Total', 'Pago na Hora', 'Em Falta', 'Conta', 'Estado', 'Notas', 'Origem', 'Criado Em'];
CAB[ABA.ICO] = ['Nº Compra', 'Loja', 'Produto ID', 'Produto', 'Qtd', 'Custo Unit.', 'Total'];
CAB[ABA.CAI] = ['ID', 'Loja', 'Data', 'Tipo', 'Valor', 'Categoria', 'Conta', 'Conta Destino', 'Descrição', 'Referência', 'Origem', 'Criado Em', 'Impressão', 'Estado'];
CAB[ABA.FIA] = ['ID', 'Loja', 'Tipo', 'Pessoa', 'Descrição', 'Valor', 'Pago', 'Restante', 'Vencimento', 'Referência', 'Estado', 'Criado Em'];
CAB[ABA.CTT] = ['ID', 'Loja', 'Tipo', 'Nome', 'Telefone', 'Notas', 'Criado Em'];
CAB[ABA.CON] = ['ID', 'Loja', 'Nome', 'Tipo', 'Apelidos', 'Saldo Inicial', 'Ativa', 'Criado Em'];
CAB[ABA.CAT] = ['Nome', 'Tipo', 'Grupo', 'Palavras-chave', 'Ícone'];
CAB[ABA.CFG] = ['Chave', 'Valor', 'Descrição'];
CAB[ABA.HIS] = ['Data', 'Loja', 'Ação', 'Entidade', 'ID', 'Detalhes', 'Origem'];
CAB[ABA.REL] = ['Loja', 'Relatório', 'Indicador', 'Valor', 'Notas'];
// Pedidos de serviços (ex.: convites Chesed). O valor, o pago e o que falta vêm da venda ligada.
CAB[ABA.CONF] = ['ID', 'Loja', 'Data', 'Conta', 'Saldo Registado', 'Saldo Real', 'Diferença', 'Acerto', 'Notas', 'Origem', 'Criado Em'];
CAB[ABA.PED] = ['Nº', 'Loja', 'Data Pedido', 'Cliente', 'Telefone', 'Evento', 'Data Evento', 'Serviço', 'Venda', 'Estado', 'Prazo Entrega', 'Link', 'Notas', 'Criado Em'];

const TIPO = { ENT: 'ENTRADA', SAI: 'SAÍDA', TRF: 'TRANSFERÊNCIA' };
const ESTADO = { ATIVO: 'ATIVO', APAGADO: 'APAGADO', ANULADA: 'ANULADA' };
const ORIGEM_ITEM = { STOCK: 'MEU STOCK', FORN: 'FORNECEDOR', AMIGO: 'COM AMIGO', SERV: 'SERVIÇO' };
/** Tipo de negócio de cada loja. */
const TIPO_LOJA = { PROD: 'PRODUTOS', SERV: 'SERVIÇOS' };
/** Fases de um pedido de serviço, pela ordem. */
const ESTADOS_PEDIDO = ['PEDIDO', 'EM PRODUÇÃO', 'PARA APROVAÇÃO', 'ENTREGUE', 'CANCELADO'];
const FIADO = { REC: 'A RECEBER', PAG: 'A PAGAR' };

/** Categorias com nomes fixos usadas pelo sistema (não mudar o nome na folha). */
const CAT_SIS = {
  VENDAS: 'Vendas',
  REC_FIADO: 'Recebimento de fiado',
  ENT_DONO: 'Entrada do dono',
  OUTRAS_ENT: 'Outras entradas',
  COMPRA: 'Compra de mercadoria',
  PAG_FORN: 'Pagamento a fornecedor',
  LEV_DONO: 'Levantamento do dono',
  OUTRAS_DES: 'Outras despesas',
  TRF: 'Transferência',
  SOBRA: 'Sobra na conferência',
  FALTA: 'Falta na conferência'
};

/** Configurações por omissão (aba CONFIGURAÇÕES). Segredos NUNCA ficam aqui: vão para as Propriedades do Script. */
const CFG_PADRAO = [
  ['MOEDA', 'MZN', 'Moeda (Metical moçambicano)'],
  ['FUSO_HORARIO', 'Africa/Maputo', 'Fuso horário'],
  ['CONTA_PADRAO', 'Carteira', 'Conta usada quando a mensagem não indica conta'],
  ['DIAS_CONFERENCIA', '7', 'Avisar para conferir o dinheiro de cada conta ao fim de N dias'],
  ['GEMINI_ATIVO', 'SIM', 'SIM = usar Gemini; NÃO = usar só o motor de regras'],
  ['GEMINI_MODELO', 'gemini-3.5-flash-lite', 'Modelo Gemini (camada gratuita). Pode ser alterado se a Google mudar os nomes'],
  ['CONFIANCA_MINIMA', '0.75', 'Abaixo deste valor o assistente pede confirmação'],
  ['PERMITIR_STOCK_NEGATIVO', 'NÃO', 'SIM = deixa vender mesmo sem stock registado'],
  ['RESERVA_ANUNCIOS_PCT', '10', '% do lucro bruto a reservar para anúncios (como na planilha antiga). 0 = desligado'],
  ['ALERTA_STOCK', 'SIM', 'Avisar produtos com stock abaixo do mínimo'],
  ['ALERTA_FIADO_DIAS', '7', 'Avisar valores a receber com mais de N dias'],
  ['ALERTAS_EMAIL', 'SIM', 'Enviar alertas diários para o teu Gmail (grátis)'],
  ['BACKUP_MANTER', '30', 'Quantas cópias de segurança guardar']
];

/** Lojas iniciais (editáveis na aba LOJAS ou na app). */
const LOJAS_PADRAO = [
  // [Nome, Telefone, Morada, Nota do recibo, Tipo, Cor principal, Cor de destaque, Cor de fundo, Estilo]
  // Ninho: cores do logótipo (magenta #E6117B, turquesa #0DA7C5, amarelo #FAC74F) — estilo "Doce" escolhido pelo Filipe a 15/12/2026.
  ['Ninho do bebê', '+258 87 954 3938', 'Bairro 25 de Junho A, Choupal · Maputo', 'Obrigado pela preferência! 💗', 'PRODUTOS', '#E6117B', '#FAC74F', '#FFF9EF', 'NINHO-DOCE'],
  ['Kairós Baby', '', 'Maputo', 'Obrigado pela preferência!', 'PRODUTOS', '#13191C', '#C9973F', '#F7F4EE', ''],
  ['Chesed Convites', '', 'Maputo', 'Obrigado por nos confiares o teu evento! 💌', 'SERVIÇOS', '#5E4334', '#D4A373', '#F8F2EC', '']
];
/** Estilos especiais de marca que a app conhece (topo com logótipo, cartão em gradiente…). Vazio = estilo normal. */
const ESTILOS_LOJA = ['NINHO-DOCE'];

/** Serviços iniciais da loja de convites (preços a definir pelo dono). [Nome, Apelidos, Categoria] */
const SERVICOS_CONVITES = [
  ['Convite Essência', 'essencia', 'Convite digital'],
  ['Convite Encanto', 'encanto', 'Convite digital'],
  ['Convite Eterno', 'eterno', 'Convite digital']
];

/** Categorias: [Nome, Tipo, Grupo, Palavras-chave (sem acentos), Ícone]. */
const CATEGORIAS_PADRAO = [
  [CAT_SIS.VENDAS, TIPO.ENT, 'VENDAS', 'venda,vendas,vendi', '🛍️'],
  [CAT_SIS.REC_FIADO, TIPO.ENT, 'FIADO', 'pagou,pagou-me,acertou', '📥'],
  [CAT_SIS.ENT_DONO, TIPO.ENT, 'DONO', 'capital,investi,meti dinheiro,do meu bolso,dinheiro meu', '🧑‍💼'],
  [CAT_SIS.OUTRAS_ENT, TIPO.ENT, 'OUTRO', 'reembolso,devolucao,juros,premio', '➕'],
  [CAT_SIS.COMPRA, TIPO.SAI, 'COMPRAS', 'mercadoria,stock,reposicao', '📦'],
  [CAT_SIS.PAG_FORN, TIPO.SAI, 'FIADO', 'paguei ao fornecedor,acertei', '📤'],
  [CAT_SIS.LEV_DONO, TIPO.SAI, 'DONO', 'tirei para mim,para mim,uso pessoal,levantamento do dono,retirei para casa', '🏠'],
  ['Anúncios', TIPO.SAI, 'DESPESA', 'anuncio,anuncios,publicidade,facebook,instagram,meta,tiktok,boost,impulsionar,patrocinado,ads', '📣'],
  ['Entregas e transporte', TIPO.SAI, 'DESPESA', 'entrega,entregas,chapa,txopela,taxi,transporte,combustivel,gasolina,motoboy,mota,portes,envio,yango,uber,bolt', '🛵'],
  ['Embalagens', TIPO.SAI, 'DESPESA', 'embalagem,embalagens,saco,sacos,caixa,caixas,papel,fita,laco,etiqueta,etiquetas', '🎀'],
  ['Renda', TIPO.SAI, 'DESPESA', 'renda,aluguer,arrendamento,espaco', '🏬'],
  ['Comunicações', TIPO.SAI, 'DESPESA', 'credito,recarga,megas,internet,dados,vodacom,movitel,tmcel', '📱'],
  ['Eletricidade e água', TIPO.SAI, 'DESPESA', 'eletricidade,electricidade,luz,credelec,edm,energia,agua,fipag', '💡'],
  ['Salários e ajudas', TIPO.SAI, 'DESPESA', 'salario,salarios,ajudante,funcionario,funcionaria,ordenado,biscato', '🧑‍🤝‍🧑'],
  ['Fotos e design', TIPO.SAI, 'DESPESA', 'foto,fotos,fotografo,design,designer,canva,edicao,video', '📸'],
  ['Ferramentas e domínios', TIPO.SAI, 'DESPESA', 'dominio,hospedagem,alojamento,cloudflare,figma,assinatura,subscricao,software,app,musica', '🧰'],
  ['Taxas M-Pesa e banco', TIPO.SAI, 'DESPESA', 'taxa,taxas,tarifa,tarifas,comissao bancaria,custo de envio', '🏦'],
  ['Material e equipamento', TIPO.SAI, 'DESPESA', 'equipamento,prateleira,manequim,impressora,material,cabide,cabides', '🧰'],
  [CAT_SIS.OUTRAS_DES, TIPO.SAI, 'DESPESA', '', '📎'],
  [CAT_SIS.TRF, TIPO.TRF, 'OUTRO', 'transferi,transferencia,passei,movi', '🔁'],
  // Acertos da conferência: a falta conta como despesa (dinheiro que saiu sem registo); a sobra não conta como lucro.
  [CAT_SIS.SOBRA, TIPO.ENT, 'AJUSTE', '', '🔍'],
  [CAT_SIS.FALTA, TIPO.SAI, 'DESPESA', '', '🔍']
];

/** Contas iniciais de CADA loja (típicas em Moçambique). */
const CONTAS_PADRAO = [
  ['Carteira', 'Dinheiro', 'carteira,dinheiro,cash,mao,numerario,em maos'],
  ['M-Pesa', 'Carteira Móvel', 'mpesa,m-pesa,m pesa'],
  ['e-Mola', 'Carteira Móvel', 'emola,e-mola,e mola'],
  ['mKesh', 'Carteira Móvel', 'mkesh,m-kesh'],
  ['Banco', 'Banco', 'banco,bci,bim,millennium,standard,absa,moza,fnb,conta bancaria,transferencia bancaria,pos']
];

/* =========================== Loja atual =========================== */

let LOJA_ATUAL_ = null;

function definirLoja_(nome) { LOJA_ATUAL_ = nome || null; CACHE_LOJA_ = {}; }

function loja_() {
  if (!LOJA_ATUAL_) throw new Error('Nenhuma loja selecionada.');
  return LOJA_ATUAL_;
}

/** Cache por pedido (as listas da loja só são lidas uma vez por pedido). */
let CACHE_LOJA_ = {};
function limparCache_() { CACHE_LOJA_ = {}; }

/** Linhas de uma aba que pertencem à loja atual. */
function daLoja_(nome) {
  if (CACHE_LOJA_[nome]) return CACHE_LOJA_[nome];
  const l = loja_();
  const out = lerTabela_(nome).filter(function (r) { return String(r['Loja']) === l; });
  CACHE_LOJA_[nome] = out;
  return out;
}

/* =========================== Utilitários =========================== */

function ss_() {
  const id = PropertiesService.getScriptProperties().getProperty('SHEET_ID');
  if (id) return SpreadsheetApp.openById(id);
  const ativo = SpreadsheetApp.getActiveSpreadsheet();
  if (!ativo) throw new Error('Folha de cálculo não encontrada. Executa "Instalar / Reparar" no menu da folha.');
  return ativo;
}

function aba_(nome) {
  const sh = ss_().getSheetByName(nome);
  if (!sh) throw new Error('A aba "' + nome + '" não existe. Executa "Instalar / Reparar".');
  return sh;
}

/** Lê uma aba como lista de objetos {cabeçalho: valor, _linha: n}. */
function lerTabela_(nome) {
  const sh = aba_(nome);
  const ult = sh.getLastRow();
  if (ult < 2) return [];
  const cab = CAB[nome];
  // Se a folha ainda não tem as colunas novas (antes de "Instalar / Reparar"), lê só as que existem.
  const nCol = Math.min(cab.length, sh.getMaxColumns());
  const dados = sh.getRange(2, 1, ult - 1, nCol).getValues();
  const out = [];
  for (let i = 0; i < dados.length; i++) {
    const linha = dados[i];
    if (linha[0] === '' || linha[0] === null) continue;
    const o = { _linha: i + 2 };
    for (let c = 0; c < cab.length; c++) o[cab[c]] = c < nCol ? linha[c] : '';
    out.push(o);
  }
  return out;
}

/** Atualiza colunas (por nome de cabeçalho) de uma linha já existente. */
function atualizarLinha_(nome, linha, campos) {
  const sh = aba_(nome);
  const cab = CAB[nome];
  Object.keys(campos).forEach(function (k) {
    const c = cab.indexOf(k);
    if (c < 0) throw new Error('Coluna desconhecida: ' + k);
    sh.getRange(linha, c + 1).setValue(campos[k]);
  });
  limparCache_();
}

function props_() { return PropertiesService.getScriptProperties(); }

let CFG_CACHE_ = null;
function cfg_(chave, padrao) {
  if (!CFG_CACHE_) {
    CFG_CACHE_ = {};
    try {
      lerTabela_(ABA.CFG).forEach(function (r) { CFG_CACHE_[String(r['Chave']).trim()] = r['Valor']; });
    } catch (e) { /* aba ainda não existe */ }
  }
  const v = CFG_CACHE_[chave];
  return (v === undefined || v === '') ? padrao : v;
}
function cfgSim_(chave, padrao) { return semAcentos_(String(cfg_(chave, padrao))).toUpperCase() === 'SIM'; }

function agora_() { return new Date(); }

function fmtData_(d, padrao) {
  if (!d) return '';
  if (!(d instanceof Date)) d = new Date(d);
  return Utilities.formatDate(d, APP.FUSO, padrao || 'yyyy-MM-dd');
}

function mesAtual_() { return fmtData_(agora_(), 'yyyy-MM'); }
function hoje_() { return fmtData_(agora_()); }

/** Converte "AAAA-MM-DD" em Date ao meio-dia (evita saltos de dia por fuso). */
function dataDeTexto_(s) {
  if (s instanceof Date) return s;
  if (!s) return agora_();
  const m = String(s).match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return agora_();
  return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12, 0, 0);
}

/** Valida e normaliza uma data "AAAA-MM-DD" (ou vazio = hoje). Rejeita datas absurdas. */
function dataValida_(s) {
  if (!s) return hoje_();
  const iso = s instanceof Date ? fmtData_(s) : String(s).slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) throw new Error('Data inválida: ' + s);
  const d = dataDeTexto_(iso);
  if (isNaN(d.getTime())) throw new Error('Data inválida: ' + s);
  const dias = (d.getTime() - agora_().getTime()) / 86400000;
  if (dias > 2) throw new Error('A data não pode estar no futuro.');
  if (dias < -3650) throw new Error('Data demasiado antiga.');
  return iso;
}

function arred_(n) { return Math.round((Number(n) || 0) * 100) / 100; }
function num_(v) { const n = Number(v); return isFinite(n) ? n : 0; }

/** Formata 25000 → "25.000,00 MT" (formato usado em Moçambique). */
function mt_(n) {
  const v = arred_(n);
  const neg = v < 0;
  const partes = Math.abs(v).toFixed(2).split('.');
  const inteiro = partes[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return (neg ? '-' : '') + inteiro + ',' + partes[1] + ' MT';
}

function semAcentos_(s) {
  return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

/** Texto seguro para a folha: sem fórmulas e com tamanho limitado. */
function textoSeguro_(s, max) {
  return String(s === null || s === undefined ? '' : s).replace(/^[=+\-@]+/, '').replace(/\s+/g, ' ').trim().slice(0, max || 120);
}

/** Nomes de cores comuns (para perceber "vendi 1 banheira rosa"). */
const CORES_CONHECIDAS = ['rosa', 'azul', 'azul bebe', 'verde', 'amarelo', 'amarela', 'branco', 'branca', 'preto', 'preta', 'cinza', 'cinzento', 'vermelho', 'vermelha',
  'castanho', 'castanha', 'bege', 'lilas', 'roxo', 'roxa', 'laranja', 'dourado', 'dourada', 'prateado', 'prateada', 'creme', 'turquesa', 'vinho', 'bordo', 'nude', 'multicolor'];

/** Lista de cores a partir de texto ("rosa, Azul;verde") ou lista. Sem repetidas, primeira letra maiúscula, máx. 12. */
function listaCores_(v) {
  const partes = Array.isArray(v) ? v : String(v === null || v === undefined ? '' : v).split(/[,;\/\n]+/);
  const out = [];
  partes.forEach(function (c) {
    let t = textoSeguro_(c, 25);
    if (!t) return;
    t = t.charAt(0).toUpperCase() + t.slice(1).toLowerCase();
    if (!out.some(function (x) { return semAcentos_(x) === semAcentos_(t); })) out.push(t);
  });
  return out.slice(0, 12);
}

/** Valida a cor escolhida numa venda contra as cores do produto. Devolve a cor com o nome registado ('' se não houver). */
function corDaVenda_(cor, cores, produto) {
  const c = textoSeguro_(cor, 25);
  if (!c) return '';
  if (!cores || !cores.length) return c.charAt(0).toUpperCase() + c.slice(1).toLowerCase();
  const achada = cores.filter(function (x) { return semAcentos_(x) === semAcentos_(c); })[0];
  if (!achada) throw new Error('A cor "' + c + '" não está registada em ' + produto + '. Cores: ' + cores.join(', ') + '.');
  return achada;
}

/** Tira uma cor conhecida do fim/meio do nome ("banheira rosa" → {nome:'banheira', cor:'rosa'}). */
function separarCor_(texto) {
  const t = String(texto || '');
  const n = semAcentos_(t);
  const lista = CORES_CONHECIDAS.slice().sort(function (a, b) { return b.length - a.length; });
  for (let i = 0; i < lista.length; i++) {
    const re = new RegExp('(^|\\s)(de cor |cor )?' + lista[i] + '(\\s|$)');
    const m = n.match(re);
    if (m) {
      const fim = m.index + m[0].length - m[3].length;
      const base = n.length === t.length ? t : n;
      return { nome: (base.slice(0, m.index) + ' ' + base.slice(fim)).replace(/\s+/g, ' ').trim(), cor: lista[i] };
    }
  }
  return { nome: t, cor: '' };
}

function novoId_(prefixo) {
  return prefixo + '-' + Utilities.formatDate(agora_(), APP.FUSO, 'yyMMddHHmmss') + '-' +
    Utilities.getUuid().slice(0, 4).toUpperCase();
}

function sha256_(texto) {
  const bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, texto, Utilities.Charset.UTF_8);
  return bytes.map(function (b) { return ('0' + (b & 0xff).toString(16)).slice(-2); }).join('');
}

/** Executa fn com bloqueio exclusivo para evitar escritas simultâneas e duplicações. */
function comBloqueio_(fn) {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) throw new Error('O sistema está ocupado. Tenta novamente dentro de segundos.');
  try { return fn(); } finally { lock.releaseLock(); limparCache_(); }
}

/** Primeira linha livre (coluna A vazia). */
function proximaLinha_(sh) {
  const n = sh.getLastRow();
  if (n < 2) return 2;
  const col = sh.getRange(2, 1, n - 1, 1).getValues();
  for (let i = col.length - 1; i >= 0; i--) if (col[i][0] !== '' && col[i][0] !== null) return i + 3;
  return 2;
}

/** Escreve uma linha na primeira linha livre e devolve o número da linha. */
function inserirLinha_(nome, valores) {
  const sh = aba_(nome);
  const r = proximaLinha_(sh);
  sh.getRange(r, 1, 1, valores.length).setValues([valores]);
  limparCache_();
  return r;
}

/** Converte um objeto lido da folha num objeto simples (sem _linha) com datas em texto. */
function limpar_(o) {
  const out = {};
  Object.keys(o).forEach(function (k) {
    if (k === '_linha') return;
    out[k] = o[k] instanceof Date ? fmtData_(o[k]) : o[k];
  });
  return out;
}

/** Procura um nome numa lista de forma tolerante (sem acentos, plural, início de palavra). */
function parecido_(a, b) {
  const x = singular_(semAcentos_(a).trim()), y = singular_(semAcentos_(b).trim());
  return !!x && !!y && (x === y);
}
function singular_(s) {
  return String(s).split(/\s+/).map(function (p) {
    if (p.length > 4 && /oes$|aes$/.test(p)) return p.slice(0, -3) + 'ao';
    if (p.length > 4 && /res$|zes$|les$/.test(p)) return p.slice(0, -2);
    if (p.length > 3 && /ns$/.test(p)) return p.slice(0, -2) + 'm';
    if (p.length > 3 && /s$/.test(p) && !/ss$/.test(p)) return p.slice(0, -1);
    return p;
  }).join(' ');
}

// ======================================================================
// Setup.gs
// ======================================================================
/**
 * Setup.gs — cria as abas, cabeçalhos, validações e formatação, o menu da folha,
 * as senhas das lojas e os gatilhos automáticos. Pode ser executado várias vezes sem perder dados.
 */

const COR = { VERDE: '#0B3B32', VERDE2: '#145446', DOURADO: '#C9A227', CLARO: '#F2F7F4', BRANCO: '#FFFFFF' };

function onOpen() {
  SpreadsheetApp.getUi().createMenu('🌉 Ponte Negócios')
    .addItem('1. Instalar / Reparar', 'instalar')
    .addItem('2. Definir senha de uma loja', 'definirSenhaMenu')
    .addItem('3. Guardar chave Gemini', 'guardarChaveGeminiMenu')
    .addItem('4. Ativar backups e automatismos', 'ativarAutomatismos')
    .addItem('5. Importar produtos da Ninho (planilha antiga)', 'importarProdutosNinho')
    .addSeparator()
    .addItem('Fazer backup agora', 'backupAgoraMenu')
    .addItem('Executar testes', 'executarTestesMenu')
    .addItem('Terminar todas as sessões', 'terminarSessoesMenu')
    .addToUi();
}

function instalar() {
  const ss = SpreadsheetApp.getActiveSpreadsheet() || ss_();
  props_().setProperty('SHEET_ID', ss.getId());
  ss.setSpreadsheetTimeZone(APP.FUSO);
  ss.setSpreadsheetLocale('pt_PT');

  Object.keys(CAB).forEach(function (nome) { prepararAba_(ss, nome); });

  preencherSeVazia_(ABA.CFG, CFG_PADRAO);
  preencherSeVazia_(ABA.CAT, CATEGORIAS_PADRAO);
  garantirLojasPadrao_();
  lojas_().forEach(function (l) {
    garantirContasLoja_(l.nome);
    if (l.tipo === TIPO_LOJA.SERV) garantirServicos_(l.nome);
  });

  aplicarValidacoes_();

  ['Página1', 'Folha1', 'Sheet1'].forEach(function (n) {
    const sh = ss.getSheetByName(n);
    if (sh && sh.getLastRow() === 0 && ss.getSheets().length > 1) ss.deleteSheet(sh);
  });
  ss.setActiveSheet(aba_(ABA.VEN));

  auditar_('INSTALAR', 'SISTEMA', '', 'Instalação/reparação v' + APP.VERSAO, 'EDITOR', '');
  avisar_('✅ Instalação concluída!\n\nAbas criadas para as lojas: ' + lojas_().map(function (l) { return l.nome; }).join(', ') +
    '.\n\nPróximo passo: menu 🌉 Ponte Negócios → 2. Definir senha de uma loja (faz para cada loja).');
}

/** Junta as lojas padrão que faltem (por nome) e completa o tipo e as cores das que estão em branco. */
function garantirLojasPadrao_() {
  const sh = aba_(ABA.LOJ);
  const todas = lerTabela_(ABA.LOJ);
  LOJAS_PADRAO.forEach(function (l) {
    const ex = todas.filter(function (x) { return semAcentos_(x['Nome']) === semAcentos_(l[0]); })[0];
    if (!ex) {
      inserirLinha_(ABA.LOJ, ['LJ-' + (todas.length + 1) + '-' + sha256_(l[0]).slice(0, 4), l[0], l[1], l[2], l[3], 'SIM', agora_(), l[4], l[5], l[6], l[7], l[8]]);
      todas.push({ 'Nome': l[0] });
    } else if (!ex['Tipo'] || !ex['Cor Principal'] || (l[8] && !ex['Estilo'])) {
      atualizarLinha_(ABA.LOJ, ex._linha, { 'Tipo': ex['Tipo'] || l[4], 'Cor Principal': ex['Cor Principal'] || l[5], 'Cor Destaque': ex['Cor Destaque'] || l[6], 'Cor Fundo': ex['Cor Fundo'] || l[7], 'Estilo': ex['Estilo'] || l[8] });
    }
  });
  limparCache_();
}

/** Cria os serviços iniciais (convites Essência, Encanto, Eterno) numa loja de serviços sem produtos. */
function garantirServicos_(lojaNome) {
  const tem = lerTabela_(ABA.PRO).some(function (p) { return p['Loja'] === lojaNome; });
  if (tem) return;
  const linhas = SERVICOS_CONVITES.map(function (s) {
    return [novoId_('PR'), lojaNome, s[0], s[1], s[2], 0, 0, 0, 0, 0, 0, 0, 'SIM', agora_(), 'SIM'];
  });
  const sh = aba_(ABA.PRO);
  sh.getRange(proximaLinha_(sh), 1, linhas.length, linhas[0].length).setValues(linhas);
  limparCache_();
}

/** Cria as contas padrão (Carteira, M-Pesa…) de uma loja, se ainda não existirem. */
function garantirContasLoja_(lojaNome) {
  const existentes = lerTabela_(ABA.CON).filter(function (c) { return c['Loja'] === lojaNome; }).map(function (c) { return c['Nome']; });
  const novas = CONTAS_PADRAO.filter(function (c) { return existentes.indexOf(c[0]) < 0; })
    .map(function (c) { return [novoId_('CT'), lojaNome, c[0], c[1], c[2], 0, 'SIM', agora_()]; });
  if (novas.length) {
    const sh = aba_(ABA.CON);
    sh.getRange(proximaLinha_(sh), 1, novas.length, novas[0].length).setValues(novas);
    limparCache_();
  }
}

function prepararAba_(ss, nome) {
  let sh = ss.getSheetByName(nome);
  if (!sh) sh = ss.insertSheet(nome);
  const cab = CAB[nome];
  if (sh.getMaxColumns() < cab.length) sh.insertColumnsAfter(sh.getMaxColumns(), cab.length - sh.getMaxColumns());
  sh.getRange(1, 1, 1, cab.length).setValues([cab])
    .setFontWeight('bold').setFontColor(COR.BRANCO).setBackground(COR.VERDE)
    .setHorizontalAlignment('center').setVerticalAlignment('middle');
  sh.setFrozenRows(1);
  sh.setRowHeight(1, 32);
  sh.setTabColor([ABA.HIS, ABA.CFG, ABA.REL].indexOf(nome) >= 0 ? COR.DOURADO : COR.VERDE2);
  if (!sh.getBandings().length) {
    sh.getRange(1, 1, sh.getMaxRows(), cab.length).applyRowBanding(SpreadsheetApp.BandingTheme.GREEN, true, false)
      .setHeaderRowColor(COR.VERDE).setFirstRowColor(COR.BRANCO).setSecondRowColor(COR.CLARO);
  }
  for (let c = 1; c <= cab.length; c++) sh.setColumnWidth(c, 130);

  const dinheiro = '#,##0.00 "MT"';
  const formatos = {
    'Data': 'dd/mm/yyyy', 'Data Pedido': 'dd/mm/yyyy', 'Data Evento': 'dd/mm/yyyy', 'Prazo Entrega': 'dd/mm/yyyy', 'Criado Em': 'dd/mm/yyyy hh:mm', 'Vencimento': 'dd/mm/yyyy', 'Última Atualização': 'dd/mm/yyyy hh:mm',
    'Valor': dinheiro, 'Custo': dinheiro, 'Preço': dinheiro, 'Preço Revenda': dinheiro, 'Subtotal': dinheiro, 'Desconto': dinheiro, 'Total': dinheiro, 'Lucro': dinheiro, 'Pago na Hora': dinheiro,
    'Em Falta': dinheiro, 'Pago': dinheiro, 'Restante': dinheiro, 'Saldo Inicial': dinheiro, 'Preço Unit.': dinheiro,
    'Custo Unit.': dinheiro, 'Preço Fornecedor': dinheiro, 'Meu Preço': dinheiro, 'Lucro Unid.': dinheiro,
    'Preço Combinado': dinheiro, 'Margem %': '0%'
  };
  cab.forEach(function (h, i) {
    if (formatos[h]) sh.getRange(2, i + 1, Math.max(sh.getMaxRows() - 1, 1), 1).setNumberFormat(formatos[h]);
  });
  if (nome === ABA.HIS) sh.getRange('A2:A').setNumberFormat('dd/mm/yyyy hh:mm:ss');
  ['Descrição', 'Detalhes', 'Notas', 'Nome', 'Produto'].forEach(function (h) {
    if (cab.indexOf(h) >= 0) sh.setColumnWidth(cab.indexOf(h) + 1, 220);
  });
  if (nome === ABA.CAI) sh.hideColumns(CAB[ABA.CAI].indexOf('Impressão') + 1);
  if (nome === ABA.CFG) { sh.setColumnWidth(1, 220); sh.setColumnWidth(2, 220); sh.setColumnWidth(3, 460); }
}

function preencherSeVazia_(nome, linhas) {
  const sh = aba_(nome);
  if (sh.getLastRow() >= 2) {
    // acrescenta entradas novas (por nome/chave) sem apagar as existentes
    const existentes = lerTabela_(nome).map(function (r) { return r[CAB[nome][0]]; });
    const novas = linhas.filter(function (l) { return existentes.indexOf(l[0]) < 0; });
    if (novas.length) sh.getRange(proximaLinha_(sh), 1, novas.length, novas[0].length).setValues(novas);
    return;
  }
  sh.getRange(2, 1, linhas.length, linhas[0].length).setValues(linhas);
}

function aplicarValidacoes_() {
  const lista = function (valores) {
    return SpreadsheetApp.newDataValidation().requireValueInList(valores, true).setAllowInvalid(false).build();
  };
  const positivo = SpreadsheetApp.newDataValidation().requireNumberGreaterThanOrEqualTo(0).setAllowInvalid(false).build();
  const simNao = lista(['SIM', 'NÃO']);
  aba_(ABA.LOJ).getRange('F2:F').setDataValidation(simNao);
  aba_(ABA.PRO).getRange('F2:J').setDataValidation(positivo);
  aba_(ABA.PRO).getRange('M2:M').setDataValidation(simNao);
  aba_(ABA.PRO).getRange('O2:O').setDataValidation(simNao);
  aba_(ABA.LOJ).getRange('H2:H').setDataValidation(lista([TIPO_LOJA.PROD, TIPO_LOJA.SERV]));
  aba_(ABA.LOJ).getRange('L2:L').setDataValidation(lista(ESTILOS_LOJA));
  aba_(ABA.PED).getRange('J2:J').setDataValidation(lista(ESTADOS_PEDIDO));
  aba_(ABA.FOR).getRange('G2:H').setDataValidation(positivo);
  aba_(ABA.FOR).getRange('K2:K').setDataValidation(simNao);
  aba_(ABA.CON).getRange('G2:G').setDataValidation(simNao);
  aba_(ABA.CON).getRange('D2:D').setDataValidation(lista(['Dinheiro', 'Carteira Móvel', 'Banco', 'Outra']));
  aba_(ABA.CTT).getRange('C2:C').setDataValidation(lista(['CLIENTE', 'REVENDEDOR', 'FORNECEDOR', 'AMIGO']));
  aba_(ABA.CAT).getRange('B2:B').setDataValidation(lista([TIPO.ENT, TIPO.SAI, TIPO.TRF]));
  aba_(ABA.CAI).getRange('D2:D').setDataValidation(lista([TIPO.ENT, TIPO.SAI, TIPO.TRF]));
  aba_(ABA.CAI).getRange('E2:E').setDataValidation(positivo);
  aba_(ABA.FIA).getRange('C2:C').setDataValidation(lista([FIADO.REC, FIADO.PAG]));

  const cai = aba_(ABA.CAI);
  cai.setConditionalFormatRules([
    SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied('=$N2="APAGADO"')
      .setFontColor('#9AA5A0').setStrikethrough(true).setRanges([cai.getRange('A2:N')]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied('=$D2="SAÍDA"')
      .setFontColor('#B3261E').setRanges([cai.getRange('E2:E')]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied('=$D2="ENTRADA"')
      .setFontColor('#1E7B4F').setRanges([cai.getRange('E2:E')]).build()
  ]);
  const ven = aba_(ABA.VEN);
  ven.setConditionalFormatRules([
    SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied('=$O2="ANULADA"')
      .setFontColor('#9AA5A0').setStrikethrough(true).setRanges([ven.getRange('A2:R')]).build()
  ]);
  const pro = aba_(ABA.PRO);
  pro.setConditionalFormatRules([
    SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied('=AND($A2<>"",$I2<=$J2)')
      .setBackground('#FBEFC8').setRanges([pro.getRange('I2:I')]).build()
  ]);
}

/* ======================== Ações do menu ======================== */

function definirSenhaMenu() {
  const ui = SpreadsheetApp.getUi();
  const nomes = lojas_().map(function (l) { return l.nome; });
  const r1 = ui.prompt('Senha de uma loja', 'Para que loja? Escreve exatamente um destes nomes:\n\n' + nomes.join('\n'), ui.ButtonSet.OK_CANCEL);
  if (r1.getSelectedButton() !== ui.Button.OK) return;
  const loja = resolverLoja_(r1.getResponseText().trim());
  if (!loja) { ui.alert('❌ Loja não encontrada. Nomes possíveis: ' + nomes.join(', ')); return; }
  const r2 = ui.prompt('Senha da loja ' + loja.nome,
    'Cria uma senha (mínimo 8 caracteres) para entrar na app com a loja "' + loja.nome + '".\n' +
    'NÃO uses o PIN do banco nem do M-Pesa — esta senha é só para esta app.', ui.ButtonSet.OK_CANCEL);
  if (r2.getSelectedButton() !== ui.Button.OK) return;
  try {
    definirSenha_(loja.nome, r2.getResponseText());
    ui.alert('✅ Senha da loja "' + loja.nome + '" guardada com segurança (só fica guardado o hash).\n\nRepete para a outra loja, depois: 3. Guardar chave Gemini.');
  } catch (e) { ui.alert('❌ ' + e.message); }
}

function guardarChaveGeminiMenu() {
  const ui = SpreadsheetApp.getUi();
  const r = ui.prompt('Chave Gemini',
    'Cola aqui a chave obtida em aistudio.google.com (as chaves novas começam por "AQ.").\n' +
    'Fica guardada nas Propriedades do Script, não na folha.', ui.ButtonSet.OK_CANCEL);
  if (r.getSelectedButton() !== ui.Button.OK) return;
  const chave = r.getResponseText().trim();
  if (chave.length < 20) { ui.alert('❌ Chave inválida.'); return; }
  props_().setProperty('GEMINI_API_KEY', chave);
  const teste = testarGemini_();
  ui.alert(teste.ok ? '✅ Gemini ligado! Resposta de teste: ' + teste.msg
    : '⚠️ A chave foi guardada mas o teste falhou: ' + teste.msg + '\n\nO assistente funciona na mesma com o motor de regras.');
  auditar_('CONFIGURAR', 'GEMINI', '', 'Chave Gemini atualizada', 'EDITOR', '');
}

function backupAgoraMenu() { avisar_('✅ Backup criado:\n' + fazerBackup_('MANUAL')); }

function terminarSessoesMenu() {
  props_().deleteProperty('SESSOES');
  auditar_('SEGURANCA', 'SESSAO', '', 'Todas as sessões terminadas', 'EDITOR', '');
  avisar_('✅ Todas as sessões foram terminadas. Terás de voltar a entrar na app.');
}

function avisar_(msg) {
  try { SpreadsheetApp.getUi().alert(msg); } catch (e) { Logger.log(msg); }
}

/** Auditoria de todas as ações (aba HISTÓRICO). */
function auditar_(acao, entidade, id, detalhes, origem, loja) {
  try {
    const l = loja === undefined ? (LOJA_ATUAL_ || '') : loja;
    inserirLinha_(ABA.HIS, [agora_(), l, acao, entidade, String(id || ''), textoSeguro_(detalhes, 500), origem || '']);
  } catch (e) { Logger.log('auditoria falhou: ' + e.message); }
}

// ======================================================================
// Auth.gs
// ======================================================================
/**
 * Auth.gs — entrada por loja.
 * - Cada loja tem a SUA senha (hash SHA-256 com sal e 2000 iterações, nas Propriedades do Script).
 * - A sessão fica presa à loja: com a sessão da Ninho não se vê nada da Kairós (e vice-versa).
 * - Bloqueio de 15 minutos após 5 tentativas falhadas (por loja).
 */

const SESSAO_DIAS = 30;
const MAX_SESSOES = 12;
const MAX_TENTATIVAS = 5;

function chaveLoja_(loja) { return sha256_('loja|' + semAcentos_(loja)).slice(0, 16); }

function hashSenha_(senha, sal) {
  let h = sal + '|' + senha;
  for (let i = 0; i < 2000; i++) h = sha256_(h + '|' + sal);
  return h;
}

function lojas_() {
  return lerTabela_(ABA.LOJ).filter(function (l) { return String(l['Ativa']).toUpperCase() !== 'NÃO'; })
    .map(function (l) {
      return {
        id: l['ID'], nome: String(l['Nome']), telefone: String(l['Telefone'] || ''), morada: String(l['Morada'] || ''),
        notaRecibo: String(l['Nota Recibo'] || ''), linha: l._linha,
        tipo: String(l['Tipo'] || '').toUpperCase() === TIPO_LOJA.SERV ? TIPO_LOJA.SERV : TIPO_LOJA.PROD,
        cores: { principal: corValida_(l['Cor Principal']), destaque: corValida_(l['Cor Destaque']), fundo: corValida_(l['Cor Fundo']), estilo: ESTILOS_LOJA.indexOf(String(l['Estilo'] || '').toUpperCase()) >= 0 ? String(l['Estilo']).toUpperCase() : '' }
      };
    });
}

/** Aceita só cores #RRGGBB (o valor vai para o CSS da app). */
function corValida_(v) { const c = String(v || '').trim(); return /^#[0-9A-Fa-f]{6}$/.test(c) ? c.toUpperCase() : ''; }

function resolverLoja_(nome) {
  const lista = lojas_();
  return lista.filter(function (l) { return l.nome === nome; })[0] ||
    lista.filter(function (l) { return semAcentos_(l.nome) === semAcentos_(nome); })[0] || null;
}

function definirSenha_(lojaNome, senha) {
  const loja = resolverLoja_(lojaNome);
  if (!loja) throw new Error('Loja não encontrada: ' + lojaNome);
  senha = String(senha || '');
  if (senha.length < 8) throw new Error('A senha deve ter pelo menos 8 caracteres.');
  if (/^\d{4,6}$/.test(senha)) throw new Error('Não uses um PIN numérico curto. Escolhe uma senha mais forte.');
  const sal = Utilities.getUuid();
  const k = chaveLoja_(loja.nome);
  const p = {};
  p['SENHA_SAL_' + k] = sal;
  p['SENHA_HASH_' + k] = hashSenha_(senha, sal);
  props_().setProperties(p);
  // termina as sessões antigas desta loja
  const sessoes = lerSessoes_();
  Object.keys(sessoes).forEach(function (h) { if (sessoes[h].loja === loja.nome) delete sessoes[h]; });
  guardarSessoes_(sessoes);
  auditar_('SEGURANCA', 'SENHA', loja.nome, 'Senha da loja definida/alterada; sessões antigas terminadas', 'EDITOR', loja.nome);
}

function senhaDefinida_(lojaNome) { return !!props_().getProperty('SENHA_HASH_' + chaveLoja_(lojaNome)); }

function login_(lojaNome, senha, dispositivo) {
  const loja = resolverLoja_(String(lojaNome || ''));
  if (!loja) throw new Error('Escolhe a loja.');
  if (!senhaDefinida_(loja.nome)) throw new Error('A senha da loja "' + loja.nome + '" ainda não foi definida. Na folha: menu 🌉 Ponte Negócios → Definir senha de uma loja.');
  const cache = CacheService.getScriptCache();
  const chaveFalhas = 'login_falhas_' + chaveLoja_(loja.nome);
  const falhas = Number(cache.get(chaveFalhas) || 0);
  if (falhas >= MAX_TENTATIVAS) throw new Error('Demasiadas tentativas. Aguarda 15 minutos.');

  const k = chaveLoja_(loja.nome);
  const p = props_().getProperties();
  const ok = hashSenha_(String(senha || ''), p['SENHA_SAL_' + k]) === p['SENHA_HASH_' + k];
  if (!ok) {
    cache.put(chaveFalhas, String(falhas + 1), 900);
    auditar_('SEGURANCA', 'LOGIN', loja.nome, 'Tentativa de entrada falhada (' + (falhas + 1) + ')', 'APP', loja.nome);
    throw new Error('Senha incorreta.');
  }
  cache.remove(chaveFalhas);

  const token = Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, '');
  const sessoes = lerSessoes_();
  const chaves = Object.keys(sessoes).sort(function (a, b) { return sessoes[a].criado - sessoes[b].criado; });
  while (chaves.length >= MAX_SESSOES) delete sessoes[chaves.shift()];
  sessoes[sha256_(token)] = {
    loja: loja.nome,
    criado: Date.now(),
    exp: Date.now() + SESSAO_DIAS * 86400000,
    disp: String(dispositivo || 'desconhecido').slice(0, 60)
  };
  guardarSessoes_(sessoes);
  auditar_('SEGURANCA', 'LOGIN', loja.nome, 'Entrada com sucesso: ' + String(dispositivo || '').slice(0, 60), 'APP', loja.nome);
  return { token: token, loja: loja.nome, expira: new Date(Date.now() + SESSAO_DIAS * 86400000).toISOString() };
}

function logout_(token) {
  const sessoes = lerSessoes_();
  delete sessoes[sha256_(String(token || ''))];
  guardarSessoes_(sessoes);
}

/** Devolve o nome da loja da sessão, ou null se o token não for válido. */
function lojaDoToken_(token) {
  if (!token || String(token).length < 40) return null;
  const sessoes = lerSessoes_();
  const h = sha256_(String(token));
  const s = sessoes[h];
  if (!s) return null;
  if (s.exp < Date.now()) { delete sessoes[h]; guardarSessoes_(sessoes); return null; }
  if (!resolverLoja_(s.loja)) return null; // loja desativada
  return s.loja;
}

/** Comparação em tempo constante. */
function comparar_(a, b) {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

function lerSessoes_() {
  try { return JSON.parse(props_().getProperty('SESSOES') || '{}'); } catch (e) { return {}; }
}
function guardarSessoes_(s) { props_().setProperty('SESSOES', JSON.stringify(s)); }

// ======================================================================
// Negocio.gs
// ======================================================================
/**
 * Negocio.gs — regras do negócio (sempre só da loja atual):
 * contas e caixa, produtos e stock, produtos de fornecedores (sem stock próprio),
 * stock deixado com amigos, vendas, compras, fiado (a receber / a pagar), lucro e painel.
 *
 * LUCRO = vendas − custo dos produtos vendidos − despesas.
 * Compras de mercadoria NÃO são despesa (passam a ser stock); levantamentos do dono NÃO são despesa.
 */

/* ============================ Contas e categorias ============================ */

function contas_() {
  return daLoja_(ABA.CON).filter(function (c) { return String(c['Ativa']).toUpperCase() !== 'NÃO'; }).map(function (c) {
    return {
      id: c['ID'], nome: String(c['Nome']), tipo: String(c['Tipo'] || ''), inicial: num_(c['Saldo Inicial']),
      apelidos: String(c['Apelidos'] || '').split(',').map(function (s) { return semAcentos_(s).trim(); }).filter(String),
      _linha: c._linha
    };
  });
}

function resolverConta_(nome) {
  if (!nome) return null;
  const n = semAcentos_(nome).trim();
  const lista = contas_();
  const c = lista.filter(function (x) { return semAcentos_(x.nome) === n || x.apelidos.indexOf(n) >= 0; })[0];
  return c ? c.nome : null;
}

function contaOuPadrao_(nome) {
  if (nome) {
    const c = resolverConta_(nome);
    if (!c) throw new Error('Conta desconhecida: ' + nome + '. Contas: ' + contas_().map(function (x) { return x.nome; }).join(', '));
    return c;
  }
  return resolverConta_(cfg_('CONTA_PADRAO', 'Carteira')) || (contas_()[0] || {}).nome;
}

function criarConta_(d) {
  const nome = textoSeguro_(d.nome, 40);
  if (!nome) throw new Error('Indica o nome da conta.');
  if (resolverConta_(nome)) throw new Error('Já existe uma conta com esse nome.');
  return comBloqueio_(function () {
    const id = novoId_('CT');
    inserirLinha_(ABA.CON, [id, loja_(), nome, textoSeguro_(d.tipo || 'Outra', 20), semAcentos_(textoSeguro_(d.apelidos, 120)),
      arred_(d.saldoInicial), 'SIM', agora_()]);
    auditar_('CRIAR', 'CONTA', id, nome, 'APP');
    return { id: id, nome: nome };
  });
}

function atualizarConta_(d) {
  return comBloqueio_(function () {
    const c = contas_().filter(function (x) { return x.id === d.id; })[0];
    if (!c) throw new Error('Conta não encontrada.');
    const campos = {};
    if (d.saldoInicial !== undefined) campos['Saldo Inicial'] = arred_(d.saldoInicial);
    if (d.ativa !== undefined) campos['Ativa'] = d.ativa ? 'SIM' : 'NÃO';
    atualizarLinha_(ABA.CON, c._linha, campos);
    auditar_('EDITAR', 'CONTA', c.id, JSON.stringify(campos), 'APP');
    return { ok: true };
  });
}

let CATS_CACHE_ = null;
function categorias_() {
  if (CATS_CACHE_) return CATS_CACHE_;
  CATS_CACHE_ = lerTabela_(ABA.CAT).map(function (c) {
    return {
      nome: String(c['Nome']), tipo: String(c['Tipo']), grupo: String(c['Grupo'] || 'DESPESA'), icone: String(c['Ícone'] || ''),
      palavras: String(c['Palavras-chave'] || '').split(',').map(function (s) { return semAcentos_(s).trim(); }).filter(String)
    };
  });
  return CATS_CACHE_;
}

function categoria_(nome) {
  return categorias_().filter(function (c) { return c.nome === nome; })[0] ||
    categorias_().filter(function (c) { return semAcentos_(c.nome) === semAcentos_(nome); })[0] || null;
}

/** Categorias de despesa do negócio (grupo DESPESA). */
function categoriasDespesa_() { return categorias_().filter(function (c) { return c.tipo === TIPO.SAI && c.grupo === 'DESPESA'; }); }

/* ============================ Caixa (dinheiro) ============================ */

function caixa_() {
  return daLoja_(ABA.CAI).map(function (r) {
    return {
      id: r['ID'], data: fmtData_(r['Data']), tipo: String(r['Tipo']), valor: num_(r['Valor']), categoria: String(r['Categoria']),
      conta: String(r['Conta'] || ''), contaDestino: String(r['Conta Destino'] || ''), descricao: String(r['Descrição'] || ''),
      referencia: String(r['Referência'] || ''), origem: String(r['Origem'] || ''),
      criado: r['Criado Em'] instanceof Date ? r['Criado Em'].getTime() : 0,
      impressao: String(r['Impressão'] || ''), estado: String(r['Estado'] || ESTADO.ATIVO), _linha: r._linha
    };
  });
}

/**
 * Regista um movimento de dinheiro.
 * d: {tipo, valor, categoria, conta, contaDestino, data, descricao, referencia, forcar}
 * Movimentos manuais (sem referência) com o mesmo conteúdo nos últimos 3 min exigem confirmação.
 */
function registarCaixa_(d, origem) {
  const tipo = String(d.tipo || '');
  if ([TIPO.ENT, TIPO.SAI, TIPO.TRF].indexOf(tipo) < 0) throw new Error('Tipo inválido.');
  const valor = arred_(d.valor);
  if (!(valor > 0)) throw new Error('O valor tem de ser maior que zero.');
  if (valor > 1e9) throw new Error('Valor demasiado alto.');
  const conta = contaOuPadrao_(d.conta);
  let destino = '';
  let categoria;
  if (tipo === TIPO.TRF) {
    destino = resolverConta_(d.contaDestino);
    if (!destino) throw new Error('Indica a conta de destino.');
    if (destino === conta) throw new Error('A conta de origem e de destino são iguais.');
    categoria = CAT_SIS.TRF;
  } else {
    const c = categoria_(d.categoria || (tipo === TIPO.ENT ? CAT_SIS.OUTRAS_ENT : CAT_SIS.OUTRAS_DES));
    if (!c) throw new Error('Categoria desconhecida: ' + d.categoria);
    if (c.tipo !== tipo) throw new Error('A categoria ' + c.nome + ' não é de ' + tipo.toLowerCase() + '.');
    categoria = c.nome;
  }
  const data = dataValida_(d.data);
  const descricao = textoSeguro_(d.descricao, 120);
  const ref = textoSeguro_(d.referencia, 40);
  const impressao = sha256_([tipo, valor, conta, destino, categoria, semAcentos_(descricao)].join('|')).slice(0, 16);

  if (!ref && !d.forcar) {
    const limite = Date.now() - 3 * 60000;
    const dup = caixa_().some(function (m) { return m.estado === ESTADO.ATIVO && m.impressao === impressao && m.criado >= limite; });
    if (dup) {
      const e = new Error('Parece repetido: registaste o mesmo há menos de 3 minutos. Envia de novo com confirmação se for mesmo outro.');
      e.duplicado = true; throw e;
    }
  }
  const id = novoId_('CX');
  inserirLinha_(ABA.CAI, [id, loja_(), dataDeTexto_(data), tipo, valor, categoria, conta, destino, descricao, ref, origem || 'APP', agora_(), impressao, ESTADO.ATIVO]);
  auditar_('CRIAR', 'CAIXA', id, tipo + ' ' + mt_(valor) + ' · ' + categoria + ' · ' + conta + (destino ? '→' + destino : '') + ' · ' + descricao, origem);
  return { id: id, tipo: tipo, valor: valor, categoria: categoria, conta: conta, contaDestino: destino, data: data, descricao: descricao, referencia: ref };
}

/** Despesa, levantamento do dono, entrada do dono, transferência — pela app ou assistente. */
function registarMovimento_(d, origem) {
  return comBloqueio_(function () { return registarCaixa_(d, origem); });
}

function apagarMovimento_(id, confirmar, origem) {
  if (confirmar !== true) { const e = new Error('Confirma que queres apagar este movimento.'); e.confirmar = true; throw e; }
  return comBloqueio_(function () {
    const m = caixa_().filter(function (x) { return x.id === id; })[0];
    if (!m) throw new Error('Movimento não encontrado.');
    if (m.referencia) throw new Error('Este movimento pertence a ' + m.referencia + '. Anula a venda/compra/pagamento em vez de apagar o movimento.');
    atualizarLinha_(ABA.CAI, m._linha, { 'Estado': ESTADO.APAGADO });
    auditar_('APAGAR', 'CAIXA', id, mt_(m.valor) + ' · ' + m.categoria, origem);
    return { ok: true, id: id };
  });
}

function restaurarMovimento_(id, origem) {
  return comBloqueio_(function () {
    const m = caixa_().filter(function (x) { return x.id === id; })[0];
    if (!m) throw new Error('Movimento não encontrado.');
    if (m.referencia) throw new Error('Movimentos de vendas/compras não se restauram aqui.');
    atualizarLinha_(ABA.CAI, m._linha, { 'Estado': ESTADO.ATIVO });
    auditar_('RESTAURAR', 'CAIXA', id, mt_(m.valor), origem);
    return { ok: true };
  });
}

function saldos_() {
  const mapa = {};
  const lista = contas_();
  lista.forEach(function (c) { mapa[c.nome] = c.inicial; });
  caixa_().forEach(function (m) {
    if (m.estado !== ESTADO.ATIVO) return;
    if (m.tipo === TIPO.ENT) mapa[m.conta] = (mapa[m.conta] || 0) + m.valor;
    else if (m.tipo === TIPO.SAI) mapa[m.conta] = (mapa[m.conta] || 0) - m.valor;
    else { mapa[m.conta] = (mapa[m.conta] || 0) - m.valor; mapa[m.contaDestino] = (mapa[m.contaDestino] || 0) + m.valor; }
  });
  const contas = lista.map(function (c) { return { id: c.id, nome: c.nome, tipo: c.tipo, inicial: c.inicial, saldo: arred_(mapa[c.nome]) }; });
  return { contas: contas, total: arred_(contas.reduce(function (s, c) { return s + c.saldo; }, 0)) };
}

function listarMovimentos_(f) {
  f = f || {};
  const p = f.periodo ? periodo_(f.periodo) : null;
  const txt = semAcentos_(f.texto || '');
  return caixa_().filter(function (m) {
    if (!f.apagados && m.estado !== ESTADO.ATIVO) return false;
    if (p && (m.data < p.de || m.data > p.ate)) return false;
    if (f.tipo && m.tipo !== f.tipo) return false;
    if (txt && semAcentos_([m.descricao, m.categoria, m.conta, m.referencia].join(' ')).indexOf(txt) < 0) return false;
    return true;
  }).sort(function (a, b) { return a.data === b.data ? b.criado - a.criado : (a.data < b.data ? 1 : -1); })
    .slice(0, Math.min(Number(f.limite) || 300, 2000)).map(function (m) { const o = Object.assign({}, m); delete o._linha; delete o.impressao; return o; });
}

/* ============================ Contactos ============================ */

function contactos_(tipo) {
  return daLoja_(ABA.CTT).filter(function (c) { return !tipo || c['Tipo'] === tipo; }).map(function (c) {
    return { id: c['ID'], tipo: String(c['Tipo']), nome: String(c['Nome']), telefone: String(c['Telefone'] || ''), notas: String(c['Notas'] || ''), _linha: c._linha };
  });
}

/** Devolve o nome "oficial" do contacto, criando-o se ainda não existir. */
function garantirContacto_(nome, tipo, telefone) {
  nome = textoSeguro_(nome, 60);
  if (!nome) return '';
  const lado = function (t) { return t === 'REVENDEDOR' ? 'CLIENTE' : t; };
  const existente = contactos_().filter(function (c) { return semAcentos_(c.nome) === semAcentos_(nome) && lado(c.tipo) === lado(tipo); })[0];
  if (existente) {
    if (telefone && !existente.telefone) atualizarLinha_(ABA.CTT, existente._linha, { 'Telefone': textoSeguro_(telefone, 20) });
    return existente.nome;
  }
  const outro = contactos_().filter(function (c) { return semAcentos_(c.nome) === semAcentos_(nome); })[0];
  inserirLinha_(ABA.CTT, [novoId_('PS'), loja_(), tipo, outro ? outro.nome : nome, textoSeguro_(telefone, 20), '', agora_()]);
  return outro ? outro.nome : nome;
}

function guardarContacto_(d) {
  return comBloqueio_(function () {
    const tipo = ['CLIENTE', 'REVENDEDOR', 'FORNECEDOR', 'AMIGO'].indexOf(d.tipo) >= 0 ? d.tipo : 'CLIENTE';
    if (d.id) {
      const c = contactos_().filter(function (x) { return x.id === d.id; })[0];
      if (!c) throw new Error('Contacto não encontrado.');
      atualizarLinha_(ABA.CTT, c._linha, { 'Telefone': textoSeguro_(d.telefone, 20), 'Notas': textoSeguro_(d.notas, 200), 'Tipo': tipo });
      return { ok: true };
    }
    if (!textoSeguro_(d.nome, 60)) throw new Error('Indica o nome.');
    const nome = garantirContacto_(d.nome, tipo, d.telefone);
    auditar_('CRIAR', 'CONTACTO', nome, tipo, 'APP');
    return { ok: true, nome: nome };
  });
}

/** Clientes marcados como REVENDEDOR recebem automaticamente o preço de revenda. */
function eRevendedor_(nome) {
  if (!nome) return false;
  return contactos_('REVENDEDOR').some(function (c) { return semAcentos_(c.nome) === semAcentos_(nome); });
}

/* ============================ Produtos (meu stock) ============================ */

function produtos_() {
  const amigos = daLoja_(ABA.AMI);
  return daLoja_(ABA.PRO).map(function (p) {
    const comAmigos = amigos.filter(function (a) { return a['Produto ID'] === p['ID']; })
      .reduce(function (s, a) { return s + comAmigoLinha_(a); }, 0);
    return {
      id: p['ID'], nome: String(p['Nome']), categoria: String(p['Categoria'] || ''),
      apelidos: String(p['Apelidos'] || '').split(',').map(function (s) { return semAcentos_(s).trim(); }).filter(String),
      custo: num_(p['Custo']), preco: num_(p['Preço']), precoRevenda: num_(p['Preço Revenda']), stock: num_(p['Stock']), minimo: num_(p['Stock Mínimo']),
      comAmigos: comAmigos, total: num_(p['Stock']) + comAmigos,
      ativo: String(p['Ativo']).toUpperCase() !== 'NÃO', servico: String(p['Serviço']).toUpperCase() === 'SIM', cores: listaCores_(p['Cores']), _linha: p._linha
    };
  });
}

function produtoPorId_(id) { return produtos_().filter(function (p) { return p.id === id; })[0] || null; }

function produtoPorNome_(nome) {
  if (!nome) return null;
  const n = semAcentos_(nome).trim();
  const lista = produtos_().filter(function (p) { return p.ativo; });
  return lista.filter(function (p) { return semAcentos_(p.nome) === n; })[0] ||
    lista.filter(function (p) { return parecido_(p.nome, n) || p.apelidos.some(function (a) { return parecido_(a, n); }); })[0] ||
    lista.filter(function (p) { return semAcentos_(p.nome).indexOf(n) === 0 && n.length >= 4; })[0] || null;
}

function validarProduto_(d) {
  const custo = arred_(d.custo), preco = arred_(d.preco), revenda = arred_(d.precoRevenda);
  if (custo < 0 || preco < 0 || revenda < 0) throw new Error('Preços não podem ser negativos.');
  return { custo: custo, preco: preco, precoRevenda: revenda };
}

function criarProduto_(d, origem) {
  return comBloqueio_(function () { return criarProdutoInterno_(d, origem); });
}

function criarProdutoInterno_(d, origem) {
  const nome = textoSeguro_(d.nome, 60);
  if (!nome) throw new Error('Indica o nome do produto.');
  if (produtos_().some(function (p) { return semAcentos_(p.nome) === semAcentos_(nome); })) throw new Error('Já existe um produto com o nome "' + nome + '".');
  const v = validarProduto_(d);
  // Numa loja de serviços (ex.: convites) os produtos novos são serviços: não têm stock.
  const servico = d.servico !== undefined ? d.servico === true || String(d.servico).toUpperCase() === 'SIM' : resolverLoja_(loja_()).tipo === TIPO_LOJA.SERV;
  const stock = servico ? 0 : Math.max(0, Math.round(num_(d.stock)));
  const id = novoId_('PR');
  const cores = listaCores_(d.cores);
  inserirLinha_(ABA.PRO, [id, loja_(), nome, semAcentos_(textoSeguro_(d.apelidos, 120)), textoSeguro_(d.categoria, 40), v.custo, v.preco, v.precoRevenda,
    stock, servico ? 0 : Math.max(0, Math.round(num_(d.minimo === undefined ? 2 : d.minimo))), 0, stock, 'SIM', agora_(), servico ? 'SIM' : 'NÃO', cores.join(', ')]);
  auditar_('CRIAR', 'PRODUTO', id, nome + ' · custo ' + mt_(v.custo) + ' · preço ' + mt_(v.preco) + ' · stock ' + stock, origem || 'APP');
  return { id: id, nome: nome, custo: v.custo, preco: v.preco, stock: stock, servico: servico, cores: cores };
}

function atualizarProduto_(d, origem) {
  return comBloqueio_(function () {
    const p = produtoPorId_(d.id);
    if (!p) throw new Error('Produto não encontrado.');
    const campos = {};
    if (d.nome !== undefined) { const n = textoSeguro_(d.nome, 60); if (!n) throw new Error('Nome vazio.'); campos['Nome'] = n; }
    if (d.apelidos !== undefined) campos['Apelidos'] = semAcentos_(textoSeguro_(d.apelidos, 120));
    if (d.categoria !== undefined) campos['Categoria'] = textoSeguro_(d.categoria, 40);
    if (d.custo !== undefined) campos['Custo'] = validarProduto_({ custo: d.custo }).custo;
    if (d.preco !== undefined) campos['Preço'] = validarProduto_({ preco: d.preco }).preco;
    if (d.precoRevenda !== undefined) campos['Preço Revenda'] = validarProduto_({ precoRevenda: d.precoRevenda }).precoRevenda;
    if (d.minimo !== undefined) campos['Stock Mínimo'] = Math.max(0, Math.round(num_(d.minimo)));
    if (d.ativo !== undefined) campos['Ativo'] = d.ativo ? 'SIM' : 'NÃO';
    if (d.servico !== undefined) campos['Serviço'] = d.servico ? 'SIM' : 'NÃO';
    if (d.cores !== undefined) campos['Cores'] = listaCores_(d.cores).join(', ');
    if (d.stock !== undefined) {
      // acerto de inventário (contagem física)
      const novo = Math.round(num_(d.stock));
      if (novo < 0) throw new Error('O stock não pode ser negativo.');
      campos['Stock'] = novo;
      campos['Stock Total'] = novo + p.comAmigos;
      auditar_('ACERTO', 'STOCK', p.id, p.nome + ': ' + p.stock + ' → ' + novo + (d.motivo ? ' · ' + textoSeguro_(d.motivo, 80) : ''), origem || 'APP');
    }
    atualizarLinha_(ABA.PRO, p._linha, campos);
    auditar_('EDITAR', 'PRODUTO', p.id, JSON.stringify(campos), origem || 'APP');
    return { ok: true };
  });
}

/** Soma (ou subtrai) stock de um produto e atualiza as colunas de vista. */
function mexerStock_(produtoId, delta) {
  const p = produtoPorId_(produtoId);
  if (!p) throw new Error('Produto não encontrado.');
  const novo = p.stock + delta;
  atualizarLinha_(ABA.PRO, p._linha, { 'Stock': novo, 'Stock Total': novo + p.comAmigos });
  return novo;
}

function atualizarVistaProduto_(produtoId) {
  const p = produtoPorId_(produtoId);
  if (p) atualizarLinha_(ABA.PRO, p._linha, { 'Com Amigos': p.comAmigos, 'Stock Total': p.stock + p.comAmigos });
}

/* ======================= Produtos de fornecedores (sem stock) ======================= */

function catalogoFornecedores_() {
  return daLoja_(ABA.FOR).map(function (f) {
    const pf = num_(f['Preço Fornecedor']), meu = num_(f['Meu Preço']);
    return {
      id: f['ID'], fornecedor: String(f['Fornecedor']), telefone: String(f['Telefone'] || ''), produto: String(f['Produto']),
      apelidos: String(f['Apelidos'] || '').split(',').map(function (s) { return semAcentos_(s).trim(); }).filter(String),
      precoFornecedor: pf, meuPreco: meu, lucro: arred_(meu - pf), margem: meu > 0 ? Math.round((meu - pf) / meu * 1000) / 10 : 0,
      ativo: String(f['Ativo']).toUpperCase() !== 'NÃO', cores: listaCores_(f['Cores']), _linha: f._linha
    };
  });
}

function produtoFornecedorPorNome_(nome, fornecedor) {
  if (!nome) return null;
  const n = semAcentos_(nome).trim();
  const lista = catalogoFornecedores_().filter(function (p) {
    return p.ativo && (!fornecedor || semAcentos_(p.fornecedor) === semAcentos_(fornecedor));
  });
  return lista.filter(function (p) { return semAcentos_(p.produto) === n; })[0] ||
    lista.filter(function (p) { return parecido_(p.produto, n) || p.apelidos.some(function (a) { return parecido_(a, n); }); })[0] ||
    lista.filter(function (p) { return semAcentos_(p.produto).indexOf(n) === 0 && n.length >= 4; })[0] || null;
}

function guardarProdutoFornecedor_(d, origem) {
  return comBloqueio_(function () {
    const pf = arred_(d.precoFornecedor), meu = arred_(d.meuPreco);
    if (pf < 0 || meu < 0) throw new Error('Preços não podem ser negativos.');
    if (d.id) {
      const f = catalogoFornecedores_().filter(function (x) { return x.id === d.id; })[0];
      if (!f) throw new Error('Produto de fornecedor não encontrado.');
      const campos = { 'Preço Fornecedor': pf, 'Meu Preço': meu, 'Lucro Unid.': arred_(meu - pf), 'Margem %': meu > 0 ? (meu - pf) / meu : 0 };
      if (d.produto !== undefined) campos['Produto'] = textoSeguro_(d.produto, 60);
      if (d.apelidos !== undefined) campos['Apelidos'] = semAcentos_(textoSeguro_(d.apelidos, 120));
      if (d.telefone !== undefined) campos['Telefone'] = textoSeguro_(d.telefone, 20);
      if (d.ativo !== undefined) campos['Ativo'] = d.ativo ? 'SIM' : 'NÃO';
      if (d.cores !== undefined) campos['Cores'] = listaCores_(d.cores).join(', ');
      if (d.fornecedor !== undefined && semAcentos_(textoSeguro_(d.fornecedor, 60)) !== semAcentos_(f.fornecedor)) {
        if (!textoSeguro_(d.fornecedor, 60)) throw new Error('Indica o fornecedor.');
        campos['Fornecedor'] = garantirContacto_(d.fornecedor, 'FORNECEDOR', d.telefone);
      }
      atualizarLinha_(ABA.FOR, f._linha, campos);
      auditar_('EDITAR', 'PRODUTO FORNECEDOR', f.id, JSON.stringify(campos), origem || 'APP');
      return { ok: true, id: f.id };
    }
    const produto = textoSeguro_(d.produto, 60);
    if (!produto) throw new Error('Indica o produto.');
    if (!textoSeguro_(d.fornecedor, 60)) throw new Error('Indica o fornecedor (o teu amigo).');
    if (!(pf > 0)) throw new Error('Indica o preço do fornecedor.');
    const fornecedor = garantirContacto_(d.fornecedor, 'FORNECEDOR', d.telefone);
    if (produtoFornecedorPorNome_(produto, fornecedor) && semAcentos_(produtoFornecedorPorNome_(produto, fornecedor).produto) === semAcentos_(produto)) {
      throw new Error('Esse produto já está registado para ' + fornecedor + '.');
    }
    const id = novoId_('PF');
    inserirLinha_(ABA.FOR, [id, loja_(), fornecedor, textoSeguro_(d.telefone, 20), produto, semAcentos_(textoSeguro_(d.apelidos, 120)),
      pf, meu, arred_(meu - pf), meu > 0 ? (meu - pf) / meu : 0, 'SIM', agora_(), listaCores_(d.cores).join(', ')]);
    auditar_('CRIAR', 'PRODUTO FORNECEDOR', id, produto + ' de ' + fornecedor + ' · ' + mt_(pf) + ' → ' + mt_(meu), origem || 'APP');
    return { ok: true, id: id, produto: produto, fornecedor: fornecedor, lucro: arred_(meu - pf) };
  });
}

/* ============================ Stock com amigos ============================ */

function comAmigoLinha_(a) { return num_(a['Entregue']) - num_(a['Vendido']) - num_(a['Devolvido']); }

function stockAmigos_() {
  return daLoja_(ABA.AMI).map(function (a) {
    return {
      id: a['ID'], amigo: String(a['Amigo']), telefone: String(a['Telefone'] || ''), produtoId: String(a['Produto ID']),
      produto: String(a['Produto']), entregue: num_(a['Entregue']), vendido: num_(a['Vendido']), devolvido: num_(a['Devolvido']),
      comAmigo: comAmigoLinha_(a), preco: num_(a['Preço Combinado']),
      atualizado: a['Última Atualização'] instanceof Date ? fmtData_(a['Última Atualização']) : '', _linha: a._linha
    };
  });
}

function linhaAmigo_(amigo, produtoId) {
  return stockAmigos_().filter(function (a) { return semAcentos_(a.amigo) === semAcentos_(amigo) && a.produtoId === produtoId; })[0] || null;
}

function amigoConhecido_(nome) {
  if (!nome) return null;
  const n = semAcentos_(nome).trim();
  const nomes = stockAmigos_().map(function (a) { return a.amigo; }).concat(contactos_('AMIGO').map(function (c) { return c.nome; }));
  return nomes.filter(function (x) { return semAcentos_(x) === n; })[0] ||
    nomes.filter(function (x) { return semAcentos_(x).split(' ')[0] === n.split(' ')[0]; })[0] || null;
}

/** "Deixei 5 mantinhas com a Joana". d: {amigo, produtoId|produto, quantidade, preco, telefone, notas} */
function entregarAmigo_(d, origem) {
  return comBloqueio_(function () {
    const q = Math.round(num_(d.quantidade));
    if (!(q > 0)) throw new Error('Indica a quantidade.');
    const p = d.produtoId ? produtoPorId_(d.produtoId) : produtoPorNome_(d.produto);
    if (!p) throw new Error('Produto não encontrado no teu stock: ' + (d.produto || d.produtoId) + '.');
    if (p.stock < q) throw new Error('Só tens ' + p.stock + ' ' + p.nome + ' contigo.');
    if (!textoSeguro_(d.amigo, 60)) throw new Error('Com que amigo deixaste o stock?');
    const amigo = garantirContacto_(amigoConhecido_(d.amigo) || d.amigo, 'AMIGO', d.telefone);
    mexerStock_(p.id, -q);
    const l = linhaAmigo_(amigo, p.id);
    const preco = arred_(d.preco) || (l && l.preco) || p.preco;
    if (l) atualizarLinha_(ABA.AMI, l._linha, { 'Entregue': l.entregue + q, 'Com o Amigo': l.comAmigo + q, 'Preço Combinado': preco, 'Última Atualização': agora_() });
    else inserirLinha_(ABA.AMI, [novoId_('AM'), loja_(), amigo, textoSeguro_(d.telefone, 20), p.id, p.nome, q, 0, 0, q, preco, agora_(), textoSeguro_(d.notas, 120)]);
    atualizarVistaProduto_(p.id);
    auditar_('ENTREGAR', 'STOCK AMIGO', amigo, q + '× ' + p.nome, origem);
    return { amigo: amigo, produto: p.nome, quantidade: q, comAmigo: (l ? l.comAmigo : 0) + q, stockComigo: p.stock - q, preco: preco };
  });
}

/** "A Joana devolveu 3 mantinhas". */
function amigoDevolveu_(d, origem) {
  return comBloqueio_(function () {
    const q = Math.round(num_(d.quantidade));
    if (!(q > 0)) throw new Error('Indica a quantidade devolvida.');
    const amigo = amigoConhecido_(d.amigo);
    if (!amigo) throw new Error('Não encontrei stock com ' + (d.amigo || 'esse amigo') + '.');
    const linhas = stockAmigos_().filter(function (a) { return a.amigo === amigo && a.comAmigo > 0; });
    const l = d.produtoId ? linhas.filter(function (a) { return a.produtoId === d.produtoId; })[0]
      : linhas.filter(function (a) { const p = produtoPorId_(a.produtoId); return parecido_(a.produto, d.produto) || (p && p.apelidos.some(function (x) { return parecido_(x, d.produto); })); })[0] ||
        (linhas.length === 1 && !d.produto ? linhas[0] : null);
    if (!l) throw new Error(amigo + ' não tem ' + (d.produto || 'esse produto') + ' teu.');
    if (l.comAmigo < q) throw new Error(amigo + ' só tem ' + l.comAmigo + ' ' + l.produto + '.');
    atualizarLinha_(ABA.AMI, l._linha, { 'Devolvido': l.devolvido + q, 'Com o Amigo': l.comAmigo - q, 'Última Atualização': agora_() });
    mexerStock_(l.produtoId, q);
    atualizarVistaProduto_(l.produtoId);
    auditar_('DEVOLVER', 'STOCK AMIGO', amigo, q + '× ' + l.produto, origem);
    return { amigo: amigo, produto: l.produto, quantidade: q, comAmigo: l.comAmigo - q };
  });
}

/** Resumo por amigo: peças, valor e dinheiro que ainda me deve. */
function resumoAmigos_() {
  const fiados = fiados_().filter(function (f) { return f.estado === 'ABERTA' && f.tipo === FIADO.REC; });
  const mapa = {};
  stockAmigos_().forEach(function (a) {
    const m = mapa[a.amigo] || (mapa[a.amigo] = { amigo: a.amigo, telefone: a.telefone, pecas: 0, valor: 0, itens: [], deve: 0 });
    if (a.comAmigo > 0) { m.pecas += a.comAmigo; m.valor += a.comAmigo * a.preco; }
    m.itens.push({ id: a.id, produtoId: a.produtoId, produto: a.produto, entregue: a.entregue, vendido: a.vendido, devolvido: a.devolvido, comAmigo: a.comAmigo, preco: a.preco, atualizado: a.atualizado });
  });
  Object.keys(mapa).forEach(function (k) {
    mapa[k].deve = arred_(fiados.filter(function (f) { return semAcentos_(f.pessoa) === semAcentos_(k); }).reduce(function (s, f) { return s + f.restante; }, 0));
    mapa[k].valor = arred_(mapa[k].valor);
  });
  return Object.keys(mapa).map(function (k) { return mapa[k]; }).sort(function (a, b) { return b.pecas - a.pecas; });
}

/* ============================ Fiado (a receber / a pagar) ============================ */

function fiados_() {
  return daLoja_(ABA.FIA).map(function (f) {
    const valor = num_(f['Valor']), pago = num_(f['Pago']);
    return {
      id: f['ID'], tipo: String(f['Tipo']), pessoa: String(f['Pessoa']), descricao: String(f['Descrição'] || ''),
      valor: valor, pago: pago, restante: arred_(valor - pago), vencimento: f['Vencimento'] ? fmtData_(f['Vencimento']) : '',
      referencia: String(f['Referência'] || ''), estado: String(f['Estado']), criado: f['Criado Em'] ? fmtData_(f['Criado Em']) : '',
      _linha: f._linha
    };
  });
}

function criarFiado_(tipo, pessoa, valor, descricao, referencia, vencimento) {
  const id = novoId_('FD');
  inserirLinha_(ABA.FIA, [id, loja_(), tipo, pessoa, textoSeguro_(descricao, 120), arred_(valor), 0, arred_(valor),
    vencimento ? dataDeTexto_(vencimento) : '', referencia || '', 'ABERTA', agora_()]);
  return id;
}

/** Registo manual: "A Ana deve-me 500" / "Devo 2.000 ao Paulo". d: {tipo, pessoa, valor, descricao, vencimento} */
function registarFiado_(d, origem) {
  return comBloqueio_(function () {
    const tipo = d.tipo === FIADO.PAG ? FIADO.PAG : FIADO.REC;
    const valor = arred_(d.valor);
    if (!(valor > 0)) throw new Error('O valor tem de ser maior que zero.');
    if (!textoSeguro_(d.pessoa, 60)) throw new Error('Indica a pessoa.');
    const pessoa = garantirContacto_(d.pessoa, tipo === FIADO.PAG ? 'FORNECEDOR' : 'CLIENTE');
    const id = criarFiado_(tipo, pessoa, valor, d.descricao, '', d.vencimento ? dataValidaFutura_(d.vencimento) : '');
    auditar_('CRIAR', 'FIADO', id, tipo + ' ' + pessoa + ' ' + mt_(valor), origem);
    return { id: id, tipo: tipo, pessoa: pessoa, valor: valor };
  });
}

function dataValidaFutura_(s) {
  const iso = String(s).slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso) || isNaN(dataDeTexto_(iso).getTime())) throw new Error('Data inválida: ' + s);
  return iso;
}

/**
 * Pagamento de fiado. d: {id} ou {pessoa, tipo}; {valor (omissão = tudo), conta, data}.
 * Se a pessoa tiver vários fiados, o valor abate primeiro os mais antigos.
 */
function pagarFiado_(d, origem) {
  return comBloqueio_(function () {
    let abertos = fiados_().filter(function (f) { return f.estado === 'ABERTA' && f.restante > 0.001; });
    if (d.id) abertos = abertos.filter(function (f) { return f.id === d.id; });
    else {
      const n = semAcentos_(d.pessoa || '').trim();
      if (!n) throw new Error('Indica a pessoa.');
      abertos = abertos.filter(function (f) {
        const p = semAcentos_(f.pessoa);
        return (!d.tipo || f.tipo === d.tipo) && (p === n || p.split(' ')[0] === n.split(' ')[0]);
      });
    }
    if (!abertos.length) throw new Error('Não encontrei valores em aberto' + (d.pessoa ? ' com ' + d.pessoa : '') + '.');
    const tipos = abertos.map(function (f) { return f.tipo; }).filter(function (t, i, a) { return a.indexOf(t) === i; });
    if (tipos.length > 1) throw new Error('Há valores a receber E a pagar com ' + abertos[0].pessoa + '. Indica qual (ex.: "paguei ao" / "pagou-me").');
    const totalAberto = arred_(abertos.reduce(function (s, f) { return s + f.restante; }, 0));
    let resta = d.valor ? arred_(d.valor) : totalAberto;
    if (!(resta > 0)) throw new Error('Valor inválido.');
    if (resta > totalAberto + 0.001) throw new Error('O valor (' + mt_(resta) + ') é maior do que o que está em aberto (' + mt_(totalAberto) + ').');
    const conta = contaOuPadrao_(d.conta);
    const pago = resta;
    abertos.sort(function (a, b) { return a.criado < b.criado ? -1 : 1; });
    const vendasTocadas = {};
    abertos.forEach(function (f) {
      if (resta <= 0.001) return;
      const v = arred_(Math.min(resta, f.restante));
      resta = arred_(resta - v);
      const novoPago = arred_(f.pago + v);
      atualizarLinha_(ABA.FIA, f._linha, { 'Pago': novoPago, 'Restante': arred_(f.valor - novoPago), 'Estado': f.valor - novoPago <= 0.001 ? 'PAGA' : 'ABERTA' });
      registarCaixa_({
        tipo: f.tipo === FIADO.REC ? TIPO.ENT : TIPO.SAI, valor: v, conta: conta, data: d.data,
        categoria: f.tipo === FIADO.REC ? CAT_SIS.REC_FIADO : CAT_SIS.PAG_FORN,
        descricao: (f.tipo === FIADO.REC ? 'Recebido de ' : 'Pago a ') + f.pessoa + (f.descricao ? ' · ' + f.descricao : ''), referencia: f.id
      }, origem);
      if (/^[A-Z]+-V\d+$/.test(f.referencia)) vendasTocadas[f.referencia] = true;
    });
    Object.keys(vendasTocadas).forEach(atualizarEmFaltaVenda_);
    const restoPessoa = arred_(totalAberto - pago);
    auditar_('PAGAR', 'FIADO', abertos[0].pessoa, abertos[0].tipo + ' ' + mt_(pago) + ' · ' + conta, origem);
    return { pessoa: abertos[0].pessoa, tipo: abertos[0].tipo, pago: pago, restante: restoPessoa, conta: conta };
  });
}

function cancelarFiado_(id, confirmar, origem) {
  if (confirmar !== true) { const e = new Error('Confirma que queres cancelar este valor em aberto.'); e.confirmar = true; throw e; }
  return comBloqueio_(function () {
    const f = fiados_().filter(function (x) { return x.id === id; })[0];
    if (!f) throw new Error('Registo não encontrado.');
    atualizarLinha_(ABA.FIA, f._linha, { 'Estado': 'CANCELADA' });
    if (/^[A-Z]+-V\d+$/.test(f.referencia)) atualizarEmFaltaVenda_(f.referencia);
    auditar_('CANCELAR', 'FIADO', id, f.tipo + ' ' + f.pessoa + ' ' + mt_(f.restante), origem || 'APP');
    return { ok: true };
  });
}

function atualizarEmFaltaVenda_(numero) {
  const v = daLoja_(ABA.VEN).filter(function (x) { return x['Nº'] === numero; })[0];
  if (!v) return;
  const falta = fiados_().filter(function (f) { return f.referencia === numero && f.tipo === FIADO.REC && f.estado === 'ABERTA'; })
    .reduce(function (s, f) { return s + f.restante; }, 0);
  atualizarLinha_(ABA.VEN, v._linha, { 'Em Falta': arred_(falta) });
}

/* ============================ Vendas ============================ */

function siglaLoja_() {
  return loja_().split(/\s+/).filter(function (p) { return !/^(do|da|de|dos|das|e)$/i.test(p); })
    .map(function (p) { return semAcentos_(p).replace(/[^a-z0-9]/g, '').charAt(0).toUpperCase(); }).join('').slice(0, 3) || 'LJ';
}

function proximoNumero_(aba, letra) {
  const prefixo = siglaLoja_() + '-' + letra;
  let max = 0;
  daLoja_(aba).forEach(function (r) {
    const m = String(r['Nº']).match(/-[A-Z](\d+)$/);
    if (m) max = Math.max(max, Number(m[1]));
  });
  return prefixo + ('000' + (max + 1)).slice(-4);
}

/**
 * Resolve os itens de uma venda.
 * Ordem: stock com o amigo (se vendidoPor) → o meu stock → produtos de fornecedores.
 */
function resolverItensVenda_(itens, vendidoPor, revenda) {
  if (!itens || !itens.length) throw new Error('A venda não tem produtos.');
  const permitirNeg = cfgSim_('PERMITIR_STOCK_NEGATIVO', 'NÃO');
  const usados = {};
  return itens.map(function (it) {
    const q = Math.round(num_(it.quantidade || 1));
    if (!(q > 0)) throw new Error('Quantidade inválida para ' + (it.produto || 'um produto') + '.');
    let precoUnit = arred_(it.preco);
    if (precoUnit < 0) throw new Error('Preço inválido.');
    // "banheira rosa": se o nome trouxer uma cor, separa-a (só quando o produto não é indicado por ID).
    if (!it.produtoId && !it.cor && it.produto) {
      const sc = separarCor_(it.produto);
      if (sc.cor && sc.nome && (produtoPorNome_(sc.nome) || produtoFornecedorPorNome_(sc.nome))) it = Object.assign({}, it, { produto: sc.nome, cor: sc.cor });
    }

    if (vendidoPor) {
      const amigo = amigoConhecido_(vendidoPor);
      if (!amigo) throw new Error('Não encontrei stock com ' + vendidoPor + '.');
      const linhas = stockAmigos_().filter(function (a) { return a.amigo === amigo; });
      const l = it.produtoId ? linhas.filter(function (a) { return a.produtoId === it.produtoId; })[0]
        : linhas.filter(function (a) { const p = produtoPorId_(a.produtoId); return parecido_(a.produto, it.produto) || (p && p.apelidos.some(function (x) { return parecido_(x, it.produto); })); })[0];
      if (!l) throw new Error(amigo + ' não tem ' + (it.produto || 'esse produto') + ' teu.');
      const chave = 'A' + l.id;
      usados[chave] = (usados[chave] || 0) + q;
      if (l.comAmigo < usados[chave]) throw new Error(amigo + ' só tem ' + l.comAmigo + ' ' + l.produto + ' teu(s).');
      const p = produtoPorId_(l.produtoId);
      if (!precoUnit) precoUnit = l.preco || (p ? p.preco : 0);
      return { tipo: ORIGEM_ITEM.AMIGO, produtoId: l.produtoId, produto: l.produto, fornecedor: amigo, linhaAmigo: l, qtd: q, preco: precoUnit, custo: p ? p.custo : 0, cor: corDaVenda_(it.cor, p ? p.cores : [], l.produto) };
    }

    const p = it.produtoId && !/^PF-/.test(it.produtoId) ? produtoPorId_(it.produtoId) : (it.produtoId ? null : produtoPorNome_(it.produto));
    const pf = it.produtoId && /^PF-/.test(it.produtoId) ? catalogoFornecedores_().filter(function (x) { return x.id === it.produtoId; })[0]
      : (it.produtoId ? null : produtoFornecedorPorNome_(it.produto));
    if (p && p.ativo && p.servico) {
      return { tipo: ORIGEM_ITEM.SERV, produtoId: p.id, produto: p.nome, fornecedor: '', qtd: q, preco: precoUnit || p.preco, custo: p.custo, cor: corDaVenda_(it.cor, p.cores, p.nome) };
    }
    const chaveP = p ? 'P' + p.id : '';
    const precisa = (usados[chaveP] || 0) + q;
    if (p && p.ativo && (p.stock >= precisa || (!pf && permitirNeg))) {
      usados[chaveP] = precisa;
      const base = revenda && p.precoRevenda > 0 ? p.precoRevenda : p.preco;
      return { tipo: ORIGEM_ITEM.STOCK, produtoId: p.id, produto: p.nome, fornecedor: '', qtd: q, preco: precoUnit || base, custo: p.custo, revenda: !precoUnit && revenda && p.precoRevenda > 0, cor: corDaVenda_(it.cor, p.cores, p.nome) };
    }
    if (pf) {
      return { tipo: ORIGEM_ITEM.FORN, produtoId: pf.id, produto: pf.produto, fornecedor: pf.fornecedor, qtd: q, preco: precoUnit || pf.meuPreco, custo: pf.precoFornecedor, cor: corDaVenda_(it.cor, pf.cores, pf.produto) };
    }
    if (p) {
      throw new Error('Stock insuficiente de ' + p.nome + ': tens ' + p.stock + ' contigo' + (p.comAmigos ? ' e ' + p.comAmigos + ' com amigos' : '') +
        '. Regista primeiro a compra, ou se foi um amigo que vendeu escreve "A <nome> vendeu ...".');
    }
    throw new Error('Produto não encontrado: "' + (it.produto || it.produtoId) + '". Cria-o em Stock (meu stock ou produto de fornecedor).');
  });
}

/**
 * Regista uma venda.
 * d: {itens:[{produtoId|produto, quantidade, preco}], cliente, telefone, conta, pago, data, notas, vendidoPor, forcar}
 * - pago omitido = pagou tudo (ou 0 se foi um amigo que vendeu: o dinheiro ainda está com ele).
 */
function registarVenda_(d, origem) {
  return comBloqueio_(function () {
    const vendidoPor = d.vendidoPor ? (amigoConhecido_(d.vendidoPor) || textoSeguro_(d.vendidoPor, 60)) : '';
    const revenda = d.revenda === true || (d.revenda !== false && eRevendedor_(d.cliente));
    const itens = resolverItensVenda_(d.itens, vendidoPor, revenda);
    itens.forEach(function (it) { if (!(it.preco > 0)) throw new Error('Indica o preço de ' + it.produto + ' (não tem preço registado).'); });
    const subtotal = arred_(itens.reduce(function (s, it) { return s + it.qtd * it.preco; }, 0));
    // Desconto na venda inteira: em MT (desconto) ou em % (descontoPct). Repartido pelos itens para o lucro por produto ficar certo.
    let desconto = num_(d.descontoPct) > 0 ? arred_(subtotal * num_(d.descontoPct) / 100) : arred_(d.desconto);
    if (desconto < 0) throw new Error('Desconto inválido.');
    if (desconto >= subtotal) throw new Error('O desconto (' + mt_(desconto) + ') não pode ser igual ou maior que o valor da venda (' + mt_(subtotal) + ').');
    let restoDesc = desconto;
    itens.forEach(function (it, i) {
      const bruto = it.qtd * it.preco;
      it.desconto = i === itens.length - 1 ? arred_(restoDesc) : arred_(desconto * bruto / subtotal);
      restoDesc = arred_(restoDesc - it.desconto);
      it.total = arred_(bruto - it.desconto);
      it.lucro = arred_(it.total - it.qtd * it.custo);
    });
    const total = arred_(subtotal - desconto);
    const custo = arred_(itens.reduce(function (s, it) { return s + it.qtd * it.custo; }, 0));
    let pago = (d.pago === undefined || d.pago === null || d.pago === '') ? (vendidoPor && !d.recebido ? 0 : total) : arred_(d.pago);
    if (pago < 0) throw new Error('Valor pago inválido.');
    if (pago > total + 0.001) throw new Error('O valor pago (' + mt_(pago) + ') é maior do que o total (' + mt_(total) + ').');
    const emFalta = arred_(total - pago);
    const data = dataValida_(d.data);
    const conta = contaOuPadrao_(d.conta);
    const cliente = d.cliente ? garantirContacto_(d.cliente, 'CLIENTE', d.telefone) : '';
    if (emFalta > 0 && !cliente && !vendidoPor) throw new Error('Venda a fiado: indica o nome do cliente para saber quem te deve.');

    // Proteção contra duplicados (mesma venda há menos de 3 minutos).
    const assinatura = itens.map(function (it) { return it.produtoId + 'x' + it.qtd + '@' + it.preco + (it.cor ? '#' + it.cor : ''); }).join(',') + '|' + semAcentos_(cliente) + '|' + vendidoPor + '|' + desconto;
    if (!d.forcar) {
      const limite = Date.now() - 3 * 60000;
      const rep = daLoja_(ABA.VEN).some(function (v) {
        return v['Estado'] !== ESTADO.ANULADA && v['Criado Em'] instanceof Date && v['Criado Em'].getTime() >= limite && String(v['Notas'] || '').indexOf('#' + sha256_(assinatura).slice(0, 8)) >= 0;
      });
      if (rep) { const e = new Error('Parece repetida: registaste esta venda há menos de 3 minutos.'); e.duplicado = true; throw e; }
    }

    const numero = proximoNumero_(ABA.VEN, 'V');
    const notas = textoSeguro_(d.notas, 100) + ' #' + sha256_(assinatura).slice(0, 8);
    inserirLinha_(ABA.VEN, [numero, loja_(), dataDeTexto_(data), cliente, textoSeguro_(d.telefone, 20), subtotal, desconto, total, custo, arred_(total - custo),
      pago, emFalta, conta, vendidoPor || 'Eu', ESTADO.ATIVO, notas.trim(), origem || 'APP', agora_()]);
    const linhasItens = itens.map(function (it) {
      return [numero, loja_(), dataDeTexto_(data), it.produtoId, it.produto, it.tipo, it.fornecedor, it.qtd, it.preco, it.desconto, it.total, it.custo,
        it.lucro, ESTADO.ATIVO, it.cor || ''];
    });
    const shI = aba_(ABA.IVE);
    shI.getRange(proximaLinha_(shI), 1, linhasItens.length, linhasItens[0].length).setValues(linhasItens);
    limparCache_();

    // Stock
    itens.forEach(function (it) {
      if (it.tipo === ORIGEM_ITEM.STOCK) mexerStock_(it.produtoId, -it.qtd);
      if (it.tipo === ORIGEM_ITEM.AMIGO) {
        const l = stockAmigos_().filter(function (a) { return a.id === it.linhaAmigo.id; })[0];
        atualizarLinha_(ABA.AMI, l._linha, { 'Vendido': l.vendido + it.qtd, 'Com o Amigo': l.comAmigo - it.qtd, 'Última Atualização': agora_() });
        atualizarVistaProduto_(it.produtoId);
      }
    });
    const resumoItens = itens.map(function (it) { return it.qtd + '× ' + it.produto + (it.cor ? ' (' + it.cor + ')' : ''); }).join(', ');
    // Dinheiro recebido
    if (pago > 0) registarCaixa_({ tipo: TIPO.ENT, valor: pago, categoria: CAT_SIS.VENDAS, conta: conta, data: data, descricao: 'Venda ' + numero + ' · ' + resumoItens, referencia: numero }, origem);
    // Fiado do cliente / dinheiro que ficou com o amigo
    if (emFalta > 0) criarFiado_(FIADO.REC, vendidoPor || cliente, emFalta, (vendidoPor ? 'Vendido por ' + vendidoPor + ' · ' : '') + 'Venda ' + numero + ' · ' + resumoItens, numero);
    // Produtos de fornecedores: fico a dever ao fornecedor o preço dele
    itens.filter(function (it) { return it.tipo === ORIGEM_ITEM.FORN; }).forEach(function (it) {
      criarFiado_(FIADO.PAG, it.fornecedor, arred_(it.qtd * it.custo), 'Venda ' + numero + ' · ' + it.qtd + '× ' + it.produto, numero);
    });
    auditar_('CRIAR', 'VENDA', numero, mt_(total) + ' · ' + resumoItens + (cliente ? ' · ' + cliente : '') + (vendidoPor ? ' · vendido por ' + vendidoPor : ''), origem);
    return venda_(numero);
  });
}

function vendasBrutas_() {
  const itens = daLoja_(ABA.IVE);
  return daLoja_(ABA.VEN).map(function (v) {
    const numero = String(v['Nº']);
    return {
      numero: numero, data: fmtData_(v['Data']), cliente: String(v['Cliente'] || ''), telefone: String(v['Telefone'] || ''),
      subtotal: num_(v['Subtotal']) || num_(v['Total']), desconto: num_(v['Desconto']), total: num_(v['Total']), custo: num_(v['Custo']), lucro: num_(v['Lucro']), pago: num_(v['Pago na Hora']), emFalta: num_(v['Em Falta']),
      conta: String(v['Conta'] || ''), vendidoPor: String(v['Vendido Por'] || 'Eu'), estado: String(v['Estado']),
      notas: String(v['Notas'] || '').replace(/\s*#[0-9a-f]{8}$/, ''), origem: String(v['Origem'] || ''),
      criado: v['Criado Em'] instanceof Date ? v['Criado Em'].getTime() : 0, _linha: v._linha,
      itens: itens.filter(function (i) { return i['Nº Venda'] === numero; }).map(function (i) {
        return {
          produtoId: String(i['Produto ID']), produto: String(i['Produto']), tipo: String(i['Tipo']), fornecedor: String(i['Fornecedor'] || ''),
          qtd: num_(i['Qtd']), preco: num_(i['Preço Unit.']), desconto: num_(i['Desconto']), total: num_(i['Total']), custo: num_(i['Custo Unit.']), lucro: num_(i['Lucro']), cor: String(i['Cor'] || ''), _linha: i._linha
        };
      })
    };
  });
}

function semLinha_(v) {
  const o = Object.assign({}, v); delete o._linha;
  if (o.itens) o.itens = o.itens.map(function (i) { const x = Object.assign({}, i); delete x._linha; return x; });
  return o;
}

function venda_(numero) {
  const v = vendasBrutas_().filter(function (x) { return x.numero === numero; })[0];
  if (!v) throw new Error('Venda não encontrada: ' + numero);
  return semLinha_(v);
}

function listarVendas_(f) {
  f = f || {};
  const p = f.periodo ? periodo_(f.periodo) : null;
  const txt = semAcentos_(f.texto || '');
  return vendasBrutas_().filter(function (v) {
    if (!f.anuladas && v.estado === ESTADO.ANULADA) return false;
    if (p && (v.data < p.de || v.data > p.ate)) return false;
    if (txt && semAcentos_([v.numero, v.cliente, v.vendidoPor, v.itens.map(function (i) { return i.produto; }).join(' ')].join(' ')).indexOf(txt) < 0) return false;
    return true;
  }).sort(function (a, b) { return a.data === b.data ? b.criado - a.criado : (a.data < b.data ? 1 : -1); })
    .slice(0, Math.min(Number(f.limite) || 200, 1000)).map(semLinha_);
}

/** Anula uma venda: devolve o stock, apaga os movimentos de dinheiro e cancela os fiados ligados. */
function anularVenda_(numero, confirmar, origem) {
  if (confirmar !== true) { const e = new Error('Confirma que queres anular a venda ' + numero + '.'); e.confirmar = true; throw e; }
  return comBloqueio_(function () {
    const v = vendasBrutas_().filter(function (x) { return x.numero === numero; })[0];
    if (!v) throw new Error('Venda não encontrada.');
    if (v.estado === ESTADO.ANULADA) throw new Error('A venda já está anulada.');
    v.itens.forEach(function (it) {
      if (it.tipo === ORIGEM_ITEM.STOCK) mexerStock_(it.produtoId, it.qtd);
      if (it.tipo === ORIGEM_ITEM.AMIGO) {
        const l = linhaAmigo_(it.fornecedor, it.produtoId);
        if (l) { atualizarLinha_(ABA.AMI, l._linha, { 'Vendido': Math.max(0, l.vendido - it.qtd), 'Com o Amigo': l.comAmigo + it.qtd, 'Última Atualização': agora_() }); atualizarVistaProduto_(it.produtoId); }
      }
      atualizarLinha_(ABA.IVE, it._linha, { 'Estado': ESTADO.ANULADA });
    });
    const fiadosVenda = fiados_().filter(function (f) { return f.referencia === numero; });
    const refs = [numero].concat(fiadosVenda.map(function (f) { return f.id; }));
    caixa_().filter(function (m) { return refs.indexOf(m.referencia) >= 0 && m.estado === ESTADO.ATIVO; })
      .forEach(function (m) { atualizarLinha_(ABA.CAI, m._linha, { 'Estado': ESTADO.APAGADO }); });
    fiadosVenda.forEach(function (f) { atualizarLinha_(ABA.FIA, f._linha, { 'Estado': 'CANCELADA' }); });
    atualizarLinha_(ABA.VEN, v._linha, { 'Estado': ESTADO.ANULADA });
    auditar_('ANULAR', 'VENDA', numero, mt_(v.total), origem || 'APP');
    return { ok: true, numero: numero };
  });
}

/* ============================ Compras ============================ */

/**
 * Compra de mercadoria para o meu stock.
 * d: {fornecedor, itens:[{produtoId|produto, quantidade, custo, preco}], conta, pago, data, notas}
 * Produto novo é criado automaticamente (preço de venda = "preco" se indicado).
 * O custo do produto passa a ser o custo médio.
 */
function registarCompra_(d, origem) {
  return comBloqueio_(function () {
    if (!d.itens || !d.itens.length) throw new Error('A compra não tem produtos.');
    const avisos = [];
    const itens = d.itens.map(function (it) {
      const q = Math.round(num_(it.quantidade || 1));
      if (!(q > 0)) throw new Error('Quantidade inválida.');
      let custo = arred_(it.custo);
      let p = it.produtoId ? produtoPorId_(it.produtoId) : produtoPorNome_(it.produto);
      if (!(custo > 0)) {
        if (p && p.custo > 0) custo = p.custo; else throw new Error('Indica o custo de ' + (it.produto || 'cada produto') + '.');
      }
      if (!p) {
        if (!textoSeguro_(it.produto, 60)) throw new Error('Indica o produto.');
        const novo = criarProdutoInterno_({ nome: it.produto, custo: custo, preco: arred_(it.preco), stock: 0 }, origem);
        p = produtoPorId_(novo.id);
        if (!(arred_(it.preco) > 0)) avisos.push('Produto novo "' + p.nome + '" criado sem preço de venda: define-o em Stock.');
      }
      return { p: p, qtd: q, custo: custo };
    });
    const total = arred_(itens.reduce(function (s, it) { return s + it.qtd * it.custo; }, 0));
    let pago = (d.pago === undefined || d.pago === null || d.pago === '') ? total : arred_(d.pago);
    if (pago < 0 || pago > total + 0.001) throw new Error('Valor pago inválido.');
    const emFalta = arred_(total - pago);
    const fornecedor = d.fornecedor ? garantirContacto_(d.fornecedor, 'FORNECEDOR') : '';
    if (emFalta > 0 && !fornecedor) throw new Error('Compra a crédito: indica o fornecedor para saber a quem deves.');
    const data = dataValida_(d.data);
    const conta = contaOuPadrao_(d.conta);
    const numero = proximoNumero_(ABA.COM, 'C');
    inserirLinha_(ABA.COM, [numero, loja_(), dataDeTexto_(data), fornecedor, total, pago, emFalta, conta, ESTADO.ATIVO, textoSeguro_(d.notas, 100), origem || 'APP', agora_()]);
    const linhas = itens.map(function (it) { return [numero, loja_(), it.p.id, it.p.nome, it.qtd, it.custo, arred_(it.qtd * it.custo)]; });
    const sh = aba_(ABA.ICO);
    sh.getRange(proximaLinha_(sh), 1, linhas.length, linhas[0].length).setValues(linhas);
    limparCache_();
    itens.forEach(function (it) {
      const atual = produtoPorId_(it.p.id);
      const base = Math.max(0, atual.stock);
      const custoMedio = base > 0 ? arred_((base * atual.custo + it.qtd * it.custo) / (base + it.qtd)) : it.custo;
      atualizarLinha_(ABA.PRO, atual._linha, { 'Stock': atual.stock + it.qtd, 'Stock Total': atual.stock + it.qtd + atual.comAmigos, 'Custo': custoMedio });
    });
    const resumo = itens.map(function (it) { return it.qtd + '× ' + it.p.nome; }).join(', ');
    if (pago > 0) registarCaixa_({ tipo: TIPO.SAI, valor: pago, categoria: CAT_SIS.COMPRA, conta: conta, data: data, descricao: 'Compra ' + numero + ' · ' + resumo, referencia: numero }, origem);
    if (emFalta > 0) criarFiado_(FIADO.PAG, fornecedor, emFalta, 'Compra ' + numero + ' · ' + resumo, numero);
    auditar_('CRIAR', 'COMPRA', numero, mt_(total) + ' · ' + resumo + (fornecedor ? ' · ' + fornecedor : ''), origem);
    return { numero: numero, total: total, pago: pago, emFalta: emFalta, fornecedor: fornecedor, conta: conta, data: data, avisos: avisos,
      itens: itens.map(function (it) { return { produto: it.p.nome, qtd: it.qtd, custo: it.custo, stock: produtoPorId_(it.p.id).stock }; }) };
  });
}

function listarCompras_(f) {
  f = f || {};
  const itens = daLoja_(ABA.ICO);
  const p = f.periodo ? periodo_(f.periodo) : null;
  return daLoja_(ABA.COM).map(function (c) {
    const n = String(c['Nº']);
    return {
      numero: n, data: fmtData_(c['Data']), fornecedor: String(c['Fornecedor'] || ''), total: num_(c['Total']), pago: num_(c['Pago na Hora']),
      emFalta: num_(c['Em Falta']), conta: String(c['Conta']), estado: String(c['Estado']), notas: String(c['Notas'] || ''),
      criado: c['Criado Em'] instanceof Date ? c['Criado Em'].getTime() : 0,
      itens: itens.filter(function (i) { return i['Nº Compra'] === n; }).map(function (i) { return { produtoId: i['Produto ID'], produto: i['Produto'], qtd: num_(i['Qtd']), custo: num_(i['Custo Unit.']) }; })
    };
  }).filter(function (c) { return (f.anuladas || c.estado !== ESTADO.ANULADA) && (!p || (c.data >= p.de && c.data <= p.ate)); })
    .sort(function (a, b) { return a.data === b.data ? b.criado - a.criado : (a.data < b.data ? 1 : -1); }).slice(0, Number(f.limite) || 200);
}

function anularCompra_(numero, confirmar, origem) {
  if (confirmar !== true) { const e = new Error('Confirma que queres anular a compra ' + numero + '.'); e.confirmar = true; throw e; }
  return comBloqueio_(function () {
    const c = daLoja_(ABA.COM).filter(function (x) { return x['Nº'] === numero; })[0];
    if (!c) throw new Error('Compra não encontrada.');
    if (c['Estado'] === ESTADO.ANULADA) throw new Error('A compra já está anulada.');
    const itens = daLoja_(ABA.ICO).filter(function (i) { return i['Nº Compra'] === numero; });
    itens.forEach(function (i) {
      const p = produtoPorId_(i['Produto ID']);
      if (p && p.stock < num_(i['Qtd'])) throw new Error('Não dá para anular: já vendeste parte do stock de ' + p.nome + ' (tens ' + p.stock + ').');
    });
    itens.forEach(function (i) { mexerStock_(i['Produto ID'], -num_(i['Qtd'])); });
    const fiadosCompra = fiados_().filter(function (f) { return f.referencia === numero; });
    const refs = [numero].concat(fiadosCompra.map(function (f) { return f.id; }));
    caixa_().filter(function (m) { return refs.indexOf(m.referencia) >= 0 && m.estado === ESTADO.ATIVO; })
      .forEach(function (m) { atualizarLinha_(ABA.CAI, m._linha, { 'Estado': ESTADO.APAGADO }); });
    fiadosCompra.forEach(function (f) { atualizarLinha_(ABA.FIA, f._linha, { 'Estado': 'CANCELADA' }); });
    atualizarLinha_(ABA.COM, c._linha, { 'Estado': ESTADO.ANULADA });
    auditar_('ANULAR', 'COMPRA', numero, mt_(num_(c['Total'])), origem || 'APP');
    return { ok: true };
  });
}

/* ============================ Períodos e lucro ============================ */

function periodo_(p) {
  const hoje = agora_();
  const y = hoje.getFullYear(), m = hoje.getMonth(), d = hoje.getDate();
  const f = function (dt) { return fmtData_(dt); };
  if (/^\d{4}-\d{2}$/.test(String(p))) {
    const a = Number(p.slice(0, 4)), mm = Number(p.slice(5, 7)) - 1;
    return { de: f(new Date(a, mm, 1, 12)), ate: f(new Date(a, mm + 1, 0, 12)), rotulo: 'em ' + p };
  }
  switch (p) {
    case 'hoje': return { de: f(hoje), ate: f(hoje), rotulo: 'hoje' };
    case 'ontem': { const o = new Date(y, m, d - 1, 12); return { de: f(o), ate: f(o), rotulo: 'ontem' }; }
    case 'semana': return { de: f(new Date(y, m, d - 6, 12)), ate: f(hoje), rotulo: 'nos últimos 7 dias' };
    case 'mes_passado': return { de: f(new Date(y, m - 1, 1, 12)), ate: f(new Date(y, m, 0, 12)), rotulo: 'no mês passado' };
    case 'ano': return { de: f(new Date(y, 0, 1, 12)), ate: f(hoje), rotulo: 'este ano' };
    case 'tudo': return { de: '2000-01-01', ate: f(hoje), rotulo: 'desde o início' };
    default: return { de: f(new Date(y, m, 1, 12)), ate: f(hoje), rotulo: 'este mês' };
  }
}

/** Resumo do negócio num período: vendas, custo, lucro, despesas, dinheiro e produtos. */
function resumoPeriodo_(de, ate, cache) {
  cache = cache || {};
  const vendas = (cache.vendas || (cache.vendas = vendasBrutas_())).filter(function (v) { return v.estado !== ESTADO.ANULADA && v.data >= de && v.data <= ate; });
  const mov = (cache.caixa || (cache.caixa = caixa_())).filter(function (m) { return m.estado === ESTADO.ATIVO && m.data >= de && m.data <= ate; });
  const grupos = {};
  categorias_().forEach(function (c) { grupos[c.nome] = c.grupo; });
  const r = {
    de: de, ate: ate, nVendas: vendas.length, vendas: 0, custo: 0, lucroBruto: 0, despesas: 0, lucro: 0, margem: 0,
    porCategoria: {}, porProduto: {}, entradas: 0, saidas: 0, levantamentos: 0, entradasDono: 0, compras: 0,
    vendasAmigos: 0, vendasFornecedor: 0, ticketMedio: 0
  };
  vendas.forEach(function (v) {
    r.vendas += v.total; r.custo += v.custo;
    if (v.vendidoPor && v.vendidoPor !== 'Eu') r.vendasAmigos += v.total;
    v.itens.forEach(function (i) {
      const k = i.produto;
      const pp = r.porProduto[k] || (r.porProduto[k] = { produto: k, qtd: 0, vendas: 0, lucro: 0, tipo: i.tipo });
      pp.qtd += i.qtd; pp.vendas += i.total; pp.lucro += i.lucro;
      if (i.tipo === ORIGEM_ITEM.FORN) r.vendasFornecedor += i.total;
    });
  });
  mov.forEach(function (m) {
    if (m.tipo === TIPO.TRF) return;
    if (m.tipo === TIPO.ENT) { r.entradas += m.valor; if (m.categoria === CAT_SIS.ENT_DONO) r.entradasDono += m.valor; }
    else {
      r.saidas += m.valor;
      if (grupos[m.categoria] === 'DESPESA') { r.despesas += m.valor; r.porCategoria[m.categoria] = arred_((r.porCategoria[m.categoria] || 0) + m.valor); }
      if (m.categoria === CAT_SIS.LEV_DONO) r.levantamentos += m.valor;
      if (m.categoria === CAT_SIS.COMPRA) r.compras += m.valor;
    }
  });
  ['vendas', 'custo', 'despesas', 'entradas', 'saidas', 'levantamentos', 'entradasDono', 'compras', 'vendasAmigos', 'vendasFornecedor'].forEach(function (k) { r[k] = arred_(r[k]); });
  r.lucroBruto = arred_(r.vendas - r.custo);
  r.lucro = arred_(r.lucroBruto - r.despesas);
  r.margem = r.vendas > 0 ? Math.round(r.lucro / r.vendas * 1000) / 10 : 0;
  r.ticketMedio = r.nVendas ? arred_(r.vendas / r.nVendas) : 0;
  r.descontos = arred_(vendas.reduce(function (s, v) { return s + v.desconto; }, 0));
  // Reserva para anúncios (hábito da planilha antiga): % do lucro bruto; o gasto real vem da categoria Anúncios.
  const pctRes = Number(cfg_('RESERVA_ANUNCIOS_PCT', 10)) || 0;
  r.reservaAnuncios = { pct: pctRes, reservado: arred_(Math.max(0, r.lucroBruto) * pctRes / 100), gasto: arred_(r.porCategoria['Anúncios'] || 0) };
  r.reservaAnuncios.saldo = arred_(r.reservaAnuncios.reservado - r.reservaAnuncios.gasto);
  r.fluxo = arred_(r.entradas - r.saidas);
  r.produtos = Object.keys(r.porProduto).map(function (k) { const p = r.porProduto[k]; p.vendas = arred_(p.vendas); p.lucro = arred_(p.lucro); return p; })
    .sort(function (a, b) { return b.vendas - a.vendas; });
  delete r.porProduto;
  return r;
}

/** Lucro e dinheiro dos últimos N meses (para gráficos e relatório). */
function historicoMeses_(n) {
  const cache = {};
  const hoje = agora_();
  const out = [];
  for (let i = (n || 6) - 1; i >= 0; i--) {
    const mes = fmtData_(new Date(hoje.getFullYear(), hoje.getMonth() - i, 15, 12), 'yyyy-MM');
    const p = periodo_(mes);
    const r = resumoPeriodo_(p.de, p.ate, cache);
    out.push({ mes: mes, vendas: r.vendas, custo: r.custo, despesas: r.despesas, lucro: r.lucro, entradas: r.entradas, saidas: r.saidas, levantamentos: r.levantamentos, nVendas: r.nVendas });
  }
  return out;
}

function stockBaixo_() {
  return produtos_().filter(function (p) { return p.ativo && !p.servico && p.stock <= p.minimo; })
    .map(function (p) { return { id: p.id, nome: p.nome, stock: p.stock, minimo: p.minimo, comAmigos: p.comAmigos }; });
}

function alertas_() {
  const out = [];
  if (cfgSim_('ALERTA_STOCK', 'SIM')) {
    // Muitos produtos no mesmo estado viram UM aviso (ex.: catálogo importado com stock 0).
    const baixo = stockBaixo_();
    [[true, '📦 Sem stock', 'alto'], [false, '📦 Stock baixo', 'medio']].forEach(function (g) {
      const l = baixo.filter(function (p) { return (p.stock <= 0) === g[0]; });
      if (l.length > 3) {
        out.push({ nivel: g[2], texto: g[1] + ': ' + l.length + ' produtos (' + l.slice(0, 3).map(function (p) { return p.nome; }).join(', ') + '…). Vê em Stock.' });
      } else {
        l.forEach(function (p) { out.push({ nivel: g[2], texto: g[1] + ': ' + p.nome + ' (' + p.stock + ' contigo' + (p.comAmigos ? ', ' + p.comAmigos + ' com amigos' : '') + ')' }); });
      }
    });
  }
  const dias = Number(cfg_('ALERTA_FIADO_DIAS', 7));
  const limite = fmtData_(new Date(agora_().getTime() - dias * 86400000));
  fiados_().filter(function (f) { return f.estado === 'ABERTA' && f.restante > 0; }).forEach(function (f) {
    if (f.tipo === FIADO.REC && f.criado && f.criado <= limite) out.push({ nivel: 'medio', texto: '📥 ' + f.pessoa + ' deve-te ' + mt_(f.restante) + ' desde ' + f.criado.split('-').reverse().join('/') });
    if (f.vencimento && f.vencimento <= hoje_()) out.push({ nivel: 'alto', texto: (f.tipo === FIADO.REC ? '📥 Venceu: ' + f.pessoa + ' deve-te ' : '📤 Venceu: deves a ' + f.pessoa + ' ') + mt_(f.restante) });
  });
  const s = saldos_();
  s.contas.filter(function (c) { return c.saldo < -0.001; }).forEach(function (c) {
    out.push({ nivel: 'alto', texto: '⚠️ A conta ' + c.nome + ' está negativa (' + mt_(c.saldo) + '). Falta registar alguma entrada?' });
  });
  if (resolverLoja_(loja_()).tipo === TIPO_LOJA.SERV) alertasPedidos_().forEach(function (a) { out.push(a); });
  alertasConferencia_().forEach(function (a) { out.push(a); });
  return out;
}

function lojaInfo_() {
  const l = resolverLoja_(loja_());
  return { nome: l.nome, telefone: l.telefone, morada: l.morada, notaRecibo: l.notaRecibo, sigla: siglaLoja_(), tipo: l.tipo, cores: l.cores };
}

function guardarLoja_(d) {
  return comBloqueio_(function () {
    const l = resolverLoja_(loja_());
    atualizarLinha_(ABA.LOJ, l.linha, { 'Telefone': textoSeguro_(d.telefone, 30), 'Morada': textoSeguro_(d.morada, 120), 'Nota Recibo': textoSeguro_(d.notaRecibo, 120) });
    auditar_('EDITAR', 'LOJA', l.nome, 'Dados do recibo atualizados', 'APP');
    return lojaInfo_();
  });
}

/** Tudo o que o ecrã inicial precisa, num só pedido. */
function painel_() {
  const cache = { vendas: vendasBrutas_(), caixa: caixa_() };
  const ph = periodo_('hoje'), pm = periodo_('mes'), pa = periodo_('mes_passado');
  const hoje = resumoPeriodo_(ph.de, ph.ate, cache);
  const mes = resumoPeriodo_(pm.de, pm.ate, cache);
  const ant = resumoPeriodo_(pa.de, pa.ate, cache);
  const fi = fiados_().filter(function (f) { return f.estado === 'ABERTA' && f.restante > 0.001; });
  const soma = function (t) { return arred_(fi.filter(function (f) { return f.tipo === t; }).reduce(function (s, f) { return s + f.restante; }, 0)); };
  const loja = resolverLoja_(loja_());
  const prods = produtos_().filter(function (p) { return p.ativo && !p.servico; });
  const amigos = resumoAmigos_();
  return {
    loja: lojaInfo_(),
    saldos: saldos_(),
    hoje: { vendas: hoje.vendas, nVendas: hoje.nVendas, lucro: hoje.lucroBruto },
    mes: mes,
    mesAnterior: { vendas: ant.vendas, lucro: ant.lucro, despesas: ant.despesas },
    aReceber: soma(FIADO.REC), aPagar: soma(FIADO.PAG),
    stock: {
      produtos: prods.length,
      pecasComigo: prods.reduce(function (s, p) { return s + Math.max(0, p.stock); }, 0),
      pecasComAmigos: prods.reduce(function (s, p) { return s + p.comAmigos; }, 0),
      valorCusto: arred_(prods.reduce(function (s, p) { return s + Math.max(0, p.total) * p.custo; }, 0)),
      valorVenda: arred_(prods.reduce(function (s, p) { return s + Math.max(0, p.total) * p.preco; }, 0)),
      baixo: stockBaixo_()
    },
    amigos: amigos.filter(function (a) { return a.pecas > 0 || a.deve > 0; }).slice(0, 8),
    pedidos: loja.tipo === TIPO_LOJA.SERV ? resumoPedidos_() : null,
    ultimasVendas: listarVendas_({ limite: 6 }),
    meses: historicoMeses_(6),
    alertas: alertas_(),
    categorias: categorias_().map(function (c) { return { nome: c.nome, tipo: c.tipo, grupo: c.grupo, icone: c.icone }; }),
    atualizado: fmtData_(agora_(), "yyyy-MM-dd'T'HH:mm:ss")
  };
}

// ======================================================================
// Pedidos.gs
// ======================================================================
/**
 * PONTE DA RIQUEZA Negócios — Pedidos de serviços (ex.: convites digitais da Chesed).
 * Um pedido = uma venda do serviço (valor, sinal, fiado e lucro ficam na venda) + o acompanhamento:
 * tipo de evento, data do evento, fase do trabalho, prazo de entrega e link do convite.
 */

function pedidos_() {
  const vendas = {};
  vendasBrutas_().forEach(function (v) { vendas[v.numero] = v; });
  return daLoja_(ABA.PED).map(function (r) {
    const v = vendas[String(r['Venda'])];
    const anulada = !v || v.estado === ESTADO.ANULADA;
    return {
      numero: String(r['Nº']), data: fmtData_(r['Data Pedido']), cliente: String(r['Cliente'] || ''), telefone: String(r['Telefone'] || ''),
      evento: String(r['Evento'] || ''), dataEvento: r['Data Evento'] ? fmtData_(r['Data Evento']) : '', servico: String(r['Serviço'] || ''),
      venda: String(r['Venda'] || ''), estado: String(r['Estado'] || 'PEDIDO'), prazo: r['Prazo Entrega'] ? fmtData_(r['Prazo Entrega']) : '',
      link: String(r['Link'] || ''), notas: String(r['Notas'] || ''),
      total: anulada ? 0 : v.total, pago: anulada ? 0 : arred_(v.total - v.emFalta), emFalta: anulada ? 0 : v.emFalta, desconto: anulada ? 0 : v.desconto,
      _linha: r._linha
    };
  });
}

function pedidoPorNumero_(numero) {
  return pedidos_().filter(function (p) { return p.numero === String(numero); })[0] || null;
}

function listarPedidos_(d) {
  d = d || {};
  const ordemEstado = function (e) { const i = ESTADOS_PEDIDO.indexOf(e); return i < 0 ? 9 : i; };
  return pedidos_().filter(function (p) { return d.todos || ['ENTREGUE', 'CANCELADO'].indexOf(p.estado) < 0 || p.emFalta > 0; })
    .sort(function (a, b) {
      const fa = ['ENTREGUE', 'CANCELADO'].indexOf(a.estado) >= 0, fb = ['ENTREGUE', 'CANCELADO'].indexOf(b.estado) >= 0;
      if (fa !== fb) return fa ? 1 : -1;
      return (a.dataEvento || '9999') < (b.dataEvento || '9999') ? -1 : (a.dataEvento || '9999') > (b.dataEvento || '9999') ? 1 : ordemEstado(a.estado) - ordemEstado(b.estado);
    })
    .map(function (p) { const o = Object.assign({}, p); delete o._linha; return o; });
}

/** Data AAAA-MM-DD opcional (pode ser no futuro: é a data do evento ou do prazo). */
function dataFutura_(s) {
  if (!s) return '';
  const iso = String(s).slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso) || isNaN(dataDeTexto_(iso).getTime())) throw new Error('Data inválida: ' + s);
  return iso;
}

/** Link do convite entregue: só https. */
function linkValido_(s) {
  const l = String(s || '').trim();
  if (!l) return '';
  if (!/^https:\/\/[^\s<>"']+$/.test(l) || l.length > 300) throw new Error('O link tem de começar por https:// (sem espaços).');
  return l;
}

/**
 * Novo pedido.
 * d: {cliente, telefone, servicoId|servico, preco, desconto, sinal, conta, evento, dataEvento, prazo, notas, data}
 */
function criarPedido_(d, origem) {
  const cliente = textoSeguro_(d.cliente, 60);
  if (!cliente) throw new Error('Indica o nome do cliente.');
  const p = d.servicoId ? produtoPorId_(d.servicoId) : produtoPorNome_(d.servico);
  if (!p || !p.ativo) throw new Error('Escolhe o serviço (ex.: Convite Encanto).');
  const preco = arred_(d.preco) || p.preco;
  if (!(preco > 0)) throw new Error('Indica o preço do ' + p.nome + ' (ainda não tem preço registado).');
  const dataEvento = dataFutura_(d.dataEvento), prazo = dataFutura_(d.prazo);
  const venda = registarVenda_({
    itens: [{ produtoId: p.id, quantidade: 1, preco: preco }], cliente: cliente, telefone: d.telefone, conta: d.conta, data: d.data,
    pago: arred_(d.sinal), desconto: d.desconto, descontoPct: d.descontoPct, notas: 'Pedido · ' + textoSeguro_(d.evento, 40), forcar: d.forcar
  }, origem);
  return comBloqueio_(function () {
    const numero = proximoNumero_(ABA.PED, 'P');
    inserirLinha_(ABA.PED, [numero, loja_(), dataDeTexto_(dataValida_(d.data)), cliente, textoSeguro_(d.telefone, 20), textoSeguro_(d.evento, 60),
      dataEvento ? dataDeTexto_(dataEvento) : '', p.nome, venda.numero, ESTADOS_PEDIDO[0], prazo ? dataDeTexto_(prazo) : '', '', textoSeguro_(d.notas, 200), agora_()]);
    auditar_('CRIAR', 'PEDIDO', numero, cliente + ' · ' + p.nome + ' · ' + mt_(venda.total) + ' · venda ' + venda.numero, origem || 'APP');
    const r = pedidoPorNumero_(numero); delete r._linha;
    return r;
  });
}

/** Muda a fase, as datas, o link ou as notas. Cancelar com anularVenda:true devolve o dinheiro (anula a venda). */
function atualizarPedido_(d, origem) {
  const ped = pedidoPorNumero_(d.numero);
  if (!ped) throw new Error('Pedido não encontrado: ' + d.numero);
  const campos = {};
  if (d.estado !== undefined) {
    const e = String(d.estado).toUpperCase();
    if (ESTADOS_PEDIDO.indexOf(e) < 0) throw new Error('Fase inválida: ' + d.estado);
    campos['Estado'] = e;
  }
  if (d.evento !== undefined) campos['Evento'] = textoSeguro_(d.evento, 60);
  if (d.dataEvento !== undefined) { const x = dataFutura_(d.dataEvento); campos['Data Evento'] = x ? dataDeTexto_(x) : ''; }
  if (d.prazo !== undefined) { const x = dataFutura_(d.prazo); campos['Prazo Entrega'] = x ? dataDeTexto_(x) : ''; }
  if (d.link !== undefined) campos['Link'] = linkValido_(d.link);
  if (d.notas !== undefined) campos['Notas'] = textoSeguro_(d.notas, 200);
  if (campos['Estado'] === 'CANCELADO' && d.anularVenda) {
    if (!d.confirmar) throw new Error('Confirma a anulação da venda ' + ped.venda + '.');
    anularVenda_(ped.venda, true, origem);
  }
  comBloqueio_(function () {
    atualizarLinha_(ABA.PED, ped._linha, campos);
    auditar_('EDITAR', 'PEDIDO', ped.numero, Object.keys(campos).map(function (k) { return k + ': ' + (campos[k] instanceof Date ? fmtData_(campos[k]) : campos[k]); }).join(' · '), origem || 'APP');
  });
  const r = pedidoPorNumero_(d.numero); delete r._linha;
  return r;
}

function resumoPedidos_() {
  const hoje = hoje_();
  const ativos = pedidos_().filter(function (p) { return ['ENTREGUE', 'CANCELADO'].indexOf(p.estado) < 0; });
  const porFase = {};
  ESTADOS_PEDIDO.slice(0, 3).forEach(function (e) { porFase[e] = ativos.filter(function (p) { return p.estado === e; }).length; });
  return {
    emCurso: ativos.length, porFase: porFase,
    porReceber: arred_(pedidos_().filter(function (p) { return p.estado !== 'CANCELADO'; }).reduce(function (s, p) { return s + p.emFalta; }, 0)),
    proximos: listarPedidos_({}).filter(function (p) { return p.dataEvento && p.dataEvento >= hoje && p.estado !== 'CANCELADO'; }).slice(0, 5)
  };
}

function alertasPedidos_() {
  const hoje = hoje_();
  const em3 = fmtData_(new Date(agora_().getTime() + 3 * 86400000));
  const out = [];
  pedidos_().filter(function (p) { return ['ENTREGUE', 'CANCELADO'].indexOf(p.estado) < 0; }).forEach(function (p) {
    if (p.prazo && p.prazo < hoje) out.push({ nivel: 'alto', texto: '⏰ Prazo passou: ' + p.servico + ' de ' + p.cliente + ' (era ' + p.prazo.split('-').reverse().join('/') + ')' });
    else if (p.dataEvento && p.dataEvento <= em3) out.push({ nivel: 'alto', texto: '💌 Evento de ' + p.cliente + ' é a ' + p.dataEvento.split('-').reverse().join('/') + ' e o convite ainda não foi entregue' });
  });
  return out;
}

// ======================================================================
// Conferencia.gs
// ======================================================================
/**
 * Conferencia.gs — conferir o dinheiro real de cada conta com o que está registado,
 * e ler as SMS do M-Pesa / e-Mola / mKesh / banco para registar sem escrever.
 *
 * Nada aqui liga ao M-Pesa: o Filipe cola o texto da SMS que recebeu e a app só lê esse texto.
 */

/* ============================ Conferência ============================ */

function conferencias_() {
  return daLoja_(ABA.CONF).map(function (r) {
    return {
      id: r['ID'], data: fmtData_(r['Data']), conta: String(r['Conta']), saldoRegistado: num_(r['Saldo Registado']), saldoReal: num_(r['Saldo Real']),
      diferenca: num_(r['Diferença']), acerto: String(r['Acerto'] || ''), notas: String(r['Notas'] || ''),
      criado: r['Criado Em'] instanceof Date ? r['Criado Em'].getTime() : 0
    };
  }).sort(function (a, b) { return b.criado - a.criado || (a.data < b.data ? 1 : -1); });
}

function diasDesde_(iso) {
  if (!iso) return null;
  const a = new Date(iso + 'T12:00:00'), b = new Date(hoje_() + 'T12:00:00');
  return Math.round((b - a) / 86400000);
}

/** Estado de cada conta: saldo na app, última conferência e se já está na altura de conferir. */
function estadoConferencia_() {
  const lista = conferencias_();
  const limite = Number(cfg_('DIAS_CONFERENCIA', 7)) || 7;
  const mov = caixa_().filter(function (m) { return m.estado === ESTADO.ATIVO; });
  return saldos_().contas.map(function (c) {
    const ult = lista.filter(function (x) { return x.conta === c.nome; })[0] || null;
    const usada = c.inicial !== 0 || mov.some(function (m) { return m.conta === c.nome || m.contaDestino === c.nome; });
    const dias = ult ? diasDesde_(ult.data) : null;
    return {
      conta: c.nome, tipo: c.tipo, saldo: c.saldo, usada: usada,
      ultima: ult ? { data: ult.data, saldoReal: ult.saldoReal, diferenca: ult.diferenca, acertada: !!ult.acerto } : null,
      dias: dias, atrasada: usada && (dias === null || dias >= limite)
    };
  });
}

/**
 * Conferir uma conta: d {conta, saldoReal, acertar, notas, data}.
 * Grava a conferência. Se houver diferença e acertar === true, lança um movimento de acerto
 * (Sobra/Falta na conferência) para a app ficar igual ao dinheiro real.
 */
function conferirConta_(d, origem) {
  return comBloqueio_(function () {
    const conta = resolverConta_(d.conta);
    if (!conta) throw new Error('Conta desconhecida: ' + (d.conta || ''));
    if (d.saldoReal === undefined || d.saldoReal === null || String(d.saldoReal).trim() === '') throw new Error('Escreve quanto dinheiro tens de verdade em ' + conta + '.');
    const real = arred_(d.saldoReal);
    if (!isFinite(real)) throw new Error('Valor inválido.');
    if (real < 0) throw new Error('O dinheiro real não pode ser negativo.');
    const registado = (saldos_().contas.filter(function (c) { return c.nome === conta; })[0] || { saldo: 0 }).saldo;
    const dif = arred_(real - registado);
    const data = dataValida_(d.data);
    const notas = textoSeguro_(d.notas, 120);
    const id = novoId_('CF');
    let acerto = '';
    if (Math.abs(dif) >= 0.01 && d.acertar === true) {
      const m = registarCaixa_({
        tipo: dif > 0 ? TIPO.ENT : TIPO.SAI, valor: Math.abs(dif), categoria: dif > 0 ? CAT_SIS.SOBRA : CAT_SIS.FALTA,
        conta: conta, data: data, descricao: 'Acerto da conferência de ' + conta + (notas ? ' · ' + notas : ''), referencia: id
      }, origem);
      acerto = m.id;
    }
    inserirLinha_(ABA.CONF, [id, loja_(), dataDeTexto_(data), conta, registado, real, dif, acerto, notas, origem || 'APP', agora_()]);
    auditar_('CONFERIR', 'CONTA', id, conta + ': registado ' + mt_(registado) + ' · real ' + mt_(real) + ' · diferença ' + mt_(dif) + (acerto ? ' (acertado)' : ''), origem);
    return { id: id, conta: conta, data: data, saldoRegistado: registado, saldoReal: real, diferenca: dif, certo: Math.abs(dif) < 0.01, acertado: !!acerto };
  });
}

/** Avisos para o Início: contas que já passaram o prazo de conferência e a última diferença não acertada. */
function alertasConferencia_() {
  const out = [];
  const atrasadas = estadoConferencia_().filter(function (c) { return c.atrasada; });
  if (atrasadas.length) {
    out.push({ nivel: 'medio', texto: '🔍 Confere o dinheiro real: ' + atrasadas.map(function (c) { return c.conta + (c.dias === null ? ' (nunca)' : ' (há ' + c.dias + ' dias)'); }).join(', ') + '. Vê em Mais → Conferir contas.' });
  }
  estadoConferencia_().forEach(function (c) {
    if (c.ultima && !c.ultima.acertada && Math.abs(c.ultima.diferenca) >= 0.01 && !c.atrasada) {
      out.push({ nivel: 'medio', texto: '🔍 Na última conferência do ' + c.conta + ' havia ' + (c.ultima.diferenca > 0 ? 'a mais ' : 'a menos ') + mt_(Math.abs(c.ultima.diferenca)) + '. Encontraste o motivo?' });
    }
  });
  return out;
}

/* ============================ SMS de dinheiro ============================ */

/** Converte "1,500.00", "1.500,00", "1500" ou "1 500,00" num número. */
function valorSms_(s) {
  const n = normalizarNumero_(String(s || '').replace(/\s/g, ''));
  return n === null ? null : Math.round(n * 100) / 100;
}

const RE_VALOR_SMS = '(\\d{1,3}(?:[ .,]\\d{3})*(?:[.,]\\d{1,2})?|\\d+(?:[.,]\\d{1,2})?)';

/** Parece uma SMS de dinheiro? (tem MT e uma palavra de operação) */
function pareceSms_(texto) {
  const t = semAcentos_(texto);
  return /\d/.test(t) && /\b(mt|mzn)\b|\d(mt|mzn)\b/.test(t) &&
    /(confirmad|recebeste|recebeu|transferiste|transferido|enviaste|pagaste|levantaste|levantamento|saldo|id da transac|transacao|debitad|creditad|depositad)/.test(t);
}

/** Lê o texto de uma SMS e devolve o que lá está. Não regista nada. */
function lerSms_(texto) {
  const orig = String(texto || '').replace(/\s+/g, ' ').trim();
  if (!orig) throw new Error('Cola o texto da SMS.');
  if (orig.length > 1000) throw new Error('Texto demasiado longo: cola só uma SMS de cada vez.');
  const t = semAcentos_(orig);

  // Conta
  let conta = null;
  if (/m-?pesa|vodacom/.test(t)) conta = 'M-Pesa';
  else if (/e-?mola|movitel/.test(t)) conta = 'e-Mola';
  else if (/m-?kesh|tmcel/.test(t)) conta = 'mKesh';
  else if (/\b(bci|bim|millennium|standard bank|absa|moza|fnb|banco|conta n|nib)\b/.test(t)) conta = 'Banco';
  if (conta) conta = resolverConta_(conta) || conta;

  // Operação: a primeira palavra de entrada ou saída que aparece
  const ENT = /(recebeste|recebeu|recebido|foi creditad|creditad[oa]|depositad[oa]|deposito de|entrada de|reembolso)/;
  const SAI = /(transferiste|enviaste|enviou|pagaste|efectuou o pagamento|efetuou o pagamento|pagamento de|pagou|levantaste|levantou|levantamento|compraste|comprou|debitad[oa]|transferencia de .* para)/;
  const me = t.match(ENT), ms = t.match(SAI);
  let tipo = null;
  if (me && (!ms || me.index <= ms.index)) tipo = TIPO.ENT; else if (ms) tipo = TIPO.SAI;
  const palavra = tipo === TIPO.ENT ? me[1] : (ms ? ms[1] : '');
  let subtipo = tipo === TIPO.ENT ? 'recebimento' : 'pagamento';
  if (/levant/.test(palavra)) subtipo = 'levantamento';
  else if (tipo === TIPO.SAI && /(credito|recarga|megas|pacote|bundle|voucher)/.test(t)) subtipo = 'recarga';
  else if (tipo === TIPO.SAI && /(transferiste|enviaste|enviou|transferencia)/.test(palavra)) subtipo = 'transferencia';

  // Valor principal: o primeiro valor em MT depois da palavra da operação (ou o primeiro do texto)
  const reMt = new RegExp(RE_VALOR_SMS + '\\s*(?:mt|mzn)\\b|(?:mt|mzn)\\s*' + RE_VALOR_SMS, 'g');
  const valores = [];
  let m;
  while ((m = reMt.exec(t)) !== null) valores.push({ i: m.index, n: valorSms_(m[1] || m[2]) });
  const inicioOp = me && tipo === TIPO.ENT ? me.index : (ms ? ms.index : 0);
  const pegar = function (re) { const x = t.match(re); return x ? valorSms_(x[x.length - 1]) : null; };
  const saldo = pegar(new RegExp('(?:novo saldo|saldo actual|saldo atual|saldo disponivel|o (?:teu|seu) saldo(?: m-?pesa| e-?mola)?(?: e| é)?|saldo)[^0-9]{0,30}' + RE_VALOR_SMS));
  const taxa = pegar(new RegExp('(?:taxa|tarifa|custo da transac\\w*|comissao|encargos?)[^0-9]{0,25}' + RE_VALOR_SMS));
  const principal = valores.filter(function (v) { return v.i >= inicioOp && v.n !== saldo && v.n !== taxa; })[0] ||
    valores.filter(function (v) { return v.n !== saldo && v.n !== taxa; })[0] || valores[0];
  const valor = principal ? principal.n : null;

  // Referência (código da transação)
  let referencia = '';
  const r1 = orig.match(/(?:confirmad[oa]|confirma[cç][aã]o|id da transa[cç][aã]o|transa[cç][aã]o(?: id| n\.?[ºo]?)?|ref(?:er[eê]ncia)?\.?|c[oó]digo)\s*[:\-#]?\s*([A-Za-z0-9]{6,20})/i);
  if (r1 && /\d/.test(r1[1])) referencia = r1[1].toUpperCase();

  // Pessoa e telefone: "de 258841234567 - JOAO MACUACUA", "para Maria Silva", "a Loja X"
  let telefone = '', pessoa = '';
  const tel = orig.match(/(?:\+?258)?\s?(8[2-7]\d{7})\b/);
  if (tel) telefone = tel[1];
  const reNome = tipo === TIPO.ENT ? /\b(?:de|do|da)\s+(?:(?:n[uú]mero|celular|telefone|conta)\s+)?(?:\+?258)?\s?(?:8[2-7]\d{7})?\s*[-–,]?\s*([A-ZÀ-Ý][A-Za-zÀ-ÿ']+(?:\s+[A-ZÀ-Ý][A-Za-zÀ-ÿ']+){0,3})/
    : /\b(?:para|a|ao|à)\s+(?:(?:n[uú]mero|celular|telefone|conta)\s+)?(?:\+?258)?\s?(?:8[2-7]\d{7})?\s*[-–,]?\s*([A-ZÀ-Ý][A-Za-zÀ-ÿ']+(?:\s+[A-ZÀ-Ý][A-Za-zÀ-ÿ']+){0,3})/;
  const nm = orig.match(reNome);
  if (nm && !/^(M-?Pesa|MPesa|E-?Mola|Vodacom|Movitel|MT|MZN|Conta|Saldo|Taxa|Agente)$/i.test(nm[1])) {
    pessoa = nm[1].split(/\s+/).filter(function (w, i, arr) { return !/^(em|aos|as|no|na|com|do|da|de)$/i.test(w); })
      .reduce(function (acc, w) { if (acc.parar || /^(saldo|novo|taxa|custo|valor|data|hora|mt|mzn|id|ref)$/i.test(w)) { acc.parar = true; return acc; } acc.l.push(w); return acc; }, { l: [], parar: false }).l.slice(0, 3)
      .map(function (w) { return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase(); }).join(' ');
  }

  // Data
  let data = hoje_();
  const dm = orig.match(/\b(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2,4})\b/);
  if (dm) {
    const ano = dm[3].length === 2 ? '20' + dm[3] : dm[3];
    const iso = ano + '-' + ('0' + dm[2]).slice(-2) + '-' + ('0' + dm[1]).slice(-2);
    if (/^\d{4}-\d{2}-\d{2}$/.test(iso) && iso <= hoje_()) data = iso;
  }

  if (!tipo || !(valor > 0)) {
    return { ok: false, conta: conta, valor: valor, referencia: referencia, saldo: saldo,
      erro: 'Não consegui perceber se o dinheiro entrou ou saiu, ou qual foi o valor. Regista à mão ou escreve ao assistente (ex.: "recebi 1.500 no M-Pesa da Rita").' };
  }

  const jaRegistada = !!referencia && smsJaRegistada_(referencia);
  const saldoApp = conta ? ((saldos_().contas.filter(function (c) { return c.nome === conta; })[0] || {}).saldo) : null;

  // Sugestões do que esta operação pode ser
  const sugestoes = [];
  const abertos = fiados_().filter(function (f) { return f.estado === 'ABERTA' && f.restante > 0.001; });
  const daPessoa = function (tipoF) {
    if (!pessoa) return null;
    const n = semAcentos_(pessoa);
    const f = abertos.filter(function (x) {
      const p = semAcentos_(x.pessoa);
      return x.tipo === tipoF && (p === n || p.split(' ')[0] === n.split(' ')[0]);
    });
    const restante = arred_(f.reduce(function (s, x) { return s + x.restante; }, 0));
    // só sugere quando o valor da SMS cabe no que está em aberto (senão o pagamento falharia)
    return f.length && valor <= restante + 0.001 ? { pessoa: f[0].pessoa, restante: restante } : null;
  };
  if (tipo === TIPO.ENT) {
    const fi = daPessoa(FIADO.REC);
    if (fi) sugestoes.push({ como: 'fiado', titulo: fi.pessoa + ' a pagar o que deve (' + mt_(fi.restante) + ')', pessoa: fi.pessoa });
    sugestoes.push({ como: 'venda', titulo: 'Uma venda (escolhes os produtos)' });
    sugestoes.push({ como: 'entrada', titulo: 'Outra entrada (dinheiro do dono, reembolso…)' });
  } else {
    const fi = daPessoa(FIADO.PAG);
    if (fi) sugestoes.push({ como: 'fiado', titulo: 'Pagamento a ' + fi.pessoa + ' (deves ' + mt_(fi.restante) + ')', pessoa: fi.pessoa });
    if (subtipo === 'levantamento') sugestoes.push({ como: 'transferencia', titulo: 'Levantei para a Carteira (dinheiro vivo)' });
    if (subtipo === 'recarga') sugestoes.push({ como: 'despesa', titulo: 'Despesa: Comunicações', categoria: 'Comunicações' });
    sugestoes.push({ como: 'despesa', titulo: 'Despesa da loja (escolhes a categoria)' });
    sugestoes.push({ como: 'dono', titulo: 'Levantamento do dono (para mim)' });
    if (subtipo !== 'levantamento') sugestoes.push({ como: 'transferencia', titulo: 'Passei para outra conta minha' });
  }

  return {
    ok: true, conta: conta, tipo: tipo, subtipo: subtipo, valor: valor, taxa: taxa || 0, saldo: saldo, saldoApp: saldoApp,
    referencia: referencia, pessoa: pessoa, telefone: telefone, data: data, jaRegistada: jaRegistada, sugestoes: sugestoes
  };
}

/** A referência já aparece num movimento ou numa venda? */
function smsJaRegistada_(ref) {
  const r = 'SMS ' + String(ref).toUpperCase();
  return caixa_().some(function (m) { return m.estado === ESTADO.ATIVO && m.descricao.indexOf(r) >= 0; }) ||
    daLoja_(ABA.VEN).some(function (v) { return v['Estado'] !== ESTADO.ANULADA && String(v['Notas'] || '').indexOf(r) >= 0; });
}

/**
 * Regista uma SMS já lida. d: {texto, como: fiado|entrada|despesa|dono|transferencia, categoria, contaDestino, pessoa, descricao, conta, forcar}
 * (a venda faz-se pelo ecrã de venda, com notas "SMS <ref>").
 * A taxa da SMS é registada como despesa "Taxas M-Pesa e banco".
 */
function registarSms_(d, origem) {
  const s = lerSms_(d.texto);
  if (!s.ok) throw new Error(s.erro);
  if (s.jaRegistada && !d.forcar) { const e = new Error('Esta SMS (' + s.referencia + ') já foi registada.'); e.duplicado = true; throw e; }
  const conta = resolverConta_(d.conta || s.conta);
  if (!conta) throw new Error('Não percebi de que conta é esta SMS. Escolhe a conta.');
  const marca = s.referencia ? 'SMS ' + s.referencia : 'SMS';
  const desc = function (txt) { return textoSeguro_(txt + ' · ' + marca + (s.pessoa ? ' · ' + s.pessoa : ''), 120); };
  const feitos = [];
  if (d.como === 'fiado') {
    const antes = {};
    caixa_().forEach(function (m) { antes[m.id] = true; });
    pagarFiado_({ pessoa: d.pessoa || s.pessoa, tipo: s.tipo === TIPO.ENT ? FIADO.REC : FIADO.PAG, valor: s.valor, conta: conta, data: s.data }, origem);
    // marca a referência da SMS nos movimentos que o pagamento criou (para não registar a mesma SMS duas vezes)
    comBloqueio_(function () {
      caixa_().filter(function (m) { return !antes[m.id]; })
        .forEach(function (m) { atualizarLinha_(ABA.CAI, m._linha, { 'Descrição': textoSeguro_(m.descricao + ' · ' + marca, 120) }); });
    });
    feitos.push('fiado');
  } else {
    let mov;
    if (d.como === 'transferencia') {
      const destino = resolverConta_(d.contaDestino || 'Carteira');
      if (s.tipo === TIPO.ENT) mov = { tipo: TIPO.TRF, valor: s.valor, conta: destino, contaDestino: conta, descricao: desc('Transferência para ' + conta) };
      else mov = { tipo: TIPO.TRF, valor: s.valor, conta: conta, contaDestino: destino, descricao: desc(s.subtipo === 'levantamento' ? 'Levantamento para ' + destino : 'Transferência para ' + destino) };
    } else if (d.como === 'dono') {
      mov = { tipo: s.tipo, valor: s.valor, conta: conta, categoria: s.tipo === TIPO.ENT ? CAT_SIS.ENT_DONO : CAT_SIS.LEV_DONO, descricao: desc(d.descricao || (s.tipo === TIPO.ENT ? 'Entrada do dono' : 'Levantamento do dono')) };
    } else if (d.como === 'entrada' || d.como === 'despesa') {
      if ((d.como === 'entrada') !== (s.tipo === TIPO.ENT)) throw new Error(s.tipo === TIPO.ENT ? 'Esta SMS é de dinheiro que ENTROU.' : 'Esta SMS é de dinheiro que SAIU.');
      mov = { tipo: s.tipo, valor: s.valor, conta: conta, categoria: d.categoria || (s.tipo === TIPO.ENT ? CAT_SIS.OUTRAS_ENT : CAT_SIS.OUTRAS_DES), descricao: desc(d.descricao || (s.tipo === TIPO.ENT ? 'Entrada' : 'Despesa')) };
    } else throw new Error('Escolhe o que é esta operação.');
    mov.data = s.data; mov.forcar = true;
    registarMovimento_(mov, origem);
    feitos.push(d.como);
  }
  if (s.taxa > 0) {
    registarMovimento_({ tipo: TIPO.SAI, valor: s.taxa, conta: conta, categoria: 'Taxas M-Pesa e banco', data: s.data, descricao: textoSeguro_('Taxa · ' + marca, 120), forcar: true }, origem);
    feitos.push('taxa');
  }
  const saldoApp = (saldos_().contas.filter(function (c) { return c.nome === conta; })[0] || {}).saldo;
  return {
    ok: true, conta: conta, valor: s.valor, taxa: s.taxa, referencia: s.referencia, feitos: feitos,
    saldoSms: s.saldo, saldoApp: saldoApp, bate: s.saldo === null ? null : Math.abs(arred_(s.saldo - saldoApp)) < 0.01
  };
}

/** Texto curto para o assistente quando lhe colam uma SMS. */
function respostaSms_(s) {
  if (!s.ok) return '🤔 ' + s.erro;
  let txt = '📩 *SMS ' + (s.conta || '') + '*' + (s.referencia ? ' · ' + s.referencia : '') + '\n' +
    (s.tipo === TIPO.ENT ? '📥 Entrou ' : '📤 Saiu ') + '*' + mt_(s.valor) + '*' + (s.pessoa ? (s.tipo === TIPO.ENT ? ' de ' : ' para ') + s.pessoa : '') +
    (s.taxa ? '\n🏦 Taxa: ' + mt_(s.taxa) : '') + '\n📅 ' + s.data.split('-').reverse().join('/');
  if (s.saldo !== null && s.saldo !== undefined) txt += '\n💼 Saldo na SMS: ' + mt_(s.saldo) + (s.saldoApp !== null && s.saldoApp !== undefined ? ' · na app (antes de registar): ' + mt_(s.saldoApp) : '');
  if (s.jaRegistada) txt += '\n\n⚠️ Esta SMS já foi registada antes.';
  else txt += '\n\nToca abaixo no que é esta operação.';
  return txt;
}

// ======================================================================
// Dados.gs
// ======================================================================
/**
 * Dados.gs — produtos da Ninho do bebê importados da planilha antiga
 * (Planilha_Ninho_do_Bebe_ 2026.xlsx, aba PRODUTOS): [Nome, Apelidos, Categoria, Custo, Preço].
 * Stock fica a 0: depois da instalação conta o stock real e acerta-o na app (Stock → produto → Acertar stock).
 */

const CATEGORIAS_PRODUTO = ['Alimentação', 'Passeio', 'Descanso', 'Higiene e banho', 'Amamentação', 'Acessórios', 'Roupa', 'Brinquedos', 'Outro'];

const PRODUTOS_NINHO = [
  ["Andarinho", "andador", "Passeio", 2200, 3350],
  ["Aquecedor de leite", "", "Alimentação", 1800, 3000],
  ["Banheira dobrável", "", "Higiene e banho", 1800, 2550],
  ["Berço Kidilo", "", "Descanso", 9000, 10500],
  ["Berço móvel", "", "Descanso", 5000, 6450],
  ["Bomba tira leite (Mãos livres)", "bomba maos livres", "Amamentação", 2500, 3600],
  ["Bomba tira leite Normal", "bomba tira leite", "Amamentação", 1500, 2600],
  ["Cadeira de alimentação + descanso", "", "Alimentação", 6000, 7500],
  ["Cadeira de alimentação 2 em 1 (com Mesa)", "", "Alimentação", 6500, 7600],
  ["Cadeira de balanço elétrica", "", "Descanso", 4300, 5399],
  ["Cadeira de refeição", "", "Alimentação", 4000, 5250],
  ["Cadeira para carro (Kidilo 36 kg)", "cadeira carro 36kg", "Passeio", 9000, 11000],
  ["Cadeira para carro 13 kg (Kidilo)", "cadeira carro 13kg", "Passeio", 4000, 5400],
  ["Carinho Kidilo", "carrinho kidilo", "Passeio", 8000, 10500],
  ["Carrinho para bebê 3 em 1 (Kidilo)", "carrinho 3 em 1", "Passeio", 15000, 17500],
  ["Escada redutor de vaso", "redutor de vaso,escada", "Higiene e banho", 1200, 2200],
  ["Kit de Alimentacao", "kit alimentacao", "Alimentação", 700, 1400],
  ["Kit de Roupa", "", "Acessórios", 1800, 3600],
  ["Neneca 3 em 1", "", "Descanso", 1500, 2999],
  ["Neneca da Chicco", "", "Descanso", 1200, 2000],
  ["Pasta da chicco Dupla", "", "Acessórios", 1800, 2500],
  ["Pasta da Chicco com Bebedor", "", "Acessórios", 1800, 2500],
  ["Pasta da Chicco de costa", "mochila chicco,pasta de costa", "Acessórios", 1800, 2500],
  ["Saquetas", "saqueta", "Acessórios", 200, 550],
  ["Tablet infantil", "tablet", "Outro", 3500, 4999],
  ["Livro Infatil", "livro infantil,livro", "Outro", 1000, 1750],
  ["Livro Infatil Com Anucio", "livro infantil com anuncio", "Outro", 1000, 1750],
  ["Kit de 8 pecas", "kit 8 pecas", "Acessórios", 700, 1450],
  ["Alcofra", "alcofa", "Descanso", 1800, 2500],
  ["Sling", "", "Passeio", 900, 1650],
  ["Sutia de Amamentacao", "sutia,sutia amamentacao", "Amamentação", 550, 850],
  ["Capacete", "", "Acessórios", 300, 1300]
];

/** Fornecedor provisório dos produtos da planilha antiga (muda-se na app, produto a produto). */
const FORNECEDOR_A_DEFINIR = 'A definir';

/**
 * Menu: importa os produtos acima para a Ninho do bebê como PRODUTOS DE FORNECEDORES
 * (não são stock do Filipe: compra-os ao fornecedor quando vende). Não duplica.
 */
function importarProdutosNinho() {
  const r = importarProdutos_('Ninho do bebê', PRODUTOS_NINHO);
  avisar_('✅ Produtos da planilha antiga na Ninho do bebê (produtos de fornecedores): ' + r.criados + ' novos, ' + r.existentes + ' já existiam.\n\n' +
    'O fornecedor ficou "' + FORNECEDOR_A_DEFINIR + '": muda-o na app (Stock → Fornecedores → produto).');
}

function importarProdutos_(lojaNome, lista) {
  const anterior = LOJA_ATUAL_;
  const loja = resolverLoja_(lojaNome);
  if (!loja) throw new Error('Loja não encontrada: ' + lojaNome);
  definirLoja_(loja.nome);
  try {
    let criados = 0, existentes = 0;
    comBloqueio_(function () {
      lista.forEach(function (p) {
        const nome = semAcentos_(p[0]);
        if (catalogoFornecedores_().some(function (x) { return semAcentos_(x.produto) === nome; }) ||
            produtos_().some(function (x) { return semAcentos_(x.nome) === nome; })) { existentes++; return; }
        inserirProdutoFornecedorDireto_(p[0], p[1], p[3], p[4], '', 'IMPORTAÇÃO');
        criados++;
      });
    });
    return { criados: criados, existentes: existentes };
  } finally { definirLoja_(anterior); }
}

/** Insere um produto de fornecedor sem validar o fornecedor (usado na importação e na passagem). */
function inserirProdutoFornecedorDireto_(produto, apelidos, precoFornecedor, meuPreco, cores, origem) {
  const pf = arred_(precoFornecedor), meu = arred_(meuPreco);
  const id = novoId_('PF');
  inserirLinha_(ABA.FOR, [id, loja_(), FORNECEDOR_A_DEFINIR, '', textoSeguro_(produto, 60), semAcentos_(textoSeguro_(apelidos, 120)),
    pf, meu, arred_(meu - pf), meu > 0 ? (meu - pf) / meu : 0, 'SIM', agora_(), listaCores_(cores).join(', ')]);
  auditar_('CRIAR', 'PRODUTO FORNECEDOR', id, produto + ' · ' + mt_(pf) + ' → ' + mt_(meu), origem || 'APP');
  return id;
}

/**
 * Passa os produtos da planilha antiga que estão em "Meus produtos" da Ninho para "Produtos de fornecedores".
 * Só passa os que nunca tiveram movimento (stock 0, nada com amigos, nenhuma venda ou compra).
 * Os produtos que o Filipe criou e movimentou ficam onde estão.
 * Simular: passarProdutosParaFornecedores_(false) só conta; com true faz a passagem.
 */
function passarProdutosParaFornecedores_(fazer) {
  const anterior = LOJA_ATUAL_;
  definirLoja_(resolverLoja_('Ninho do bebê').nome);
  try {
    return comBloqueio_(function () {
      const nomesAntigos = PRODUTOS_NINHO.map(function (p) { return semAcentos_(p[0]); });
      const usados = {};
      daLoja_(ABA.IVE).forEach(function (r) { usados[r['Produto ID']] = true; });
      daLoja_(ABA.ICO).forEach(function (r) { usados[r['Produto ID']] = true; });
      daLoja_(ABA.AMI).forEach(function (r) { usados[r['Produto ID']] = true; });
      const passar = [], ficam = [];
      produtos_().forEach(function (p) {
        if (nomesAntigos.indexOf(semAcentos_(p.nome)) < 0 || p.servico) return;
        if (p.stock !== 0 || p.comAmigos !== 0 || usados[p.id]) ficam.push(p.nome); else passar.push(p);
      });
      if (!fazer) return { passar: passar.map(function (p) { return p.nome; }), ficam: ficam };
      passar.forEach(function (p) {
        if (!catalogoFornecedores_().some(function (x) { return semAcentos_(x.produto) === semAcentos_(p.nome); })) {
          inserirProdutoFornecedorDireto_(p.nome, p.apelidos.join(','), p.custo, p.preco, p.cores, 'PASSAGEM');
        }
      });
      // apagar de "Meus produtos" de baixo para cima (as linhas não mudam de número durante o ciclo)
      const sh = aba_(ABA.PRO);
      passar.map(function (p) { return p._linha; }).sort(function (a, b) { return b - a; }).forEach(function (l) { sh.deleteRow(l); });
      limparCache_();
      auditar_('PASSAR', 'PRODUTOS', 'Ninho do bebê', passar.length + ' produtos de "Meus produtos" para "Produtos de fornecedores": ' +
        passar.map(function (p) { return p.nome; }).join(', '), 'MANUTENÇÃO');
      return { passados: passar.map(function (p) { return p.nome; }), ficam: ficam };
    });
  } finally { definirLoja_(anterior); }
}

/** Para correr no editor: primeiro mostra o que vai fazer; o segundo passo faz mesmo a passagem. */
function verPassagemProdutos() { Logger.log(JSON.stringify(passarProdutosParaFornecedores_(false))); }
function fazerPassagemProdutos() { Logger.log(JSON.stringify(passarProdutosParaFornecedores_(true))); }

// ======================================================================
// Parser.gs
// ======================================================================
/**
 * Parser.gs — motor de regras em português para o negócio (funciona sem Gemini e sem internet externa).
 * Devolve o MESMO formato que o Gemini:
 * { intencao, itens:[{produto, quantidade, preco}], valor, categoria, conta, conta_destino, pessoa, data, periodo,
 *   pago, recebido, desconto, desconto_pct, revenda, descricao, confianca, pergunta, fonte }
 */

const INTENCOES = [
  'registar_venda', 'registar_compra', 'registar_despesa', 'levantamento_dono', 'entrada_dono', 'transferencia',
  'receber_fiado', 'pagar_fornecedor', 'registar_fiado', 'entregar_amigo', 'amigo_vendeu', 'amigo_devolveu',
  'consultar_saldo', 'consultar_vendas', 'consultar_lucro', 'consultar_stock', 'consultar_fiado', 'consultar_amigos',
  'consultar_despesas', 'mais_vendidos', 'preco_produto', 'historico', 'anular_ultima', 'ajuda', 'saudacao', 'desconhecido'
];

const NUM_PALAVRAS = { um: 1, uma: 1, dois: 2, duas: 2, tres: 3, quatro: 4, cinco: 5, seis: 6, sete: 7, oito: 8, nove: 9, dez: 10, onze: 11, doze: 12, vinte: 20 };

/* ---------------- números, datas, períodos ---------------- */

/** "25.000" → 25000 ; "1.500,50" → 1500.5 ; "1500.50" → 1500.5 ; "2,5" → 2.5 */
function normalizarNumero_(s) {
  s = String(s);
  const temPonto = s.indexOf('.') >= 0, temVirgula = s.indexOf(',') >= 0;
  if (temPonto && temVirgula) {
    s = s.lastIndexOf(',') > s.lastIndexOf('.') ? s.replace(/\./g, '').replace(',', '.') : s.replace(/,/g, '');
  } else if (temPonto) {
    const partes = s.split('.');
    s = (partes.length > 2 || partes[partes.length - 1].length === 3) ? s.replace(/\./g, '') : s;
  } else if (temVirgula) {
    const partes = s.split(',');
    s = (partes.length > 2 || partes[partes.length - 1].length === 3) ? s.replace(/,/g, '') : s.replace(',', '.');
  }
  const n = Number(s);
  return isFinite(n) ? n : null;
}

/** Lê um número no início de um pedaço de texto: "850", "1.500", "2,5 mil", "10k". */
function lerNumero_(t) {
  const m = String(t).match(/^\s*(\d+(?:[.,]\d+)*)\s*(k\b|mil\b)?/);
  if (!m) return null;
  let n = normalizarNumero_(m[1]);
  if (n === null) return null;
  if (m[2]) n *= 1000;
  return { n: Math.round(n * 100) / 100, len: m[0].length };
}

/** Maior valor "forte" do texto (com MT/mil/k) ou o maior número. Ignora datas, horas e percentagens. */
function extrairValor_(texto) {
  const t = semAcentos_(texto).replace(/(\d)\s+(?=\d{3}\b)/g, '$1');
  const re = /(\d+(?:[.,]\d+)*)\s*(k\b|milhoes|milhao|mil\b|mt\b|mzn|meticais|metical|%)?/g;
  let m, melhor = null;
  while ((m = re.exec(t)) !== null) {
    const sufixo = m[2] || '';
    if (sufixo === '%') continue;
    const depois = t.charAt(m.index + m[0].length), antes = t.charAt(m.index - 1);
    if (depois === '/' || antes === '/' || depois === ':' || antes === ':') continue;
    if (/dia\s$/.test(t.slice(Math.max(0, m.index - 4), m.index)) && !sufixo) continue;
    let n = normalizarNumero_(m[1]);
    if (n === null) continue;
    if (sufixo === 'k' || sufixo === 'mil') n *= 1000;
    if (sufixo === 'milhao' || sufixo === 'milhoes') n *= 1e6;
    const forte = /mt|mzn|metica/.test(sufixo) || sufixo === 'k' || sufixo === 'mil';
    if (!melhor || (forte && !melhor.forte) || (forte === melhor.forte && n > melhor.n)) melhor = { n: n, forte: forte };
  }
  return melhor ? Math.round(melhor.n * 100) / 100 : null;
}

/** Todos os números do texto (para a validação anti-invenção). */
function numerosNoTexto_(texto) {
  const out = [];
  const t = semAcentos_(texto).replace(/(\d)\s+(?=\d{3}\b)/g, '$1');
  const re = /(\d+(?:[.,]\d+)*)\s*(k\b|milhoes|milhao|mil\b)?/g;
  let m;
  while ((m = re.exec(t)) !== null) {
    const n = normalizarNumero_(m[1]);
    if (n === null) continue;
    out.push(n);
    if (m[2] === 'k' || m[2] === 'mil') out.push(n * 1000);
  }
  Object.keys(NUM_PALAVRAS).forEach(function (w) { if (new RegExp('\\b' + w + '\\b').test(t)) out.push(NUM_PALAVRAS[w]); });
  return out;
}

function extrairData_(texto) {
  const t = semAcentos_(texto);
  const hoje = agora_();
  const y = hoje.getFullYear(), mo = hoje.getMonth(), d = hoje.getDate();
  if (/\banteontem\b/.test(t)) return fmtData_(new Date(y, mo, d - 2, 12));
  if (/\bontem\b/.test(t)) return fmtData_(new Date(y, mo, d - 1, 12));
  let m = t.match(/\b(\d{4})-(\d{2})-(\d{2})\b/);
  if (m) return m[1] + '-' + m[2] + '-' + m[3];
  m = t.match(/\b(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\b/);
  if (m) {
    const ano = m[3] ? (m[3].length === 2 ? 2000 + Number(m[3]) : Number(m[3])) : y;
    if (Number(m[2]) <= 12 && Number(m[1]) <= 31) return fmtData_(new Date(ano, Number(m[2]) - 1, Number(m[1]), 12));
  }
  m = t.match(/\bdia (\d{1,2})\b/);
  if (m && Number(m[1]) >= 1 && Number(m[1]) <= 31) {
    let dt = new Date(y, mo, Number(m[1]), 12);
    if (dt.getTime() > hoje.getTime() + 86400000) dt = new Date(y, mo - 1, Number(m[1]), 12);
    return fmtData_(dt);
  }
  return null;
}

function extrairPeriodo_(t) {
  if (/\bhoje\b/.test(t)) return 'hoje';
  if (/\bontem\b/.test(t)) return 'ontem';
  if (/semana/.test(t)) return 'semana';
  if (/mes passado|ultimo mes|mes anterior/.test(t)) return 'mes_passado';
  if (/\b(este ano|ano)\b/.test(t)) return 'ano';
  if (/sempre|desde o inicio|tudo/.test(t)) return 'tudo';
  return 'mes';
}

/* ---------------- contas, categorias, pessoas ---------------- */

function extrairContas_(t) {
  const encontradas = [];
  contas_().forEach(function (c) {
    let melhor = -1;
    [semAcentos_(c.nome)].concat(c.apelidos).forEach(function (n) {
      if (!n) return;
      const mm = new RegExp('(^|[^a-z0-9])' + n.replace(/[.*+?^${}()|[\]\\-]/g, '\\$&') + '($|[^a-z0-9])').exec(t);
      if (mm && (melhor < 0 || mm.index < melhor)) melhor = mm.index;
    });
    if (melhor >= 0) encontradas.push({ nome: c.nome, pos: melhor });
  });
  encontradas.sort(function (a, b) { return a.pos - b.pos; });
  let origem = null, destino = null;
  encontradas.forEach(function (e) {
    const antes = t.slice(Math.max(0, e.pos - 8), e.pos);
    if (/\b(para|pra|p\/)\s*(o|a)?\s*$/.test(antes) && !destino) destino = e.nome;
    else if (!origem) origem = e.nome;
    else if (!destino) destino = e.nome;
  });
  return [origem, destino];
}

function extrairCategoria_(t, tipo, grupo) {
  let melhor = null;
  categorias_().filter(function (c) { return c.tipo === tipo && (!grupo || c.grupo === grupo); }).forEach(function (c) {
    [semAcentos_(c.nome)].concat(c.palavras).forEach(function (p) {
      if (!p || p.length < 2) return;
      const re = new RegExp('(^|[^a-z])' + p.replace(/[.*+?^${}()|[\]\\-]/g, '\\$&') + '(s|es)?($|[^a-z])');
      if (re.test(t) && (!melhor || p.length > melhor.len)) melhor = { nome: c.nome, len: p.length };
    });
  });
  return melhor ? melhor.nome : null;
}

/** Nome próprio depois de "a/à/ao/da/do/de/para/com" (com maiúscula). Ignora palavras de produtos. */
function extrairPessoa_(original, proibidas) {
  const re = /(?:^|\s)(?:a|ao|à|da|do|de|para|pra|com|cliente|revendedora?|amig[oa])\s+(?:o |a |mano |mana )?((?:(?:[Ss]ra?|[Dd]ra?)\.?\s+|[Dd]ona\s+|[Tt]i[oa]\s+)?[A-ZÀ-Ú][\wÀ-ú]+(?:\s+[A-ZÀ-Ú][\wÀ-ú]+)?)/g;
  let m;
  while ((m = re.exec(original)) !== null) {
    const nome = m[1].trim();
    const prim = semAcentos_(nome.replace(/^((sra?|dra?)\.?|dona|ti[oa])\s+/i, '').split(' ')[0]);
    if (/^(m|mt|mpesa|emola|mkesh|banco|carteira|stock|loja)$/.test(prim)) continue;
    if (resolverConta_(nome) || resolverConta_(nome.split(' ')[0])) continue;
    if ((proibidas || []).indexOf(prim) >= 0) continue;
    return nome;
  }
  // "A Joana vendeu..." no início da frase
  const ini = original.match(/^\s*(?:a|o)\s+([A-ZÀ-Ú][\wÀ-ú]+)\s/i);
  if (ini && /^[A-ZÀ-Ú]/.test(ini[1]) && (proibidas || []).indexOf(semAcentos_(ini[1])) < 0 && !resolverConta_(ini[1])) return ini[1];
  const ini2 = original.match(/^\s*([A-ZÀ-Ú][\wÀ-ú]+)\s+(vendeu|devolveu|pagou|levou|deve|ficou|deu|entregou|mandou)/);
  if (ini2 && (proibidas || []).indexOf(semAcentos_(ini2[1])) < 0) return ini2[1];
  return null;
}

function descricaoLimpa_(texto) { return String(texto).replace(/\s+/g, ' ').trim().slice(0, 120); }

/* ---------------- produtos no texto ---------------- */

/** Lista de nomes de produtos conhecidos (meu stock + fornecedores + stock com amigos), já normalizados. */
function nomesProdutos_() {
  // Cada chave aponta para UM produto. Ordem de preferência: nome/apelido completo > primeira palavra
  // do nome ("pasta" → "Pasta da Chicco de costa"). Se duas chaves iguais apontam para produtos
  // diferentes, fica o que tem mais stock (contigo + com amigos): "nenecas" → a neneca que tens.
  const mapa = {};
  const GENERICAS = ['kit', 'par', 'conjunto', 'pack', 'saco', 'caixa', 'outro', 'produto'];
  const juntar = function (chave, nome, peso, stock) {
    if (!chave || chave.length < 3) return;
    const a = mapa[chave];
    if (!a || peso > a.peso || (peso === a.peso && stock > a.stock)) mapa[chave] = { chave: chave, nome: nome, peso: peso, stock: stock };
  };
  const registar = function (nome, apelidos, stock) {
    [nome].concat(apelidos || []).forEach(function (n) { if (n) juntar(singular_(semAcentos_(n)), nome, 2, stock); });
    const prim = singular_(semAcentos_(nome).split(/\s+/)[0] || '');
    if (prim.length >= 4 && GENERICAS.indexOf(prim) < 0) juntar(prim, nome, 1, stock);
  };
  produtos_().filter(function (p) { return p.ativo; }).forEach(function (p) { registar(p.nome, p.apelidos, p.stock + p.comAmigos); });
  catalogoFornecedores_().filter(function (p) { return p.ativo; }).forEach(function (p) { registar(p.produto, p.apelidos, 0.5); });
  return Object.keys(mapa).map(function (k) { return mapa[k]; }).sort(function (a, b) { return b.chave.length - a.chave.length; });
}

/**
 * Encontra produtos, quantidades e preços: "3 mantinhas a 850 e 1 babete a 300".
 * Preço "a X" / "X cada" = preço unitário; "por X" / "total X" com quantidade > 1 = total.
 */
function extrairItens_(texto) {
  const t = singular_(semAcentos_(texto).replace(/[!?;]/g, ' ').replace(/(\d)\s+(?=\d{3}\b)/g, '$1').replace(/\s+/g, ' '));
  const usado = new Array(t.length + 1).join(' ').split('');
  const achados = [];
  nomesProdutos_().forEach(function (p) {
    const re = new RegExp('(^|[^a-z0-9])(' + p.chave.replace(/[.*+?^${}()|[\]\\-]/g, '\\$&') + ')(?=$|[^a-z0-9])', 'g');
    let m;
    while ((m = re.exec(t)) !== null) {
      const ini = m.index + m[1].length, fim = ini + m[2].length;
      if (usado.slice(ini, fim).some(function (c) { return c === 'x'; })) continue;
      for (let i = ini; i < fim; i++) usado[i] = 'x';
      achados.push({ nome: p.nome, ini: ini, fim: fim, conhecido: true });
    }
  });
  // Produtos ainda não registados: "<qtd> <palavras> a/por <preço>"
  const reDesc = /(^|\s)(\d{1,3}|uma?|dois|duas|tres|quatro|cinco|seis|sete|oito|nove|dez)\s+([a-z][a-z\s\-]{2,40}?)\s+(?=(a|por|de|cada)\s+\d)/g;
  let md;
  while ((md = reDesc.exec(t)) !== null) {
    const ini = md.index + md[1].length + md[2].length + 1, fim = ini + md[3].length;
    if (usado.slice(ini, fim).some(function (c) { return c === 'x'; })) continue;
    if (/\b(desconto|mt|meticais|mpesa|emola|carteira|banco|dinheiro)\b/.test(md[3])) continue;
    for (let i = ini; i < fim; i++) usado[i] = 'x';
    achados.push({ nome: md[3].replace(/^(de|do|da)\s+/, '').trim(), ini: ini, fim: fim, conhecido: false });
  }
  achados.sort(function (a, b) { return a.ini - b.ini; });
  return achados.map(function (a, i) {
    const antes = t.slice(Math.max(i ? achados[i - 1].fim : 0, a.ini - 12), a.ini);
    const qm = antes.match(/(\d{1,3}|uma?|dois|duas|tres|quatro|cinco|seis|sete|oito|nove|dez|onze|doze|vinte)\s*(x|unidades?|pecas?|de)?\s*$/);
    const qtd = qm ? (NUM_PALAVRAS[qm[1]] || Number(qm[1])) : 1;
    let depois = t.slice(a.fim, i + 1 < achados.length ? achados[i + 1].ini : t.length);
    // Cor logo a seguir ao produto: "banheira rosa", "banheira de cor azul"
    let cor = '';
    const cores = CORES_CONHECIDAS.slice().sort(function (x, y) { return y.length - x.length; }).join('|');
    const mc = depois.match(new RegExp('^\\s*(?:de cor |na cor |cor |em )?(' + cores + ')(?=$|[^a-z])'));
    if (mc) { cor = mc[1]; depois = depois.slice(mc[0].length); }
    let preco = null;
    const pm = depois.match(/^\s*(?:\([^)]*\)\s*)?(a|por|de|cada|ao preco de|preco)\s+(\d[\d.,]*(?:\s*(?:k|mil)\b)?)\s*(mt|meticais|mzn)?\s*(cada|a unidade|no total|total|tudo)?/);
    if (pm) {
      const n = lerNumero_(pm[2]);
      if (n) {
        const total = (pm[1] === 'por' && qtd > 1 && pm[4] !== 'cada') || /total|tudo/.test(pm[4] || '');
        preco = total ? Math.round(n.n / qtd * 100) / 100 : n.n;
      }
    }
    return { produto: a.nome, quantidade: qtd, preco: preco, conhecido: a.conhecido, cor: cor };
  });
}

/** Valor pago numa venda: "pagou 1.000", "deu 500", "fiado" → 0. Devolve null se nada for dito. */
function extrairPago_(t) {
  if (/\b(fiado|a credito|vai pagar (depois|mais tarde|no fim)|ficou a dever|pagar depois|nao pagou|sem pagar)\b/.test(t)) return 0;
  const m = t.match(/\b(pagou|deu|adiantou|entrada de|sinal de|ja pagou)\s+(?:so\s+|apenas\s+)?(\d[\d.,]*(?:\s*(?:k|mil)\b)?)/);
  if (m) { const n = lerNumero_(m[2]); return n ? n.n : null; }
  return null;
}

function extrairDesconto_(t) {
  let m = t.match(/(\d+(?:[.,]\d+)?)\s*%\s*(?:de\s+)?desconto|desconto\s+(?:de\s+)?(\d+(?:[.,]\d+)?)\s*%/);
  if (m) return { pct: normalizarNumero_(m[1] || m[2]) };
  m = t.match(/desconto\s+(?:de\s+)?(\d[\d.,]*)|(\d[\d.,]*)\s*(?:mt\s*)?(?:de\s+)?desconto|descontei\s+(\d[\d.,]*)/);
  if (m) { const n = lerNumero_(m[1] || m[2] || m[3]); return n ? { mt: n.n } : null; }
  return null;
}

/* ---------------- interpretação ---------------- */

function interpretarRegras_(texto) {
  const original = String(texto || '').trim();
  const t = semAcentos_(original).replace(/\s+/g, ' ');
  const contas = extrairContas_(t);
  const r = {
    intencao: 'desconhecido', itens: [], valor: extrairValor_(original), categoria: null, conta: contas[0], conta_destino: contas[1],
    pessoa: null, data: extrairData_(original), periodo: extrairPeriodo_(t), pago: null, recebido: false, desconto: null,
    desconto_pct: null, revenda: /\b(revenda|revendedor|revendedora|preco de revenda|para revender)\b/.test(t),
    descricao: descricaoLimpa_(original), confianca: 0.5, pergunta: null, fonte: 'regras'
  };
  const tem = function (re) { return re.test(t); };

  if (/^(ola|oi|bom dia|boa tarde|boa noite|hello|hey)\b/.test(t) && !r.valor) { r.intencao = 'saudacao'; r.confianca = 0.95; return r; }
  if (tem(/^(ajuda|help|menu|comandos|\?)$|o que (podes|sabes) fazer|como (funciona|usar)/)) { r.intencao = 'ajuda'; r.confianca = 0.95; return r; }
  if (tem(/^(apaga|apagar|anula|anular|cancela|cancelar|desfaz|desfazer)( (isso|isto))?$/) || tem(/(apaga|apagar|anula|anular|cancela|cancelar|desfaz).{0,25}(ultim|isso|anterior)/)) { r.intencao = 'anular_ultima'; r.confianca = 0.9; return r; }

  if (tem(/^(os |as )?(mais vendid|top( \d+)?( produtos| vendas)?$|melhores produtos)/)) { r.intencao = 'mais_vendidos'; r.confianca = 0.9; return r; }

  // ---------- Consultas (antes dos registos, para "quanto vendi" não virar venda) ----------
  const pergunta = /\?$/.test(original) || tem(/^(quanto|quantos|quantas|qual|quais|quem|onde|o que|mostra|ver|lista|tenho)\b/);
  if (pergunta || tem(/^(quanto|quantos|quantas|qual|quais|quem|onde|mostra|lista)/)) {
    if (tem(/mais vendid|top|o que (mais )?vend(e|o) mais|melhores produtos/)) { r.intencao = 'mais_vendidos'; r.confianca = 0.9; return r; }
    if (tem(/lucr|ganhei|margem|resultado/)) { r.intencao = 'consultar_lucro'; r.confianca = 0.9; return r; }
    if (tem(/com (os |as )?amig|onde (esta|anda|estao) (o |os )?(meu )?stock|stock fora|o que (esta|tem) com/)) {
      r.intencao = 'consultar_amigos'; r.pessoa = extrairPessoa_(original); r.confianca = 0.9; return r;
    }
    if (tem(/quem me deve|a quem devo|o que devo|fiado|dividas?|a receber|a pagar|devo ao|devo a/)) { r.intencao = 'consultar_fiado'; r.confianca = 0.9; return r; }
    if (tem(/quanto (custa|e o preco|vendo)|preco d|qual o preco/)) { r.intencao = 'preco_produto'; r.itens = extrairItens_(original); r.confianca = 0.85; return r; }
    if (tem(/stock|estoque|quant[oa]s? .* (tenho|ha|resta|sobra)|o que falta|acabou|acabar/)) { r.intencao = 'consultar_stock'; r.itens = extrairItens_(original); r.confianca = 0.85; return r; }
    if (tem(/vend(i|emos|as)|faturei|facturei|faturamento/)) { r.intencao = 'consultar_vendas'; r.confianca = 0.9; return r; }
    if (tem(/gast|despesas?|anuncio/)) { r.intencao = 'consultar_despesas'; r.categoria = extrairCategoria_(t, TIPO.SAI, 'DESPESA'); r.confianca = 0.9; return r; }
    if (tem(/saldo|caixa|quanto (tenho|ha|esta)|dinheiro/)) { r.intencao = 'consultar_saldo'; r.confianca = 0.9; return r; }
    if (tem(/historico|ultim(os|as) (movimentos|vendas|registos)|extrato/)) { r.intencao = 'historico'; r.confianca = 0.9; return r; }
  }

  const itens = extrairItens_(original);
  const proibidas = [];
  itens.forEach(function (it) { semAcentos_(it.produto).split(/\s+/).forEach(function (w) { if (w.length > 2) proibidas.push(w); }); });
  r.pessoa = extrairPessoa_(original, proibidas);
  const desc = extrairDesconto_(t);
  if (desc) { r.desconto = desc.mt || null; r.desconto_pct = desc.pct || null; }

  // ---------- Stock com amigos ----------
  if (tem(/\bdevolve(u|ram)\b/) && r.pessoa) {
    r.intencao = 'amigo_devolveu'; r.itens = itens; r.confianca = itens.length ? 0.85 : 0.5;
    if (!itens.length) r.pergunta = 'Que produto e quantas unidades ' + r.pessoa + ' devolveu?';
    return r;
  }
  if (tem(/\b(deixei|entreguei|dei|consignei|passei)\b.{0,60}\bcom\b|\b(levou|ficou com)\b/) && !tem(/\bvend/) && itens.length && r.pessoa) {
    r.intencao = 'entregar_amigo'; r.itens = itens; r.confianca = 0.85; return r;
  }
  if (tem(/\bvende(u|ram)\b/) && r.pessoa) {
    r.intencao = 'amigo_vendeu'; r.itens = itens;
    r.recebido = tem(/\b(ja )?(me )?(deu|entregou|mandou|enviou|passou|pagou)(-me)? o dinheiro|ja (me )?pagou|recebi o dinheiro|ja recebi/);
    r.confianca = itens.length ? 0.85 : 0.5;
    if (!itens.length) r.pergunta = 'O que é que ' + r.pessoa + ' vendeu? Ex.: "A ' + r.pessoa + ' vendeu 2 mantinhas a 850".';
    return r;
  }

  // ---------- Vendas ----------
  if (tem(/\b(vendi|vendemos|venda|vendido|vendida|saiu|sairam)\b/)) {
    r.intencao = 'registar_venda'; r.itens = itens; r.pago = extrairPago_(t);
    if (!itens.length) { r.confianca = 0.3; r.pergunta = 'Que produto vendeste? Ex.: "Vendi 2 nenecas a 2.000 à Ana por M-Pesa".'; return r; }
    r.confianca = itens.every(function (i) { return i.conhecido; }) ? 0.9 : 0.6;
    return r;
  }

  // ---------- Dinheiro do dono ----------
  if (tem(/\b(tirei|retirei|levantei|peguei|usei)\b.{0,40}\b(para mim|pra mim|para casa|uso pessoal|pessoal|para as minhas|minhas despesas)\b|levantamento do dono/) && r.valor) {
    r.intencao = 'levantamento_dono'; r.categoria = CAT_SIS.LEV_DONO; r.confianca = 0.9; return r;
  }
  if (tem(/\b(meti|investi|injetei|coloquei|pus)\b.{0,40}\b(do meu bolso|meu dinheiro|no negocio|na loja|capital)\b|\bcapital\b/) && r.valor) {
    r.intencao = 'entrada_dono'; r.categoria = CAT_SIS.ENT_DONO; r.confianca = 0.9; return r;
  }

  // ---------- Fiado ----------
  const fiadosAbertos = function (tipo) {
    if (!r.pessoa) return [];
    const n = semAcentos_(r.pessoa).split(' ')[0];
    return fiados_().filter(function (f) { return f.estado === 'ABERTA' && f.tipo === tipo && semAcentos_(f.pessoa).split(' ')[0] === n; });
  };
  if (tem(/\b(deve-me|me deve|devem-me|ficou a dever-me|tenho a receber)\b/) && r.valor && r.pessoa) {
    r.intencao = 'registar_fiado'; r.tipo_fiado = FIADO.REC; r.confianca = 0.85; return r;
  }
  if (tem(/\b(devo|fiquei a dever|estou a dever)\b/) && r.valor && r.pessoa && !tem(/\bpaguei\b/)) {
    r.intencao = 'registar_fiado'; r.tipo_fiado = FIADO.PAG; r.confianca = 0.85; return r;
  }
  if (r.pessoa && !itens.length && (tem(/\b(pagou|pagou-me|me pagou|acertou|mandou|deu-me|me deu|transferiu)\b/) || (tem(/\brecebi\b/) && fiadosAbertos(FIADO.REC).length))) {
    r.intencao = 'receber_fiado'; r.confianca = fiadosAbertos(FIADO.REC).length ? 0.9 : 0.6; return r;
  }
  if (r.pessoa && !itens.length && tem(/\b(paguei|acertei|mandei|transferi|enviei)\b/) && (fiadosAbertos(FIADO.PAG).length || tem(/fornecedor|divida|devia/))) {
    r.intencao = 'pagar_fornecedor'; r.confianca = fiadosAbertos(FIADO.PAG).length ? 0.9 : 0.6; return r;
  }

  // ---------- Compras de mercadoria ----------
  if (tem(/\b(comprei|compramos|encomendei|chegou|chegaram|recebi)\b/) && itens.length && !extrairCategoria_(t, TIPO.SAI, 'DESPESA')) {
    r.intencao = 'registar_compra'; r.itens = itens; r.pago = extrairPago_(t);
    r.confianca = itens.every(function (i) { return i.preco || i.conhecido; }) ? 0.85 : 0.55;
    if (!r.pessoa) r.pessoa = null;
    return r;
  }

  // ---------- Transferências ----------
  if (tem(/\b(transferi|passei|movi|levantei|depositei)\b/) && r.valor && r.conta && r.conta_destino) {
    r.intencao = 'transferencia'; r.categoria = CAT_SIS.TRF; r.confianca = 0.85; return r;
  }
  if (tem(/\blevantei\b/) && r.valor && r.conta && !r.conta_destino) {
    r.intencao = 'transferencia'; r.conta_destino = resolverConta_('Carteira'); r.categoria = CAT_SIS.TRF; r.confianca = 0.8; return r;
  }

  // ---------- Despesas ----------
  const cat = extrairCategoria_(t, TIPO.SAI, 'DESPESA');
  if (tem(/\b(paguei|gastei|comprei|pago|gasto|despesa|carreguei|meti credito|abasteci|investi em)\b/) || (cat && r.valor)) {
    r.intencao = 'registar_despesa'; r.categoria = cat;
    if (!r.valor) { r.confianca = 0.4; r.pergunta = 'Qual foi o valor em meticais?'; return r; }
    r.confianca = cat ? 0.9 : 0.6;
    return r;
  }

  // ---------- Consultas sem ponto de interrogação ----------
  if (tem(/lucro/)) { r.intencao = 'consultar_lucro'; r.confianca = 0.85; return r; }
  if (tem(/\bstock\b|estoque/)) { r.intencao = 'consultar_stock'; r.itens = itens; r.confianca = 0.85; return r; }
  if (tem(/saldo|caixa/)) { r.intencao = 'consultar_saldo'; r.confianca = 0.85; return r; }
  if (tem(/fiado|quem me deve/)) { r.intencao = 'consultar_fiado'; r.confianca = 0.85; return r; }
  if (tem(/relatorio|resumo|balanco|vendas/)) { r.intencao = 'consultar_vendas'; r.confianca = 0.8; return r; }

  r.pergunta = 'Não percebi bem. Experimenta: "Vendi 2 nenecas a 2.000 por M-Pesa" ou "Quanto lucrei este mês?"';
  return r;
}

// ======================================================================
// Gemini.gs
// ======================================================================
/**
 * Gemini.gs — interpretação de linguagem natural com a Gemini API (camada gratuita).
 * A IA SÓ interpreta o texto e devolve JSON. Nunca calcula lucros nem cria dados:
 * - quantidades, preços, valores, descontos e pagamentos têm de aparecer no texto (senão usa-se o motor de regras);
 * - produtos, contas e categorias são validados contra as abas da loja;
 * - pessoas só são aceites se o nome estiver no texto;
 * - em erro, limite (429) ou indisponibilidade, usa-se o motor de regras.
 * Só é enviado o texto da mensagem e os NOMES de produtos/contas/categorias — nunca saldos, lucros ou clientes.
 */

const GEMINI_URL = 'https://generativelanguage.googleapis.com/v1beta/models/';
const GEMINI_MODELO_PADRAO = 'gemini-3.5-flash-lite';

function geminiDisponivel_() {
  if (!cfgSim_('GEMINI_ATIVO', 'SIM')) return false;
  if (!props_().getProperty('GEMINI_API_KEY')) return false;
  return !CacheService.getScriptCache().get('gemini_pausa');
}

function chamarGemini_(promptSistema, textoUtilizador, schema, jaTentouOutroModelo) {
  const chave = props_().getProperty('GEMINI_API_KEY');
  const modelo = String(cfg_('GEMINI_MODELO', GEMINI_MODELO_PADRAO)).trim();
  const corpo = {
    systemInstruction: { parts: [{ text: promptSistema }] },
    contents: [{ role: 'user', parts: [{ text: textoUtilizador }] }],
    generationConfig: { temperature: 0, maxOutputTokens: 4096, responseMimeType: 'application/json' }
  };
  if (/2\.5-flash/.test(modelo)) corpo.generationConfig.thinkingConfig = { thinkingBudget: 0 };
  if (schema) corpo.generationConfig.responseSchema = schema;
  const resp = UrlFetchApp.fetch(GEMINI_URL + encodeURIComponent(modelo) + ':generateContent', {
    method: 'post', contentType: 'application/json', headers: { 'x-goog-api-key': chave },
    payload: JSON.stringify(corpo), muteHttpExceptions: true
  });
  const codigo = resp.getResponseCode();
  if (codigo === 429 || codigo === 503) {
    CacheService.getScriptCache().put('gemini_pausa', '1', 600);
    throw new Error('Gemini indisponível (' + codigo + ')');
  }
  if (codigo === 404 && !jaTentouOutroModelo) {
    // A Google retira modelos antigos e indica o substituto: o sistema muda sozinho e tenta outra vez.
    const sugerido = (resp.getContentText().match(/use\s+(?:models\/)?(gemini-[\w.\-]+)/i) || [])[1];
    const novoModelo = (sugerido || GEMINI_MODELO_PADRAO).replace(/[.\-]+$/, '');
    if (novoModelo && novoModelo !== modelo) {
      mudarModeloGemini_(novoModelo, modelo);
      return chamarGemini_(promptSistema, textoUtilizador, schema, true);
    }
  }
  if (codigo !== 200) throw new Error('Gemini erro ' + codigo + ': ' + resp.getContentText().slice(0, 200));
  const json = JSON.parse(resp.getContentText());
  const texto = json.candidates && json.candidates[0] && json.candidates[0].content &&
    json.candidates[0].content.parts && json.candidates[0].content.parts.map(function (p) { return p.text || ''; }).join('');
  if (!texto) throw new Error('Gemini devolveu resposta vazia');
  return JSON.parse(texto.replace(/^```json\s*|```$/g, '').trim());
}

function mudarModeloGemini_(novo, antigo) {
  const linha = lerTabela_(ABA.CFG).filter(function (r) { return r['Chave'] === 'GEMINI_MODELO'; })[0];
  if (linha) aba_(ABA.CFG).getRange(linha._linha, 2).setValue(novo);
  else inserirLinha_(ABA.CFG, ['GEMINI_MODELO', novo, 'Modelo Gemini (camada gratuita)']);
  if (CFG_CACHE_) CFG_CACHE_['GEMINI_MODELO'] = novo;
  auditar_('CONFIGURAR', 'CONFIG', 'GEMINI_MODELO', antigo + ' → ' + novo + ' (modelo antigo retirado pela Google)', 'SISTEMA');
}

function schemaInterpretacao_() {
  return {
    type: 'OBJECT',
    properties: {
      intencao: { type: 'STRING', enum: INTENCOES },
      itens: {
        type: 'ARRAY', items: {
          type: 'OBJECT',
          properties: { produto: { type: 'STRING' }, quantidade: { type: 'NUMBER', nullable: true }, preco: { type: 'NUMBER', nullable: true } },
          required: ['produto']
        }
      },
      valor: { type: 'NUMBER', nullable: true },
      categoria: { type: 'STRING', nullable: true },
      conta: { type: 'STRING', nullable: true },
      conta_destino: { type: 'STRING', nullable: true },
      pessoa: { type: 'STRING', nullable: true },
      data: { type: 'STRING', nullable: true },
      periodo: { type: 'STRING', enum: ['hoje', 'ontem', 'semana', 'mes', 'mes_passado', 'ano', 'tudo'] },
      pago: { type: 'NUMBER', nullable: true },
      recebido: { type: 'BOOLEAN', nullable: true },
      desconto: { type: 'NUMBER', nullable: true },
      desconto_pct: { type: 'NUMBER', nullable: true },
      revenda: { type: 'BOOLEAN', nullable: true },
      descricao: { type: 'STRING', nullable: true },
      confianca: { type: 'NUMBER' },
      pergunta: { type: 'STRING', nullable: true }
    },
    required: ['intencao', 'confianca', 'periodo']
  };
}

function promptInterpretacao_() {
  const prods = produtos_().filter(function (p) { return p.ativo; }).map(function (p) { return p.nome; })
    .concat(catalogoFornecedores_().filter(function (p) { return p.ativo; }).map(function (p) { return p.produto; })).slice(0, 300);
  return [
    'És o interpretador do ' + APP.NOME + ', assistente de um pequeno negócio (loja "' + loja_() + '") em Moçambique.',
    'Moeda: Metical (MT). Formato local: "25.000" = vinte e cinco mil; "1.500,50" = mil e quinhentos e cinquenta centavos; "25k" = 25000.',
    'Hoje é ' + fmtData_(agora_(), 'yyyy-MM-dd (EEEE)') + ', fuso Africa/Maputo.',
    'Devolve APENAS JSON conforme o esquema. NUNCA inventes números, produtos, datas ou pessoas: se não estiver no texto, usa null.',
    'Intenções:',
    '- registar_venda: eu vendi. itens = produtos vendidos com quantidade e preço UNITÁRIO (se disser "3 por 2.400", preço = 800). pessoa = cliente. pago = valor que o cliente pagou se disser que pagou só parte; 0 se for fiado/a crédito; null se não disser. desconto (MT) ou desconto_pct (%). revenda=true se for para revendedor/preço de revenda.',
    '- registar_compra: comprei mercadoria para revender (itens com preço de custo unitário). pessoa = fornecedor.',
    '- registar_despesa: gastos do negócio (anúncios, entregas, embalagens, renda, megas...). valor e categoria.',
    '- levantamento_dono: tirei dinheiro do negócio para mim. entrada_dono: meti dinheiro meu no negócio.',
    '- transferencia: entre contas (conta → conta_destino).',
    '- receber_fiado: um cliente/amigo pagou o que devia (pessoa, valor). pagar_fornecedor: paguei o que devia a um fornecedor (pessoa, valor).',
    '- registar_fiado: alguém me deve (descricao começa por "A RECEBER") ou eu devo (descricao começa por "A PAGAR"), sem venda.',
    '- entregar_amigo: deixei stock com um amigo para ele vender (pessoa = amigo, itens). amigo_devolveu: o amigo devolveu stock.',
    '- amigo_vendeu: um amigo vendeu stock meu que estava com ele (pessoa = amigo, itens com preço). recebido=true se já me deu o dinheiro.',
    '- consultar_saldo, consultar_vendas, consultar_lucro, consultar_stock (itens = produto perguntado), consultar_fiado, consultar_amigos, consultar_despesas, mais_vendidos, preco_produto, historico.',
    '- anular_ultima: anular/apagar o último registo. ajuda, saudacao, desconhecido (fora do negócio).',
    'Produtos da loja (usa EXATAMENTE estes nomes quando corresponderem): ' + prods.join(' | '),
    'Categorias de despesa: ' + categoriasDespesa_().map(function (c) { return c.nome; }).join(', ') + '.',
    'Contas: ' + contas_().map(function (c) { return c.nome; }).join(', ') + '.',
    'data em AAAA-MM-DD só se a mensagem indicar uma data ("ontem", "dia 5"); periodo por omissão "mes".',
    'confianca entre 0 e 1. Se faltar informação essencial, confianca < 0.5 e "pergunta" em português de Moçambique.',
    'Nunca peças PIN, palavras-passe ou códigos.'
  ].join('\n');
}

function interpretar_(texto) {
  const regras = interpretarRegras_(texto);
  if (!geminiDisponivel_()) return regras;
  try {
    const g = chamarGemini_(promptInterpretacao_(), String(texto).slice(0, 1000), schemaInterpretacao_());
    return validarInterpretacao_(g, texto, regras);
  } catch (e) {
    Logger.log('Gemini falhou, a usar regras: ' + e.message);
    return regras;
  }
}

/** Aplica as regras anti-invenção à resposta do Gemini. */
function validarInterpretacao_(g, texto, regras) {
  if (!g || INTENCOES.indexOf(g.intencao) < 0) return regras;
  if (g.intencao === 'desconhecido' && regras.intencao !== 'desconhecido') return regras;
  const nums = numerosNoTexto_(texto);
  const noTexto = function (v) { return v !== null && v !== undefined && nums.some(function (n) { return Math.abs(n - v) < 0.01; }); };
  const t = semAcentos_(texto);
  const r = Object.assign({}, regras, {
    intencao: g.intencao, fonte: 'gemini', periodo: g.periodo || regras.periodo,
    confianca: Math.max(0, Math.min(1, Number(g.confianca) || 0)), pergunta: g.pergunta || null,
    descricao: descricaoLimpa_(g.descricao || texto), revenda: !!(g.revenda || regras.revenda), recebido: !!(g.recebido || regras.recebido)
  });

  if (g.valor !== null && g.valor !== undefined) {
    if (noTexto(g.valor)) r.valor = arred_(g.valor);
    else { r.valor = regras.valor; r.confianca = Math.min(r.confianca, 0.6); }
  }
  r.pago = g.pago === 0 && /fiado|credito|depois|dever|nao pagou|sem pagar/.test(t) ? 0 : (noTexto(g.pago) ? g.pago : regras.pago);
  r.desconto = noTexto(g.desconto) ? g.desconto : regras.desconto;
  r.desconto_pct = noTexto(g.desconto_pct) ? g.desconto_pct : regras.desconto_pct;

  // Itens: produtos reconhecidos; quantidade e preço têm de estar no texto.
  if (Array.isArray(g.itens) && g.itens.length) {
    r.itens = g.itens.slice(0, 20).map(function (it, i) {
      const base = regras.itens[i] || {};
      const conhecido = produtoPorNome_(it.produto) || produtoFornecedorPorNome_(it.produto);
      const nome = conhecido ? (conhecido.nome || conhecido.produto) : (base.produto || it.produto);
      let q = Number(it.quantidade) || 1;
      if (q !== 1 && !noTexto(q)) q = base.quantidade || 1;
      let preco = it.preco === null || it.preco === undefined ? null : Number(it.preco);
      if (preco !== null && !noTexto(preco) && !noTexto(preco * q)) preco = base.preco === undefined ? null : base.preco;
      return { produto: String(nome).slice(0, 60), quantidade: Math.round(q), preco: preco, conhecido: !!conhecido };
    }).filter(function (it) { return it.conhecido || semAcentos_(texto).indexOf(semAcentos_(it.produto).split(' ')[0]) >= 0; });
    if (!r.itens.length) r.itens = regras.itens;
  } else r.itens = regras.itens;

  r.categoria = g.categoria && categoria_(g.categoria) ? categoria_(g.categoria).nome : regras.categoria;
  r.conta = g.conta ? (resolverConta_(g.conta) || regras.conta) : regras.conta;
  r.conta_destino = g.conta_destino ? (resolverConta_(g.conta_destino) || regras.conta_destino) : regras.conta_destino;
  const dataOk = function (s) { return s && /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(dataDeTexto_(s).getTime()) ? s : null; };
  r.data = regras.data ? (dataOk(g.data) || regras.data) : null;
  r.pessoa = g.pessoa && t.indexOf(semAcentos_(g.pessoa).split(' ')[0]) >= 0 ? String(g.pessoa).slice(0, 60) : regras.pessoa;
  if (r.intencao === 'registar_fiado') r.tipo_fiado = /^A PAGAR/i.test(g.descricao || '') ? FIADO.PAG : (/^A RECEBER/i.test(g.descricao || '') ? FIADO.REC : (regras.tipo_fiado || FIADO.REC));
  return r;
}

function testarGemini_() {
  try {
    CacheService.getScriptCache().remove('gemini_pausa');
    const r = chamarGemini_('Responde só com JSON {"ok":true,"mensagem":"..."} em português.', 'Diz olá à PONTE DA RIQUEZA Negócios em 5 palavras.');
    return { ok: true, msg: r.mensagem || JSON.stringify(r) };
  } catch (e) { return { ok: false, msg: e.message }; }
}

// ======================================================================
// Assistant.gs
// ======================================================================
/**
 * Assistant.gs — o assistente: recebe uma frase, interpreta, pede confirmação quando há dúvida,
 * executa no backend (sempre na loja da sessão) e responde em português.
 */

const PALAVRAS_SIM = /^(sim|s|ss|yes|y|ok|okay|confirmo|confirmar|certo|isso|pode|claro|correto|✅|👍)[.!]*$/;
const PALAVRAS_NAO = /^(nao|n|no|cancelar|cancela|errado|para|nada|❌|👎)[.!]*$/;

function chavePendente_(canal) { return 'pend_' + sha256_(loja_() + '|' + String(canal || '')).slice(0, 24); }

function processarMensagem_(texto, origem, canal) {
  texto = String(texto || '').trim();
  if (!texto) return { resposta: 'Mensagem vazia.', acao: 'nada' };
  if (texto.length > 1000) return { resposta: 'Mensagem demasiado longa. Escreve uma operação de cada vez.', acao: 'nada' };
  const cache = CacheService.getScriptCache();
  const chave = chavePendente_(canal);
  const t = semAcentos_(texto).trim();
  const pendente = cache.get(chave);
  if (pendente) {
    cache.remove(chave);
    if (PALAVRAS_SIM.test(t)) { const p = JSON.parse(pendente); return executar_(p.r, origem, canal, true, p.forcar); }
    if (PALAVRAS_NAO.test(t)) return { resposta: '❌ Cancelado. Nada foi registado.', acao: 'cancelado' };
  }
  // SMS do M-Pesa / e-Mola colada no chat: mostra o que diz e a app pergunta o que é.
  if (pareceSms_(texto)) {
    const s = lerSms_(texto);
    if (s.ok) return { resposta: respostaSms_(s), acao: 'sms', dados: Object.assign({ texto: texto }, s) };
  }
  return executar_(interpretar_(texto), origem, canal, false, false);
}

function pedirConfirmacao_(r, origem, canal, texto, forcar) {
  CacheService.getScriptCache().put(chavePendente_(canal), JSON.stringify({ r: r, forcar: !!forcar }), 1800);
  return { resposta: texto + '\n\nResponde *SIM* para confirmar ou *NÃO* para cancelar.', acao: 'confirmar', dados: r };
}

function itensParaVenda_(r) { return (r.itens || []).map(function (i) { return { produto: i.produto, quantidade: i.quantidade, preco: i.preco, cor: i.cor || '' }; }); }

function linhasItens_(itens) {
  return itens.map(function (i) {
    return '• ' + i.qtd + '× ' + i.produto + ' a ' + mt_(i.preco) + (i.tipo === ORIGEM_ITEM.FORN ? ' _(de ' + i.fornecedor + ')_' : '') + (i.tipo === ORIGEM_ITEM.AMIGO ? ' _(stock com ' + i.fornecedor + ')_' : '');
  }).join('\n');
}

function respostaVenda_(v) {
  let txt = '✅ *Venda ' + v.numero + ' registada*' + (v.vendidoPor !== 'Eu' ? ' (vendida por ' + v.vendidoPor + ')' : '') + '\n' + linhasItens_(v.itens);
  if (v.desconto > 0) txt += '\nSubtotal: ' + mt_(v.subtotal) + '\n🏷️ Desconto: -' + mt_(v.desconto);
  txt += '\n💰 Total: *' + mt_(v.total) + '*' + (v.cliente ? ' · 👤 ' + v.cliente : '') + '\n📈 Lucro: ' + mt_(v.lucro);
  if (v.pago > 0) txt += '\n🏦 Recebido: ' + mt_(v.pago) + ' (' + v.conta + ')';
  if (v.emFalta > 0) txt += '\n📥 Em falta: *' + mt_(v.emFalta) + '* — ' + (v.vendidoPor !== 'Eu' ? v.vendidoPor + ' tem de te entregar' : v.cliente + ' fica a dever');
  v.itens.filter(function (i) { return i.tipo === ORIGEM_ITEM.FORN; }).forEach(function (i) {
    txt += '\n📤 Deves a ' + i.fornecedor + ': ' + mt_(i.qtd * i.custo) + ' (' + i.qtd + '× ' + i.produto + ')';
  });
  const baixos = v.itens.filter(function (i) { return i.tipo === ORIGEM_ITEM.STOCK; }).map(function (i) { return produtoPorId_(i.produtoId); })
    .filter(function (p) { return p && p.stock <= p.minimo; });
  baixos.forEach(function (p) { txt += '\n⚠️ Stock de ' + p.nome + ': ' + p.stock + (p.stock <= 0 ? ' (acabou!)' : ' (baixo)'); });
  return txt + '\n\n🧾 Recibo: app → Vendas → ' + v.numero;
}

function executar_(r, origem, canal, confirmado, forcar) {
  const minimo = Number(cfg_('CONFIANCA_MINIMA', 0.75));
  try {
    switch (r.intencao) {
      case 'saudacao': return { resposta: '👋 Olá! Sou o assistente da *' + loja_() + '*.\n_' + APP.SLOGAN + '_\n\n' + textoAjuda_(true), acao: 'ajuda' };
      case 'ajuda': return { resposta: textoAjuda_(false), acao: 'ajuda' };

      case 'registar_venda':
      case 'amigo_vendeu': {
        if (!r.itens || !r.itens.length) return { resposta: '🤔 ' + (r.pergunta || 'Que produtos foram vendidos?'), acao: 'pergunta' };
        const d = {
          itens: itensParaVenda_(r), cliente: r.intencao === 'registar_venda' ? r.pessoa : null, conta: r.conta, pago: r.pago, data: r.data,
          desconto: r.desconto, descontoPct: r.desconto_pct, revenda: r.revenda || undefined, forcar: forcar,
          vendidoPor: r.intencao === 'amigo_vendeu' ? r.pessoa : null, recebido: r.recebido
        };
        if (!confirmado && r.confianca < minimo) {
          const prev = resolverItensVenda_(d.itens, d.vendidoPor, d.revenda || eRevendedor_(d.cliente));
          const sub = prev.reduce(function (s, i) { return s + i.qtd * i.preco; }, 0);
          return pedirConfirmacao_(r, origem, canal, '🤔 Confirmas esta venda?\n' + linhasItens_(prev) + '\nSubtotal: *' + mt_(sub) + '*' +
            (r.desconto ? '\nDesconto: ' + mt_(r.desconto) : '') + (r.desconto_pct ? '\nDesconto: ' + r.desconto_pct + '%' : '') +
            (r.pessoa ? '\n👤 ' + r.pessoa : '') + '\n🏦 ' + contaOuPadrao_(r.conta));
        }
        return { resposta: respostaVenda_(registarVenda_(d, origem)), acao: 'registado' };
      }

      case 'registar_compra': {
        if (!r.itens || !r.itens.length) return { resposta: '🤔 Que produtos compraste? Ex.: "Comprei 10 nenecas a 1.200 ao Paulo".', acao: 'pergunta' };
        const novos = r.itens.filter(function (i) { return !produtoPorNome_(i.produto); });
        const semCusto = r.itens.filter(function (i) { const p = produtoPorNome_(i.produto); return !i.preco && !(p && p.custo > 0); });
        if (semCusto.length) return { resposta: '🤔 Qual foi o custo de ' + semCusto.map(function (i) { return i.produto; }).join(', ') + '? Ex.: "Comprei 10 ' + semCusto[0].produto + ' a 500 cada".', acao: 'pergunta' };
        if (!confirmado && (r.confianca < minimo || novos.length)) {
          return pedirConfirmacao_(r, origem, canal, '📦 Confirmas esta compra' + (r.pessoa ? ' a ' + r.pessoa : '') + '?\n' +
            r.itens.map(function (i) { const p = produtoPorNome_(i.produto); return '• ' + i.quantidade + '× ' + i.produto + ' a ' + mt_(i.preco || p.custo) + (p ? '' : ' _(produto NOVO)_'); }).join('\n') +
            (r.pago === 0 ? '\n_A crédito (fica a pagar)._' : '\n🏦 ' + contaOuPadrao_(r.conta)));
        }
        const c = registarCompra_({ fornecedor: r.pessoa, itens: r.itens.map(function (i) { return { produto: i.produto, quantidade: i.quantidade, custo: i.preco }; }), conta: r.conta, pago: r.pago, data: r.data }, origem);
        return { resposta: '✅ *Compra ' + c.numero + ' registada*\n' + c.itens.map(function (i) { return '• ' + i.qtd + '× ' + i.produto + ' a ' + mt_(i.custo) + ' → stock: ' + i.stock; }).join('\n') +
          '\n💸 Total: *' + mt_(c.total) + '*' + (c.emFalta > 0 ? '\n📤 Ficas a dever a ' + c.fornecedor + ': ' + mt_(c.emFalta) : '\n🏦 Pago por ' + c.conta) +
          (c.avisos.length ? '\n\n⚠️ ' + c.avisos.join('\n⚠️ ') : ''), acao: 'registado' };
      }

      case 'registar_despesa':
      case 'levantamento_dono':
      case 'entrada_dono': {
        if (!r.valor) return { resposta: '🤔 ' + (r.pergunta || 'Qual foi o valor?'), acao: 'pergunta' };
        const ent = r.intencao === 'entrada_dono';
        const categoria = r.intencao === 'levantamento_dono' ? CAT_SIS.LEV_DONO : ent ? CAT_SIS.ENT_DONO : (r.categoria || CAT_SIS.OUTRAS_DES);
        if (!confirmado && (r.confianca < minimo || (r.intencao === 'registar_despesa' && !r.categoria))) {
          return pedirConfirmacao_(Object.assign({}, r, { categoria: categoria }), origem, canal, '🤔 Confirmas?\n' +
            (ent ? '🟢 Entrada do dono' : r.intencao === 'levantamento_dono' ? '🏠 Levantamento para ti' : '🔴 Despesa') + ' de *' + mt_(r.valor) + '*\n📂 ' + categoria +
            '\n🏦 ' + contaOuPadrao_(r.conta) + (r.categoria || r.intencao !== 'registar_despesa' ? '' : '\n_(Não identifiquei a categoria. Se estiver errada responde NÃO e escreve de novo, ex.: "Paguei 300 de anúncios no Facebook".)_'));
        }
        const m = registarMovimento_({ tipo: ent ? TIPO.ENT : TIPO.SAI, valor: r.valor, categoria: categoria, conta: r.conta, data: r.data, descricao: r.descricao, forcar: forcar }, origem);
        const s = saldos_().contas.filter(function (c) { return c.nome === m.conta; })[0];
        return { resposta: (r.intencao === 'levantamento_dono' ? '🏠 *Levantamento registado* (não conta como despesa da loja)' : ent ? '🟢 *Entrada do dono registada*' : '✅ *Despesa registada*') +
          '\n💰 ' + mt_(m.valor) + ' · ' + m.categoria + '\n🏦 ' + m.conta + ': ' + mt_(s ? s.saldo : 0) + '\n\n_Ref: ' + m.id + '_', acao: 'registado' };
      }

      case 'transferencia': {
        if (!r.valor || !r.conta || !r.conta_destino) return { resposta: '🤔 Indica o valor e as contas. Ex.: "Transferi 2.000 do M-Pesa para o Banco".', acao: 'pergunta' };
        if (!confirmado && r.confianca < minimo) return pedirConfirmacao_(r, origem, canal, '🔁 Transferir *' + mt_(r.valor) + '* de ' + r.conta + ' para ' + r.conta_destino + '?');
        const m = registarMovimento_({ tipo: TIPO.TRF, valor: r.valor, conta: r.conta, contaDestino: r.conta_destino, data: r.data, descricao: r.descricao, forcar: forcar }, origem);
        return { resposta: '✅ *Transferência registada*\n🔁 ' + mt_(m.valor) + ': ' + m.conta + ' → ' + m.contaDestino, acao: 'registado' };
      }

      case 'receber_fiado':
      case 'pagar_fornecedor': {
        if (!r.pessoa) return { resposta: '🤔 Quem pagou / a quem pagaste?', acao: 'pergunta' };
        const tipo = r.intencao === 'receber_fiado' ? FIADO.REC : FIADO.PAG;
        const n = semAcentos_(r.pessoa).split(' ')[0];
        const abertos = fiados_().filter(function (f) { return f.estado === 'ABERTA' && f.tipo === tipo && semAcentos_(f.pessoa).split(' ')[0] === n; });
        if (!abertos.length) return { resposta: '🤔 Não encontrei nada em aberto ' + (tipo === FIADO.REC ? 'a receber de ' : 'a pagar a ') + r.pessoa + '. Escreve "Quem me deve?" para ver a lista.', acao: 'pergunta' };
        const total = abertos.reduce(function (s, f) { return s + f.restante; }, 0);
        if (!confirmado) {
          return pedirConfirmacao_(r, origem, canal, (tipo === FIADO.REC ? '📥 Receber ' : '📤 Pagar ') + '*' + mt_(r.valor || total) + '*' + (tipo === FIADO.REC ? ' de ' : ' a ') + abertos[0].pessoa +
            '?\n(Em aberto: ' + mt_(total) + ')\n🏦 ' + contaOuPadrao_(r.conta));
        }
        const p = pagarFiado_({ pessoa: abertos[0].pessoa, tipo: tipo, valor: r.valor, conta: r.conta, data: r.data }, origem);
        return { resposta: '✅ ' + (tipo === FIADO.REC ? 'Recebido de ' : 'Pago a ') + p.pessoa + ': ' + mt_(p.pago) + ' (' + p.conta + ')' +
          (p.restante > 0 ? '\nAinda em aberto: *' + mt_(p.restante) + '*' : '\n🎉 Tudo acertado com ' + p.pessoa + '!'), acao: 'registado' };
      }

      case 'registar_fiado': {
        if (!r.valor || !r.pessoa) return { resposta: '🤔 Indica a pessoa e o valor. Ex.: "A Ana deve-me 500".', acao: 'pergunta' };
        if (!confirmado && r.confianca < minimo) return pedirConfirmacao_(r, origem, canal, (r.tipo_fiado === FIADO.PAG ? '📤 Registar que deves ' : '📥 Registar que ' + r.pessoa + ' te deve ') + mt_(r.valor) + (r.tipo_fiado === FIADO.PAG ? ' a ' + r.pessoa : '') + '?');
        const f = registarFiado_({ tipo: r.tipo_fiado, pessoa: r.pessoa, valor: r.valor, descricao: r.descricao }, origem);
        return { resposta: '✅ ' + (f.tipo === FIADO.PAG ? '📤 Deves ' + mt_(f.valor) + ' a ' + f.pessoa : '📥 ' + f.pessoa + ' deve-te ' + mt_(f.valor)), acao: 'registado' };
      }

      case 'entregar_amigo':
      case 'amigo_devolveu': {
        if (!r.pessoa || !r.itens || !r.itens.length) return { resposta: '🤔 ' + (r.pergunta || 'Indica o amigo, o produto e a quantidade. Ex.: "Deixei 5 nenecas com a Joana".'), acao: 'pergunta' };
        const entregar = r.intencao === 'entregar_amigo';
        if (!confirmado && r.confianca < minimo) {
          return pedirConfirmacao_(r, origem, canal, (entregar ? '🤝 Deixar com ' : '↩️ Devolução de ') + r.pessoa + ':\n' + r.itens.map(function (i) { return '• ' + i.quantidade + '× ' + i.produto; }).join('\n'));
        }
        const res = r.itens.map(function (i) {
          return entregar ? entregarAmigo_({ amigo: r.pessoa, produto: i.produto, quantidade: i.quantidade, preco: i.preco }, origem)
            : amigoDevolveu_({ amigo: r.pessoa, produto: i.produto, quantidade: i.quantidade }, origem);
        });
        return { resposta: (entregar ? '🤝 *Stock entregue a ' + res[0].amigo + '*\n' : '↩️ *Devolução de ' + res[0].amigo + '*\n') +
          res.map(function (x) { return '• ' + x.quantidade + '× ' + x.produto + ' → ' + x.amigo + ' tem agora ' + x.comAmigo; }).join('\n') +
          (entregar ? '\n\nQuando vender, escreve: "A ' + res[0].amigo + ' vendeu 2 ' + res[0].produto + ' a ' + mt_(res[0].preco).replace(' MT', '') + '".' : ''), acao: 'registado' };
      }

      case 'consultar_saldo': {
        const s = saldos_();
        return { resposta: '🏦 *Dinheiro da loja: ' + mt_(s.total) + '*\n\n' + s.contas.filter(function (c) { return Math.abs(c.saldo) > 0.001; })
          .map(function (c) { return '• ' + c.nome + ': ' + mt_(c.saldo); }).join('\n'), acao: 'consulta' };
      }

      case 'consultar_vendas':
      case 'consultar_lucro': {
        const p = periodo_(r.periodo || 'mes');
        const res = resumoPeriodo_(p.de, p.ate);
        let txt = '📊 *' + loja_() + ' — ' + p.rotulo + '*\n\n🛍️ Vendas: *' + mt_(res.vendas) + '* (' + res.nVendas + ')' +
          '\n📦 Custo dos produtos: ' + mt_(res.custo) + '\n💵 Lucro bruto: ' + mt_(res.lucroBruto) + '\n🔴 Despesas: ' + mt_(res.despesas) +
          '\n📈 *Lucro: ' + mt_(res.lucro) + '* (' + String(res.margem).replace('.', ',') + '%)';
        if (res.descontos > 0) txt += '\n🏷️ Descontos dados: ' + mt_(res.descontos);
        if (res.reservaAnuncios.pct > 0) txt += '\n📣 Reserva p/ anúncios (' + res.reservaAnuncios.pct + '%): ' + mt_(res.reservaAnuncios.reservado) + ' · gasto ' + mt_(res.reservaAnuncios.gasto) + ' · saldo ' + mt_(res.reservaAnuncios.saldo);
        if (res.levantamentos > 0) txt += '\n🏠 Tiraste para ti: ' + mt_(res.levantamentos);
        return { resposta: txt, acao: 'consulta', dados: res };
      }

      case 'consultar_despesas': {
        const p = periodo_(r.periodo || 'mes');
        const res = resumoPeriodo_(p.de, p.ate);
        if (r.categoria) return { resposta: '🔴 ' + r.categoria + ' ' + p.rotulo + ': *' + mt_(res.porCategoria[r.categoria] || 0) + '*', acao: 'consulta' };
        const cats = Object.keys(res.porCategoria).sort(function (a, b) { return res.porCategoria[b] - res.porCategoria[a]; })
          .map(function (k) { return '• ' + k + ': ' + mt_(res.porCategoria[k]); });
        return { resposta: '🔴 Despesas ' + p.rotulo + ': *' + mt_(res.despesas) + '*' + (cats.length ? '\n\n' + cats.join('\n') : ''), acao: 'consulta' };
      }

      case 'mais_vendidos': {
        const p = periodo_(r.periodo || 'mes');
        const res = resumoPeriodo_(p.de, p.ate);
        if (!res.produtos.length) return { resposta: '📊 Ainda não há vendas ' + p.rotulo + '.', acao: 'consulta' };
        return { resposta: '🏆 *Mais vendidos ' + p.rotulo + '*\n\n' + res.produtos.slice(0, 8).map(function (x, i) {
          return (i + 1) + '. ' + x.produto + ' — ' + x.qtd + ' un. · ' + mt_(x.vendas) + ' · lucro ' + mt_(x.lucro);
        }).join('\n'), acao: 'consulta' };
      }

      case 'consultar_stock':
      case 'preco_produto': {
        const pedidos = (r.itens || []).map(function (i) { return produtoPorNome_(i.produto) || produtoFornecedorPorNome_(i.produto); }).filter(Boolean);
        if (pedidos.length) {
          return { resposta: pedidos.map(function (p) {
            if (p.fornecedor) return '🤝 *' + p.produto + '* (de ' + p.fornecedor + ')\nPreço dele: ' + mt_(p.precoFornecedor) + ' · O teu: ' + mt_(p.meuPreco) + ' · Lucro: ' + mt_(p.lucro);
            return '📦 *' + p.nome + '*\nContigo: ' + p.stock + (p.comAmigos ? ' · Com amigos: ' + p.comAmigos : '') + '\nPreço: ' + mt_(p.preco) +
              (p.precoRevenda ? ' · Revenda: ' + mt_(p.precoRevenda) : '') + ' · Custo: ' + mt_(p.custo) + ' · Lucro: ' + mt_(p.preco - p.custo);
          }).join('\n\n'), acao: 'consulta' };
        }
        const baixo = stockBaixo_();
        const prods = produtos_().filter(function (p) { return p.ativo; });
        return { resposta: '📦 *Stock*: ' + prods.reduce(function (s, p) { return s + Math.max(0, p.stock); }, 0) + ' peças contigo, ' +
          prods.reduce(function (s, p) { return s + p.comAmigos; }, 0) + ' com amigos (' + prods.length + ' produtos).' +
          (baixo.length ? '\n\n⚠️ *Acabou ou está a acabar:*\n' + baixo.slice(0, 15).map(function (p) { return '• ' + p.nome + ': ' + p.stock; }).join('\n') : '\n\n✅ Nenhum produto abaixo do mínimo.'), acao: 'consulta' };
      }

      case 'consultar_fiado': {
        const ab = fiados_().filter(function (f) { return f.estado === 'ABERTA' && f.restante > 0.001; });
        if (!ab.length) return { resposta: '🎉 Ninguém te deve e não deves nada a ninguém.', acao: 'consulta' };
        const agrupar = function (tipo) {
          const m = {};
          ab.filter(function (f) { return f.tipo === tipo; }).forEach(function (f) { m[f.pessoa] = (m[f.pessoa] || 0) + f.restante; });
          return Object.keys(m).sort(function (a, b) { return m[b] - m[a]; }).map(function (k) { return '• ' + k + ': ' + mt_(m[k]); });
        };
        const rec = agrupar(FIADO.REC), pag = agrupar(FIADO.PAG);
        return { resposta: (rec.length ? '📥 *Quem te deve*\n' + rec.join('\n') : '') + (rec.length && pag.length ? '\n\n' : '') + (pag.length ? '📤 *A quem deves*\n' + pag.join('\n') : ''), acao: 'consulta' };
      }

      case 'consultar_amigos': {
        let lista = resumoAmigos_().filter(function (a) { return a.pecas > 0 || a.deve > 0; });
        if (r.pessoa) lista = lista.filter(function (a) { return semAcentos_(a.amigo).split(' ')[0] === semAcentos_(r.pessoa).split(' ')[0]; });
        if (!lista.length) return { resposta: '🤝 Não tens stock com amigos' + (r.pessoa ? ' (' + r.pessoa + ')' : '') + '.', acao: 'consulta' };
        return { resposta: '🤝 *Stock com amigos*\n\n' + lista.map(function (a) {
          return '*' + a.amigo + '*: ' + a.pecas + ' peças (' + mt_(a.valor) + ')' + (a.deve > 0 ? ' · deve-te ' + mt_(a.deve) : '') + '\n' +
            a.itens.filter(function (i) { return i.comAmigo > 0; }).map(function (i) { return '   • ' + i.comAmigo + '× ' + i.produto; }).join('\n');
        }).join('\n\n'), acao: 'consulta' };
      }

      case 'historico': {
        const v = listarVendas_({ limite: 8 });
        if (!v.length) return { resposta: '📜 Ainda não há vendas.', acao: 'consulta' };
        return { resposta: '📜 *Últimas vendas*\n\n' + v.map(function (x) {
          return x.numero + ' · ' + x.data.slice(5).split('-').reverse().join('/') + ' · ' + mt_(x.total) + ' · ' + x.itens.map(function (i) { return i.qtd + '× ' + i.produto; }).join(', ');
        }).join('\n'), acao: 'consulta' };
      }

      case 'anular_ultima': {
        const u = ultimoRegisto_();
        if (!u) return { resposta: 'Não há registos para anular.', acao: 'nada' };
        if (!confirmado) return pedirConfirmacao_(Object.assign({}, r, { alvo: u }), origem, canal, '🗑️ Anular este registo?\n' + u.texto);
        const alvo = r.alvo || u;
        if (alvo.tipo === 'VENDA') anularVenda_(alvo.id, true, origem);
        else if (alvo.tipo === 'COMPRA') anularCompra_(alvo.id, true, origem);
        else apagarMovimento_(alvo.id, true, origem);
        return { resposta: '🗑️ ' + alvo.texto.split('\n')[0] + ' anulado. O stock e o dinheiro foram corrigidos.', acao: 'apagado' };
      }

      default:
        return { resposta: '🤔 ' + (r.pergunta || 'Não percebi.') + '\n\nEscreve *ajuda* para ver exemplos.', acao: 'pergunta' };
    }
  } catch (e) {
    if (e.duplicado) return pedirConfirmacao_(r, origem, canal, '⚠️ ' + e.message + '\nQueres registar mesmo assim?', true);
    auditar_('ERRO', 'ASSISTENTE', '', e.message + ' · ' + JSON.stringify(r).slice(0, 300), origem);
    return { resposta: '❌ ' + e.message, acao: 'erro' };
  }
}

/** Último registo feito (venda, compra ou movimento manual) para "anula a última". */
function ultimoRegisto_() {
  const cands = [];
  const v = vendasBrutas_().filter(function (x) { return x.estado !== ESTADO.ANULADA; }).sort(function (a, b) { return b.criado - a.criado; })[0];
  if (v) cands.push({ tipo: 'VENDA', id: v.numero, criado: v.criado, texto: 'Venda ' + v.numero + ' · ' + mt_(v.total) + '\n' + v.itens.map(function (i) { return i.qtd + '× ' + i.produto; }).join(', ') });
  const c = listarCompras_({ limite: 1 })[0];
  if (c) cands.push({ tipo: 'COMPRA', id: c.numero, criado: c.criado, texto: 'Compra ' + c.numero + ' · ' + mt_(c.total) });
  const m = caixa_().filter(function (x) { return x.estado === ESTADO.ATIVO && !x.referencia; }).sort(function (a, b) { return b.criado - a.criado; })[0];
  if (m) cands.push({ tipo: 'CAIXA', id: m.id, criado: m.criado, texto: m.categoria + ' · ' + mt_(m.valor) + ' · ' + m.data });
  return cands.sort(function (a, b) { return b.criado - a.criado; })[0] || null;
}

function textoAjuda_(curto) {
  const ex = [
    '🛍️ _Vendi 2 nenecas a 2.000 à Ana por M-Pesa_',
    '🏷️ _Vendi 1 berço móvel à Carla com 300 de desconto_',
    '📥 _Vendi 3 slings à Rosa, pagou 2.000_ (o resto fica fiado)',
    '🔁 _Vendi 5 kits de roupa a preço de revenda à Joana_',
    '📦 _Comprei 10 nenecas a 1.200 ao Paulo_',
    '🔴 _Paguei 300 de anúncios no Facebook_',
    '🏠 _Tirei 2.000 para mim_',
    '🤝 _Deixei 4 slings com a Joana_ · _A Joana vendeu 2 slings_ · _A Joana devolveu 1 sling_',
    '💸 _A Ana pagou 1.000_ · _Paguei 3.000 ao Paulo_',
    '📈 _Quanto lucrei este mês?_ · _Mais vendidos_ · _Quem me deve?_ · _Stock das nenecas_',
    '🗑️ _Anula a última_'
  ];
  if (curto) return 'Experimenta:\n' + ex.slice(0, 5).join('\n');
  return '📘 *Como usar*\nEscreve como falas:\n\n' + ex.join('\n') + '\n\n🔒 Nunca te vou pedir PIN, senhas ou códigos.';
}

// ======================================================================
// Recibos.gs
// ======================================================================
/**
 * Recibos.gs — recibos de venda (PDF no Google Drive + texto para WhatsApp), relatório mensal
 * (aba RELATÓRIOS) e exportação CSV. Tudo só da loja atual.
 */

function escHtml_(s) {
  return String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
}

function reciboHtml_(v, loja) {
  const linhas = v.itens.map(function (i) {
    return '<tr><td>' + escHtml_(i.produto + (i.cor ? ' · ' + i.cor : '')) + '</td><td class="n">' + i.qtd + '</td><td class="n">' + escHtml_(mt_(i.preco)) + '</td><td class="n">' + escHtml_(mt_(i.qtd * i.preco)) + '</td></tr>';
  }).join('');
  return '<!DOCTYPE html><html><head><meta charset="utf-8"><style>' +
    'body{font-family:Arial,Helvetica,sans-serif;color:#10231B;margin:28px;font-size:12px}' +
    '.topo{border-bottom:3px solid #C9A227;padding-bottom:10px;margin-bottom:14px}' +
    'h1{margin:0;color:#0B3B32;font-size:22px}.sub{color:#5B6E65;margin-top:3px}' +
    '.meta{display:flex;justify-content:space-between;margin:10px 0 16px}' +
    'table{width:100%;border-collapse:collapse}th{background:#0B3B32;color:#fff;text-align:left;padding:7px}' +
    'td{padding:7px;border-bottom:1px solid #E1E9E4}.n{text-align:right;white-space:nowrap}' +
    '.tot td{border:0;padding:4px 7px}.grande td{font-size:15px;font-weight:bold;color:#0B3B32}' +
    '.nota{margin-top:22px;text-align:center;color:#5B6E65}.selo{color:#C9A227;font-weight:bold}</style></head><body>' +
    '<div class="topo"><h1>' + escHtml_(loja.nome) + '</h1><div class="sub">' + escHtml_([loja.telefone, loja.morada].filter(String).join(' · ')) + '</div></div>' +
    '<div class="meta"><div><b>RECIBO Nº ' + escHtml_(v.numero) + '</b><br>Data: ' + escHtml_(v.data.split('-').reverse().join('/')) + '</div>' +
    '<div style="text-align:right">' + (v.cliente ? 'Cliente: <b>' + escHtml_(v.cliente) + '</b>' : '') + (v.telefone ? '<br>' + escHtml_(v.telefone) : '') + '</div></div>' +
    '<table><thead><tr><th>Produto</th><th class="n">Qtd</th><th class="n">Preço</th><th class="n">Valor</th></tr></thead><tbody>' + linhas + '</tbody></table>' +
    '<table class="tot" style="margin-top:8px">' +
    (v.desconto > 0 ? '<tr><td class="n">Subtotal</td><td class="n" style="width:130px">' + escHtml_(mt_(v.subtotal)) + '</td></tr><tr><td class="n">Desconto</td><td class="n">-' + escHtml_(mt_(v.desconto)) + '</td></tr>' : '') +
    '<tr class="grande"><td class="n">TOTAL</td><td class="n" style="width:130px">' + escHtml_(mt_(v.total)) + '</td></tr>' +
    '<tr><td class="n">Pago (' + escHtml_(v.conta) + ')</td><td class="n">' + escHtml_(mt_(v.total - v.emFalta)) + '</td></tr>' +
    (v.emFalta > 0 ? '<tr><td class="n"><b>Em falta</b></td><td class="n"><b>' + escHtml_(mt_(v.emFalta)) + '</b></td></tr>' : '') +
    '</table><div class="nota">' + escHtml_(loja.notaRecibo || 'Obrigado pela preferência!') + '<br><span class="selo">' + escHtml_(loja.nome) + '</span></div></body></html>';
}

/** Texto do recibo para colar/enviar no WhatsApp. */
function reciboTexto_(v, loja) {
  return '🧾 *' + loja.nome + '* — Recibo ' + v.numero + '\n📅 ' + v.data.split('-').reverse().join('/') + (v.cliente ? '\n👤 ' + v.cliente : '') + '\n\n' +
    v.itens.map(function (i) { return '• ' + i.qtd + '× ' + i.produto + (i.cor ? ' (' + i.cor + ')' : '') + ' — ' + mt_(i.qtd * i.preco); }).join('\n') +
    (v.desconto > 0 ? '\nDesconto: -' + mt_(v.desconto) : '') + '\n*Total: ' + mt_(v.total) + '*' +
    (v.emFalta > 0 ? '\nPago: ' + mt_(v.total - v.emFalta) + '\nEm falta: ' + mt_(v.emFalta) : '\nPago ✅') +
    '\n\n' + (loja.notaRecibo || 'Obrigado pela preferência!') + (loja.telefone ? '\n📞 ' + loja.telefone : '');
}

function recibo_(numero) {
  const v = venda_(numero);
  const loja = lojaInfo_();
  return { numero: v.numero, html: reciboHtml_(v, loja), texto: reciboTexto_(v, loja), telefone: v.telefone };
}

function pastaRecibos_() {
  const id = props_().getProperty('PASTA_RECIBOS_ID');
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) { /* recria */ } }
  const p = DriveApp.createFolder('PONTE Negócios — Recibos');
  props_().setProperty('PASTA_RECIBOS_ID', p.getId());
  return p;
}

/** Cria o PDF do recibo no Google Drive (pasta privada) e devolve o link. */
function reciboPdf_(numero) {
  const r = recibo_(numero);
  const blob = HtmlService.createHtmlOutput(r.html).getBlob().getAs('application/pdf').setName('Recibo ' + numero + ' — ' + loja_() + '.pdf');
  const f = pastaRecibos_().createFile(blob);
  auditar_('RECIBO', 'VENDA', numero, 'PDF criado no Drive', 'APP');
  return { url: f.getUrl(), id: f.getId(), nome: f.getName() };
}

/* ---------------- Relatório mensal ---------------- */

function gerarRelatorioMensal_(mes) {
  mes = /^\d{4}-\d{2}$/.test(String(mes || '')) ? mes : mesAtual_();
  const p = periodo_(mes);
  const r = resumoPeriodo_(p.de, p.ate);
  const titulo = 'Relatório ' + mes;
  const l = loja_();
  const linhas = [
    [l, titulo, 'Gerado em', fmtData_(agora_(), 'dd/MM/yyyy HH:mm'), APP.NOME],
    [l, titulo, 'Vendas', r.vendas, r.nVendas + ' vendas · ticket médio ' + mt_(r.ticketMedio)],
    [l, titulo, 'Descontos dados', r.descontos, ''],
    [l, titulo, 'Custo dos produtos vendidos', r.custo, ''],
    [l, titulo, 'Lucro bruto', r.lucroBruto, ''],
    [l, titulo, 'Despesas', r.despesas, ''],
    [l, titulo, 'LUCRO', r.lucro, 'Margem ' + r.margem + '%'],
    [l, titulo, 'Reserva para anúncios', r.reservaAnuncios.reservado, r.reservaAnuncios.pct + '% do lucro bruto · gasto ' + mt_(r.reservaAnuncios.gasto) + ' · saldo ' + mt_(r.reservaAnuncios.saldo)],
    [l, titulo, 'Entradas de dinheiro', r.entradas, ''],
    [l, titulo, 'Saídas de dinheiro', r.saidas, 'Inclui compras de mercadoria ' + mt_(r.compras)],
    [l, titulo, 'Levantamentos do dono', r.levantamentos, 'Não contam como despesa']
  ];
  Object.keys(r.porCategoria).forEach(function (k) { linhas.push([l, titulo, 'Despesa · ' + k, r.porCategoria[k], '']); });
  r.produtos.slice(0, 15).forEach(function (x, i) { linhas.push([l, titulo, 'Top ' + (i + 1) + ' · ' + x.produto, x.vendas, x.qtd + ' un. · lucro ' + mt_(x.lucro)]); });
  const sh = aba_(ABA.REL);
  const atuais = sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, 2).getValues() : [];
  for (let i = atuais.length - 1; i >= 0; i--) if (atuais[i][0] === l && atuais[i][1] === titulo) sh.deleteRow(i + 2);
  sh.getRange(proximaLinha_(sh), 1, linhas.length, 5).setValues(linhas);
  limparCache_();
  auditar_('GERAR', 'RELATÓRIO', mes, linhas.length + ' linhas', 'SISTEMA');
  return Object.assign({ mes: mes }, r);
}

/* ---------------- CSV ---------------- */

function csvCampo_(v) {
  let s = String(v === null || v === undefined ? '' : v);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return /[;"\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}
function csvNum_(n) { return String(arred_(n)).replace('.', ','); }

function exportarCsv_(d) {
  const tipo = String(d.tipo || 'vendas');
  let cab, linhas;
  if (tipo === 'vendas') {
    cab = ['Nº', 'Data', 'Cliente', 'Produto', 'Tipo', 'Qtd', 'Preço', 'Desconto', 'Total', 'Custo Unit.', 'Lucro', 'Conta', 'Vendido Por'];
    linhas = [];
    listarVendas_({ periodo: d.periodo, limite: 1000 }).forEach(function (v) {
      v.itens.forEach(function (i) { linhas.push([v.numero, v.data, v.cliente, i.produto + (i.cor ? ' (' + i.cor + ')' : ''), i.tipo, i.qtd, csvNum_(i.preco), csvNum_(i.desconto), csvNum_(i.total), csvNum_(i.custo), csvNum_(i.lucro), v.conta, v.vendidoPor]); });
    });
  } else if (tipo === 'caixa') {
    cab = ['ID', 'Data', 'Tipo', 'Valor', 'Categoria', 'Conta', 'Conta Destino', 'Descrição', 'Referência'];
    linhas = listarMovimentos_({ periodo: d.periodo, limite: 2000 }).map(function (m) { return [m.id, m.data, m.tipo, csvNum_(m.valor), m.categoria, m.conta, m.contaDestino, m.descricao, m.referencia]; });
  } else if (tipo === 'produtos') {
    cab = ['Produto', 'Categoria', 'Custo', 'Preço', 'Preço Revenda', 'Lucro Unid.', 'Stock comigo', 'Com amigos', 'Stock mínimo'];
    linhas = produtos_().filter(function (p) { return p.ativo; }).map(function (p) { return [p.nome, p.categoria, csvNum_(p.custo), csvNum_(p.preco), csvNum_(p.precoRevenda), csvNum_(p.preco - p.custo), p.stock, p.comAmigos, p.minimo]; });
  } else throw new Error('Tipo de exportação inválido.');
  auditar_('EXPORTAR', 'CSV', tipo, linhas.length + ' linhas', 'APP');
  return {
    nome: siglaLoja_().toLowerCase() + '-' + tipo + '-' + fmtData_(agora_(), 'yyyyMMdd-HHmm') + '.csv',
    conteudo: '﻿' + cab.join(';') + '\n' + linhas.map(function (l) { return l.map(csvCampo_).join(';'); }).join('\n')
  };
}

// ======================================================================
// Backup.gs
// ======================================================================
/**
 * Backup.gs — cópias de segurança diárias (folha inteira, no teu Google Drive), restauro e tarefas automáticas.
 *  - tarefaDiaria (06h, Maputo): alertas por e-mail de cada loja + backup.
 *  - tarefaMensal (dia 1, 07h): relatório do mês anterior de cada loja.
 * Restaurar pela app só mexe nos dados da loja com que entraste (a outra loja fica intacta).
 */

const ABAS_COM_LOJA = [ABA.PRO, ABA.FOR, ABA.AMI, ABA.VEN, ABA.IVE, ABA.COM, ABA.ICO, ABA.CAI, ABA.FIA, ABA.CTT, ABA.CON, ABA.PED, ABA.CONF];

function pastaBackups_() {
  const id = props_().getProperty('PASTA_BACKUP_ID');
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) { /* recria */ } }
  const p = DriveApp.createFolder('PONTE Negócios — Backups');
  props_().setProperty('PASTA_BACKUP_ID', p.getId());
  return p;
}

function fazerBackup_(motivo) {
  const ss = ss_();
  const pasta = pastaBackups_();
  const nome = 'Backup PONTE Negócios ' + fmtData_(agora_(), 'yyyy-MM-dd HHmm') + ' (' + (motivo || 'AUTO') + ')';
  const copia = DriveApp.getFileById(ss.getId()).makeCopy(nome, pasta);
  const manter = Number(cfg_('BACKUP_MANTER', 30));
  const ficheiros = [];
  const it = pasta.getFiles();
  while (it.hasNext()) ficheiros.push(it.next());
  ficheiros.sort(function (a, b) { return b.getDateCreated() - a.getDateCreated(); });
  ficheiros.slice(manter).forEach(function (f) { f.setTrashed(true); }); // vão para o lixo do Drive (recuperáveis 30 dias)
  auditar_('BACKUP', 'SISTEMA', copia.getId(), nome, motivo || 'AUTO');
  return copia.getUrl();
}

function listarBackups_() {
  const out = [];
  const it = pastaBackups_().getFiles();
  while (it.hasNext()) {
    const f = it.next();
    out.push({ id: f.getId(), nome: f.getName(), data: fmtData_(f.getDateCreated(), "yyyy-MM-dd'T'HH:mm"), url: f.getUrl() });
  }
  return out.sort(function (a, b) { return a.data < b.data ? 1 : -1; }).slice(0, 50);
}

/** Repõe os dados DA LOJA ATUAL a partir de um backup. Faz antes um backup de segurança. */
function restaurarBackup_(idBackup, confirmar) {
  if (confirmar !== true) { const e = new Error('Confirmação necessária para restaurar.'); e.confirmar = true; throw e; }
  if (!listarBackups_().some(function (b) { return b.id === idBackup; })) throw new Error('Backup não encontrado na pasta de backups.');
  const seguranca = fazerBackup_('ANTES-RESTAURO');
  const l = loja_();
  return comBloqueio_(function () {
    const origem = SpreadsheetApp.openById(idBackup);
    ABAS_COM_LOJA.forEach(function (nome) {
      const src = origem.getSheetByName(nome);
      if (!src) return;
      const cols = CAB[nome].length;
      const colLoja = CAB[nome].indexOf('Loja');
      const dst = aba_(nome);
      const atuais = dst.getLastRow() > 1 ? dst.getRange(2, 1, dst.getLastRow() - 1, cols).getValues() : [];
      const doBackup = src.getLastRow() > 1 ? src.getRange(2, 1, src.getLastRow() - 1, cols).getValues() : [];
      const novos = atuais.filter(function (r) { return r[0] !== '' && r[colLoja] !== l; })
        .concat(doBackup.filter(function (r) { return r[0] !== '' && r[colLoja] === l; }));
      if (atuais.length) dst.getRange(2, 1, atuais.length, cols).clearContent();
      if (novos.length) dst.getRange(2, 1, novos.length, cols).setValues(novos);
    });
    limparCache_();
    auditar_('RESTAURAR', 'BACKUP', idBackup, 'Dados da loja ' + l + ' restaurados. Backup prévio: ' + seguranca, 'APP');
    return { ok: true, backupAnterior: seguranca };
  });
}

function ativarAutomatismos() {
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (['tarefaDiaria', 'tarefaMensal'].indexOf(t.getHandlerFunction()) >= 0) ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger('tarefaDiaria').timeBased().everyDays(1).atHour(6).inTimezone(APP.FUSO).create();
  ScriptApp.newTrigger('tarefaMensal').timeBased().onMonthDay(1).atHour(7).inTimezone(APP.FUSO).create();
  props_().setProperty('AUTOMATISMOS', 'SIM');
  fazerBackup_('PRIMEIRO');
  auditar_('CONFIGURAR', 'GATILHOS', '', 'Tarefa diária (06h) e mensal (dia 1, 07h) ativas', 'EDITOR', '');
  avisar_('✅ Automatismos ativos:\n• Backup diário às 06h (guarda ' + cfg_('BACKUP_MANTER', 30) + ' cópias no teu Google Drive)\n• Alertas diários por e-mail (stock baixo, fiado)\n• Relatório mensal de cada loja no dia 1\n\nPrimeiro backup criado.');
}

function tarefaDiaria() {
  const log = [];
  const blocos = [];
  lojas_().forEach(function (l) {
    try {
      definirLoja_(l.nome);
      const al = alertas_();
      if (al.length) blocos.push('<h3 style="color:#0B3B32;margin:16px 0 4px">' + escHtml_(l.nome) + '</h3><ul>' +
        al.map(function (a) { return '<li style="margin:4px 0">' + escHtml_(a.texto) + '</li>'; }).join('') + '</ul>');
      log.push(l.nome + ': ' + al.length + ' alertas');
    } catch (e) { log.push(l.nome + ' ERRO ' + e.message); }
  });
  definirLoja_(null);
  try {
    if (blocos.length && cfgSim_('ALERTAS_EMAIL', 'SIM')) {
      const email = Session.getEffectiveUser().getEmail();
      if (email) MailApp.sendEmail({ to: email, subject: '🌉 PONTE Negócios — alertas · ' + fmtData_(agora_(), 'dd/MM/yyyy'),
        htmlBody: '<div style="font-family:Arial;max-width:560px"><h2 style="color:#0B3B32">PONTE DA RIQUEZA Negócios</h2>' + blocos.join('') + '</div>' });
    }
  } catch (e) { log.push('Email ERRO ' + e.message); }
  try { fazerBackup_('DIÁRIO'); log.push('Backup OK'); } catch (e) { log.push('Backup ERRO ' + e.message); }
  const his = aba_(ABA.HIS);
  if (his.getLastRow() > 20001) his.deleteRows(2, his.getLastRow() - 20001);
  auditar_('TAREFA', 'DIÁRIA', '', log.join(' · '), 'AUTOMÁTICO', '');
}

function tarefaMensal() {
  lojas_().forEach(function (l) {
    try { definirLoja_(l.nome); gerarRelatorioMensal_(periodo_('mes_passado').de.slice(0, 7)); }
    catch (e) { auditar_('ERRO', 'TAREFA MENSAL', l.nome, e.message, 'AUTOMÁTICO', l.nome); }
  });
  definirLoja_(null);
}

// ======================================================================
// Api.gs
// ======================================================================
/**
 * Api.gs — ponto de entrada da Aplicação Web (Implementar → Aplicação Web).
 * A app envia POST com corpo JSON em "text/plain" (evita pré-verificação CORS):
 *   { acao: 'painel', token: '...', dados: {...} }
 * Resposta: { ok: true, dados: ... } ou { ok: false, erro: '...' }
 * Cada token pertence a UMA loja: todas as ações só veem/alteram essa loja.
 */

function doGet() {
  return json_({ ok: true, dados: { app: APP.NOME, versao: APP.VERSAO, slogan: APP.SLOGAN, estado: 'online' } });
}

function doPost(e) {
  let corpo;
  try { corpo = JSON.parse((e && e.postData && e.postData.contents) || '{}'); }
  catch (err) { return json_({ ok: false, erro: 'Pedido inválido.' }); }
  try {
    return json_({ ok: true, dados: rotear_(corpo || {}) });
  } catch (err) {
    return json_({ ok: false, erro: err.message || String(err), duplicado: err.duplicado || undefined, sessao: err.sessao || undefined, confirmar: err.confirmar || undefined });
  } finally { definirLoja_(null); }
}

function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

const CFG_EDITAVEIS = ['CONTA_PADRAO', 'GEMINI_ATIVO', 'CONFIANCA_MINIMA', 'PERMITIR_STOCK_NEGATIVO', 'RESERVA_ANUNCIOS_PCT',
  'ALERTA_STOCK', 'ALERTA_FIADO_DIAS', 'ALERTAS_EMAIL', 'BACKUP_MANTER'];

function rotear_(c) {
  const acao = String(c.acao || '');
  const d = c.dados || {};

  // ---------- públicas ----------
  if (acao === 'estado') return { app: APP.NOME, versao: APP.VERSAO, lojas: lojas_().map(function (l) { return { nome: l.nome, senha: senhaDefinida_(l.nome), tipo: l.tipo, cores: l.cores }; }) };
  if (acao === 'login') return login_(d.loja, d.senha, d.dispositivo);

  // ---------- autenticadas (presas à loja do token) ----------
  const loja = lojaDoToken_(c.token);
  if (!loja) { const e = new Error('Sessão expirada. Entra de novo.'); e.sessao = true; throw e; }
  definirLoja_(loja);

  switch (acao) {
    case 'logout': logout_(c.token); return { ok: true };
    case 'painel': return painel_();
    case 'mensagem': return processarMensagem_(String(d.texto || ''), 'APP', 'app-' + sha256_(c.token).slice(0, 12));

    // Vendas
    case 'vendas': return listarVendas_(d);
    case 'venda': return venda_(String(d.numero || ''));
    case 'vender': return registarVenda_(d, 'APP');
    case 'pedidos': return listarPedidos_(d);
    case 'criarPedido': return criarPedido_(d, 'APP');
    case 'atualizarPedido': return atualizarPedido_(d, 'APP');
    case 'anularVenda': return anularVenda_(String(d.numero || ''), d.confirmar === true, 'APP');
    case 'recibo': return recibo_(String(d.numero || ''));
    case 'reciboPdf': return reciboPdf_(String(d.numero || ''));

    // Compras
    case 'compras': return listarCompras_(d);
    case 'comprar': return registarCompra_(d, 'APP');
    case 'anularCompra': return anularCompra_(String(d.numero || ''), d.confirmar === true, 'APP');

    // Produtos e stock
    case 'produtos': return produtos_().map(function (p) { const o = Object.assign({}, p); delete o._linha; delete o.apelidos; o.apelidos = p.apelidos.join(', '); return o; });
    case 'criarProduto': return criarProduto_(d, 'APP');
    case 'atualizarProduto': return atualizarProduto_(d, 'APP');
    case 'fornecedores': return catalogoFornecedores_().map(function (p) { const o = Object.assign({}, p); delete o._linha; o.apelidos = p.apelidos.join(', '); return o; });
    case 'guardarProdutoFornecedor': return guardarProdutoFornecedor_(d, 'APP');
    case 'amigos': return resumoAmigos_();
    case 'entregarAmigo': return entregarAmigo_(d, 'APP');
    case 'devolucaoAmigo': return amigoDevolveu_(d, 'APP');

    // Dinheiro
    case 'movimentos': return listarMovimentos_(d);
    case 'registar': return registarMovimento_(d, 'APP');
    case 'apagar': return apagarMovimento_(String(d.id || ''), d.confirmar === true, 'APP');
    case 'restaurar': return restaurarMovimento_(String(d.id || ''), 'APP');
    case 'contas': return saldos_();
    case 'criarConta': return criarConta_(d);
    case 'atualizarConta': return atualizarConta_(d);

    // Fiado e contactos
    case 'fiados': return fiados_().filter(function (f) { return d.todos || f.estado === 'ABERTA'; }).map(function (f) { const o = Object.assign({}, f); delete o._linha; return o; });
    case 'registarFiado': return registarFiado_(d, 'APP');
    case 'pagarFiado': return pagarFiado_(d, 'APP');
    case 'cancelarFiado': return cancelarFiado_(String(d.id || ''), d.confirmar === true, 'APP');
    case 'contactos': return contactos_(d.tipo).map(function (x) { const o = Object.assign({}, x); delete o._linha; return o; });
    case 'guardarContacto': return guardarContacto_(d);

    // Relatórios
    case 'resumo': { const p = periodo_(d.periodo || 'mes'); return Object.assign(resumoPeriodo_(p.de, p.ate), { rotulo: p.rotulo }); }
    case 'meses': return historicoMeses_(Math.min(Number(d.n) || 12, 24));
    case 'relatorio': return gerarRelatorioMensal_(d.mes);
    case 'exportar': return exportarCsv_(d);
    case 'alertas': return alertas_();
    case 'conferencias': return { contas: estadoConferencia_(), historico: conferencias_().slice(0, 40), dias: Number(cfg_('DIAS_CONFERENCIA', 7)) || 7 };
    case 'conferir': return conferirConta_(d, 'APP');
    case 'lerSms': return lerSms_(String(d.texto || ''));
    case 'registarSms': return registarSms_(d, 'APP');

    // Loja e sistema
    case 'loja': return lojaInfo_();
    case 'guardarLoja': return guardarLoja_(d);
    case 'backups': return listarBackups_();
    case 'backupAgora': return { url: fazerBackup_('APP') };
    case 'restaurarBackup': return restaurarBackup_(String(d.id || ''), d.confirmar === true);
    case 'auditoria':
      return lerTabela_(ABA.HIS).filter(function (h) { return h['Loja'] === loja; }).slice(-Math.min(Number(d.limite) || 100, 500)).reverse()
        .map(function (h) { return { data: fmtData_(h['Data'], "yyyy-MM-dd'T'HH:mm:ss"), acao: h['Ação'], entidade: h['Entidade'], id: h['ID'], detalhes: h['Detalhes'], origem: h['Origem'] }; });
    case 'config': {
      const o = {};
      CFG_EDITAVEIS.forEach(function (k) { o[k] = cfg_(k, ''); });
      o.geminiConfigurado = !!props_().getProperty('GEMINI_API_KEY');
      o.automatismos = props_().getProperty('AUTOMATISMOS') === 'SIM';
      return o;
    }
    case 'guardarConfig': {
      const chave = String(d.chave || '');
      if (CFG_EDITAVEIS.indexOf(chave) < 0) throw new Error('Configuração não editável pela app.');
      const valor = textoSeguro_(d.valor, 100);
      const linha = lerTabela_(ABA.CFG).filter(function (r) { return r['Chave'] === chave; })[0];
      if (linha) aba_(ABA.CFG).getRange(linha._linha, 2).setValue(valor);
      else inserirLinha_(ABA.CFG, [chave, valor, '']);
      CFG_CACHE_ = null;
      auditar_('CONFIGURAR', 'CONFIG', chave, valor, 'APP');
      return { ok: true };
    }
    case 'alterarSenha': {
      login_(loja, d.atual, 'verificação de senha');
      definirSenha_(loja, d.nova);
      return { ok: true, mensagem: 'Senha da loja alterada. Todas as sessões desta loja foram terminadas.' };
    }
    default: throw new Error('Ação desconhecida: ' + acao);
  }
}

// ======================================================================
// Tests.gs
// ======================================================================
/**
 * Tests.gs — testes funcionais. Menu: 🌉 Ponte Negócios → Executar testes.
 * Os testes usam duas lojas TEMPORÁRIAS ("TESTE A" e "TESTE B"): as tuas lojas reais não são tocadas.
 * No fim, tudo o que pertence às lojas de teste é removido.
 */

const LOJA_TESTE = 'TESTE A (apagar)';
const LOJA_TESTE_B = 'TESTE B (apagar)';

function executarTestesMenu() {
  const r = executarTestes();
  avisar_((r.falhas ? '⚠️ ' : '✅ ') + r.ok + ' testes passaram, ' + r.falhas + ' falharam.\n\n' + r.detalhes.filter(function (x) { return x.charAt(0) === '❌'; }).concat(r.detalhes).slice(0, 45).join('\n'));
}

function executarTestes() {
  const res = { ok: 0, falhas: 0, detalhes: [] };
  const teste = function (nome, fn) {
    try { limparCache_(); fn(); res.ok++; res.detalhes.push('✅ ' + nome); }
    catch (e) { res.falhas++; res.detalhes.push('❌ ' + nome + ' → ' + e.message); }
  };
  const igual = function (a, b, msg) { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error((msg || '') + ' esperado ' + JSON.stringify(b) + ', obtido ' + JSON.stringify(a)); };
  const verdade = function (c, msg) { if (!c) throw new Error(msg || 'condição falsa'); };
  const falha = function (fn, re) {
    try { fn(); } catch (e) { if (re && !re.test(e.message)) throw new Error('erro inesperado: ' + e.message); return e; }
    throw new Error('devia ter dado erro');
  };

  const lojaAnterior = LOJA_ATUAL_;
  cfg_('MOEDA');
  const geminiAntes = CFG_CACHE_['GEMINI_ATIVO'];
  CFG_CACHE_['GEMINI_ATIVO'] = 'NÃO'; // testes determinísticos: só motor de regras
  CATS_CACHE_ = null;
  try {
    limparLojasTeste_();
    criarLojaTeste_(LOJA_TESTE);
    criarLojaTeste_(LOJA_TESTE_B);
    definirLoja_(LOJA_TESTE);
    const sP = function (nome) { return produtoPorNome_(nome); };
    const saldo = function (conta) { return saldos_().contas.filter(function (c) { return c.nome === conta; })[0].saldo; };

    teste('Preparar produtos de teste', function () {
      criarProduto_({ nome: 'Neneca da Chicco', apelidos: 'neneca', custo: 1200, preco: 2000, precoRevenda: 1700, stock: 10, minimo: 2 }, 'TESTE');
      criarProduto_({ nome: 'Sling', custo: 900, preco: 1650, stock: 5, minimo: 1 }, 'TESTE');
      criarProduto_({ nome: 'Kit de Roupa', custo: 1800, preco: 3600, stock: 3, minimo: 1 }, 'TESTE');
      guardarProdutoFornecedor_({ fornecedor: 'Paulo', produto: 'Carrinho Kidilo', apelidos: 'carrinho', precoFornecedor: 8000, meuPreco: 10500 }, 'TESTE');
      igual(produtos_().length, 3);
      igual(catalogoFornecedores_()[0].lucro, 2500, 'lucro do produto do fornecedor');
      igual(catalogoFornecedores_()[0].margem, 23.8, 'margem');
    });

    // ---------------- Motor de regras ----------------
    teste('Valores: 25.000 · 1.500,50 · 2,5 mil · 10k', function () {
      igual(extrairValor_('Paguei 25.000 MT'), 25000); igual(extrairValor_('gastei 1.500,50'), 1500.5);
      igual(extrairValor_('2,5 mil de anúncios'), 2500); igual(extrairValor_('tirei 10k'), 10000);
    });
    teste('Frase: venda com cliente e conta', function () {
      const r = interpretarRegras_('Vendi 3 nenecas a 2.000 à Ana por M-Pesa');
      igual(r.intencao, 'registar_venda'); igual(r.itens.length, 1);
      igual([r.itens[0].produto, r.itens[0].quantidade, r.itens[0].preco], ['Neneca da Chicco', 3, 2000]);
      igual([r.pessoa, r.conta], ['Ana', 'M-Pesa']);
    });
    teste('Frase: "2 slings por 3.000" = 1.500 cada', function () {
      const r = interpretarRegras_('Vendi 2 slings por 3.000');
      igual([r.itens[0].produto, r.itens[0].quantidade, r.itens[0].preco], ['Sling', 2, 1500]);
    });
    teste('Frase: dois produtos + pagou parte', function () {
      const r = interpretarRegras_('Vendi 1 neneca e 2 slings à Rosa, pagou 3.000');
      igual(r.itens.map(function (i) { return i.produto + 'x' + i.quantidade; }), ['Neneca da Chiccox1', 'Slingx2']);
      igual([r.pessoa, r.pago], ['Rosa', 3000]);
    });
    teste('Frase: desconto em % e em MT', function () {
      igual(interpretarRegras_('Vendi 2 nenecas com 10% de desconto').desconto_pct, 10);
      const r = interpretarRegras_('Vendi 1 kit de roupa à Carla com 300 de desconto');
      igual([r.desconto, r.pessoa, r.itens[0].produto], [300, 'Carla', 'Kit de Roupa']);
    });
    teste('Frase: fiado e revenda', function () {
      igual(interpretarRegras_('Vendi 1 sling à Lina fiado').pago, 0);
      verdade(interpretarRegras_('Vendi 5 nenecas a preço de revenda à Maria').revenda, 'revenda');
    });
    const casos = [
      ['Comprei 10 nenecas a 1.100 ao Paulo', 'registar_compra'],
      ['Paguei 300 de anúncios no Facebook', 'registar_despesa'],
      ['Tirei 2.000 para mim', 'levantamento_dono'],
      ['Meti 5.000 do meu bolso no negócio', 'entrada_dono'],
      ['Deixei 4 slings com a Joana', 'entregar_amigo'],
      ['A Joana vendeu 2 slings a 1.650', 'amigo_vendeu'],
      ['A Joana devolveu 1 sling', 'amigo_devolveu'],
      ['Quanto lucrei este mês?', 'consultar_lucro'],
      ['Quem me deve?', 'consultar_fiado'],
      ['Quantas nenecas tenho em stock?', 'consultar_stock'],
      ['Quais os mais vendidos?', 'mais_vendidos'],
      ['Quanto vendi hoje?', 'consultar_vendas'],
      ['Transferi 2.000 do M-Pesa para o Banco', 'transferencia'],
      ['Anula a última', 'anular_ultima']
    ];
    casos.forEach(function (c) { teste('Frase: "' + c[0] + '"', function () { igual(interpretarRegras_(c[0]).intencao, c[1]); }); });
    teste('Despesa identifica a categoria Anúncios', function () { igual(interpretarRegras_('Paguei 300 de anúncios no Facebook').categoria, 'Anúncios'); });
    teste('Anti-invenção: preço e quantidade falsos do Gemini são rejeitados', function () {
      const texto = 'Vendi 3 nenecas a 2.000 à Ana';
      const v = validarInterpretacao_({ intencao: 'registar_venda', itens: [{ produto: 'Neneca da Chicco', quantidade: 5, preco: 2500 }], pessoa: 'Beatriz', confianca: 0.99, periodo: 'mes' }, texto, interpretarRegras_(texto));
      igual([v.itens[0].quantidade, v.itens[0].preco, v.pessoa], [3, 2000, 'Ana']);
    });

    // ---------------- Escrita: vendas ----------------
    let v1;
    teste('Venda: baixa stock, entra dinheiro, lucro certo', function () {
      v1 = registarVenda_({ itens: [{ produto: 'neneca', quantidade: 3, preco: 2000 }], cliente: 'Ana', conta: 'M-Pesa' }, 'TESTE');
      igual([v1.total, v1.lucro, v1.emFalta], [6000, 2400, 0]);
      igual(sP('Neneca da Chicco').stock, 7, 'stock');
      igual(saldo('M-Pesa'), 6000, 'saldo M-Pesa');
      verdade(/^[A-Z]{2,3}-V0001$/.test(v1.numero), 'número ' + v1.numero);
    });
    teste('Venda repetida em 3 minutos é bloqueada', function () {
      const e = falha(function () { registarVenda_({ itens: [{ produto: 'neneca', quantidade: 3, preco: 2000 }], cliente: 'Ana', conta: 'M-Pesa' }, 'TESTE'); }, /repetida/);
      verdade(e.duplicado, 'marca duplicado');
    });
    teste('Desconto de 10% repartido pelos produtos', function () {
      const v = registarVenda_({ itens: [{ produto: 'Sling', quantidade: 1 }, { produto: 'Kit de Roupa', quantidade: 1 }], cliente: 'Carla', descontoPct: 10 }, 'TESTE');
      igual([v.subtotal, v.desconto, v.total], [5250, 525, 4725]);
      igual(arred_(v.itens[0].total + v.itens[1].total), 4725, 'soma dos itens');
      igual(v.lucro, 4725 - 900 - 1800, 'lucro');
    });
    teste('Desconto maior que a venda é rejeitado', function () {
      falha(function () { registarVenda_({ itens: [{ produto: 'Sling', quantidade: 1 }], desconto: 1650, cliente: 'X' }, 'TESTE'); }, /desconto/i);
    });
    teste('Revendedor recebe o preço de revenda automaticamente', function () {
      guardarContacto_({ nome: 'Loja da Maria', tipo: 'REVENDEDOR' });
      const v = registarVenda_({ itens: [{ produto: 'Neneca da Chicco', quantidade: 2 }], cliente: 'Loja da Maria' }, 'TESTE');
      igual([v.itens[0].preco, v.total], [1700, 3400]);
    });
    teste('Fiado: venda paga em parte cria "a receber"', function () {
      const v = registarVenda_({ itens: [{ produto: 'Neneca da Chicco', quantidade: 1 }], cliente: 'Rosa', pago: 500, conta: 'Carteira' }, 'TESTE');
      igual(v.emFalta, 1500);
      const f = fiados_().filter(function (x) { return x.pessoa === 'Rosa' && x.estado === 'ABERTA'; });
      igual([f.length, f[0].restante, f[0].tipo], [1, 1500, FIADO.REC]);
    });
    teste('Fiado: pagamentos parciais e total', function () {
      const c0 = saldo('Carteira');
      const p1 = pagarFiado_({ pessoa: 'rosa', tipo: FIADO.REC, valor: 1000, conta: 'Carteira' }, 'TESTE');
      igual(p1.restante, 500);
      igual(listarVendas_({ texto: 'rosa' })[0].emFalta, 500, 'em falta na venda');
      falha(function () { pagarFiado_({ pessoa: 'Rosa', tipo: FIADO.REC, valor: 900 }, 'TESTE'); }, /maior/);
      const p2 = pagarFiado_({ pessoa: 'Rosa', tipo: FIADO.REC }, 'TESTE');
      igual([p2.pago, p2.restante], [500, 0]);
      igual(saldo('Carteira'), c0 + 1500, 'carteira recebeu 1000+500');
    });
    teste('Sem stock suficiente: erro claro', function () {
      falha(function () { registarVenda_({ itens: [{ produto: 'Kit de Roupa', quantidade: 9 }], cliente: 'Y' }, 'TESTE'); }, /Stock insuficiente/);
    });
    teste('Produto de fornecedor: não mexe no stock e fico a dever ao Paulo', function () {
      const v = registarVenda_({ itens: [{ produto: 'carrinho', quantidade: 1 }], cliente: 'Sónia', conta: 'Banco' }, 'TESTE');
      igual([v.total, v.lucro, v.itens[0].tipo], [10500, 2500, ORIGEM_ITEM.FORN]);
      const dev = fiados_().filter(function (f) { return f.pessoa === 'Paulo' && f.estado === 'ABERTA'; });
      igual([dev.length, dev[0].restante, dev[0].tipo], [1, 8000, FIADO.PAG]);
      pagarFiado_({ pessoa: 'Paulo', valor: 8000, conta: 'Banco' }, 'TESTE');
      igual(saldo('Banco'), 2500, 'banco = 10.500 − 8.000');
    });

    // ---------------- Compras ----------------
    teste('Compra: sobe stock, custo médio, sai dinheiro', function () {
      const c = registarCompra_({ fornecedor: 'Paulo', itens: [{ produto: 'Sling', quantidade: 4, custo: 1000 }], conta: 'M-Pesa' }, 'TESTE');
      igual(c.total, 4000);
      const p = sP('Sling');
      igual(p.stock, 8, 'stock 4+4');
      igual(p.custo, 950, 'custo médio (4×900+4×1000)/8');
      igual(saldo('M-Pesa'), 2000, 'M-Pesa 6.000 − 4.000');
    });
    teste('Compra a crédito de produto NOVO cria produto e "a pagar"', function () {
      const c = registarCompra_({ fornecedor: 'Fátima', itens: [{ produto: 'Babete', quantidade: 6, custo: 150, preco: 350 }], pago: 0 }, 'TESTE');
      igual([c.emFalta, sP('Babete').stock, sP('Babete').preco], [900, 6, 350]);
      verdade(fiados_().some(function (f) { return f.pessoa === 'Fátima' && f.tipo === FIADO.PAG && f.restante === 900; }), 'a pagar à Fátima');
    });

    // ---------------- Stock com amigos ----------------
    teste('Deixar stock com amiga: sai de "comigo", fica "com amigos"', function () {
      const r = entregarAmigo_({ amigo: 'Joana', produto: 'Sling', quantidade: 4 }, 'TESTE');
      igual([r.comAmigo, sP('Sling').stock, sP('Sling').comAmigos, sP('Sling').total], [4, 4, 4, 8]);
      falha(function () { entregarAmigo_({ amigo: 'Joana', produto: 'Kit de Roupa', quantidade: 50 }, 'TESTE'); }, /Só tens/);
    });
    teste('Amiga vendeu: venda dela, dinheiro "a receber" da amiga', function () {
      const v = registarVenda_({ vendidoPor: 'joana', itens: [{ produto: 'sling', quantidade: 2, preco: 1650 }] }, 'TESTE');
      igual([v.vendidoPor, v.total, v.pago, v.emFalta], ['Joana', 3300, 0, 3300]);
      igual([sP('Sling').stock, sP('Sling').comAmigos], [4, 2], 'stock comigo não muda');
      igual(resumoAmigos_()[0].deve, 3300, 'Joana deve');
      falha(function () { registarVenda_({ vendidoPor: 'Joana', itens: [{ produto: 'Sling', quantidade: 5, preco: 1650 }] }, 'TESTE'); }, /só tem/);
    });
    teste('Amiga devolveu: volta para o meu stock', function () {
      const r = amigoDevolveu_({ amigo: 'Joana', produto: 'Sling', quantidade: 1 }, 'TESTE');
      igual([r.comAmigo, sP('Sling').stock, sP('Sling').comAmigos], [1, 5, 1]);
    });

    // ---------------- Dinheiro, lucro, anular ----------------
    teste('Despesa conta no lucro; levantamento do dono não', function () {
      const p = periodo_('mes');
      const antes = resumoPeriodo_(p.de, p.ate);
      registarMovimento_({ tipo: TIPO.SAI, valor: 300, categoria: 'Anúncios', conta: 'M-Pesa', descricao: 'Facebook' }, 'TESTE');
      registarMovimento_({ tipo: TIPO.SAI, valor: 1000, categoria: CAT_SIS.LEV_DONO, conta: 'M-Pesa' }, 'TESTE');
      const depois = resumoPeriodo_(p.de, p.ate);
      igual(arred_(antes.lucro - depois.lucro), 300, 'lucro baixa só 300');
      igual(depois.levantamentos - antes.levantamentos, 1000);
      igual(depois.reservaAnuncios.gasto, 300, 'gasto em anúncios');
    });
    teste('Transferência não altera o total', function () {
      const t0 = saldos_().total;
      registarMovimento_({ tipo: TIPO.TRF, valor: 500, conta: 'M-Pesa', contaDestino: 'Banco' }, 'TESTE');
      igual(saldos_().total, t0);
    });
    teste('Valores negativos e datas futuras são rejeitados', function () {
      falha(function () { registarMovimento_({ tipo: TIPO.SAI, valor: -5, categoria: 'Anúncios' }, 'TESTE'); }, /maior que zero/);
      falha(function () { registarMovimento_({ tipo: TIPO.SAI, valor: 5, categoria: 'Anúncios', data: '2099-01-01' }, 'TESTE'); }, /futuro/);
    });
    teste('Anular venda: devolve stock e dinheiro, cancela fiado', function () {
      const v = registarVenda_({ itens: [{ produto: 'Kit de Roupa', quantidade: 1 }], cliente: 'Zita', pago: 1000, conta: 'Carteira' }, 'TESTE');
      const cart = saldo('Carteira');
      falha(function () { anularVenda_(v.numero, false, 'TESTE'); }, /Confirma/);
      anularVenda_(v.numero, true, 'TESTE');
      igual(sP('Kit de Roupa').stock, 2, 'stock reposto');
      igual(saldo('Carteira'), cart - 1000, 'dinheiro retirado');
      verdade(!fiados_().some(function (f) { return f.pessoa === 'Zita' && f.estado === 'ABERTA'; }), 'fiado cancelado');
    });
    teste('Painel e relatórios calculam sem erros', function () {
      const p = painel_();
      verdade(p.mes.vendas > 0 && p.stock.produtos === 4, 'painel');
      igual(p.aReceber, 3300, 'a receber = Joana');
      igual(p.aPagar, 900, 'a pagar = Fátima');
      verdade(historicoMeses_(6).length === 6, 'meses');
      verdade(exportarCsv_({ tipo: 'vendas' }).conteudo.indexOf('Nº;Data;Cliente') >= 0, 'csv');
      const rec = recibo_(v1.numero);
      verdade(rec.texto.indexOf(LOJA_TESTE) >= 0 && rec.texto.indexOf('6.000,00 MT') >= 0, 'recibo');
    });

    // ---------------- Assistente ----------------
    teste('Assistente: vender, anular com confirmação', function () {
      const canal = 'teste-' + Utilities.getUuid().slice(0, 6);
      const r1 = processarMensagem_('Vendi 1 neneca a 2.000 à Beatriz por M-Pesa', 'TESTE', canal);
      igual(r1.acao, 'registado', r1.resposta);
      const st = sP('Neneca da Chicco').stock;
      const r2 = processarMensagem_('Anula a última', 'TESTE', canal);
      igual(r2.acao, 'confirmar');
      const r3 = processarMensagem_('sim', 'TESTE', canal);
      igual(r3.acao, 'apagado', r3.resposta);
      igual(sP('Neneca da Chicco').stock, st + 1, 'stock reposto');
    });
    teste('Assistente: "A Joana pagou 1.000" abate o que ela deve', function () {
      const canal = 'teste-' + Utilities.getUuid().slice(0, 6);
      igual(processarMensagem_('A Joana pagou 1.000', 'TESTE', canal).acao, 'confirmar');
      processarMensagem_('sim', 'TESTE', canal);
      igual(resumoAmigos_()[0].deve, 2300);
    });

    // ---------------- Lojas separadas e senhas ----------------
    teste('Lojas separadas: a loja B não vê nada da loja A', function () {
      definirLoja_(LOJA_TESTE_B);
      igual([produtos_().length, listarVendas_({}).length, saldos_().total, fiados_().length], [0, 0, 0, 0]);
      falha(function () { registarVenda_({ itens: [{ produto: 'Sling', quantidade: 1 }], cliente: 'K' }, 'TESTE'); }, /não encontrado/);
      definirLoja_(LOJA_TESTE);
      verdade(produtos_().length === 4, 'loja A intacta');
    });
    teste('Senha por loja: errada recusa, certa abre só a sua loja', function () {
      definirSenha_(LOJA_TESTE, 'senha-teste-123');
      falha(function () { login_(LOJA_TESTE, 'errada-123'); }, /incorreta/);
      const s = login_(LOJA_TESTE, 'senha-teste-123', 'teste');
      igual(lojaDoToken_(s.token), LOJA_TESTE);
      falha(function () { login_(LOJA_TESTE_B, 'senha-teste-123'); }, /ainda não foi definida/);
      logout_(s.token);
      igual(lojaDoToken_(s.token), null);
      CacheService.getScriptCache().remove('login_falhas_' + chaveLoja_(LOJA_TESTE));
    });
  } finally {
    try { limparLojasTeste_(); res.detalhes.push('🧹 Lojas de teste removidas'); } catch (e) { res.falhas++; res.detalhes.push('❌ Limpeza → ' + e.message); }
    if (geminiAntes === undefined) delete CFG_CACHE_['GEMINI_ATIVO']; else CFG_CACHE_['GEMINI_ATIVO'] = geminiAntes;
    definirLoja_(lojaAnterior);
  }
  return res;
}

function criarLojaTeste_(nome) {
  inserirLinha_(ABA.LOJ, ['LJ-T' + Utilities.getUuid().slice(0, 4), nome, '+258 84 000 0000', 'Morada de teste', 'Obrigado!', 'SIM', agora_()]);
  garantirContasLoja_(nome);
}

/** Remove todas as linhas das lojas de teste (e as suas senhas). */
function limparLojasTeste_() {
  const testes = [LOJA_TESTE, LOJA_TESTE_B];
  ABAS_COM_LOJA.concat([ABA.HIS]).forEach(function (nome) {
    const sh = aba_(nome);
    const cols = CAB[nome].length;
    const n = sh.getLastRow() - 1;
    if (n < 1) return;
    const col = CAB[nome].indexOf('Loja');
    const dados = sh.getRange(2, 1, n, cols).getValues();
    const ficam = dados.filter(function (r) { return testes.indexOf(r[col]) < 0 && r[0] !== ''; });
    if (ficam.length === dados.filter(function (r) { return r[0] !== ''; }).length) return;
    sh.getRange(2, 1, n, cols).clearContent();
    if (ficam.length) sh.getRange(2, 1, ficam.length, cols).setValues(ficam);
  });
  const loj = aba_(ABA.LOJ);
  const dl = loj.getLastRow() > 1 ? loj.getRange(2, 1, loj.getLastRow() - 1, 2).getValues() : [];
  for (let i = dl.length - 1; i >= 0; i--) if (testes.indexOf(dl[i][1]) >= 0) loj.deleteRow(i + 2);
  testes.forEach(function (t) {
    const k = chaveLoja_(t);
    props_().deleteProperty('SENHA_SAL_' + k); props_().deleteProperty('SENHA_HASH_' + k);
  });
  const sessoes = lerSessoes_();
  Object.keys(sessoes).forEach(function (h) { if (testes.indexOf(sessoes[h].loja) >= 0) delete sessoes[h]; });
  guardarSessoes_(sessoes);
  limparCache_();
}
