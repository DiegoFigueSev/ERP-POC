import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Typography from '@mui/material/Typography'
import { StatusChip } from '../../../shared/components/status-chip'
import { formatDateTime } from '../../../shared/lib/formatters'
import type { InventoryMovement } from '../schemas/product.schema'

export function InventoryMovementsTable({ movements }: { movements: InventoryMovement[] }) {
  if (movements.length === 0) {
    return <Typography variant="body2" color="text.secondary">No hay movimientos registrados.</Typography>
  }

  return (
    <Table size="small">
      <TableHead>
        <TableRow>
          <TableCell>Fecha</TableCell>
          <TableCell>Tipo</TableCell>
          <TableCell align="right">Cantidad</TableCell>
          <TableCell>Motivo</TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {movements.slice(0, 8).map((movement) => (
          <TableRow key={movement.id}>
            <TableCell>{formatDateTime(movement.createdAt)}</TableCell>
            <TableCell><StatusChip status={movement.type} /></TableCell>
            <TableCell align="right">{movement.quantity}</TableCell>
            <TableCell>
              <Typography variant="body2">{movement.reason}</Typography>
              <Typography variant="caption" color="text.secondary">{movement.reference}</Typography>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
