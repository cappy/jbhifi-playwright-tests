import { test, expect } from '../../src/fixtures';

test.describe('Home page', () => {
  test('loads with header, search and main navigation', { tag: '@smoke' }, async ({ homePage }) => {
    await homePage.open();

    await expect(homePage.page).toHaveTitle(/JB Hi-Fi/);
    await expect(homePage.header.logo).toBeVisible();
    await expect(homePage.header.searchInput).toBeVisible();
    await expect(homePage.header.cartToggle).toBeVisible();
    for (const item of ['Products', 'Brands', 'Deals & Catalogues']) {
      await expect(homePage.header.navButton(item)).toBeVisible();
    }
  });

  test(
    'a new visitor starts with an empty cart',
    { tag: '@smoke' },
    async ({ homePage, storefront }) => {
      await homePage.open();

      expect(await homePage.header.cartCount()).toBe(0);
      expect((await storefront.getCart()).item_count).toBe(0);
    },
  );
});
