import { z } from 'zod';

export const CartItemSchema = z.object({
  id: z.number().int(),
  variant_id: z.number().int(),
  title: z.string(),
  quantity: z.number().int().positive(),
  price: z.number().int().nonnegative(), // cents
  line_price: z.number().int().nonnegative(), // cents
});

export const CartSchema = z.object({
  token: z.string(),
  item_count: z.number().int().nonnegative(),
  total_price: z.number().int().nonnegative(), // cents
  currency: z.string().length(3),
  items: z.array(CartItemSchema),
});

/** `POST /cart/add.js` with `{ items: [...] }` returns only the added lines. */
export const CartAddResponseSchema = z.object({
  items: z.array(CartItemSchema).min(1),
});

/** Shopify Ajax API error body, e.g. 422 "Cannot find variant". */
export const CartErrorSchema = z.object({
  status: z.number().int(),
  message: z.string(),
  description: z.string(),
});

export type Cart = z.infer<typeof CartSchema>;
export type CartItem = z.infer<typeof CartItemSchema>;
