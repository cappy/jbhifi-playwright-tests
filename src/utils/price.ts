/**
 * "$1,299" → 1299, "219" → 219, "$219.00" → 219.
 * The site renders cents separately (or not at all) on price tickets,
 * so ticket prices are compared as whole dollars.
 */
export function parsePrice(text: string): number {
  const cleaned = text.replace(/[^\d.]/g, '');
  const value = Number.parseFloat(cleaned);
  if (Number.isNaN(value)) {
    throw new Error(`Cannot parse price from "${text}"`);
  }
  return value;
}

/** Shopify returns prices in cents: 21900 → 219 */
export function centsToDollars(cents: number): number {
  return cents / 100;
}

export function isSortedAscending(values: readonly number[]): boolean {
  return values.every((value, i) => i === 0 || (values[i - 1] ?? value) <= value);
}

export function isSortedDescending(values: readonly number[]): boolean {
  return values.every((value, i) => i === 0 || (values[i - 1] ?? value) >= value);
}
