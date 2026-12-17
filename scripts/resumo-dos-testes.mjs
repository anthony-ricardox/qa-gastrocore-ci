// Escreve o resumo dos testes na página da execução do GitHub Actions (Job Summary).
// Uso: node scripts/resumo-dos-testes.mjs resultado.json
import { appendFileSync, existsSync, readFileSync } from 'node:fs';

const arquivo = process.argv[2] ?? 'resultado.json';
const destino = process.env.GITHUB_STEP_SUMMARY;
const escrever = (texto) => (destino ? appendFileSync(destino, texto) : process.stdout.write(texto));

if (!existsSync(arquivo)) {
  escrever('## Testes E2E\n\nNenhum resultado encontrado: os testes não chegaram a rodar.\n');
  process.exit(0);
}

const relatorio = JSON.parse(readFileSync(arquivo, 'utf8'));
const { expected = 0, unexpected = 0, flaky = 0, skipped = 0, duration = 0 } = relatorio.stats;

// Junta todos os testes (as suítes podem ter suítes dentro).
const testes = [];
const percorrer = (suite, titulos) => {
  for (const spec of suite.specs ?? []) {
    for (const teste of spec.tests) {
      testes.push({ titulo: [...titulos, spec.title].join(' › '), navegador: teste.projectName, status: teste.status });
    }
  }
  for (const filha of suite.suites ?? []) percorrer(filha, [...titulos, filha.title]);
};
for (const suite of relatorio.suites ?? []) percorrer(suite, [suite.title]);

const navegadores = [...new Set(testes.map((t) => t.navegador))].sort();
const contar = (navegador, status) => testes.filter((t) => t.navegador === navegador && t.status === status).length;

let md = `## ${unexpected > 0 ? '❌' : '✅'} Testes E2E do GastroCore Lab\n\n`;
md += '| ✅ Passaram | ❌ Falharam | ⚠️ Instáveis | ⏭️ Pulados | ⏱️ Duração |\n|---|---|---|---|---|\n';
md += `| ${expected} | ${unexpected} | ${flaky} | ${skipped} | ${Math.round(duration / 1000)} s |\n\n`;

md += '### Por navegador\n\n| Navegador | ✅ | ❌ | ⚠️ |\n|---|---|---|---|\n';
for (const n of navegadores) md += `| ${n} | ${contar(n, 'expected')} | ${contar(n, 'unexpected')} | ${contar(n, 'flaky')} |\n`;

const problemas = testes.filter((t) => t.status === 'unexpected' || t.status === 'flaky');
if (problemas.length > 0) {
  md += '\n### Falhas e instáveis\n\n';
  for (const t of problemas) md += `- ${t.status === 'flaky' ? '⚠️' : '❌'} **${t.navegador}**: ${t.titulo}\n`;
  md += '\nScreenshots e traces estão no artifact **playwright-report**.\n';
}

escrever(md);
