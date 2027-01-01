<!-- bloco-padroes v1 — início (cópia do documento Padrões da operação; não editar à mão) -->
Este repositório segue o documento **Padrões da operação** (Google Docs do dono), a fonte única das regras. Este bloco basta para trabalhar, mesmo sem acesso ao Drive.
**Em conflito entre este bloco e o conteúdo local abaixo, o bloco vence.**
- **Fluxograma primeiro:** toda feature nova **ou mudança de comportamento** passa pelo fluxograma antes do design. Depois: pesquisa → protótipo em HTML → código. O fluxograma é fluxo/dados/conexões/toques, não visual.
- **Git é a única via de escrita em produção;** conector é leitura/rascunho. O que está no ar sai do repositório, pela publicação no Merge.
- **Tudo por PR em português, com revisor independente; nunca push na `main`.** Quem decide o merge é o **orquestrador** (a conversa do Claude que coordena o trabalho), com a CI verde; PR que apaga dado em produção precisa do ok do dono antes. Esta sessão abre o PR e para; não mergeia. Não abre subagentes: a revisão é de outra sessão. Só a sessão que recebeu do orquestrador a ordem escrita de conferir e juntar um PR que não escreveu pode juntá-lo. Vários programadores podem rodar ao mesmo tempo: quando o pedido reservar números (SQL, DEC), use só os seus.
- **Alinhamento perfeito:** o PR escreve a doc no estado de **depois do merge** ("saiu", "concluída", nunca "aberto" sobre si mesmo); o último PR de um trabalho fecha tudo; Issues e índice são atualizados logo depois do merge.
- **O que vale para todos é ADR; o que é local é DEC; ADR vence DEC.** ADR mora no documento; DEC é a deste repositório, em `docs/decisoes.md`. A sessão que não abre o documento entrega no resultado o texto da ADR nova.
- **Banco:** mora no projeto de cada um no Dokploy, separado do banco interno do n8n quando houver n8n, sem porta pública nem Adminer. Mudança de banco só por plano aprovado: não migre nem adapte por conta própria.
- **Uma lista só:** tudo o que falta mora só no documento **Lista de tarefas** (Google Docs do dono); nenhum arquivo nem Issue guarda pendência, só detalhe e histórico. Só o orquestrador escreve nela. Esta sessão termina com "O que o dono faz à mão" (só o obrigatório, passo a passo), com o que ficou pendente e com o "Resumo para o orquestrador".
- **GitHub Actions econômico:** todo workflow de PR com `concurrency` e `cancel-in-progress` (a publicação e a cópia não cancelam), `timeout-minutes`, `paths` nos testes pesados, o leve antes do pesado, cache, só `ubuntu-latest` e rotina agendada no mínimo necessário. Numa pilha de PRs, o teste pesado roda só no topo.
- **Começo, meio e fim:** todo pedido diz quando está pronto; chegou lá, pare e responda. Achado miúdo (frase velha, contagem, comentário, teste pequeno) se corrige no próprio PR ou é descartado; só vai para as Pendências do PR o que importa: defeito de verdade, cliente, dinheiro, segurança, dado de terceiro, lei ou decisão do dono. No máximo 3 itens por pedido e teto duro de 1 hora: perto disso, abra o PR com o que está pronto, liste o que faltou e pare; uma rodada de revisor por PR e só os testes do que mudou; o cliente esperando vem antes da melhoria; abra o PR e pare, sem esperar a CI longa.
- **Recurso compartilhado: pare e pergunte.** Qualquer coisa que não seja só deste site (servidor, automações, banco, formulários que chamam o sistema) vale para mais de um projeto; confira no repositório do sistema (o `-sistema`) antes de mexer.
- **Público:** nada de senha, chave, endereço de servidor, nome, telefone, e-mail ou conversa de cliente em código, PR, Issue ou commit. Exemplo é inventado.
<!-- bloco-padroes v1 — fim -->

# CLAUDE.md — convenções do projeto VAAR (repositório `vaar`, público)

> **Em linguagem simples:** este arquivo é o "manual da casa" do repositório **público** do VAAR.
> Aqui fica **só o site público**. Qualquer pessoa na internet pode ver tudo o que está aqui.
> O dono do projeto, Luan, está começando na programação: tudo precisa ser explicado sem jargão.

## Regra número um: nada interno aqui

- **Nenhuma** senha, token, chave de API, endereço de servidor interno ou dado de usuário.
- **Nenhum** documento interno: decisões, questões, pesquisas, SQL, workflows do n8n, o firmware do botão e a
  configuração da câmera ficam no repositório **privado** `luandrte/vaar-sistema`.
- Na dúvida, o arquivo vai para o `vaar-sistema`.

## Regras de trabalho

1. Toda entrega é um **pull request (PR) em português**, pequeno e fácil de ler, seguindo o modelo
   em [`.github/pull_request_template.md`](.github/pull_request_template.md).
   A descrição começa com duas ou três linhas simples dizendo o que o PR faz e por que importa.
2. **Quem junta é o orquestrador** (DEC-062, no `vaar-sistema`), com **squash**, os testes verdes e o revisor de outra sessão sem
   bloqueio. Ninguém faz push na `main`. **PR que muda o texto que o público lê ou um preço só entra com o ok do dono antes.**
   Todo PR tem base na `main`, nunca em outra branch.
3. Mudança que toca os dois repositórios vira **um par de PRs**, com a ordem do Merge escrita nos dois.
4. Se uma sessão de trabalho reiniciar, confira o que já está no disco e nos PRs abertos antes de continuar.
5. **Nunca invente número.** Todo número no site (preço, prazo, estatística) precisa ter fonte ou ter
   sido decidido pelo dono.
6. Datas e dias da semana são gerados a partir da data, nunca escritos à mão.

## Organização do repositório
- Scripts, cada um na pasta do que faz: `scripts/montar/`, `conferir/`, `testes/`, `fotos/` e `dados/`. Todo `.mjs` de `scripts/testes/` é um teste; o que eles têm em comum vai em `scripts/testes/apoio/`. O nome do teste é `{página ou parte}_{o que confere}`, sem sigla nem código.
- O mapa é o `README.md`: arquivo ou pasta nova entra nele no mesmo PR.
- Arquivo montado nunca se edita à mão: mude a fonte e monte de novo.
- O endereço publicado nunca muda.
- O protótipo (`_pranchetas/`) sai do repositório no PR em que o código dele sai.
- Antes de abrir o PR: `node scripts/conferir/verificar_site.mjs` e `node scripts/conferir/seo.mjs`. Mudou de propósito o que o SEO guarda: grave a referência no mesmo PR e diga no resumo.

## Decisões e questões

- **O `docs/decisoes.md` de que o bloco fala é o do `vaar-sistema`.** Neste repositório, que é público, não se cria esse arquivo.
- As decisões (`DEC-NNN`) e as questões (`Q-NNN`) do projeto ficam **no `vaar-sistema`**
  (`docs/decisoes.md` e `docs/questoes-abertas.md`), mesmo quando o assunto é o site.
  Um PR aqui que aplica uma decisão faz par com o PR do `vaar-sistema` que a registra.
- Cada fase tem uma Issue de índice ("Fase N — índice") no `vaar-sistema`.

## Aviso de gravação e política de privacidade

- Mudou o texto de `/aviso/` ou de `/privacidade/`? A data "Rascunho de DD/MM/AAAA" **daquela página** muda no mesmo PR.
  O `scripts/conferir/verificar_datas.mjs` confere isso em todo PR e reprova se a data ficar igual.
- **A data do aviso e a versão do aceite no workflow 30 andam sempre juntas** (DEC-047): "Rascunho de 30/12/2026" no aviso é
  `rascunho-2026-12-30` no workflow 30 do `vaar-sistema`. Por isso, mudar o aviso é sempre um **par de PRs**, e o Merge deste
  repositório vem primeiro. O verificador não enxerga o `vaar-sistema`: esta parte se confere à mão.

## Diagramas

- Em **Mermaid**, dentro do Markdown, testados com `mmdc` antes do PR.

## Hospedagem

- **DEC-006** (no `vaar-sistema`): no GitHub Pages fica **só a página de apresentação**, sem login nem venda.
  Site do jogador, painel da quadra e área do administrador vão para o Dokploy na Fase 3.
  Detalhes em [`docs/hospedagem.md`](docs/hospedagem.md).
- **DEC-007**: este repositório fica **sem licença** por enquanto (ninguém tem permissão de copiar).

## Para quem escreve

- O dono é iniciante: **toda descrição de PR e todo LEIA-ME começam em linguagem simples**.
- Palavras técnicas ficam explicadas no glossário do `vaar-sistema` (`docs/glossario.md`).
