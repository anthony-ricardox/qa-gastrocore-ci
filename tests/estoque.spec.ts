import { LoginPage } from './pages/login.page';
import { expect, test } from './support/fixtures';

test.describe('Estoque & PVPS', () => {
  test.beforeEach(async ({ page }) => {
    await new LoginPage(page).entrarComo('Rafael Costa');
    await expect(page.getByRole('heading', { level: 1, name: 'Estoque & Lotes PVPS' })).toBeVisible();
  });

  test('a busca mostra só os insumos com o nome digitado', async ({ page }) => {
    const busca = page.getByPlaceholder('Buscar insumo, marca, lote...');
    const linhas = page.getByRole('table').locator('tbody').getByRole('row');
    const nomeDaPrimeiraLinha = linhas.first().locator('td').first().locator('strong');

    // Logo depois do login, o sistema mostra dados de exemplo e, segundos depois, troca pelos do
    // banco. O toPass repete o bloco até ele passar, então o teste não depende de qual lista
    // estava na tela no momento da leitura.
    await expect(async () => {
      await busca.clear();
      const nome = (await nomeDaPrimeiraLinha.innerText()).trim();
      await busca.fill(nome);
      await expect(linhas.filter({ hasText: nome }).first()).toBeVisible({ timeout: 1_000 });
      await expect(linhas.filter({ hasNotText: nome })).toHaveCount(0, { timeout: 1_000 });
    }).toPass({ timeout: 20_000 });
  });

  test('busca sem resultado mostra a mensagem de lista vazia', async ({ page }) => {
    await page.getByPlaceholder('Buscar insumo, marca, lote...').fill('zzz-insumo-que-nao-existe');

    await expect(page.getByText('Nenhum item encontrado para o filtro atual')).toBeVisible();
    await expect(page.getByRole('table')).toBeHidden();
  });
});
