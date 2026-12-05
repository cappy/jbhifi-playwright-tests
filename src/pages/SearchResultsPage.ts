import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { ProductCard } from '../components/ProductCard';

/** Values of the "Sort by" <select> (they also appear in the URL as ?sortBy=...). */
export const SortOption = {
  BestMatch: '',
  PriceLowToHigh: 'price_asc',
  PriceHighToLow: 'price_desc',
  Newest: 'published_at_desc',
  TitleAZ: 'title_asc',
  HighestRated: 'rating_desc',
} as const;
export type SortOption = (typeof SortOption)[keyof typeof SortOption];

/** Facet groups in the left-hand filter panel (Algolia InstantSearch refinement lists). */
export type Facet = 'Brand' | 'Category' | 'Price' | 'Sold by';

export class SearchResultsPage extends BasePage {
  /** e.g. `201 results for "airpods"` */
  readonly resultsHeading: Locator;
  readonly productCards: Locator;
  readonly sortSelect: Locator;

  constructor(page: Page) {
    super(page);
    this.resultsHeading = page.getByRole('heading', { level: 1 });
    this.productCards = page.getByTestId('product-card-content');
    // The select has no label/id, so it is identified by its unique option value.
    this.sortSelect = page.locator('select').filter({
      has: page.locator(`option[value="${SortOption.PriceLowToHigh}"]`),
    });
  }

  async open(query: string): Promise<void> {
    await this.page.goto(`/search?query=${encodeURIComponent(query)}`);
    await this.waitForResults();
  }

  async waitForResults(): Promise<void> {
    await expect(this.resultsHeading).toHaveText(/\d+ results? for/);
    await expect(this.productCards.first()).toBeVisible();
  }

  async getResultsCount(): Promise<number> {
    const text = await this.resultsHeading.innerText();
    const match = /([\d,]+) results?/.exec(text);
    if (!match?.[1]) throw new Error(`Unexpected results heading: "${text}"`);
    return Number(match[1].replace(/,/g, ''));
  }

  card(index: number): ProductCard {
    return new ProductCard(this.productCards.nth(index));
  }

  async getTitles(limit?: number): Promise<string[]> {
    const titles = await this.productCards.getByTestId('product-card-title').allInnerTexts();
    return titles.slice(0, limit).map((t) => t.trim());
  }

  async getPrices(limit?: number): Promise<number[]> {
    const cards = await this.productCards.all();
    const prices: number[] = [];
    for (const card of cards.slice(0, limit)) {
      prices.push(await new ProductCard(card).getPrice());
    }
    return prices;
  }

  async sortBy(option: SortOption): Promise<void> {
    await this.sortSelect.selectOption(option);
    if (option) {
      await expect(this.page).toHaveURL(new RegExp(`sortBy=${option}`));
    }
    await this.waitForResults();
  }

  facetButton(facet: Facet): Locator {
    // "Brand" or "Brand (1)" once a value is selected
    return this.page
      .locator('button.search-results-facet-button')
      .filter({ hasText: new RegExp(`^${facet}( \\(\\d+\\))?$`) });
  }

  facetValue(value: string): Locator {
    return this.page.locator('label.ais-RefinementList-label').filter({
      has: this.page.locator('.ais-RefinementList-labelText', {
        hasText: new RegExp(`^${value}$`),
      }),
    });
  }

  /** Expands the facet group if needed and ticks the value, e.g. Brand → APPLE. */
  async applyFilter(facet: Facet, value: string): Promise<void> {
    const option = this.facetValue(value);
    if (!(await option.isVisible())) {
      await this.facetButton(facet).click();
    }
    await option.click();
    await expect(option.locator('input[type="checkbox"]')).toBeChecked();
    await this.waitForResults();
  }
}
