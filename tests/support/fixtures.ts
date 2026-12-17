import { test as base, expect } from '@playwright/test';

const METODOS_DE_LEITURA = new Set(['GET', 'HEAD', 'OPTIONS']);

/**
 * Testes somente leitura.
 *
 * O Lab grava num banco de homologação compartilhado com todas as equipes. Para a CI não sujar esse
 * banco, toda gravação na API dele (POST, PATCH, PUT, DELETE) é respondida aqui com sucesso e não
 * sai do navegador. As leituras seguem normais. Vale para todos os testes (auto: true).
 */
export const test = base.extend<{ semGravarNoBanco: void }>({
  semGravarNoBanco: [
    async ({ context }, use) => {
      await context.route('**/rest/v1/**', async (route) => {
        const metodo = route.request().method();
        if (METODOS_DE_LEITURA.has(metodo)) {
          await route.fallback();
          return;
        }
        await route.fulfill({
          status: metodo === 'POST' ? 201 : 204,
          headers: { 'access-control-allow-origin': '*' },
        });
      });
      await use();
    },
    { auto: true },
  ],
});

export { expect };
