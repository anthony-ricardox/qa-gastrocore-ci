import { expect, type Locator, type Page } from '@playwright/test';

/** Tela de login do GastroCore Lab. */
export class LoginPage {
  readonly page: Page;
  readonly campoEmail: Locator;
  readonly campoSenha: Locator;
  readonly botaoEntrar: Locator;
  readonly menu: Locator;

  constructor(page: Page) {
    this.page = page;
    // Os rótulos dos campos não estão ligados a eles (sem for/id), por isso o placeholder e o tipo.
    this.campoEmail = page.getByPlaceholder('nome@empresa.com.br');
    this.campoSenha = page.locator('input[type="password"]');
    this.botaoEntrar = page.getByRole('button', { name: 'Entrar no Sistema', exact: true });
    this.menu = page.getByRole('navigation');
  }

  async abrir(): Promise<void> {
    await this.page.goto('/');
    await expect(this.botaoEntrar).toBeVisible();
  }

  async entrarComEmail(email: string, senha: string): Promise<void> {
    await this.campoEmail.fill(email);
    await this.campoSenha.fill(senha);
    await this.botaoEntrar.click();
  }

  /**
   * Entra pelo "Acesso Rápido 1-Clique" que o Lab mostra por ser ambiente de testes.
   * Assim nenhum e-mail ou senha precisa ficar no código ou nos secrets.
   */
  async entrarComo(nomeDoPerfil: string): Promise<void> {
    await this.abrir();
    await this.page.getByRole('button').filter({ hasText: nomeDoPerfil }).click();
    await expect(this.botaoEntrar).toBeHidden();
    await expect(this.menu).toBeVisible();
  }
}
