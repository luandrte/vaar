// Em linguagem simples: confere se a data do aviso e a da política mudaram junto com o texto.
// Compara cada página com a que está na main. Se o texto mudou e a data "Rascunho de DD/MM/AAAA" não ficou mais nova,
// dá erro. Mudança só no visual (HTML, menu, rodapé) não conta: só vale o texto que a pessoa lê dentro de <main>.
// Uso, na pasta do repositório:  node scripts/conferir/verificar_datas.mjs [base]     (base: o padrão é origin/main)
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const base = process.argv[2] || 'origin/main';
const PAGINAS = ['aviso/index.html', 'privacidade/index.html'];
// "Versão de" fica pronta para quando o texto deixar de ser rascunho
const DATA = /(?:Rascunho|Versão) de (\d{2})\/(\d{2})\/(\d{4})/g;

function ler(html, onde) {
  const main = /<main[\s\S]*<\/main>/.exec(html);
  if (!main) throw new Error(`${onde}: não achei o <main>`);
  const texto = main[0].replace(/<!--[\s\S]*?-->/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const datas = [...texto.matchAll(DATA)];
  if (datas.length !== 1) throw new Error(`${onde}: esperava uma data "Rascunho de DD/MM/AAAA" e achei ${datas.length}`);
  const [, dia, mes, ano] = datas[0];
  const iso = `${ano}-${mes}-${dia}`;
  const d = new Date(`${iso}T00:00:00Z`);
  if (isNaN(d) || d.toISOString().slice(0, 10) !== iso) throw new Error(`${onde}: a data ${dia}/${mes}/${ano} não existe`);
  return { data: iso, texto: texto.replace(DATA, '') };
}

let erros = 0;
for (const pagina of PAGINAS) {
  try {
    const antes = ler(execFileSync('git', ['show', `${base}:${pagina}`], { encoding: 'utf8' }), `${pagina} (${base})`);
    const agora = ler(readFileSync(pagina, 'utf8'), pagina);
    if (agora.data < antes.data) throw new Error(`${pagina}: a data voltou de ${antes.data} para ${agora.data}`);
    if (agora.texto !== antes.texto && agora.data === antes.data) {
      throw new Error(`${pagina}: o texto mudou, mas a data continua ${agora.data}. Troque a data para a de hoje` +
        (pagina.startsWith('aviso') ? ' e, no vaar-sistema, a versão do aceite no workflow 30 (rascunho-AAAA-MM-DD)' : ''));
    }
    console.log(`ok   ${pagina}: ${agora.texto === antes.texto ? 'o texto não mudou' : 'texto novo, com data nova'} (${agora.data})`);
    if (pagina.startsWith('aviso') && agora.data !== antes.data) {
      console.log(`     lembrete: o workflow 30 do vaar-sistema precisa gravar rascunho-${agora.data}`);
    }
  } catch (e) {
    erros++;
    console.log(`ERRO ${e.message}`);
  }
}
process.exit(erros ? 1 : 0);
