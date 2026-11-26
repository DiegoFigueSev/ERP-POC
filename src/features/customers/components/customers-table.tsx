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
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined'
import { EmptyState } from '../../../shared/components/empty-state'
import { StatusChip } from '../../../shared/components/status-chip'
import { formatCurrency } from '../../../shared/lib/formatters'
import type { Customer } from '../schemas/customer.schema'

type CustomersTableProps = {
  customers: Customer[]
  page: number
  rowsPerPage: number
  onPageChange: (page: number) => void
  onRowsPerPageChange: (rows: number) => void
  onView: (customer: Customer) => void
  onEdit: (customer: Customer) => void
  onDelete: (customer: Customer) => void
}

export function CustomersTable({
  customers,
  page,
  rowsPerPage,
  onPageChange,
  onRowsPerPageChange,
  onView,
  onEdit,
  onDelete,
}: CustomersTableProps) {
  const visible = customers.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)

  return (
    <Paper>
      <TableContainer>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Código</TableCell>
              <TableCell>Razón social</TableCell>
              <TableCell>Contacto</TableCell>
              <TableCell>Segmento</TableCell>
              <TableCell>Ciudad</TableCell>
              <TableCell align="right">Crédito</TableCell>
              <TableCell>Estado</TableCell>
              <TableCell align="right">Acciones</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {visible.map((customer) => (
              <TableRow key={customer.id} hover>
                <TableCell>{customer.code}</TableCell>
                <TableCell sx={{ minWidth: 240 }}>
                  <Typography variant="body2">{customer.businessName}</Typography>
                  <Typography variant="caption" color="text.secondary">NIT/ID {customer.taxId}</Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2">{customer.contactName}</Typography>
                  <Typography variant="caption" color="text.secondary">{customer.phone}</Typography>
                </TableCell>
                <TableCell sx={{ textTransform: 'capitalize' }}>{customer.segment}</TableCell>
                <TableCell>{customer.city}</TableCell>
                <TableCell align="right">{formatCurrency(customer.creditLimit)}</TableCell>
                <TableCell><StatusChip status={customer.status} /></TableCell>
                <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                  <Tooltip title="Ver detalle"><IconButton size="small" onClick={() => onView(customer)}><VisibilityOutlinedIcon fontSize="small" /></IconButton></Tooltip>
                  <Tooltip title="Editar"><IconButton size="small" onClick={() => onEdit(customer)}><EditOutlinedIcon fontSize="small" /></IconButton></Tooltip>
                  <Tooltip title="Eliminar"><IconButton size="small" color="error" onClick={() => onDelete(customer)}><DeleteOutlineRoundedIcon fontSize="small" /></IconButton></Tooltip>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {customers.length === 0 ? <EmptyState /> : null}
      </TableContainer>
      <TablePagination
        component="div"
        count={customers.length}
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
