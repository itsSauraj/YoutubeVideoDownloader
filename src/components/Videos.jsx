import React, { useState } from 'react'
import { Box, Typography, Chip, Stack } from '@mui/material'
import { Download } from '@mui/icons-material'

const QUALITY_ORDER = ['2160p', '1440p', '1080p', '720p', '480p', '360p', '240p', '144p']

const Videos = ({ videos }) => {
    const [selected, setSelected] = useState(null)

    const sorted = [...videos]
        .filter((v) => v.qualityLabel && v.url)
        .sort((a, b) => {
            const ai = QUALITY_ORDER.indexOf(a.qualityLabel)
            const bi = QUALITY_ORDER.indexOf(b.qualityLabel)
            return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi)
        })

    if (!sorted.length) return null

    const active = selected ?? sorted[0]

    return (
        <Box sx={{ maxWidth: 700, mx: 'auto', px: 2 }}>
            {/* Quality chips */}
            <Stack
                direction='row'
                flexWrap='wrap'
                sx={{ mb: 2, justifyContent: 'center', gap: 1 }}
            >
                {sorted.map((v) => {
                    const isActive = active?.itag === v.itag
                    return (
                        <Chip
                            key={v.itag}
                            label={v.qualityLabel}
                            onClick={() => setSelected(v)}
                            sx={{
                                background: isActive ? '#FF0000' : 'rgba(255,255,255,0.1)',
                                color: '#fff',
                                fontWeight: isActive ? 700 : 400,
                                border: `1px solid ${isActive ? '#FF0000' : 'rgba(255,255,255,0.15)'}`,
                                cursor: 'pointer',
                                transition: 'all 0.15s',
                                '&:hover': {
                                    background: isActive ? '#cc0000' : 'rgba(255,255,255,0.18)',
                                },
                            }}
                        />
                    )
                })}
            </Stack>

            {/* Player card */}
            <Box
                sx={{
                    background: 'rgba(0,0,0,0.6)',
                    backdropFilter: 'blur(12px)',
                    borderRadius: '14px',
                    overflow: 'hidden',
                    border: '1px solid rgba(255,255,255,0.08)',
                    boxShadow: '0 8px 40px rgba(0,0,0,0.6)',
                }}
            >
                <video
                    key={active?.url}
                    controls
                    style={{ width: '100%', display: 'block', maxHeight: '420px', background: '#000' }}
                >
                    <source src={active?.url} type='video/mp4' />
                </video>

                {/* Download bar */}
                <Box
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 1,
                        px: 2,
                        py: 1.5,
                        borderTop: '1px solid rgba(255,255,255,0.06)',
                    }}
                >
                    <Download sx={{ color: 'rgba(255,255,255,0.4)', fontSize: 18 }} />
                    <Typography variant='caption' sx={{ color: 'rgba(255,255,255,0.45)' }}>
                        Click the <strong style={{ color: 'rgba(255,255,255,0.75)' }}>⋮</strong> menu on the player, then tap{' '}
                        <strong style={{ color: 'rgba(255,255,255,0.75)' }}>Download</strong>
                    </Typography>
                </Box>
            </Box>
        </Box>
    )
}

export default Videos
