import React, { useState } from 'react'
import { Box, IconButton, Typography } from '@mui/material'
import { Search } from '@mui/icons-material'

// Handles all YouTube link formats:
// https://www.youtube.com/watch?v=ID
// https://youtu.be/ID
// https://m.youtube.com/watch?v=ID
// https://youtube.com/shorts/ID
// https://youtube.com/embed/ID
const extractVideoId = (input) => {
    const trimmed = input.trim()
    try {
        const url = new URL(trimmed)
        // youtu.be/ID or youtube.com/shorts/ID or youtube.com/embed/ID
        if (
            url.hostname === 'youtu.be' ||
            url.pathname.startsWith('/shorts/') ||
            url.pathname.startsWith('/embed/')
        ) {
            return url.pathname.split('/').filter(Boolean).pop()
        }
        // youtube.com/watch?v=ID (desktop and mobile)
        const v = url.searchParams.get('v')
        if (v) return v
    } catch {
        // Not a full URL — treat as bare video ID
        if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed
    }
    return null
}

const VideoLink = ({ setVideoId, isLoading }) => {
    const [searchTerm, setSearchTerm] = useState('')
    const [error, setError] = useState('')

    const handleSubmit = (e) => {
        e.preventDefault()
        setError('')
        const id = extractVideoId(searchTerm)
        if (!id) {
            setError('Paste a valid YouTube link or video ID')
            return
        }
        setVideoId(id)
    }

    return (
        <Box
            component='form'
            onSubmit={handleSubmit}
            sx={{ width: '100%', maxWidth: 560, px: 2 }}
        >
            <Box
                sx={{
                    display: 'flex',
                    borderRadius: '8px',
                    overflow: 'hidden',
                    boxShadow: '0 4px 24px rgba(0,0,0,0.4)',
                }}
            >
                <input
                    className='searchBar'
                    placeholder='Paste YouTube link...'
                    value={searchTerm}
                    onChange={(e) => { setSearchTerm(e.target.value); setError('') }}
                    disabled={isLoading}
                    style={{ flex: 1 }}
                />
                <IconButton
                    type='submit'
                    disabled={isLoading}
                    sx={{
                        background: '#FF0000',
                        borderRadius: '0',
                        px: 2.5,
                        color: 'white',
                        '&:hover': { background: '#cc0000' },
                        '&:disabled': { background: '#aa0000', color: '#ffffff88' },
                    }}
                >
                    <Search />
                </IconButton>
            </Box>
            {error && (
                <Typography variant='caption' color='#ff6b6b' sx={{ mt: 0.5, display: 'block', textAlign: 'center' }}>
                    {error}
                </Typography>
            )}
        </Box>
    )
}

export default VideoLink
