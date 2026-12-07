import { z } from 'zod';

/** Subset of Shopify's public `/products/{handle}.js` response that the tests rely on. */
export const VariantSchema = z.object({
  id: z.number().int().positive(),
  title: z.string(),
  sku: z.string().nullable(),
  price: z.number().int().nonnegative(), // cents
  available: z.boolean(),
});

export const ProductSchema = z.object({
  id: z.number().int().positive(),
  title: z.string().min(1),
  handle: z.string().min(1),
  vendor: z.string(),
  type: z.string(),
  price: z.number().int().nonnegative(), // cents
  available: z.boolean(),
  variants: z.array(VariantSchema).min(1),
  images: z.array(z.string()),
});

/**
 * Subset of `/products.json` (catalogue listing). Its products have a different shape from
 * `/products/{handle}.js` (prices are strings, for one), so only what is needed to pick an
 * in-stock product is read here; the product itself is then fetched by handle.
 */
export const ProductListSchema = z.object({
  products: z.array(
    z.object({
      handle: z.string().min(1),
      variants: z.array(z.object({ available: z.boolean() })),
    }),
  ),
});

export type Product = z.infer<typeof ProductSchema>;
export type Variant = z.infer<typeof VariantSchema>;
