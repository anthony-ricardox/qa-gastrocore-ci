# qa-gastrocore-ci

[![QA E2E](https://github.com/anthony-ricardox/qa-gastrocore-ci/actions/workflows/qa-e2e.yml/badge.svg)](https://github.com/anthony-ricardox/qa-gastrocore-ci/actions/workflows/qa-e2e.yml)

Testes E2E em Playwright do [GastroCore Lab](https://lab.gastrocore.cesic.com.br), executados numa esteira de CI no GitHub Actions.

## Estratégia da esteira

- **Quando roda:** a cada push e pull request na `main`, todo dia às 03:00 de Brasília (`schedule`) e sob demanda pelo **Run workflow**, escolhendo o navegador.
- **Onde:** Chromium, Firefox e WebKit em paralelo (matrix com `fail-fast: false`), então a falha de um navegador não esconde o resultado dos outros.
- **Boas práticas:** `forbidOnly` barra `test.only` esquecido, `retries: 2` absorve instabilidades do Lab remoto, `timeout-minutes` evita job travado e `concurrency` cancela execuções antigas da mesma branch.
- **Evidências:** screenshot e trace nas falhas, juntados num relatório HTML único (artifact `playwright-report`, 7 dias) e num resumo na página da execução.
- **Segurança:** testes somente leitura (as gravações no banco do Lab são interceptadas) e login pelo acesso rápido do ambiente de testes, sem nenhuma senha no código.

## Cenários

| Arquivo | Cenário |
|---|---|
| `login.spec.ts` | E-mail não cadastrado mostra erro e não entra |
| `login.spec.ts` | Estoquista vê só os módulos do perfil dele (RBAC) |
| `estoque.spec.ts` | A busca mostra só os insumos com o nome digitado |
| `estoque.spec.ts` | Busca sem resultado mostra a mensagem de lista vazia |
| `cardapio.spec.ts` | Nutricionista bloqueia a auditoria e a trava continua após recarregar |
| `kds.spec.ts` | Cozinheiro entra no KDS sem módulos do Backoffice e sem valores em R$ |

## Estrutura

```
.github/workflows/qa-e2e.yml   esteira de CI (matrix, relatório único e Job Summary)
scripts/resumo-dos-testes.mjs  resumo dos testes na página da execução
tests/pages/                   page objects
tests/support/fixtures.ts      bloqueio de gravações no banco do Lab
tests/*.spec.ts                cenários E2E
playwright.config.ts           configuração local e de CI
```

## Como rodar localmente

```bash
npm ci
npx playwright install
npx playwright test
npx playwright show-report
```

Para testar outro ambiente, defina a variável `BASE_URL` (padrão: `https://lab.gastrocore.cesic.com.br`).
