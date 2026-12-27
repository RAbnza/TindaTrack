import { expect, it } from 'vitest'
import { drawingFor } from '../components/store/product-drawing'

it.each([
  [null, 'Chips (Sample Product)', 'chips'],
  ['Beverages', 'Coke 1.5L', 'cola'],
  ['Canned Goods', 'Corned beef 150g', 'delata'],
  ['Canned Goods', 'Sardines 155g', 'sardinas'],
  // The name says more than the category.
  ['Canned goods', 'Gatas 370ml', 'gatas'],
  ['Beverages', 'Kape 3-in-1', 'kape'],
  ['Beverages', 'Mineral water 500ml', 'tubig'],
  ['Mga inumin', 'Buko juice', 'juice'],
  ['Dry Goods', 'Bigas 1kg', 'bigas'],
  ['Household', 'Candle, pack of 6', 'kandila'],
  // What a thing is comes before what it tastes of.
  ['Snacks', 'Salt and vinegar chips', 'chips'],
  ['Snacks', 'Milk candy', 'candy'],
  ['Dry Goods', 'Egg noodles', 'pansit'],
  ['Condiments', 'Soy sauce 350ml', 'toyo'],
  ['Household', 'Powder soap 65g', 'panlaba'],
  ['Household', 'Laundry bar soap', 'sabon'],
  // An unknown name falls back to the category.
  ['Snacks', 'Oishi 60g', 'chips'],
  ['Canned Goods', 'Pork and beans', 'delata'],
  ['Noodles', 'Item 12', 'pansit'],
  // Words inside other words don't count.
  ['Other', 'Eggplant toy', 'kahon'],
  ['Other', 'Price tag', 'kahon'],
  [null, 'Item 12', 'kahon'],
  [undefined, 'Item 12', 'kahon'],
])('draws category %s, product %s, as %s', (category, name, drawing) => {
  expect(drawingFor({ category, name })).toBe(drawing)
})
