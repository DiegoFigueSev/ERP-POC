import Box from '@mui/material/Box'
import Divider from '@mui/material/Divider'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import { DetailDrawer } from '../../../shared/components/detail-drawer'
import { StatusChip } from '../../../shared/components/status-chip'
import { formatCurrency, formatDate, formatDateTime } from '../../../shared/lib/formatters'
import type { InventoryMovement, Product } from '../schemas/product.schema'
import { getStockStatus } from '../services/warehouse.service'
import { InventoryMovementsTable } from './inventory-movements-table'

function DetailItem({ label, value }: { label: string; value: string }) {
  return (
    <Box>
      <Typography variant="caption" color="text.secondary">{label}</Typography>
      <Typography variant="body2">{value || '—'}</Typography>
    </Box>
  )
}

type ProductDetailDrawerProps = {
  product: Product | null
  movements: InventoryMovement[]
  onClose: () => void
}

export function ProductDetailDrawer({ product, movements, onClose }: ProductDetailDrawerProps) {
  if (!product) return null

  return (
    <DetailDrawer open={Boolean(product)} onClose={onClose} title={product.name} subtitle={`${product.sku} · ${product.brand}`}>
      <Box sx={{ display: 'grid', gap: 2.2 }}>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <StatusChip status={getStockStatus(product)} />
          <StatusChip status={product.status} />
        </Box>
        <Typography variant="body2" color="text.secondary">{product.description}</Typography>
        <Paper variant="outlined" sx={{ p: 2, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
          <DetailItem label="Categoría" value={product.category} />
          <DetailItem label="Ubicación" value={product.location} />
          <DetailItem label="Stock actual" value={`${product.stock} ${product.unit}`} />
          <DetailItem label="Stock mínimo" value={`${product.minStock} ${product.unit}`} />
          <DetailItem label="Costo" value={formatCurrency(product.cost)} />
          <DetailItem label="Precio" value={formatCurrency(product.price)} />
          <DetailItem label="Lote" value={product.lotNumber} />
          <DetailItem label="Vencimiento" value={formatDate(product.expiresAt)} />
          <DetailItem label="Creado" value={formatDateTime(product.createdAt)} />
          <DetailItem label="Actualizado" value={formatDateTime(product.updatedAt)} />
        </Paper>
        <Divider />
        <Box>
          <Typography variant="h6" sx={{ mb: 1.5 }}>Movimientos del producto</Typography>
          <InventoryMovementsTable movements={movements} />
        </Box>
      </Box>
    </DetailDrawer>
  )
}
