import React from 'react'
import { AppBar, Toolbar, Typography, Box } from '@mui/material'
import { YouTube } from '@mui/icons-material'

const Navbar = () => {
    return (
        <AppBar
            position='sticky'
            elevation={0}
            sx={{
                background: 'rgba(10,10,10,0.85)',
                backdropFilter: 'blur(10px)',
                borderBottom: '1px solid rgba(255,255,255,0.08)',
            }}
        >
            <Toolbar sx={{ minHeight: '56px !important', px: { xs: 2, sm: 3 } }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <YouTube sx={{ color: '#FF0000', fontSize: 32 }} />
                    <Typography
                        fontWeight='bold'
                        sx={{
                            fontSize: { xs: '1rem', sm: '1.2rem' },
                            letterSpacing: 0.5,
                            color: '#fff',
                        }}
                    >
                        YT Downloader
                    </Typography>
                </Box>
            </Toolbar>
        </AppBar>
    )
}

export default Navbar
