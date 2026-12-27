import { Good } from './Goods'
import { drawingFor, type Drawable } from './product-drawing'

/** A small picture of the kind of thing a product is. */
export function ProductDrawing({ product }: { product: Drawable }) {
  return (
    <span className="product-drawing" aria-hidden="true">
      <Good name={drawingFor(product)} plain />
    </span>
  )
}
