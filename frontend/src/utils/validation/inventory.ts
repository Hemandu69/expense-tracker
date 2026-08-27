import { z } from 'zod'

export const inventoryItemFormSchema = z.object({
  name: z.string().min(1, 'Item name is required').max(120, 'Keep it under 120 characters'),
  sku: z.string().min(1, 'SKU is required').max(40, 'Keep it under 40 characters'),
  categoryId: z.string().optional(),
  unit: z.string().min(1, 'Unit is required').max(20, 'Keep it under 20 characters'),
  currentStock: z.number({ message: 'Stock must be a number' }).min(0, 'Cannot be negative'),
  reorderLevel: z.number({ message: 'Reorder level must be a number' }).min(0, 'Cannot be negative'),
})

export type InventoryItemFormValues = z.infer<typeof inventoryItemFormSchema>
