import { test, expect } from '@playwright/test';
test('home renders and wardrobe navigation works', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /Good day/i })).toBeVisible();
  await page.getByRole('button', { name: /My Wardrobe/i }).click();
  await expect(page.getByRole('heading', { name: /My wardrobe/i })).toBeVisible();
});
