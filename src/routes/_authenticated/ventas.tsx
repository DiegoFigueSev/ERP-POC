import { createFileRoute } from '@tanstack/react-router'
import { SalesPage } from '../../features/sales/pages/sales-page'

export const Route = createFileRoute('/_authenticated/ventas')({
  component: SalesPage,
})
