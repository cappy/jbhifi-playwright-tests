/**
 * Reference data for a live catalogue. Real products get discontinued or go out of stock:
 * if a test fails with 404 here, pick another in-stock item sold by JB Hi-Fi (not Marketplace)
 * and update the handle — the rest of the data is read from the API at runtime.
 *
 * Tests that only need "something in the cart" survive that on their own: they go through
 * `StorefrontClient.firstAvailableVariant()`, which substitutes an in-stock product and logs a
 * warning. Tests about this specific product (product page, product API) still need the update.
 */
export const knownProducts = {
  airpods: {
    handle: 'apple-airpods-5',
    title: 'Apple AirPods 5',
    vendor: 'APPLE',
  },
} as const;

export const searchTerms = {
  popular: 'airpods',
  withSuggestions: 'nintendo switch',
} as const;
