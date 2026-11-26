import { createFileRoute } from '@tanstack/react-router'
import { WarehousePage } from '../../features/warehouse/pages/warehouse-page'

export const Route = createFileRoute('/_authenticated/almacen')({
  component: WarehousePage,
})
