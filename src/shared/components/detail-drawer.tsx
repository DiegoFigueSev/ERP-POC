import Box from '@mui/material/Box'
import Drawer from '@mui/material/Drawer'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import CloseRoundedIcon from '@mui/icons-material/CloseRounded'
import type { ReactNode } from 'react'

type DetailDrawerProps = {
  open: boolean
  title: string
  subtitle?: string
  children: ReactNode
  onClose: () => void
  width?: number
}

export function DetailDrawer({ open, title, subtitle, children, onClose, width = 520 }: DetailDrawerProps) {
  return (
    <Drawer anchor="right" open={open} onClose={onClose} slotProps={{ paper: { sx: { width: { xs: '100%', sm: width } } } }}>
      <Box sx={{ p: 2.5, borderBottom: 1, borderColor: 'divider', display: 'flex', justifyContent: 'space-between', gap: 2 }}>
        <Box>
          <Typography variant="h6">{title}</Typography>
          {subtitle ? <Typography variant="body2" color="text.secondary">{subtitle}</Typography> : null}
        </Box>
        <IconButton size="small" onClick={onClose} aria-label="Cerrar detalle">
          <CloseRoundedIcon />
        </IconButton>
      </Box>
      <Box sx={{ p: 2.5, overflow: 'auto' }}>{children}</Box>
    </Drawer>
  )
}
