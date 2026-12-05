import { test, expect } from '../../src/fixtures';
import { knownProducts } from '../../src/data/products';
import { centsToDollars } from '../../src/utils/price';

const product = knownProducts.airpods;

test.describe('Product page', () => {
  test(
    'shows title, breadcrumbs and an enabled "Add to cart"',
    { tag: '@smoke' },
    async ({ productPage }) => {
      await productPage.open(product.handle);

      await expect(productPage.title).toHaveText(product.title);
      await expect(productPage.breadcrumbs.first()).toHaveText('Home');
      await expect(productPage.breadcrumbs.last()).toHaveText(product.title);
      await expect(productPage.addToCartButton).toBeEnabled();
    },
  );

  test(
    'UI price matches the storefront API price',
    { tag: '@regression' },
    async ({ productPage, storefront }) => {
      const apiProduct = await storefront.getProduct(product.handle);

      await productPage.open(product.handle);

      await expect(productPage.price).toBeVisible();
      // Price tickets show whole dollars; the API returns cents.
      expect(await productPage.getPrice()).toBe(Math.floor(centsToDollars(apiProduct.price)));
    },
  );
});
