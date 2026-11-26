import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import { useForm } from '@tanstack/react-form'
import { useState } from 'react'
import { firstZodError } from '../../../shared/lib/validation'
import type { Customer, CustomerFormValues } from '../schemas/customer.schema'
import { customerFormSchema, customerSegments, customerStatuses } from '../schemas/customer.schema'

type CustomerFormDialogProps = {
  open: boolean
  customer?: Customer | null
  submitting: boolean
  onClose: () => void
  onSubmit: (values: CustomerFormValues) => Promise<void>
}

function defaultValues(customer?: Customer | null): CustomerFormValues {
  if (customer) {
    return {
      code: customer.code,
      businessName: customer.businessName,
      taxId: customer.taxId,
      contactName: customer.contactName,
      email: customer.email,
      phone: customer.phone,
      segment: customer.segment,
      address: customer.address,
      city: customer.city,
      country: customer.country,
      creditLimit: customer.creditLimit,
      paymentTerms: customer.paymentTerms,
      status: customer.status,
    }
  }
  return {
    code: '',
    businessName: '',
    taxId: '',
    contactName: '',
    email: '',
    phone: '',
    segment: 'clinica',
    address: '',
    city: '',
    country: 'Bolivia',
    creditLimit: 0,
    paymentTerms: 'contado',
    status: 'activo',
  }
}

const segmentLabels: Record<string, string> = {
  hospital: 'Hospital',
  clinica: 'Clínica',
  laboratorio: 'Laboratorio',
  distribuidor: 'Distribuidor',
}

export function CustomerFormDialog({ open, customer, submitting, onClose, onSubmit }: CustomerFormDialogProps) {
  const [error, setError] = useState('')
  const form = useForm({
    defaultValues: defaultValues(customer),
    onSubmit: async ({ value }) => {
      setError('')
      const parsed = customerFormSchema.safeParse(value)
      if (!parsed.success) {
        setError(firstZodError(parsed.error))
        return
      }
      try {
        await onSubmit(parsed.data)
      } catch (submitError) {
        setError(submitError instanceof Error ? submitError.message : 'No fue posible guardar el cliente')
      }
    },
  })

  return (
    <Dialog open={open} onClose={submitting ? undefined : onClose} maxWidth="md" fullWidth>
      <DialogTitle>{customer ? 'Editar cliente' : 'Nuevo cliente'}</DialogTitle>
      <DialogContent>
        {error ? <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert> : null}
        <Box
          component="form"
          id="customer-form"
          onSubmit={(event) => {
            event.preventDefault()
            event.stopPropagation()
            void form.handleSubmit()
          }}
          sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2, mt: 1 }}
        >
          <form.Field name="code">{(field) => <TextField label="Código" required value={field.state.value} onBlur={field.handleBlur} onChange={(event) => field.handleChange(event.target.value)} />}</form.Field>
          <form.Field name="businessName">{(field) => <TextField label="Razón social" required value={field.state.value} onBlur={field.handleBlur} onChange={(event) => field.handleChange(event.target.value)} />}</form.Field>
          <form.Field name="taxId">{(field) => <TextField label="NIT / documento fiscal" required value={field.state.value} onChange={(event) => field.handleChange(event.target.value)} />}</form.Field>
          <form.Field name="contactName">{(field) => <TextField label="Contacto" required value={field.state.value} onChange={(event) => field.handleChange(event.target.value)} />}</form.Field>
          <form.Field name="email">{(field) => <TextField label="Email" type="email" required value={field.state.value} onChange={(event) => field.handleChange(event.target.value)} />}</form.Field>
          <form.Field name="phone">{(field) => <TextField label="Teléfono" required value={field.state.value} onChange={(event) => field.handleChange(event.target.value)} />}</form.Field>
          <form.Field name="segment">
            {(field) => (
              <TextField select label="Segmento" value={field.state.value} onChange={(event) => field.handleChange(event.target.value as CustomerFormValues['segment'])}>
                {customerSegments.map((segment) => <MenuItem key={segment} value={segment}>{segmentLabels[segment]}</MenuItem>)}
              </TextField>
            )}
          </form.Field>
          <form.Field name="status">
            {(field) => (
              <TextField select label="Estado" value={field.state.value} onChange={(event) => field.handleChange(event.target.value as CustomerFormValues['status'])}>
                {customerStatuses.map((status) => <MenuItem key={status} value={status}>{status === 'activo' ? 'Activo' : 'Inactivo'}</MenuItem>)}
              </TextField>
            )}
          </form.Field>
          <form.Field name="address">{(field) => <TextField label="Dirección" required value={field.state.value} onChange={(event) => field.handleChange(event.target.value)} />}</form.Field>
          <form.Field name="city">{(field) => <TextField label="Ciudad" required value={field.state.value} onChange={(event) => field.handleChange(event.target.value)} />}</form.Field>
          <form.Field name="country">{(field) => <TextField label="País" required value={field.state.value} onChange={(event) => field.handleChange(event.target.value)} />}</form.Field>
          <form.Field name="paymentTerms">{(field) => <TextField label="Condiciones de pago" required value={field.state.value} onChange={(event) => field.handleChange(event.target.value)} />}</form.Field>
          <form.Field name="creditLimit">{(field) => <TextField label="Límite de crédito" type="number" slotProps={{ htmlInput: { min: 0, step: 0.01 } }} value={field.state.value} onChange={(event) => field.handleChange(Number(event.target.value))} />}</form.Field>
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button onClick={onClose} disabled={submitting}>Cancelar</Button>
        <Button type="submit" form="customer-form" variant="contained" disabled={submitting}>
          {submitting ? 'Guardando…' : 'Guardar cliente'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
