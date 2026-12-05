import { test, expect } from '../../src/fixtures';
import { knownProducts } from '../../src/data/products';

const product = knownProducts.airpods;

test.describe('Storefront API: products', () => {
  test(
    'GET /products/{handle}.js returns a valid product',
    { tag: '@smoke' },
    async ({ storefrontApi }) => {
      // getProduct() asserts 200 and validates the body against the zod schema
      const body = await storefrontApi.getProduct(product.handle);

      expect(body.handle).toBe(product.handle);
      expect(body.title).toBe(product.title);
      expect(body.vendor).toBe(product.vendor);
      expect(body.price).toBeGreaterThan(0);
      expect(body.variants[0]?.price).toBe(body.price);
    },
  );

  test('unknown handle returns 404', { tag: '@regression' }, async ({ storefrontApi }) => {
    const response = await storefrontApi.getProductResponse(`no-such-product-${Date.now()}`);

    expect(response.status()).toBe(404);
  });
});
