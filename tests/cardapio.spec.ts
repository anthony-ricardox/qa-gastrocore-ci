import { LoginPage } from './pages/login.page';
import { expect, test } from './support/fixtures';

test.describe('Cardápio & Compras', () => {
  test('nutricionista bloqueia a auditoria e a trava continua ligada após recarregar', async ({ page }) => {
    const login = new LoginPage(page);
    await login.entrarComo('Dra. Beatriz Moura');
    const itemDoMenu = login.menu.getByRole('button', { name: 'Cardápio & Compras', exact: true });
    const trava = page.getByRole('button', { name: /^Auditoria: (Liberada|Bloqueada)$/ });

    await itemDoMenu.click();
    await expect(trava).toHaveAttribute('aria-pressed', 'false');

    await trava.click();
    await expect(trava).toHaveAttribute('aria-pressed', 'true');
    await expect(trava).toHaveText('Auditoria: Bloqueada');

    await page.reload();
    await itemDoMenu.click();
    await expect(trava).toHaveAttribute('aria-pressed', 'true');
  });
});
