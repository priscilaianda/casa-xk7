/**
 * Minha Rotina — parte dos dados (Google Apps Script).
 * A tela do app fica no GitHub Pages e conversa com este script.
 * Os dados ficam numa planilha "Minha Rotina - dados" no seu Google Drive
 * (ela é criada sozinha na primeira vez que o app abre).
 *
 * O CÓDIGO DA FAMÍLIA NÃO FICA AQUI. Ele fica guardado em:
 *   Configurações do projeto (engrenagem) → Propriedades do script →
 *   Propriedade: CODIGO_FAMILIA   Valor: o código de vocês (6 caracteres ou mais)
 * Sem o código certo o app não mostra nada. Depois de 5 tentativas erradas,
 * bloqueia por 15 minutos.
 */
function codigoFamilia_() {
  return String(PropertiesService.getScriptProperties().getProperty('CODIGO_FAMILIA') || '');
}

const ABAS = {
  recados: { cols: ['id', 'de', 'texto', 'em'], num: ['em'], bool: [] },
  agenda:  { cols: ['id', 'titulo', 'data', 'hora', 'tipo', 'feito', 'por', 'criado'], num: ['criado'], bool: ['feito'] },
  compras: { cols: ['id', 'nome', 'qtd', 'cat', 'comprado', 'por', 'criado'], num: ['criado'], bool: ['comprado'] },
  cofre:   { cols: ['em', 'poupanca', 'investimento', 'metaNome', 'metaValor'], num: ['em', 'poupanca', 'investimento', 'metaValor'], bool: [] },
  config:  { cols: ['chave', 'valor'], num: [], bool: [] },
};
const LIMITES = { texto: 500, titulo: 80, nome: 60, qtd: 12, metaNome: 40, de: 10, por: 10, tipo: 10, cat: 12, data: 10, hora: 5 };
const MAX_RECADOS = 300;

function doGet() {
  return ContentService.createTextOutput('Minha Rotina: este endereço só guarda os dados. Abra o app pelo endereço do GitHub.');
}

/* O app manda {codigo, acao, dados} e recebe a resposta em JSON. */
function doPost(e) {
  let resp;
  try {
    const req = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    resp = api(req.codigo, String(req.acao || ''), req.dados || {});
  } catch (err) {
    resp = { erro: 'servidor', msg: 'Algo deu errado. Tente de novo.' };
  }
  return ContentService.createTextOutput(JSON.stringify(resp)).setMimeType(ContentService.MimeType.JSON);
}

/* ---------- rotina da semana (só vai para o app depois do código certo) ---------- */
function rotina_() {
const remedio=(t,q)=>[t,"💊","Tomar remédio",q,"cuidado"];
const agua=t=>[t,"💧","Beber água","Um copo cheio","agua"];
const MANHA=[
  ["05:45","⏰","Acordar e ir ao banheiro","","cuidado"],
  ["05:55","👕","Vestir o uniforme","","cuidado"],
  ["06:05","🥣","Café da manhã","","cuidado"],
  remedio("06:20","Remédio da manhã"),
  ["06:25","🪥","Escovar os dentes e aparelho","","cuidado"],
  ["06:35","🧴","Desodorante e pentear o cabelo","","cuidado"],
  ["06:40","💧","Pegar água e lanche","Garrafinha e lanche na mochila","cuidado"],
  ["06:45","🎒","Pegar a mochila e sair","Ela já está pronta desde ontem","cuidado"],
  ["07:10","🏫","Escola","Até 12:00","escola",true],
];
const NOITE=[
  ["19:30","🍽️","Jantar","","cuidado"],
  ["19:45","🎒","Arrumar a mochila de amanhã","Olhar a agenda e guardar o material","cuidado"],
  remedio("19:55","Remédio da noite"),
  ["20:00","📖","Cama e leitura","Escolher o livro e ler deitada","cuidado"],
  ["20:30","🌙","Dormir","Boa noite!","cuidado",true],
];
const banho=t=>[t,"🛁","Banho","Separar o pijama antes","cuidado"];
const chegada=t=>[t,"🧺","Desfazer a lancheira e guardar a mochila","","cuidado"];
const almoco=t=>[t,"🍽️","Almoço","","cuidado"];
const DIAS={
  1:{nome:"Segunda-feira",curto:"Seg",tarde:[
    chegada("12:20"),remedio("12:20","Remédio do almoço"),almoco("12:30"),
    ["13:15","🛋️","Descanso","Deitar, ouvir música, sem tela","livre"],
    ["14:00","📚","Dever de casa – parte 1","25 minutos com o timer","estudo"],
    ["14:25","🤸","Pausa","5 minutos: beber água, se mexer","pausa"],
    ["14:30","📚","Dever de casa – parte 2","Terminar e guardar na mochila","estudo"],
    ["15:00","🔢","Kumon","Fazer as folhas do dia","estudo"],
    ["15:30","🍎","Lanche e tempo livre","","livre"],
    ["16:00",...agua("").slice(1)],
    ["16:10","🎒","Arrumar as coisas do Brasas","","cuidado"],
    ["16:30","🗣️","Brasas","Até 17:40","ativ",true],
    agua("17:50"),
    ["18:00","🎨","Tempo livre","Brincar","livre"],
    banho("19:00")]},
  2:{nome:"Terça-feira",curto:"Ter",tarde:[
    ["12:10","💃","Jazz na escola","Até 13:10","ativ",true],
    chegada("13:20"),remedio("13:20","Remédio do almoço"),almoco("13:30"),
    ["14:15","🛋️","Descanso","Deitar, ouvir música, sem tela","livre"],
    ["14:45","📚","Dever de casa","25 minutos com o timer","estudo"],
    ["15:10","🤸","Pausa","5 minutos: beber água, se mexer","pausa"],
    ["15:15","🗣️","Dever do Brasas","","estudo"],
    ["15:45","🍎","Lanche e tempo livre","","livre"],
    agua("16:30"),
    ["16:35","🎾","Separar a roupa do tênis","Raquete, garrafinha, toalha","cuidado"],
    ["17:00","🔢","Aula do Kumon","Até 17:45","ativ",true],
    ["18:00","🎾","Tênis","Até 19:00","ativ",true],
    banho("19:10")]},
  3:{nome:"Quarta-feira",curto:"Qua",tarde:[
    chegada("12:20"),remedio("12:20","Remédio do almoço"),almoco("12:30"),
    ["13:15","🛋️","Descanso","Deitar, ouvir música, sem tela","livre"],
    ["14:00","📚","Dever de casa – parte 1","25 minutos com o timer","estudo"],
    ["14:25","🤸","Pausa","5 minutos: beber água, se mexer","pausa"],
    ["14:30","📚","Dever de casa – parte 2","Terminar e guardar na mochila","estudo"],
    ["15:00","🔢","Kumon","Fazer as folhas do dia","estudo"],
    ["15:30","🍎","Lanche e tempo livre","","livre"],
    agua("16:00"),
    ["16:10","🎒","Arrumar as coisas do Brasas","","cuidado"],
    ["16:30","🗣️","Brasas","Até 17:40","ativ",true],
    agua("17:50"),
    ["18:00","🎨","Tempo livre","Brincar","livre"],
    banho("19:00")]},
  4:{nome:"Quinta-feira",curto:"Qui",tarde:[
    ["12:10","💃","Jazz na escola","Até 13:10","ativ",true],
    almoco("13:30"),remedio("13:30","Junto com o almoço"),
    ["14:30","🧩","Psicopedagoga","Até 15:30","ativ",true],
    chegada("15:35"),
    ["15:45","🍎","Lanche e descanso","","livre"],
    ["16:15","📚","Dever de casa – parte 1","25 minutos com o timer","estudo"],
    ["16:40","🤸","Pausa","5 minutos: beber água, se mexer","pausa"],
    ["16:45","📚","Dever de casa – parte 2","Terminar e guardar na mochila","estudo"],
    ["17:15","🔢","Kumon","Fazer as folhas do dia · até 17:30","estudo"],
    ["17:30","🎨","Tempo livre","Brincar","livre"],
    agua("18:30"),
    banho("19:30")]},
  5:{nome:"Sexta-feira",curto:"Sex",tarde:[
    chegada("12:20"),remedio("12:20","Remédio do almoço"),almoco("12:30"),
    ["13:15","🛋️","Descanso","Deitar, ouvir música, sem tela","livre"],
    ["14:00","📚","Dever de casa","25 minutos com o timer","estudo"],
    ["14:25","🤸","Pausa","5 minutos: beber água, se mexer","pausa"],
    ["14:30","🗣️","Dever do Brasas","","estudo"],
    ["15:00","🔢","Kumon – folhas do dia","Levar para a aula","estudo"],
    ["15:30","🍎","Lanche e tempo livre","","livre"],
    agua("16:30"),
    ["16:35","🎾","Separar a roupa do tênis","Raquete, garrafinha, toalha","cuidado"],
    ["17:00","🔢","Aula do Kumon","Até 17:45","ativ",true],
    ["18:00","🎾","Tênis","Até 19:00","ativ",true],
    banho("19:10")]},
};
const IDEIAS=["🚲 Andar de bicicleta","🏖️ Ir à praia","🎬 Ver um filme em família","🍪 Fazer uma receita","🎨 Desenhar ou pintar","👭 Chamar uma amiga","🏊 Piscina","🎲 Jogo de tabuleiro","🌳 Ir ao parque","💃 Dançar"];
return { MANHA: MANHA, NOITE: NOITE, DIAS: DIAS, IDEIAS: IDEIAS };
}

/* ---------- planilha ---------- */
function planilha_() {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty('PLANILHA_ID');
  if (id) {
    try { return SpreadsheetApp.openById(id); } catch (e) { /* apagada: cria outra */ }
  }
  const ss = SpreadsheetApp.create('Minha Rotina - dados');
  Object.keys(ABAS).forEach(function (nome) {
    const sh = ss.insertSheet(nome);
    sh.getRange('A:Z').setNumberFormat('@');
    sh.getRange(1, 1, 1, ABAS[nome].cols.length).setValues([ABAS[nome].cols]).setFontWeight('bold');
    sh.setFrozenRows(1);
  });
  ss.getSheets().forEach(function (sh) { if (!ABAS[sh.getName()]) ss.deleteSheet(sh); });
  props.setProperty('PLANILHA_ID', ss.getId());
  return ss;
}
function aba_(nome) { return planilha_().getSheetByName(nome); }

function ler_(nome) {
  const sh = aba_(nome);
  const def = ABAS[nome];
  const n = sh.getLastRow() - 1;
  if (n < 1) return [];
  const rows = sh.getRange(2, 1, n, def.cols.length).getValues();
  return rows.filter(function (r) { return r.join('') !== ''; }).map(function (r) {
    const o = {};
    def.cols.forEach(function (c, i) {
      let v = r[i];
      if (def.num.indexOf(c) >= 0) v = Number(v) || 0;
      else if (def.bool.indexOf(c) >= 0) v = String(v).toUpperCase() === 'TRUE' || v === true;
      else v = String(v);
      o[c] = v;
    });
    if (o.id !== undefined) o._id = o.id;
    return o;
  });
}

function linha_(nome, obj) {
  return ABAS[nome].cols.map(function (c) {
    const v = obj[c];
    if (v === undefined || v === null) return '';
    if (typeof v === 'boolean') return v ? 'TRUE' : 'FALSE';
    return String(v);
  });
}

function limpar_(obj, cols) {
  const o = {};
  cols.forEach(function (c) {
    if (!(c in obj)) return;
    let v = obj[c];
    if (typeof v === 'string') v = v.slice(0, LIMITES[c] || 100);
    else if (typeof v === 'number') v = isFinite(v) ? v : 0;
    else if (typeof v !== 'boolean') v = String(v).slice(0, 100);
    o[c] = v;
  });
  return o;
}

function versao_() { return Number(PropertiesService.getScriptProperties().getProperty('VERSAO') || 0); }
function subirVersao_() { PropertiesService.getScriptProperties().setProperty('VERSAO', String(versao_() + 1)); }

function tudo_() {
  const recados = ler_('recados').sort(function (a, b) { return a.em - b.em; }).slice(-150);
  const cofreRows = ler_('cofre').sort(function (a, b) { return a.em - b.em; });
  const ult = cofreRows[cofreRows.length - 1];
  const cofre = ult ? {
    poupanca: ult.poupanca, investimento: ult.investimento, metaNome: ult.metaNome, metaValor: ult.metaValor,
    atualizado: ult.em,
    historico: cofreRows.slice(-24).map(function (r) { return { em: r.em, p: r.poupanca, i: r.investimento }; })
  } : null;
  const nomes = {};
  ler_('config').forEach(function (r) { if (r.chave === 'nome_mae') nomes.mae = r.valor; if (r.chave === 'nome_filha') nomes.filha = r.valor; });
  return { ver: versao_(), recados: recados, agenda: ler_('agenda'), compras: ler_('compras'), cofre: cofre, nomes: nomes };
}

/* ---------- ponto de entrada chamado pelo app ---------- */
function api(codigo, acao, dados) {
  const CODIGO_FAMILIA = codigoFamilia_();
  if (CODIGO_FAMILIA.length < 6) {
    return { erro: 'config', msg: 'A mamãe precisa guardar o código da família (6 caracteres ou mais) nas Propriedades do script.' };
  }
  const cache = CacheService.getScriptCache();
  if (cache.get('bloqueado')) {
    return { erro: 'bloqueado', msg: 'Muitas tentativas erradas. Espere 15 minutos e tente de novo.' };
  }
  if (String(codigo) !== CODIGO_FAMILIA) {
    const erros = Number(cache.get('erros') || 0) + 1;
    if (erros >= 5) { cache.put('bloqueado', '1', 900); cache.remove('erros'); }
    else cache.put('erros', String(erros), 900);
    return { erro: 'codigo', msg: erros >= 5 ? 'Muitas tentativas erradas. Espere 15 minutos e tente de novo.' : 'Código errado. Tente de novo.' };
  }
  dados = dados || {};
  if (acao === 'ver') return { ver: versao_() };
  if (acao === 'load') { const t = tudo_(); t.rotina = rotina_(); return t; }

  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const col = dados.col;
    if (acao === 'add' && (col === 'recados' || col === 'agenda' || col === 'compras')) {
      const def = ABAS[col];
      const o = limpar_(dados.obj || {}, def.cols);
      o.id = Utilities.getUuid().slice(0, 12);
      if (col === 'recados') o.em = Date.now(); else o.criado = Date.now();
      const sh = aba_(col);
      sh.appendRow(linha_(col, o));
      if (col === 'recados' && sh.getLastRow() - 1 > MAX_RECADOS) sh.deleteRows(2, sh.getLastRow() - 1 - MAX_RECADOS);
    } else if ((acao === 'update' || acao === 'remove') && (col === 'agenda' || col === 'compras' || col === 'recados')) {
      const sh = aba_(col);
      const n = sh.getLastRow() - 1;
      if (n > 0) {
        const ids = sh.getRange(2, 1, n, 1).getValues().map(function (r) { return String(r[0]); });
        const i = ids.indexOf(String(dados.id));
        if (i >= 0) {
          if (acao === 'remove') sh.deleteRow(i + 2);
          else {
            const def = ABAS[col];
            const campos = limpar_(dados.fields || {}, def.cols.filter(function (c) { return c !== 'id'; }));
            Object.keys(campos).forEach(function (c) {
              sh.getRange(i + 2, def.cols.indexOf(c) + 1).setValue(linha_(col, (function () { const t = {}; t[c] = campos[c]; return t; })())[def.cols.indexOf(c)]);
            });
          }
        }
      }
    } else if (acao === 'limparComprados') {
      const sh = aba_('compras');
      const def = ABAS.compras;
      const n = sh.getLastRow() - 1;
      if (n > 0) {
        const vals = sh.getRange(2, def.cols.indexOf('comprado') + 1, n, 1).getValues();
        for (let i = n - 1; i >= 0; i--) if (String(vals[i][0]).toUpperCase() === 'TRUE') sh.deleteRow(i + 2);
      }
    } else if (acao === 'cofre') {
      const o = limpar_(dados, ABAS.cofre.cols);
      o.em = Date.now();
      aba_('cofre').appendRow(linha_('cofre', o));
    } else if (acao === 'nomes') {
      const sh = aba_('config');
      const n = sh.getLastRow() - 1;
      if (n > 0) sh.deleteRows(2, n);
      sh.getRange(2, 1, 2, 2).setValues([
        ['nome_mae', String(dados.mae || 'Mamãe').slice(0, 20)],
        ['nome_filha', String(dados.filha || 'Filha').slice(0, 20)]
      ]);
    } else {
      return { erro: 'acao', msg: 'Ação desconhecida.' };
    }
    SpreadsheetApp.flush();
    subirVersao_();
  } finally {
    lock.releaseLock();
  }
  return tudo_();
}

/** Rode esta função uma vez pelo editor para criar a planilha e autorizar o app. */
function instalar() {
  const ss = planilha_();
  Logger.log('Planilha pronta: ' + ss.getUrl());
}
