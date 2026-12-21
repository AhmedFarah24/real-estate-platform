import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('Accessibility & Keyboard Compliance Gate', () => {

  test('Zero WCAG 2.1 AA violations', async ({ page }) => {
    await page.goto('http://localhost');

    await expect(page.locator('article').first()).toBeVisible();

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();

    expect(results.violations).toEqual([]);
  });

  test('Keyboard navigation across filters, cards and sponsor', async ({ page }) => {
    await page.goto('http://localhost');

    await expect(page.locator('article').first()).toBeVisible();

    await page.keyboard.press('Tab');
    await expect(page.locator('#price')).toBeFocused();

    await page.keyboard.press('Tab');
    await expect(page.locator('#type')).toBeFocused();

    await page.keyboard.press('Tab');
    await expect(page.locator('#bedrooms')).toBeFocused();

    await page.keyboard.press('Tab');
    await expect(page.getByRole('button', {
      name: /search properties/i
    })).toBeFocused();

    const cards = page.locator('article');

    for (let i = 0; i < await cards.count(); i++) {
      await page.keyboard.press('Tab');
      await expect(cards.nth(i).locator('button').first()).toBeFocused();

      await page.keyboard.press('Tab');
      await expect(cards.nth(i).locator('summary')).toBeFocused();
    }

    await page.keyboard.press('Tab');
    await expect(page.locator('aside a')).toBeFocused();
  });
});
