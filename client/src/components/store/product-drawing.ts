import type { GoodName } from './Goods'

/*
 * What a product is, going by words in its name. English, Filipino and a few
 * brands people type in place of the product. The first match wins, so what a
 * thing is comes before what it tastes of: "milk candy" is candy.
 */
const products: Array<[RegExp, GoodName]> = [
  [/\bchips?\b|ch?ich[ai]r+[iy]+a|tsitsirya|chicharr?on|crackling|popcorn|piattos|\bnova\b/, 'chips'],
  [/noodle|pasta\b|spaghetti|macaroni|pan[sc]it|canton|ramen|\bmami\b|bihon|sotanghon|lucky me/, 'pansit'],
  [/chocolate drink|choco drink|cocoa|\bmilo\b|ovaltine/, 'kape'],
  [/biscuit|bis[ck]wit|cracker|cookie|wafer|skyflakes|\bfita\b/, 'biskwit'],
  [/\bcand(y|ies)\b|\bkendi\b|lollipop|\bgum\b|choco|tsokolate|\bsweets?\b/, 'candy'],
  [/\bbread|tinapay|pan ?de ?sal|\bloaf bread|monay|ensaymada|\bbuns?\b/, 'tinapay'],

  [/tooth ?paste|tutpeyst|colgate|close ?up/, 'tutpeyst'],
  [/shampoo|conditioner|lotion|dish ?wash|alcohol|cologne/, 'shampoo'],
  [/\bbar soap|\bsoap bar/, 'sabon'],
  [/detergent|laundry|panlaba|soap powder|powder soap|fabric|fabcon|bleach|zonrox|\bsurf\b|\btide\b|\bariel\b/, 'panlaba'],
  [/\bsoap|sabon|safeguard/, 'sabon'],
  [/tissue|tisyu|napkin|diaper|\bcotton\b/, 'tisyu'],

  [/ketchup|catsup|ketsap|tomato sauce|banana sauce|hot sauce/, 'ketsap'],
  [/soy sauce|\btoyo\b|oyster sauce/, 'toyo'],
  [/vinegar|\bsuka\b|fish sauce|\bpatis\b/, 'suka'],
  [/\boil\b|mantika/, 'mantika'],
  [/sugar|asukal|\bsalt\b|\basin\b|flour|harina|seasoning|vetsin/, 'asukal'],

  [/sardin|\btuna\b|mackerel/, 'sardinas'],
  [/corned|\bcarne\b|luncheon|(meat|beef) ?loaf|\bspam\b|\bcan(s|ned)\b|de lata/, 'delata'],

  [/coffee|\bkape\b|nescafe|\btea\b/, 'kape'],
  [/juice|juice drink|\bzest/, 'juice'],
  [/\bwater\b|\btubig\b/, 'tubig'],
  [/\bmilk\b|\bgatas\b|bear brand/, 'gatas'],
  [/\bcola\b|\bcoke\b|pepsi|sprite|\bsoda\b|soft ?drink|\broyal\b|\bbeer\b/, 'cola'],

  [/\bbatter(y|ies)\b|baterya/, 'baterya'],
  [/candle|kandila/, 'kandila'],
  [/notebook|kuwaderno|\bpaper\b|\bpapel\b|pencil|lapis|ball ?pen/, 'kuwaderno'],
  [/onion|sibuyas|garlic|bawang/, 'sibuyas'],
  [/\beggs?\b|\bitlog\b/, 'itlog'],
  [/\brice\b|\bbigas\b|malagkit/, 'bigas'],
]

/** What a category mostly holds, for names that say nothing we know. */
const categories: Array<[RegExp, GoodName]> = [
  [/beverage|drink|inumin/, 'cola'],
  [/snack|merienda/, 'chips'],
  [/canned|\bcan\b/, 'delata'],
  [/baker/, 'tinapay'],
  [/dairy/, 'gatas'],
  [/condiment|sauce|spice/, 'suka'],
  [/household|clean/, 'panlaba'],
  [/personal|hygiene|toiletr|beauty/, 'shampoo'],
  [/fresh|vegetable|gulay/, 'sibuyas'],
  [/grain|staple/, 'bigas'],
  [/school|office/, 'kuwaderno'],
]

export type Drawable = { name: string; category?: string | null }

const find = (list: Array<[RegExp, GoodName]>, text?: string | null) =>
  text ? list.find(([words]) => words.test(text.toLowerCase()))?.[1] : undefined

/** Goes by name, then by category. A plain box when neither says anything. */
export function drawingFor({ name, category }: Drawable): GoodName {
  return (
    find(products, name) ??
    find(categories, category) ??
    find(products, category) ??
    find(categories, name) ??
    'kahon'
  )
}
