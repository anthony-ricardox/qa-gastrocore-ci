import { LoginPage } from './pages/login.page';
import { expect, test } from './support/fixtures';

test.describe('Terminal KDS (chão de fábrica)', () => {
  test('cozinheiro entra no KDS sem módulos do Backoffice e sem valores em R$', async ({ page }) => {
    const login = new LoginPage(page);
    await login.entrarComo('Chef Antônio Silva');

    await expect(page.getByRole('heading', { name: /KDS Cozinha$/ })).toBeVisible();
    await expect(login.menu.getByRole('button', { name: 'Fila KDS' })).toBeVisible();

    await expect(login.menu.getByRole('button', { name: /^Estoque & PVPS/ })).toHaveCount(0);
    await expect(login.menu.getByRole('button', { name: 'Cardápio & Compras' })).toHaveCount(0);
    await expect(page.locator('body')).not.toContainText('R$');
  });
});
