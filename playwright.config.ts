import { defineConfig, devices } from '@playwright/test';

/** Ambiente testado. Na CI pode vir da variável BASE_URL; sem ela, usa o GastroCore Lab. */
const BASE_URL = process.env.BASE_URL || 'https://lab.gastrocore.cesic.com.br';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  // Na CI, um test.only esquecido faz a execução falhar em vez de rodar só um teste.
  forbidOnly: !!process.env.CI,
  // Na CI, repete até 2 vezes antes de dar falha (o Lab é remoto e compartilhado).
  retries: process.env.CI ? 2 : 0,
  // Na CI, só 2 testes ao mesmo tempo, para não sobrecarregar o Lab.
  workers: process.env.CI ? 2 : undefined,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  // Na CI, cada navegador gera um relatório "blob", e o workflow junta os três num HTML só.
  reporter: process.env.CI
    ? [['list'], ['github'], ['blob']]
    : [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: BASE_URL,
    locale: 'pt-BR',
    timezoneId: 'America/Sao_Paulo',
    // Evidências quando algo dá errado
    screenshot: 'only-on-failure',
    trace: 'on-first-retry',
    // O Lab tem service worker. Bloqueado, todas as requisições passam pelo controle do teste.
    serviceWorkers: 'block',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],
});
