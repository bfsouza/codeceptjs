---
name: codeceptjs-ci
description: Integra e diagnostica testes CodeceptJS no Jenkins Windows, Docker Compose e GitHub Actions deste projeto. Use para configurar suítes, execução paralela, builds agendados ou publicação JUnit.
---

# Validar o fluxo de CI

Consulte `jenkins/Jenkinsfile`, `docker/compose.yaml`, `docker/stability.yaml`, `docker/Dockerfile`, `package.json` e o workflow em `.github/workflows/` conforme a alteração. O job Pipeline lê `jenkins/Jenkinsfile` da main. Confirme a revisão realmente carregada no log.

## Modos de execução

- Os scripts locais usam `npm` e `npx`. No Windows, se o PowerShell bloquear o shim, use o terminal configurado no projeto ou CMD. O job usa `bat`. A conta do serviço pode ter outro PATH e outro acesso ao Docker.
- Para uma suíte comum, confira SUITE e BROWSER, inclusive os padrões no primeiro build. Com ALL, construa a imagem uma vez e preserve um projeto Compose por navegador. O comando `npm run docker` executa a matriz local no Windows. Não use o sucesso local como prova de execução no Jenkins.
- Para estabilidade, confira o gatilho de horário, RUN_STABILITY, STABILITY_RUNS e a sobreposição de Compose. O agendamento usa dez rodadas nos três navegadores. Mudanças de gatilho precisam que o Jenkins carregue o Jenkinsfile atualizado.
- Verifique a versão de Playwright do lockfile contra a imagem. Ao criar arquivos fora de demo e tests, confira o contexto e as instruções COPY. Para inspecionar a configuração use `docker compose -f docker/compose.yaml -f docker/stability.yaml config`.

## Resultados

Diagnostique o primeiro comando que falhou antes de alterar o JUnit. Procure `output/jenkins.xml` no fluxo simples, `output/<browser>/jenkins.xml` no paralelo e `output/<browser>/stability-*/<rodada>/results.xml` nos builds de estabilidade. Preserve logs e relatórios antes do down. Confira falhas, ignorados e contagens por combinação de suíte e navegador. Um XML ausente precisa ficar visível.

Ao validar falhas, diferencie falha do cenário, erro de infraestrutura e erro de publicação. Relate quais comandos foram executados e quais verificações ficaram pendentes. Mantenha o escopo do pedido ao publicar alterações, disparar jobs ou alterar o serviço.
