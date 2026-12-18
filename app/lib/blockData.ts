/** Reads a dropdown value that may arrive as a string or `[{ value }]`. */
export function dropdownValue(raw: unknown, fallback: string): string {
  const first = Array.isArray(raw) ? raw[0] : raw;
  const value =
    typeof first === 'string' ? first : (first as { value?: string } | undefined)?.value;
  return value || fallback;
}

/** Collection items arrive keyed `items.title` or `title`; return the field either way. */
export function itemField<T = string>(
  item: Record<string, unknown>,
  collection: string,
  field: string
): T | undefined {
  return (item[`${collection}.${field}`] ?? item[field]) as T | undefined;
}

/** A valid CSS colour only, so merchant input can't inject anything into a style attribute. */
export function safeColor(value: unknown, fallback?: string): string | undefined {
  return typeof value === 'string' && /^(#[0-9a-f]{3,8}|[a-z]+|rgba?\([\d\s.,%]+\))$/i.test(value.trim())
    ? value.trim()
    : fallback;
}
