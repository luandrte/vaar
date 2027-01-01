// Em linguagem simples: confere se cada link, imagem e arquivo citado nas páginas existe, e se o sitemap.xml tem todas as
// páginas públicas (menos as marcadas com "noindex", como a proposta).
// Uso, na pasta do repositório:  node scripts/conferir/verificar_site.mjs
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';

const SITE = 'https://luandrte.github.io/vaar/';
const erros = [];
const paginas = ['index.html', ...readdirSync('.').filter((p) => existsSync(join(p, 'index.html'))).map((p) => `${p}/index.html`)];
const ler = (arquivo) => readFileSync(arquivo, 'utf8').replace(/<!--[\s\S]*?-->/g, '');
const arquivoDe = (alvo) => (existsSync(alvo) && statSync(alvo).isDirectory() ? join(alvo, 'index.html') : alvo);

for (const pagina of paginas) {
  for (const [, link] of ler(pagina).matchAll(/\b(?:href|src)="([^"]+)"/g)) {
    if (/^(mailto:|tel:|data:)/.test(link) || (/^https?:/.test(link) && !link.startsWith(SITE))) continue;
    const [caminho, ancora] = link.replace(SITE, '/vaar/').split('#');
    const limpo = caminho.split('?')[0];
    const alvo = arquivoDe(!limpo ? pagina : limpo.startsWith('/vaar/') ? limpo.slice('/vaar/'.length) || '.' : join(dirname(pagina), limpo));
    if (!existsSync(alvo)) erros.push(`${pagina}: o link "${link}" não leva a nada`);
    else if (ancora && alvo.endsWith('.html') && !ler(alvo).includes(`id="${ancora}"`)) erros.push(`${pagina}: não achei a parte "#${ancora}" em ${alvo}`);
  }
}

const noSitemap = [...readFileSync('sitemap.xml', 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]).sort();
const publicas = paginas.filter((p) => !/name="robots" content="noindex"/.test(ler(p))).map((p) => SITE + p.replace('index.html', '')).sort();
for (const p of publicas) if (!noSitemap.includes(p)) erros.push(`sitemap.xml: falta ${p}`);
for (const p of noSitemap) if (!publicas.includes(p)) erros.push(`sitemap.xml: sobra ${p}`);

for (const e of erros) console.log(`ERRO ${e}`);
console.log(erros.length ? `${erros.length} problema(s)` : `ok   ${paginas.length} páginas, links e sitemap certos`);
process.exit(erros.length ? 1 : 0);
