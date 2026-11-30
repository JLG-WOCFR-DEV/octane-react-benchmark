import { mkdir, writeFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
for (const size of [1000, 10000, 50000, 100000])
  test(`${size} lignes`, async ({ page }, info) => {
    await page.goto('/');
    await page.getByRole('combobox', { name: 'Taille du dataset' }).selectOption(String(size));
    const samples = [];
    for (let i = 0; i < 2; i++)
      await page.getByRole('textbox', { name: 'Rechercher' }).fill(i ? '' : 'Engineering');
    for (let i = 0; i < 7; i++) {
      const started = performance.now();
      await page.getByRole('textbox', { name: 'Rechercher' }).fill(i % 2 ? 'Support' : 'Engineering');
      await expect(page.locator('tbody tr').first()).toBeVisible();
      samples.push(performance.now() - started);
    }
    samples.sort((a, b) => a - b);
    const result = { framework: info.project.name, size, samples, median: samples[3] };
    await mkdir('reports/raw', { recursive: true });
    await writeFile(`reports/raw/${info.project.name}-${size}.json`, JSON.stringify(result, null, 2));
    expect(result.median).toBeLessThan(5000);
  });
