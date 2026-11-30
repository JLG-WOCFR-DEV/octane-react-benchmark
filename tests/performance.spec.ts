import { mkdir, writeFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
test('CDP mémoire et DOM', async ({ page, context }, info) => {
  await page.goto('/');
  await page.getByRole('combobox', { name: 'Taille du dataset' }).selectOption('100000');
  await page.getByRole('button', { name: 'Mode virtualisé' }).click();
  const session = await context.newCDPSession(page);
  await session.send('Performance.enable');
  const metrics = await session.send('Performance.getMetrics');
  const dom = await session.send('Memory.getDOMCounters');
  const result = {
    framework: info.project.name,
    dom,
    metrics: Object.fromEntries(metrics.metrics.map((m) => [m.name, m.value])),
  };
  await mkdir('reports/raw', { recursive: true });
  await writeFile(`reports/raw/${info.project.name}-performance.json`, JSON.stringify(result, null, 2));
  expect(dom.nodes).toBeLessThan(5000);
});
