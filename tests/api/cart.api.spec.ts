import { test, expect } from '../../src/fixtures';
import { knownProducts } from '../../src/data/products';
import { CartErrorSchema } from '../../src/schemas/cart';

/**
 * Each test gets its own APIRequestContext (its own cookie jar), i.e. its own guest cart.
 */
test.describe('Storefront API: cart', () => {
  test('new session has an empty AUD cart', { tag: '@smoke' }, async ({ storefrontApi }) => {
    const cart = await storefrontApi.getCart();

    expect(cart.item_count).toBe(0);
    expect(cart.items).toHaveLength(0);
    expect(cart.total_price).toBe(0);
    expect(cart.currency).toBe('AUD');
  });

  test('add → read → clear cart lifecycle', { tag: '@regression' }, async ({ storefrontApi }) => {
    const product = await storefrontApi.getProduct(knownProducts.airpods.handle);
    const variant = product.variants[0];
    expect(variant, 'product has at least one variant').toBeDefined();
    const variantId = variant?.id ?? 0;

    const added = await storefrontApi.addToCart(variantId, 2);
    expect(added[0]).toMatchObject({ variant_id: variantId, quantity: 2 });

    const cart = await storefrontApi.getCart();
    expect(cart.item_count).toBe(2);
    expect(cart.total_price).toBe(product.price * 2);
    expect(cart.items[0]?.line_price).toBe(product.price * 2);

    const cleared = await storefrontApi.clearCart();
    expect(cleared.item_count).toBe(0);
  });

  test(
    'adding a non-existent variant returns 422',
    { tag: '@regression' },
    async ({ storefrontApi }) => {
      const response = await storefrontApi.addToCartResponse(1, 1);

      expect(response.status()).toBe(422);
      const error = CartErrorSchema.parse(await response.json());
      expect(error.description).toMatch(/cannot find variant/i);
    },
  );
});
