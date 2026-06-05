import React, { useState } from 'react'
import { Box, Typography, Chip, Stack } from '@mui/material'

const QUALITY_ORDER = ['2160p', '1440p', '1080p', '720p', '480p', '360p', '240p', '144p']

const Videos = ({ videos }) => {
    const [selected, setSelected] = useState(null)

    // Filter to unique quality labels, sorted best-first
    const sorted = [...videos]
        .filter((v) => v.qualityLabel && v.url)
        .sort((a, b) => {
            const ai = QUALITY_ORDER.indexOf(a.qualityLabel)
            const bi = QUALITY_ORDER.indexOf(b.qualityLabel)
            return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi)
        })

    const activeVideo = selected ?? sorted[0]

    if (!sorted.length) return null

    return (
        <Box sx={{ width: '100%', maxWidth: 680, mx: 'auto', px: 2, mt: 4 }}>
            {/* Quality selector */}
            <Stack direction='row' spacing={1} flexWrap='wrap' sx={{ mb: 2, justifyContent: 'center', gap: 1 }}>
                {sorted.map((v) => (
                    <Chip
                        key={v.itag}
                        label={v.qualityLabel}
                        onClick={() => setSelected(v)}
                        sx={{
                            background: activeVideo?.itag === v.itag ? '#FF0000' : 'rgba(255,255,255,0.12)',
                            color: '#fff',
                            fontWeight: activeVideo?.itag === v.itag ? 'bold' : 'normal',
                            border: activeVideo?.itag === v.itag ? '1px solid #FF0000' : '1px solid rgba(255,255,255,0.2)',
                            cursor: 'pointer',
                            '&:hover': { background: activeVideo?.itag === v.itag ? '#cc0000' : 'rgba(255,255,255,0.2)' },
                        }}
                    />
                ))}
            </Stack>

            {/* Video player */}
            <Box
                sx={{
                    background: 'rgba(0,0,0,0.5)',
                    borderRadius: '12px',
                    overflow: 'hidden',
                    boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
                }}
            >
                <video
                    key={activeVideo?.url}
                    controls
                    className='video'
                    style={{ width: '100%', display: 'block', maxHeight: '400px' }}
                >
                    <source src={activeVideo?.url} type='video/mp4' />
                </video>
            </Box>

            {/* Download hint */}
            <Typography
                variant='caption'
                sx={{ color: '#ffffff66', display: 'block', textAlign: 'center', mt: 1.5 }}
            >
                Click the 3-dot menu on the video player, then tap <strong style={{ color: '#fff' }}>Download</strong>
            </Typography>
        </Box>
    )
}

export default Videos
