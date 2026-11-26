import IconButton from '@mui/material/IconButton'
import Paper from '@mui/material/Paper'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TablePagination from '@mui/material/TablePagination'
import TableRow from '@mui/material/TableRow'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import TuneRoundedIcon from '@mui/icons-material/TuneRounded'
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined'
import { EmptyState } from '../../../shared/components/empty-state'
import { StatusChip } from '../../../shared/components/status-chip'
import { formatCurrency } from '../../../shared/lib/formatters'
import type { Product } from '../schemas/product.schema'
import { getStockStatus } from '../services/warehouse.service'

type ProductsTableProps = {
  products: Product[]
  page: number
  rowsPerPage: number
  onPageChange: (page: number) => void
  onRowsPerPageChange: (rows: number) => void
  onView: (product: Product) => void
  onEdit: (product: Product) => void
  onAdjust: (product: Product) => void
  onDelete: (product: Product) => void
}

export function ProductsTable({
  products,
  page,
  rowsPerPage,
  onPageChange,
  onRowsPerPageChange,
  onView,
  onEdit,
  onAdjust,
  onDelete,
}: ProductsTableProps) {
  const visible = products.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)

  return (
    <Paper>
      <TableContainer>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>SKU</TableCell>
              <TableCell>Producto</TableCell>
              <TableCell>Categoría</TableCell>
              <TableCell>Ubicación</TableCell>
              <TableCell align="right">Stock</TableCell>
              <TableCell align="right">Mínimo</TableCell>
              <TableCell align="right">Precio</TableCell>
              <TableCell>Estado</TableCell>
              <TableCell align="right">Acciones</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {visible.map((product) => (
              <TableRow key={product.id} hover>
                <TableCell>{product.sku}</TableCell>
                <TableCell sx={{ minWidth: 250 }}>
                  <Typography variant="body2">{product.name}</Typography>
                  <Typography variant="caption" color="text.secondary">{product.brand} · {product.unit}</Typography>
                </TableCell>
                <TableCell>{product.category}</TableCell>
                <TableCell>{product.location}</TableCell>
                <TableCell align="right">{product.stock}</TableCell>
                <TableCell align="right">{product.minStock}</TableCell>
                <TableCell align="right">{formatCurrency(product.price)}</TableCell>
                <TableCell><StatusChip status={getStockStatus(product)} /></TableCell>
                <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                  <Tooltip title="Ver detalle"><IconButton size="small" onClick={() => onView(product)}><VisibilityOutlinedIcon fontSize="small" /></IconButton></Tooltip>
                  <Tooltip title="Editar"><IconButton size="small" onClick={() => onEdit(product)}><EditOutlinedIcon fontSize="small" /></IconButton></Tooltip>
                  <Tooltip title="Ajustar stock"><IconButton size="small" onClick={() => onAdjust(product)}><TuneRoundedIcon fontSize="small" /></IconButton></Tooltip>
                  <Tooltip title="Eliminar"><IconButton size="small" color="error" onClick={() => onDelete(product)}><DeleteOutlineRoundedIcon fontSize="small" /></IconButton></Tooltip>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {products.length === 0 ? <EmptyState /> : null}
      </TableContainer>
      <TablePagination
        component="div"
        count={products.length}
        page={page}
        rowsPerPage={rowsPerPage}
        onPageChange={(_, nextPage) => onPageChange(nextPage)}
        rowsPerPageOptions={[5, 10, 25]}
        onRowsPerPageChange={(event) => onRowsPerPageChange(Number(event.target.value))}
        labelRowsPerPage="Filas"
      />
    </Paper>
  )
}
