---
name: codeceptjs-stability
description: Diagnostica flakiness, timeouts e falhas intermitentes de cenários CodeceptJS com Playwright. Use para comparar rodadas, investigar traces e corrigir sincronização ou contaminação de estado.
---

# Investigar uma falha intermitente

Comece pelo primeiro erro da execução. Identifique revisão, navegador, cenário, entrada e ambiente. Consulte `tests/stability.js`, `tests/progress.js` e a configuração do helper. Preserve os artefatos existentes antes de repetir casos que escrevam no mesmo diretório.

## Reproduzir e medir

- Para um caso específico, use `npm test -- --grep "trecho do título"`. Para a suíte repetida, use `npm run stability -- 3`. O argumento é o número de rodadas completas. A opção shuffle varia a ordem dos arquivos.
- Em `output/stability-*/summary.json`, examine `browser`, `failed`, `mixed` e `scenarios[].states`. Para Docker, procure sob o diretório do navegador. Compare a mesma revisão e as mesmas entradas. Um resultado alternando passed e failed é candidato a flakiness. Falhas constantes precisam de reprodução e triagem. Estados missing ou skipped exigem conferir a coleta.
- Cruze a rodada com `result.json`, `results.xml`, screenshots e trace. Para investigar localmente no PowerShell, use `$env:TRACE = '1'` na sessão de diagnóstico. Abra o ZIP real com `npx playwright show-trace caminho-do-zip`. Trate valores pessoais e tokens como dados sensíveis.

## Corrigir a causa

Com `restart: 'context'`, o navegador pode ser reutilizado e o contexto é renovado. Investigue arquivos, dados externos ou variáveis mutáveis que sobrevivam ao cenário. Confira o estado que realmente indica conclusão da ação. O auto-wait de clique não aguarda o resultado de uma requisição. Na versão instalada, `I.see` não repete a comparação de texto como uma asserção web do Playwright Test. Para mensagens assíncronas use `I.waitForText` com o elemento do mapa. Para um conjunto de valores exatos, consulte `tests/pages/review.js`.

Evite pausas fixas e retries que ocultem falhas. Repita o mesmo experimento após a correção. Informe falhas por rodada e por cenário, tamanho da amostra e incerteza restante. Uma amostra sem erros não garante estabilidade futura.
