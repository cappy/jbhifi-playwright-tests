import type { Locator } from '@playwright/test';
import { parsePrice } from '../utils/price';

/** Product tile used on search/listing pages and in recommendation carousels. */
export class ProductCard {
  readonly title: Locator;
  readonly price: Locator;
  readonly link: Locator;

  constructor(readonly root: Locator) {
    this.title = root.getByTestId('product-card-title');
    this.price = root.getByTestId('ticket-price').first();
    this.link = root.getByTestId('product-card-content-link');
  }

  async getTitle(): Promise<string> {
    return (await this.title.innerText()).trim();
  }

  async getPrice(): Promise<number> {
    return parsePrice(await this.price.innerText());
  }
}
