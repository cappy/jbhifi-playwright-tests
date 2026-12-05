import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { parsePrice } from '../utils/price';

export class ProductPage extends BasePage {
  readonly title: Locator;
  /** The first ticket on the page is the main product price; later ones belong to carousels. */
  readonly price: Locator;
  readonly addToCartButton: Locator;
  readonly breadcrumbs: Locator;

  // "Item added to your cart!" slide-out
  readonly addedToCartAlert: Locator;
  readonly addedProductTitle: Locator;
  readonly reviewCartButton: Locator;
  readonly closeSlideoutButton: Locator;

  constructor(page: Page) {
    super(page);
    this.title = page.getByRole('heading', { level: 1 });
    this.price = page.getByTestId('ticket-price').first();
    this.addToCartButton = page.getByTestId('add-to-cart-button');
    this.breadcrumbs = page.getByTestId(/^breadcrumb-\d+$/);

    this.addedToCartAlert = page.getByTestId('slideout-added-to-cart-alert');
    this.addedProductTitle = page.getByTestId('slideout-product-title');
    this.reviewCartButton = page.getByTestId('slideout-review-button');
    this.closeSlideoutButton = page.getByTestId('attach-slideout-close-button');
  }

  async open(handle: string): Promise<void> {
    await this.page.goto(`/products/${handle}`);
  }

  async getPrice(): Promise<number> {
    return parsePrice(await this.price.innerText());
  }

  async addToCart(): Promise<void> {
    await this.addToCartButton.click();
  }
}
