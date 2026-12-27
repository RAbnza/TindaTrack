import type { GoodName } from './Goods'

/*
 * Categories are free text, so this looks for common words in English and
 * Filipino. The first match wins.
 */
const drawings: Array<[RegExp, GoodName]> = [
  [/coffee|kape|\btea\b|chocolate drink/, 'kape'],
  [/milk|gatas|dairy|baby/, 'gatas'],
  [/beverage|drink|soda|juice|water|inumin/, 'cola'],
  [/\bcan(s|ned)?\b|de lata|sardin|tuna/, 'sardinas'],
  [/noodle|pasta|pan[sc]it|instant/, 'pansit'],
  [/condiment|sauce|vinegar|\boil\b|seasoning|spice|suka|toyo/, 'suka'],
  [/soap|laundry|household|clean|detergent|sabon/, 'sabon'],
  [/personal|shampoo|hygiene|toiletr|beauty/, 'shampoo'],
  [/cand(y|ies)|sweet|snack|biscuit|chip|chichirya/, 'candy'],
  [/egg|itlog|fresh/, 'itlog'],
  [/rice|bigas|grain|staple/, 'bigas'],
]

export type Drawable = { name: string; category?: string | null }

/** Goes by category, then by name when the category says nothing useful. */
export function drawingFor({ name, category }: Drawable): GoodName {
  for (const text of [category, name]) {
    const words = text?.toLowerCase()
    const match = words && drawings.find(([pattern]) => pattern.test(words))
    // "Beverages" covers coffee and milk too, so let the name narrow it down.
    if (match?.[1] === 'cola' && text === category)
      return drawings.slice(0, 2).find(([p]) => p.test(name.toLowerCase()))?.[1] ?? 'cola'
    if (match) return match[1]
  }
  return 'kahon'
}
