import { expect, it } from 'vitest'
import { drawingFor } from '../components/store/product-drawing'

it.each([
  ['Beverages', 'Coke 1.5L', 'cola'],
  ['Canned Goods', 'Corned beef 150g', 'sardinas'],
  ['Canned goods', 'Gatas 370ml', 'sardinas'],
  ['Mga inumin', 'Buko juice', 'cola'],
  // Drinks that don't come in a bottle.
  ['Beverages', 'Kape 3-in-1', 'kape'],
  // A category that says little falls back to the name.
  ['Dry Goods', 'Bigas 1kg', 'bigas'],
  [undefined, 'Kape 3-in-1', 'kape'],
  // Nothing to go on.
  ['Dry Goods', 'Candle', 'kahon'],
  [null, 'Item 12', 'kahon'],
])('draws category %s, product %s, as %s', (category, name, drawing) => {
  expect(drawingFor({ category, name })).toBe(drawing)
})
