// Em linguagem simples: confere se o título, a descrição e o título grande de cada página são os mesmos da referência gravada
// em scripts/dados/seo.json. Serve para ninguém mudar sem querer o que os buscadores leem.
// Uso, na pasta do repositório:  node scripts/conferir/seo.mjs            confere
//                                node scripts/conferir/seo.mjs --gravar   grava a referência nova, quando a mudança é de propósito
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const REFERENCIA = 'scripts/dados/seo.json';
const paginas = ['index.html', ...readdirSync('.').filter((p) => existsSync(join(p, 'index.html'))).map((p) => `${p}/index.html`)].sort();
const pegar = (html, regra) => (regra.exec(html)?.[1] ?? '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const agora = Object.fromEntries(paginas.map((pagina) => {
  const html = readFileSync(pagina, 'utf8');
  return [pagina, {
    titulo: pegar(html, /<title>([\s\S]*?)<\/title>/),
    descricao: pegar(html, /<meta name="description" content="([^"]*)"/),
    h1: pegar(html, /<h1[^>]*>([\s\S]*?)<\/h1>/),
    buscadores: /name="robots" content="noindex"/.test(html) ? 'fora' : 'dentro',
  }];
}));

if (process.argv.includes('--gravar')) {
  writeFileSync(REFERENCIA, JSON.stringify(agora, null, 2) + '\n');
  console.log(`gravei ${REFERENCIA}, com ${paginas.length} páginas`);
  process.exit(0);
}

const antes = JSON.parse(readFileSync(REFERENCIA, 'utf8'));
const erros = [];
for (const pagina of new Set([...Object.keys(antes), ...paginas])) {
  if (!agora[pagina]) { erros.push(`${pagina}: a página sumiu`); continue; }
  if (!antes[pagina]) { erros.push(`${pagina}: página nova, fora da referência`); continue; }
  for (const campo of Object.keys(agora[pagina])) {
    if (!agora[pagina][campo]) erros.push(`${pagina}: sem ${campo}`);
    if (agora[pagina][campo] !== antes[pagina][campo]) erros.push(`${pagina}: ${campo} mudou de "${antes[pagina][campo]}" para "${agora[pagina][campo]}"`);
  }
}
for (const e of erros) console.log(`ERRO ${e}`);
if (erros.length) console.log('Foi de propósito? Rode com --gravar e diga isso no PR.');
else console.log(`ok   ${paginas.length} páginas iguais à referência`);
process.exit(erros.length ? 1 : 0);
