import type { Locator, Page } from '@playwright/test';

/** Global site header: logo, quick search, cart badge, main navigation. */
export class Header {
  readonly logo: Locator;
  readonly searchInput: Locator;
  readonly cartToggle: Locator;
  readonly mainNavigation: Locator;
  readonly quickSearchSuggestionsHeading: Locator;
  readonly quickSearchViewAllButton: Locator;

  constructor(private readonly page: Page) {
    this.logo = page.getByTestId('header-jb-logo');
    this.searchInput = page.getByPlaceholder('Search products, brands, and more');
    this.cartToggle = page.getByTestId('minicart-toggle');
    this.mainNavigation = page.getByTestId('navigation-menu');
    this.quickSearchSuggestionsHeading = page.getByRole('heading', { name: 'Suggestions' });
    this.quickSearchViewAllButton = page.getByRole('button', { name: 'View all results' });
  }

  navButton(name: string): Locator {
    return this.page.getByTestId('navigation-menu-button').filter({ hasText: name });
  }

  /** Suggestion links in the quick-search dropdown, e.g. "nintendo switch games". */
  quickSearchSuggestion(text: string): Locator {
    return this.page.getByRole('link', { name: text, exact: true });
  }

  /** Types into quick search without submitting (opens the suggestions dropdown). */
  async typeSearch(term: string): Promise<void> {
    await this.searchInput.click();
    await this.searchInput.pressSequentially(term, { delay: 30 });
  }

  /** Full search: type + Enter → /search?query=... */
  async search(term: string): Promise<void> {
    await this.searchInput.fill(term);
    await this.searchInput.press('Enter');
  }

  /** Number shown on the cart badge; 0 when there is no badge. */
  async cartCount(): Promise<number> {
    const text = await this.cartToggle.innerText();
    const match = /(\d+)/.exec(text);
    return match?.[1] ? Number(match[1]) : 0;
  }
}
