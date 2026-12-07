import { test, expect } from '../../src/fixtures';
import type { PurchasableItem } from '../../src/api/StorefrontClient';
import { knownProducts } from '../../src/data/products';
import { centsToDollars } from '../../src/utils/price';

/**
 * Cart tests run as a guest in a fresh browser context, so each test has its own empty cart.
 * Nothing goes past the cart page: no checkout, no orders.
 */
const product = knownProducts.airpods;

test.describe('Cart', () => {
  test(
    'adding a product from the product page updates the cart',
    { tag: '@smoke' },
    async ({ productPage, storefront }) => {
      await productPage.open(product.handle);

      await productPage.addToCart();

      await expect(productPage.addedToCartAlert).toBeVisible();
      await expect(productPage.addedProductTitle).toHaveText(product.title);
      await expect(productPage.header.cartToggle).toContainText('1');

      // Back-end check: the cart really contains the item, not just the UI badge.
      const cart = await storefront.getCart();
      expect(cart.item_count).toBe(1);
      expect(cart.items[0]?.title).toBe(product.title);
    },
  );

  test.describe('with an item prepared via API', () => {
    // What is actually in the cart: normally `product`, or an in-stock substitute if it is sold out.
    let item: PurchasableItem;

    test.beforeEach(async ({ storefront }) => {
      // Arrange through the API instead of clicking through search → PDP → add.
      item = await storefront.firstAvailableVariant(product.handle);
      await storefront.addToCart(item.variant.id, 1);
    });

    test(
      'cart page shows the item and its subtotal',
      { tag: '@regression' },
      async ({ cartPage, storefront }) => {
        const cart = await storefront.getCart();

        await cartPage.open();

        await expect(cartPage.lineItemTitles).toHaveText([item.product.title]);
        await expect(cartPage.checkoutButton).toBeVisible();
        expect(await cartPage.getSubtotal()).toBe(centsToDollars(cart.total_price));
      },
    );

    test(
      'changing quantity recalculates the subtotal',
      { tag: '@regression' },
      async ({ cartPage, storefront }) => {
        await cartPage.open();

        await cartPage.setQuantity(0, 2);

        // Compared as a number, not as text: the site renders "$1,099.98" with a thousands separator.
        await expect
          .poll(() => cartPage.getSubtotal())
          .toBe(centsToDollars(item.variant.price * 2));
        await expect(cartPage.header.cartToggle).toContainText('2');
        await expect.poll(async () => (await storefront.getCart()).item_count).toBe(2);
      },
    );

    test(
      'removing the only item shows the empty cart',
      { tag: '@regression' },
      async ({ cartPage, storefront }) => {
        await cartPage.open();

        await cartPage.removeItem(0);

        await expect(cartPage.emptyState).toBeVisible();
        await expect(cartPage.lineItemTitles).toHaveCount(0);
        await expect.poll(async () => (await storefront.getCart()).item_count).toBe(0);
      },
    );
  });
});
