import type { Product } from './types'

export const PRODUCTS: readonly Product[] = [
  { id: 'shipping-boxes', name: 'Shipping boxes', category: 'Packaging', startingStock: 420, reorderLevel: 150 },
  { id: 'packing-tape', name: 'Packing tape', category: 'Packaging', startingStock: 60, reorderLevel: 80 },
  { id: 'bubble-wrap', name: 'Bubble wrap rolls', category: 'Packaging', startingStock: 35, reorderLevel: 25 },
  { id: 'work-gloves', name: 'Work gloves', category: 'Safety', startingStock: 140, reorderLevel: 60 },
  { id: 'hard-hats', name: 'Hard hats', category: 'Safety', startingStock: 18, reorderLevel: 20 },
  { id: 'safety-vests', name: 'Safety vests', category: 'Safety', startingStock: 75, reorderLevel: 30 },
  { id: 'cordless-drills', name: 'Cordless drills', category: 'Tools', startingStock: 14, reorderLevel: 10 },
  { id: 'box-cutters', name: 'Box cutters', category: 'Tools', startingStock: 90, reorderLevel: 40 },
  { id: 'led-bulbs', name: 'LED bulbs', category: 'Electrical', startingStock: 200, reorderLevel: 75 },
  { id: 'extension-cords', name: 'Extension cords', category: 'Electrical', startingStock: 12, reorderLevel: 15 },
  { id: 'floor-cleaner', name: 'Floor cleaner', category: 'Cleaning', startingStock: 48, reorderLevel: 20 },
  { id: 'paper-towels', name: 'Paper towels', category: 'Cleaning', startingStock: 110, reorderLevel: 100 },
]

export function findProduct(id: unknown): Product | undefined {
  return PRODUCTS.find((product) => product.id === id)
}
