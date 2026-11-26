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
import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined'
import CheckCircleOutlineRoundedIcon from '@mui/icons-material/CheckCircleOutlineRounded'
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined'
import { EmptyState } from '../../../shared/components/empty-state'
import { StatusChip } from '../../../shared/components/status-chip'
import { formatCurrency, formatDate } from '../../../shared/lib/formatters'
import type { SalesOrder } from '../schemas/sales-order.schema'

type SalesOrdersTableProps = {
  orders: SalesOrder[]
  page: number
  rowsPerPage: number
  onPageChange: (page: number) => void
  onRowsPerPageChange: (rows: number) => void
  onView: (order: SalesOrder) => void
  onEdit: (order: SalesOrder) => void
  onDelete: (order: SalesOrder) => void
  onConfirm: (order: SalesOrder) => void
  onCancel: (order: SalesOrder) => void
}

export function SalesOrdersTable({
  orders,
  page,
  rowsPerPage,
  onPageChange,
  onRowsPerPageChange,
  onView,
  onEdit,
  onDelete,
  onConfirm,
  onCancel,
}: SalesOrdersTableProps) {
  const visible = orders.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)

  return (
    <Paper>
      <TableContainer>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Pedido</TableCell>
              <TableCell>Cliente</TableCell>
              <TableCell>Emisión</TableCell>
              <TableCell align="right">Ítems</TableCell>
              <TableCell>Estado</TableCell>
              <TableCell>Pago</TableCell>
              <TableCell align="right">Total</TableCell>
              <TableCell align="right">Acciones</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {visible.map((order) => (
              <TableRow key={order.id} hover>
                <TableCell>{order.orderNumber}</TableCell>
                <TableCell sx={{ minWidth: 230 }}>
                  <Typography variant="body2">{order.customerName}</Typography>
                </TableCell>
                <TableCell>{formatDate(order.issueDate)}</TableCell>
                <TableCell align="right">{order.items.length}</TableCell>
                <TableCell><StatusChip status={order.status} /></TableCell>
                <TableCell><StatusChip status={order.paymentStatus} /></TableCell>
                <TableCell align="right">{formatCurrency(order.total)}</TableCell>
                <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                  <Tooltip title="Ver detalle"><IconButton size="small" onClick={() => onView(order)}><VisibilityOutlinedIcon fontSize="small" /></IconButton></Tooltip>
                  {order.status === 'borrador' ? <Tooltip title="Editar"><IconButton size="small" onClick={() => onEdit(order)}><EditOutlinedIcon fontSize="small" /></IconButton></Tooltip> : null}
                  {order.status === 'borrador' ? <Tooltip title="Confirmar pedido"><IconButton size="small" color="success" onClick={() => onConfirm(order)}><CheckCircleOutlineRoundedIcon fontSize="small" /></IconButton></Tooltip> : null}
                  {order.status !== 'entregada' && order.status !== 'anulada' ? <Tooltip title="Anular"><IconButton size="small" color="warning" onClick={() => onCancel(order)}><CancelOutlinedIcon fontSize="small" /></IconButton></Tooltip> : null}
                  {order.status === 'borrador' || order.status === 'anulada' ? <Tooltip title="Eliminar"><IconButton size="small" color="error" onClick={() => onDelete(order)}><DeleteOutlineRoundedIcon fontSize="small" /></IconButton></Tooltip> : null}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {orders.length === 0 ? <EmptyState /> : null}
      </TableContainer>
      <TablePagination
        component="div"
        count={orders.length}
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
