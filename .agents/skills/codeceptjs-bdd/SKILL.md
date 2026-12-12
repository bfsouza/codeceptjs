---
name: codeceptjs-bdd
description: Cria e revisa testes de negócio em CodeceptJS com Gherkin, Step Definitions, Page Objects e cenários clássicos. Use para cobrir regras, limites, conversão, consentimento ou campanhas da suíte de workshops.
---

# Do requisito ao cenário

Trabalhe na raiz do projeto. Consulte `codecept.conf.js`, os scripts npm e o fluxo em `demo/`. Preserve os nomes de negócio em inglês usados na suíte. Se a regra estiver ambígua, explicite o que está assumindo. Use o requisito como fonte do resultado esperado, evitando reproduzir o cálculo da aplicação.

## Escolha a camada

- Para reservas, leia `tests/features/group.feature` e `tests/steps/group.js`. Reutilize frases e parâmetros existentes. Use `Scenario Outline` para a mesma regra com entradas diferentes e inclua o parâmetro distintivo no título. O relatório de estabilidade agrupa por feature e título.
- Para validações técnicas da campanha, consulte `tests/campaign_test.js` e `tests/pages/campaign.js`. O padrão clássico recebe os objetos por injeção. Mantenha o cenário enxuto, com o resultado esperado visível.
- Para uma nova tela, registre o Page Object em `include`. Registre arquivos de passos novos em `gherkin.steps`. Deixe os seletores no mapa `elements` da página. Os passos traduzem a linguagem de negócio em chamadas aos métodos.
- Preserve o isolamento. Cada cenário prepara sua própria sessão. Marque `@smoke` quando a falha bloquear o fluxo essencial.

## Exemplo de recuperação

O Background atual já abre a página. Estes passos reutilizam as definições existentes.

```gherkin
Scenario: Reduce an over-capacity request before review
  When I choose 3 seats for "Evening"
  And I request a review
  Then the booking is blocked with "Only 2 seats available."
  When I choose 2 seats for "Evening"
  And I request a review
  Then the review shows "Evening" for 2 seats with subtotal "$80.00", discount "$0.00" and total "$80.00"
```

Para analytics, verifique o evento completo, quantidade, atribuição e ausência de e-mail. Na demo, a publicação é síncrona em `window.dataLayer`. Se a implementação passar a enviar eventos assíncronos, aguarde o sinal de conclusão antes de provar ausência ou duplicação. Delimite a cobertura à camada observada.

Execute `npm run bdd` para features ou `npm test` para a suíte completa. Para mudanças de tags, confira `npm run smoke`. Verifique que o novo título aparece no resultado e que não há passos indefinidos ou cenários ignorados.
