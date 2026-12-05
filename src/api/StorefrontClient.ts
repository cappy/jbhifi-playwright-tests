import { expect, type APIRequestContext, type APIResponse } from '@playwright/test';
import { CartAddResponseSchema, CartSchema, type Cart, type CartItem } from '../schemas/cart';
import { ProductSchema, type Product } from '../schemas/product';

/** Shopify answers 429 when we call it too often: wait and try again a few times. */
const MAX_ATTEMPTS = 4;
const BASE_DELAY_MS = 2_000;
const MAX_DELAY_MS = 10_000;

/**
 * Thin typed wrapper over Shopify's public storefront Ajax API
 * (the same endpoints the site's own front end calls).
 *
 * When created from `page.request`, it shares cookies with the browser context,
 * so a cart prepared through the API is the cart the UI shows.
 */
export class StorefrontClient {
  constructor(private readonly request: APIRequestContext) {}

  /**
   * Sends the request, and on 429 waits (Retry-After if the server gives it,
   * otherwise 2s, 4s, 8s) before trying again. Any other status is returned as is.
   */
  private async send(call: () => Promise<APIResponse>): Promise<APIResponse> {
    for (let attempt = 1; ; attempt++) {
      const response = await call();
      if (response.status() !== 429 || attempt === MAX_ATTEMPTS) return response;

      const retryAfterSec = Number(response.headers()['retry-after']);
      const delayMs = retryAfterSec > 0 ? retryAfterSec * 1000 : BASE_DELAY_MS * 2 ** (attempt - 1);
      await new Promise((resolve) => setTimeout(resolve, Math.min(delayMs, MAX_DELAY_MS)));
    }
  }

  /** Raw call, for negative tests that assert on status codes. */
  getProductResponse(handle: string): Promise<APIResponse> {
    return this.send(() => this.request.get(`/products/${handle}.js`));
  }

  async getProduct(handle: string): Promise<Product> {
    const response = await this.getProductResponse(handle);
    await expect(response, `GET /products/${handle}.js`).toBeOK();
    return ProductSchema.parse(await response.json());
  }

  async getCart(): Promise<Cart> {
    const response = await this.send(() => this.request.get('/cart.js'));
    await expect(response, 'GET /cart.js').toBeOK();
    return CartSchema.parse(await response.json());
  }

  addToCartResponse(variantId: number, quantity = 1): Promise<APIResponse> {
    return this.send(() =>
      this.request.post('/cart/add.js', {
        data: { items: [{ id: variantId, quantity }] },
        headers: { accept: 'application/json' },
      }),
    );
  }

  async addToCart(variantId: number, quantity = 1): Promise<CartItem[]> {
    const response = await this.addToCartResponse(variantId, quantity);
    await expect(response, 'POST /cart/add.js').toBeOK();
    return CartAddResponseSchema.parse(await response.json()).items;
  }

  async clearCart(): Promise<Cart> {
    const response = await this.send(() =>
      this.request.post('/cart/clear.js', {
        headers: { accept: 'application/json' },
      }),
    );
    await expect(response, 'POST /cart/clear.js').toBeOK();
    return CartSchema.parse(await response.json());
  }
}
