// verificar_design.mjs — confere as regras do sistema de design no site público do VAAR.
//
// Em linguagem simples: é uma cópia adaptada do verificador do repositório privado vaar-sistema
// (scripts/verificar_design.mjs). Ele abre cada página do site e BLOQUEIA (sai com erro) se achar:
//   1. valor fora dos tokens: cor, tamanho em px, tempo ou fonte escritos direto, fora de assets/tokens.css;
//   2. contraste de texto abaixo de 4,5:1 (no tema claro e no escuro);
//   3. alvo de toque (link, botão, campo) menor que 44 px;
//   4. texto menor que 12 px;
//   5. rolagem para o lado em 390, 820 ou 1024 px de largura;
//   6. mais de um botão principal na mesma página;
//   7. dia da semana escrito à mão;
//   8. emoji;
//   9. palavra proibida no texto que o público lê (lista em docs/palavras-proibidas.md).
//
// Como rodar (na pasta do repositório):   node scripts/conferir/verificar_design.mjs
// Precisa do Playwright com Chromium. Roda sozinho em todo PR (.github/workflows/verificar-design.yml).
import { createRequire } from 'node:module';
import { readFileSync, readdirSync, statSync, mkdirSync, existsSync } from 'node:fs';
import { join, relative, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const ARQUIVO_TOKENS = join(RAIZ, 'assets', 'tokens.css');
const FORA = new Set(['.git', '.github', 'node_modules', 'scripts', 'docs']);
const LARGURAS = [390, 820, 1024];
const TEMAS = ['light', 'dark'];
const LIMITES = { contraste: 4.5, alvo: 44, letra: 12 };
const salvarCapturas = process.argv.includes('--capturas');
const ARQUIVO_VOZ = join(RAIZ, 'docs', 'palavras-proibidas.md');

const problemas = [];
const anotar = (regra, onde, detalhe) => problemas.push({ regra, onde, detalhe });

function listar(pasta) {
  const saida = [];
  for (const nome of readdirSync(pasta)) {
    const caminho = join(pasta, nome);
    if (FORA.has(nome)) continue;
    if (statSync(caminho).isDirectory()) saida.push(...listar(caminho));
    else saida.push(caminho);
  }
  return saida;
}

const arquivos = listar(RAIZ).filter((f) => /\.(css|html|js)$/.test(f));
const paginas = arquivos.filter((f) => f.endsWith('.html'));

// ---------- 1. valor fora dos tokens ----------
const sem = (texto) => texto.replace(/\/\*[\s\S]*?\*\//g, '');
function trechosDeCss(arquivo, texto) {
  if (arquivo.endsWith('.css')) return [sem(texto)];
  if (arquivo.endsWith('.js')) return [texto];
  const trechos = [];
  for (const m of texto.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)) trechos.push(sem(m[1]));
  for (const m of texto.matchAll(/\sstyle="([^"]*)"/gi)) trechos.push(m[1]);
  for (const m of texto.matchAll(/\s(fill|stroke|color|stop-color|font-family|font-size)="([^"]*)"/gi)) trechos.push(`${m[1]}:${m[2]}`);
  return trechos;
}
const PROIBIDOS = [
  [/#[0-9a-fA-F]{3,8}\b/g, 'cor escrita direto'],
  [/\b(?:rgba?|hsla?|hwb|lab|lch|oklch|oklab)\(/g, 'cor escrita direto'],
  [/(?<![\w-])-?\d*\.?\d+(?:px|rem|em|vh|vw|vmin|vmax|pt|pc|cm|mm|in|ms|s)\b/g, 'medida ou tempo escrito direto'],
  [/font-family\s*:(?!\s*var\()/g, 'fonte escrita direto'],
];
for (const arquivo of arquivos) {
  if (arquivo === ARQUIVO_TOKENS) continue;
  const texto = readFileSync(arquivo, 'utf8');
  for (const trecho of trechosDeCss(arquivo, texto)) {
    for (const [regex, nome] of PROIBIDOS) {
      for (const m of trecho.matchAll(regex)) {
        if (arquivo.endsWith('.js') && nome !== 'cor escrita direto') continue; // em JS, só cores contam
        anotar('valor fora dos tokens', relative(RAIZ, arquivo), `${nome}: "${m[0]}"`);
      }
    }
  }
}

// ---------- 7. dia da semana escrito à mão e 8. emoji (no código) ----------
const DIA_SEMANA = /\b(?:segunda|ter[çc]a|quarta|quinta|sexta)(?:-feira)?\b|\bs[áa]bado\b|\bdomingo\b/gi;
const EMOJI = /\p{Extended_Pictographic}/gu;
for (const arquivo of arquivos) {
  const texto = readFileSync(arquivo, 'utf8');
  for (const m of texto.matchAll(DIA_SEMANA)) anotar('dia da semana escrito à mão', relative(RAIZ, arquivo), `"${m[0]}"`);
  for (const m of texto.matchAll(EMOJI)) anotar('emoji', relative(RAIZ, arquivo), `"${m[0]}"`);
}

// ---------- 9. palavras proibidas (lista em voz.md) ----------
const semAcento = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const voz = readFileSync(ARQUIVO_VOZ, 'utf8');
const blocoProibidas = voz.split('<!-- palavras-proibidas:inicio -->')[1]?.split('<!-- palavras-proibidas:fim -->')[0];
if (!blocoProibidas) { console.log('Não achei a lista de palavras proibidas em docs/palavras-proibidas.md.'); process.exit(1); }
const PROIBIDAS = blocoProibidas.split('\n')
  .filter((l) => l.startsWith('|') && !/^\|\s*(Proibido|---)/.test(l))
  .flatMap((l) => l.split('|')[1].split(','))
  .map((p) => p.trim()).filter(Boolean);
const regexProibida = (p) => new RegExp(`(?<![\\p{L}\\d-])${semAcento(p).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}\\d-])`, 'u');
function conferirPalavras(texto, onde) {
  const limpo = semAcento(texto);
  for (const p of PROIBIDAS) {
    const m = limpo.match(regexProibida(p));
    if (m) anotar('palavra proibida', onde, `"${p}" em "…${texto.slice(Math.max(0, m.index - 25), m.index + p.length + 25).replace(/\s+/g, ' ')}…"`);
  }
}
// ---------- 2 a 6, 8 e 10, na tela ----------
function conferirNaTela(regras) {
  const lum = (c) => {
    const [r, g, b] = c.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const numeros = (s) => (s.match(/[\d.]+/g) || []).map(Number);
  const fundo = (el) => {
    const camadas = [];
    for (let e = el; e; e = e.parentElement) {
      const c = numeros(getComputedStyle(e).backgroundColor);
      if (c.length >= 3 && (c[3] === undefined || c[3] > 0)) { camadas.push(c); if (c[3] === undefined || c[3] >= 1) break; }
    }
    let cor = [255, 255, 255];
    for (const c of camadas.reverse()) { const a = c[3] === undefined ? 1 : c[3]; cor = cor.map((v, i) => c[i] * a + v * (1 - a)); }
    return cor;
  };
  const visivel = (el) => el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
  const nome = (el) => (el.getAttribute('aria-label') || el.textContent || el.getAttribute('placeholder') || el.tagName).trim().replace(/\s+/g, ' ').slice(0, 40);
  const achados = [];
  const doc = document.documentElement;
  if (doc.scrollWidth > doc.clientWidth + 1) achados.push(['rolagem para o lado', `a página tem ${doc.scrollWidth} px numa tela de ${doc.clientWidth} px`]);
  for (const el of document.querySelectorAll('body *')) {
    if (!visivel(el) || el.closest('.oculto') || el.closest('svg')) continue;
    const st = getComputedStyle(el);
    const temTexto = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    if (temTexto) {
      const tam = parseFloat(st.fontSize);
      if (tam < regras.letra) achados.push(['texto menor que 12 px', `${tam} px em "${nome(el)}"`]);
      const t = numeros(st.color), f = fundo(el);
      const l1 = lum(t.slice(0, 3)), l2 = lum(f);
      const razao = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
      if (razao < regras.contraste) achados.push(['contraste abaixo de 4,5:1', `${razao.toFixed(2)}:1 em "${nome(el)}"`]);
      if (/\p{Extended_Pictographic}/u.test(el.textContent)) achados.push(['emoji', `em "${nome(el)}"`]);
    }
    if (el.matches('a[href], button, input, select, textarea, [role="button"], summary')) {
      const r = el.getBoundingClientRect();
      if (r.width < regras.alvo || r.height < regras.alvo) achados.push(['alvo de toque menor que 44 px', `${Math.round(r.width)}×${Math.round(r.height)} px em "${nome(el)}"`]);
    }
  }
  for (const sit of document.querySelectorAll('.item .situacao')) {
    if (!visivel(sit)) continue;
    const linhas = new Set([...sit.getClientRects()].map((r) => Math.round(r.top)));
    const alturaLinha = parseFloat(getComputedStyle(sit).lineHeight) || parseFloat(getComputedStyle(sit).fontSize) * 1.45;
    if (sit.getBoundingClientRect().height > alturaLinha * 1.6 || linhas.size > 1) achados.push(['situação do item quebrada em várias linhas', `"${nome(sit)}"`]);
  }
  const telas = regras.paginaEhTela ? [document.body] : [...document.querySelectorAll('[data-tela]')];
  for (const tela of telas) {
    const principais = [...tela.querySelectorAll('.botao-principal')].filter(visivel);
    if (principais.length > 1) achados.push(['mais de um botão principal na tela', `${principais.length} botões principais: ${principais.map(nome).join(' | ')}`]);
  }
  return achados;
}

const navegador = await chromium.launch();
for (const tema of TEMAS) {
  for (const largura of LARGURAS) {
    const ctx = await navegador.newContext({ viewport: { width: largura, height: 844 }, colorScheme: tema, deviceScaleFactor: largura === 390 && salvarCapturas ? 2 : 1 });
    const aba = await ctx.newPage();
    for (const pagina of paginas) {
      // cada página do site é uma "tela": no máximo 1 botão principal
      const ehTela = true;
      await aba.goto(pathToFileURL(pagina).href);
      await aba.evaluate(() => document.fonts.ready);
      // abre as perguntas frequentes (<details>) para conferir também o texto que fica fechado
      await aba.evaluate(() => document.querySelectorAll('details').forEach((d) => { d.open = true; }));
      const achados = await aba.evaluate(conferirNaTela, { ...LIMITES, paginaEhTela: ehTela });
      for (const [regra, detalhe] of achados) anotar(regra, `${relative(RAIZ, pagina)} (${tema === 'light' ? 'claro' : 'escuro'}, ${largura} px)`, detalhe);
      if (largura === 390 && tema === 'light') conferirPalavras(await aba.evaluate(() => document.body.innerText), relative(RAIZ, pagina));
    }
    await ctx.close();
  }
}
await navegador.close();

// ---------- resultado ----------
const unicos = [...new Map(problemas.map((p) => [`${p.regra}|${p.onde}|${p.detalhe}`, p])).values()];
console.log(`Verificação do design: ${arquivos.length} arquivos, ${paginas.length} páginas × ${TEMAS.length} temas × ${LARGURAS.length} larguras.`);
if (unicos.length === 0) {
  console.log('Tudo certo: nenhum problema encontrado.');
  process.exit(0);
}
const porRegra = {};
for (const p of unicos) (porRegra[p.regra] ||= []).push(p);
for (const [regra, lista] of Object.entries(porRegra)) {
  console.log(`\n${regra} (${lista.length}):`);
  for (const p of lista.slice(0, 40)) console.log(`  - ${p.onde}: ${p.detalhe}`);
  if (lista.length > 40) console.log(`  ... e mais ${lista.length - 40}`);
}
console.log(`\n${unicos.length} problema(s). O PR fica bloqueado até corrigir.`);
process.exit(1);
