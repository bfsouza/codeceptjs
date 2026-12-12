---
name: codeceptjs-pom
description: Mapeia elementos HTML nos Page Objects do projeto CodeceptJS. Use para adicionar telas, corrigir seletores, revisar os prefixos de data-test-id e eliminar CSS duplicado nos testes.
---

# Mapeamento de telas

Leia o HTML em `demo/` e os objetos em `tests/pages/`. A campanha usa `campaign.js`. A reserva e a revisão compartilham `group.html` e têm objetos separados. Preserve os atributos HTML `id`, `for`, ARIA e os eventos existentes.

## Identificação

Use `data-test-id` no formato `prefixo-escopo-funcao`, em minúsculas e com hífens. Mantenha os nomes já usados. Cada identificador da demo está definido uma única vez no HTML e uma única vez no mapa da página responsável.

| Tipo | Prefixo |
| --- | --- |
| Botão | btn- |
| Campo de entrada | inp- |
| Checkbox | chk- |
| Select | sel- |
| Formulário | frm- |
| Seção | sec- |
| Link | lnk- |
| Texto | txt- |
| Aviso ou status | msg- |
| Valor do resumo | val- |

```js
const { inject } = require('codeceptjs')
const { I } = inject()
const elements = { confirmButton: '[data-test-id="btn-group-confirm"]' }

module.exports = {
  elements,
  confirm() {
    I.click(elements.confirmButton)
  }
}
```

Use chaves semânticas em camelCase. Em cenários e passos, chame ações ou verificações da página. Prefira os métodos de `I` que atendem à necessidade. Quando precisar da API do Playwright, use `page.locator(elements.reserveButton)`. O padrão de `getByTestId` é diferente do atributo adotado aqui. Mantenha as verificações de acessibilidade e de texto que fazem parte do requisito.

## Validação

Com as dependências do projeto instaladas, execute `node .agents/skills/codeceptjs-pom/scripts/check-selectors.cjs` na raiz. Se estiver usando uma instalação pessoal da skill, use o caminho absoluto do script. O verificador compara o HTML estático da demo com os seletores literais do projeto e indica inconsistências. Para novos tipos de componente ou elementos gerados dinamicamente, confirme o DOM no navegador e ajuste a regra quando necessário.

Execute o cenário afetado e, se os elementos forem compartilhados, `npm test`. A auditoria estática não verifica visibilidade nem comportamento.
