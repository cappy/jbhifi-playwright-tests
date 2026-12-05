import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class HomePage extends BasePage {
  readonly heroCarousel: Locator;

  constructor(page: Page) {
    super(page);
    this.heroCarousel = page.getByTestId('homepage-hero-banner-carousel');
  }

  async open(): Promise<void> {
    await this.page.goto('/');
  }
}
