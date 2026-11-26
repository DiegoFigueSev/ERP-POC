import Box from '@mui/material/Box'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import type { ReactNode } from 'react'

type KpiCardProps = {
  title: string
  value: string
  helper?: string
  icon?: ReactNode
}

export function KpiCard({ title, value, helper, icon }: KpiCardProps) {
  return (
    <Paper sx={{ p: 2, minHeight: 112 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
        <Box>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 0.75 }}>
            {title}
          </Typography>
          <Typography variant="h5" sx={{ mb: 0.5 }}>
            {value}
          </Typography>
          {helper ? (
            <Typography variant="caption" color="text.secondary">
              {helper}
            </Typography>
          ) : null}
        </Box>
        {icon ? <Box sx={{ color: 'primary.main', opacity: 0.9 }}>{icon}</Box> : null}
      </Box>
    </Paper>
  )
}
