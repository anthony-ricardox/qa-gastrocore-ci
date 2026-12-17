import { LoginPage } from './pages/login.page';
import { expect, test } from './support/fixtures';

test.describe('Login', () => {
  test('e-mail não cadastrado mostra erro e não entra no sistema', async ({ page }) => {
    const login = new LoginPage(page);
    await login.abrir();

    // Dados inventados de propósito: não são credenciais de ninguém.
    await login.entrarComEmail('qa.ci.inexistente@exemplo.com', 'senha-invalida');

    await expect(page.getByText('Usuário não encontrado. Verifique o e-mail ou crie uma nova conta.')).toBeVisible();
    await expect(login.botaoEntrar).toBeVisible();
    await expect(login.menu).toBeHidden();
  });

  test('estoquista entra e vê só os módulos do perfil dele', async ({ page }) => {
    const login = new LoginPage(page);
    await login.entrarComo('Rafael Costa');

    await expect(page.getByRole('heading', { level: 1, name: 'Estoque & Lotes PVPS' })).toBeVisible();
    // O primeiro item traz um contador no nome (ex.: "Estoque & PVPS 6").
    await expect(login.menu.getByRole('button')).toHaveText([/^Estoque & PVPS/, 'Auditoria de Perdas']);
  });
});
