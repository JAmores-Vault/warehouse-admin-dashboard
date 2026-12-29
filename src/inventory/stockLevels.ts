import type { Product, Shipment } from '../data/types'

export interface StockLevel {
  product: Product
  onHand: number
  /** Ordered or in transit, so not in the warehouse yet. */
  incoming: number
  isLow: boolean
}

function sumQuantity(shipments: readonly Shipment[]): number {
  return shipments.reduce((total, { quantity }) => total + quantity, 0)
}

/** Works out current stock from the starting stock and the shipments. Nothing is stored. */
export function calculateStockLevels(
  products: readonly Product[],
  shipments: readonly Shipment[],
): StockLevel[] {
  return products.map((product) => {
    const own = shipments.filter(({ productId }) => productId === product.id)
    const received = own.filter(({ status }) => status === 'Received')
    const pending = own.filter(({ status }) => status !== 'Received')
    const onHand = product.startingStock + sumQuantity(received)
    return { product, onHand, incoming: sumQuantity(pending), isLow: onHand <= product.reorderLevel }
  })
}
