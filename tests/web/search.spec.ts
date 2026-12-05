import { test, expect } from '../../src/fixtures';
import { searchTerms } from '../../src/data/products';
import { SortOption } from '../../src/pages/SearchResultsPage';
import { isSortedAscending, isSortedDescending } from '../../src/utils/price';

test.describe('Search', () => {
  test(
    'search from the header shows relevant results',
    { tag: '@smoke' },
    async ({ homePage, searchPage }) => {
      const term = searchTerms.popular;
      await homePage.open();

      await homePage.header.search(term);

      await expect(searchPage.page).toHaveURL(new RegExp(`/search\\?query=${term}`));
      await searchPage.waitForResults();
      await expect(searchPage.resultsHeading).toContainText(`"${term}"`);
      expect(await searchPage.getResultsCount()).toBeGreaterThan(0);
      // Search is fuzzy/semantic, so only the top hit is asserted to match the term.
      await expect(searchPage.card(0).title).toContainText(new RegExp(term, 'i'));
    },
  );

  test(
    'quick search shows suggestions and "View all results"',
    { tag: '@regression' },
    async ({ homePage, searchPage }) => {
      const term = searchTerms.withSuggestions;
      await homePage.open();

      await homePage.header.typeSearch(term);

      await expect(homePage.header.quickSearchSuggestionsHeading).toBeVisible();
      await expect(homePage.header.quickSearchSuggestion(`${term} games`)).toBeVisible();

      await homePage.header.quickSearchViewAllButton.click();

      await expect(searchPage.page).toHaveURL(/\/search\?query=nintendo(%20|\+)switch/);
      await searchPage.waitForResults();
    },
  );

  test(
    'sorting by price low → high orders the results',
    { tag: '@regression' },
    async ({ searchPage }) => {
      await searchPage.open(searchTerms.popular);

      await searchPage.sortBy(SortOption.PriceLowToHigh);

      const prices = await searchPage.getPrices(12);
      expect(prices.length).toBeGreaterThan(1);
      expect(isSortedAscending(prices), `prices: ${prices.join(', ')}`).toBe(true);
    },
  );

  test(
    'sorting by price high → low orders the results',
    { tag: '@regression' },
    async ({ searchPage }) => {
      await searchPage.open(searchTerms.popular);

      await searchPage.sortBy(SortOption.PriceHighToLow);

      const prices = await searchPage.getPrices(12);
      expect(prices.length).toBeGreaterThan(1);
      expect(isSortedDescending(prices), `prices: ${prices.join(', ')}`).toBe(true);
    },
  );

  test(
    'brand filter narrows results to that brand',
    { tag: '@regression' },
    async ({ searchPage }) => {
      await searchPage.open(searchTerms.popular);
      const totalBefore = await searchPage.getResultsCount();

      await searchPage.applyFilter('Brand', 'APPLE');

      await expect(searchPage.page).toHaveURL(/Brand=APPLE/);
      await expect(searchPage.facetButton('Brand')).toHaveText('Brand (1)');
      expect(await searchPage.getResultsCount()).toBeLessThan(totalBefore);

      const titles = await searchPage.getTitles();
      expect(titles.length).toBeGreaterThan(0);
      for (const title of titles) {
        expect(title, 'every product should be an Apple product').toMatch(/^Apple\b/);
      }
    },
  );
});
