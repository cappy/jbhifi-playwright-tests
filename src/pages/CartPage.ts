import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { parsePrice } from '../utils/price';

export class CartPage extends BasePage {
  readonly lineItemTitles: Locator;
  readonly lineItemPrices: Locator;
  readonly quantitySelect: Locator;
  readonly removeButton: Locator;
  readonly subtotal: Locator;
  readonly checkoutButton: Locator;
  readonly emptyState: Locator;

  constructor(page: Page) {
    super(page);
    this.lineItemTitles = page.getByTestId('cart-product-title');
    this.lineItemPrices = page.getByTestId('cart-price');
    this.quantitySelect = page.getByTestId('quantity-select');
    this.removeButton = page.getByTestId('cart-remove');
    this.subtotal = page.getByTestId('cart-subtotal-price');
    this.checkoutButton = page.getByTestId('cart-checkout');
    this.emptyState = page.getByTestId('cart-empty');
  }

  async open(): Promise<void> {
    await this.page.goto('/cart');
  }

  async getSubtotal(): Promise<number> {
    return parsePrice(await this.subtotal.innerText());
  }

  async setQuantity(index: number, quantity: number): Promise<void> {
    await this.quantitySelect.nth(index).selectOption(String(quantity));
  }

  async removeItem(index: number): Promise<void> {
    await this.removeButton.nth(index).click();
  }
}
