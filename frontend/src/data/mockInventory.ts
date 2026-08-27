import type { InventoryItem } from '@/types'

const createdAt = '2026-01-15T09:00:00.000Z'

export const mockInventory: InventoryItem[] = [
  { id: 'inv-1', name: 'Basmati Rice 5kg', sku: 'GRC-RIC-5KG', categoryId: 'cat-inventory', unit: 'bag', currentStock: 42, reorderLevel: 20, createdAt },
  { id: 'inv-2', name: 'Sunflower Oil 1L', sku: 'GRC-OIL-1L', categoryId: 'cat-inventory', unit: 'bottle', currentStock: 8, reorderLevel: 15, createdAt },
  { id: 'inv-3', name: 'Toor Dal 1kg', sku: 'GRC-DAL-1KG', categoryId: 'cat-inventory', unit: 'packet', currentStock: 30, reorderLevel: 12, createdAt },
  { id: 'inv-4', name: 'Packaging Boxes (M)', sku: 'PKG-BOX-M', categoryId: 'cat-packaging', unit: 'piece', currentStock: 5, reorderLevel: 25, createdAt },
  { id: 'inv-5', name: 'Carry Bags (Large)', sku: 'PKG-BAG-L', categoryId: 'cat-packaging', unit: 'piece', currentStock: 120, reorderLevel: 50, createdAt },
  { id: 'inv-6', name: 'Tea Powder 250g', sku: 'GRC-TEA-250G', categoryId: 'cat-inventory', unit: 'packet', currentStock: 18, reorderLevel: 10, createdAt },
  { id: 'inv-7', name: 'Detergent Powder 1kg', sku: 'HHD-DET-1KG', categoryId: 'cat-inventory', unit: 'packet', currentStock: 0, reorderLevel: 10, createdAt },
  { id: 'inv-8', name: 'LED Bulbs 9W', sku: 'ELE-BLB-9W', categoryId: 'cat-electricity', unit: 'piece', currentStock: 14, reorderLevel: 8, createdAt },
  { id: 'inv-9', name: 'Printer Paper A4', sku: 'OFC-PPR-A4', categoryId: 'cat-office', unit: 'ream', currentStock: 22, reorderLevel: 6, createdAt },
]
