import { test, expect } from '../../src/fixtures';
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
    test.beforeEach(async ({ storefront }) => {
      // Arrange through the API instead of clicking through search → PDP → add.
      const apiProduct = await storefront.getProduct(product.handle);
      const variant = apiProduct.variants[0];
      expect(variant, `${product.handle} has at least one variant`).toBeDefined();
      await storefront.addToCart(variant?.id ?? 0, 1);
    });

    test(
      'cart page shows the item and its subtotal',
      { tag: '@regression' },
      async ({ cartPage, storefront }) => {
        const cart = await storefront.getCart();

        await cartPage.open();

        await expect(cartPage.lineItemTitles).toHaveText([product.title]);
        await expect(cartPage.checkoutButton).toBeVisible();
        expect(await cartPage.getSubtotal()).toBe(centsToDollars(cart.total_price));
      },
    );

    test(
      'changing quantity recalculates the subtotal',
      { tag: '@regression' },
      async ({ cartPage, storefront }) => {
        const unitPrice = centsToDollars((await storefront.getProduct(product.handle)).price);
        await cartPage.open();

        await cartPage.setQuantity(0, 2);

        await expect(cartPage.subtotal).toHaveText(`$${(unitPrice * 2).toFixed(2)}`);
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
