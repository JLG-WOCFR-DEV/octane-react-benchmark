import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
test('application complète', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByTestId('query-status')).toContainText('120 ms');
  await expect(page.locator('tbody tr')).toHaveCount(25);
  await page.getByRole('button', { name: 'Mode virtualisé' }).click();
  const viewport = page.getByTestId('virtual-viewport');
  await expect(viewport).toBeVisible();
  expect(await viewport.locator('[data-index]').count()).toBeLessThan(50);
  await page.getByRole('button', { name: 'Modifier le premier résultat' }).click();
  await page.getByRole('textbox', { name: 'Nom de l’employé' }).fill('Jérôme Benchmark');
  await page.getByRole('button', { name: 'Enregistrer' }).click();
  await expect(page.locator('main')).toContainText('Jérôme Benchmark');
  await page.getByRole('link', { name: 'Méthodologie' }).click();
  await expect(page).toHaveURL(/methodology/);
});
test('accessibilité', async ({ page }) => {
  await page.goto('/');
  const a = await new AxeBuilder({ page }).analyze();
  expect(a.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')).toEqual([]);
});
