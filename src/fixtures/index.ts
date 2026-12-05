import { test as base, expect } from '@playwright/test';
import { StorefrontClient } from '../api/StorefrontClient';
import { CartPage } from '../pages/CartPage';
import { HomePage } from '../pages/HomePage';
import { ProductPage } from '../pages/ProductPage';
import { SearchResultsPage } from '../pages/SearchResultsPage';
import { blockThirdPartyScripts } from '../utils/network';

type Options = {
  /** Block analytics/ads/session-replay hosts. Override with BLOCK_THIRD_PARTY=false. */
  blockThirdParty: boolean;
};

type Fixtures = {
  homePage: HomePage;
  searchPage: SearchResultsPage;
  productPage: ProductPage;
  cartPage: CartPage;
  /** API client sharing cookies with the current browser context (same cart as the UI). */
  storefront: StorefrontClient;
  /** Standalone API client, no browser launched — for pure API tests. */
  storefrontApi: StorefrontClient;
};

export const test = base.extend<Options & Fixtures>({
  blockThirdParty: [process.env.BLOCK_THIRD_PARTY !== 'false', { option: true }],

  // Overriding the built-in `context` fixture: every test gets a fresh context
  // (empty guest cart, no cookies), optionally with third-party traffic blocked.
  context: async ({ context, blockThirdParty }, use) => {
    if (blockThirdParty) {
      await blockThirdPartyScripts(context);
    }
    await use(context);
  },

  homePage: async ({ page }, use) => {
    await use(new HomePage(page));
  },
  searchPage: async ({ page }, use) => {
    await use(new SearchResultsPage(page));
  },
  productPage: async ({ page }, use) => {
    await use(new ProductPage(page));
  },
  cartPage: async ({ page }, use) => {
    await use(new CartPage(page));
  },
  storefront: async ({ page }, use) => {
    await use(new StorefrontClient(page.request));
  },
  storefrontApi: async ({ request }, use) => {
    await use(new StorefrontClient(request));
  },
});

export { expect };
