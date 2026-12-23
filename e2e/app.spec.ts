import { test, expect } from '@playwright/test';

test('LEO Temple ERP loads dashboard and navigates key modules', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('Temple Operations Command Centre')).toBeVisible({ timeout: 20000 });
  await expect(page.getByText("Today's Pooja Bookings")).toBeVisible();
  await expect(page.getByText('Legendary One').first()).toBeVisible();

  await page.getByRole('link', { name: 'Temple Profiles' }).click();
  await expect(page.getByRole('heading', { name: 'Temple Profiles' })).toBeVisible();

  await page.getByRole('link', { name: 'Donations' }).first().click();
  await expect(page.getByRole('heading', { name: 'All Donations' })).toBeVisible();

  // Switch to Tamil language and verify sidebar updates
  await page.getByRole('button', { name: /தமிழ்/i }).click();
  await expect(page.getByText('முகப்புப் பலகை')).toBeVisible();
});
