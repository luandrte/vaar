# vaar

**VAAR — o VAR da sua quadra.** Repositório **público** com o site público do VAAR.

> **Em linguagem simples:** o VAAR grava as quadras esportivas sem parar. Depois de uma jogada bonita,
> alguém aperta um botão e recebe o clipe do lance pelo WhatsApp. Este repositório guarda
> **apenas o site que qualquer pessoa pode ver**. Tudo o que é interno fica num repositório privado.

## O que tem aqui

O site está em <https://luandrte.github.io/vaar/>. São páginas simples (HTML e CSS), sem programa para instalar.

| Onde | O que tem | Endereço |
| --- | --- | --- |
| [`index.html`](index.html) | Início, para quem administra arenas | `/vaar/` |
| [`jogar/`](jogar/index.html) | Como receber os lances (QR, data de nascimento, botão, VÍDEO, EXCLUIR) | `/vaar/jogar/` |
| [`aviso/`](aviso/index.html) | Aviso de gravação (**rascunho**, até a revisão jurídica) | `/vaar/aviso/` |
| [`privacidade/`](privacidade/index.html) | Política de privacidade (**rascunho**); é o endereço que vai na Meta | `/vaar/privacidade/` |
| [`exclusao/`](exclusao/index.html) | Como apagar os dados; é o outro endereço que vai na Meta | `/vaar/exclusao/` |
| [`proposta/`](proposta/index.html) | Proposta do piloto para quem administra arenas: uma folha A4, para imprimir ou salvar em PDF. **Sem link no menu** e fora dos buscadores, mas pública para quem tem o endereço | `/vaar/proposta/` |
| `assets/` | Cores, fontes e peças do sistema de design (cópia de `docs/design/sistema/` do `vaar-sistema`) e o `site.css` | — |
| [`scripts/conferir/verificar_site.mjs`](scripts/conferir/verificar_site.mjs) | Links, arquivos e sitemap; roda em todo PR | — |
| [`scripts/conferir/seo.mjs`](scripts/conferir/seo.mjs) | Título e descrição das páginas contra a referência de `scripts/dados/seo.json`; roda em todo PR | — |
| [`scripts/conferir/verificar_datas.mjs`](scripts/conferir/verificar_datas.mjs) | Reprova o PR que muda o texto do aviso ou da política sem mudar a data da página; roda em todo PR | — |
| [`scripts/conferir/verificar_design.mjs`](scripts/conferir/verificar_design.mjs) | O verificador de design; roda no PR que mexe nas páginas ou no `assets/` | — |
| [`sitemap.xml`](sitemap.xml) | A lista das páginas para os buscadores (sem a proposta) | `/vaar/sitemap.xml` |
| `.github/` | As conferências automáticas de todo PR (`verificar-site`, `verificar-datas` e `verificar-design`), o modelo de PR e o Dependabot, só para segurança | — |
| [`docs/palavras-proibidas.md`](docs/palavras-proibidas.md) | As palavras que o site não usa (cópia do `voz.md`) | — |
| [`docs/hospedagem.md`](docs/hospedagem.md) | Onde o site fica no ar (DEC-006) | — |
| [`CLAUDE.md`](CLAUDE.md) | As regras de como trabalhamos neste repositório | — |

**Cópias:** o `assets/tokens.css`, o `assets/componentes.css`, as fontes e a lista de palavras proibidas são cópias do
`vaar-sistema`. Quando o original mudar, a cópia muda no mesmo par de PRs.

**Vídeo de demonstração:** o lugar já está no `index.html` (procure "VÍDEO DE DEMONSTRAÇÃO"). Ponha o arquivo em
`assets/demo.mp4` e troque a frase "em breve" pela linha indicada.

## Como testar

```bash
node scripts/conferir/verificar_site.mjs
node scripts/conferir/seo.mjs
node scripts/conferir/verificar_datas.mjs
node scripts/conferir/verificar_design.mjs   # precisa do Playwright com o Chromium
```

Mudou de propósito o título ou a descrição de uma página? Rode `node scripts/conferir/seo.mjs --gravar` no mesmo PR.

## Como uma mudança entra, vai ao ar e volta

Toda mudança chega como um **pull request (PR)** em português. Um revisor de outra sessão confere, e o orquestrador faz o Merge com
os testes verdes. Ninguém grava direto na `main`. Com o Merge, o GitHub Pages publica sozinho em poucos minutos. Para desfazer, abre-se
um PR que reverte o anterior (botão **Revert** na página dele).

## Achou uma falha de segurança?

Veja o [`SECURITY.md`](SECURITY.md). Não abra uma Issue.
