import Box from '@mui/material/Box'
import LinearProgress from '@mui/material/LinearProgress'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import type { DashboardSummary } from '../services/dashboard.service'

export function LowStockPanel({ products }: { products: DashboardSummary['lowStockProducts'] }) {
  return (
    <Paper sx={{ p: 2.2, height: '100%' }}>
      <Typography variant="h6" sx={{ mb: 2 }}>Productos bajo stock</Typography>
      <Box sx={{ display: 'grid', gap: 1.7 }}>
        {products.length === 0 ? (
          <Typography variant="body2" color="text.secondary">No hay alertas de reposición.</Typography>
        ) : products.map((product) => {
          const percent = product.minStock === 0 ? 100 : Math.min(100, (product.stock / product.minStock) * 100)
          return (
            <Box key={product.id}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, mb: 0.55 }}>
                <Box sx={{ minWidth: 0 }}>
                  <Typography variant="body2" noWrap>{product.name}</Typography>
                  <Typography variant="caption" color="text.secondary">{product.sku}</Typography>
                </Box>
                <Typography variant="body2" color={product.stock === 0 ? 'error.main' : 'warning.main'}>
                  {product.stock}/{product.minStock}
                </Typography>
              </Box>
              <LinearProgress variant="determinate" value={percent} color={product.stock === 0 ? 'error' : 'warning'} sx={{ height: 6, borderRadius: 3 }} />
            </Box>
          )
        })}
      </Box>
    </Paper>
  )
}
