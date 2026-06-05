import React, { useState } from 'react'
import { Box, IconButton, Typography } from '@mui/material'
import { Search } from '@mui/icons-material'

// YouTube video ID: 11 chars, alphanumeric + _ -
const YT_ID_RE = /^[a-zA-Z0-9_-]{11}$/

// Covers every known YouTube URL shape:
//   youtube.com/watch?v=ID            standard (www / m / music)
//   youtu.be/ID                       short link (may have ?si= or other params)
//   youtube.com/shorts/ID             Shorts
//   youtube.com/live/ID               live streams
//   youtube.com/embed/ID              embed
//   youtube.com/v/ID                  old embed
//   youtube.com/e/ID                  legacy embed alias
//   bare 11-char video ID             direct paste
const extractVideoId = (input) => {
    const trimmed = input.trim()

    // Bare ID — quick exit
    if (YT_ID_RE.test(trimmed)) return trimmed

    try {
        const url = new URL(trimmed)
        const host = url.hostname.replace(/^(www\.|m\.|music\.)/, '')

        if (host === 'youtu.be') {
            // Path is /ID, params like ?si= are irrelevant
            const id = url.pathname.slice(1).split('/')[0]
            if (YT_ID_RE.test(id)) return id
        }

        if (host === 'youtube.com') {
            // ?v=ID — covers watch, music, any page that uses the v param
            const v = url.searchParams.get('v')
            if (v && YT_ID_RE.test(v)) return v

            // Path-based: /shorts/ID  /live/ID  /embed/ID  /v/ID  /e/ID
            const segments = url.pathname.split('/').filter(Boolean)
            const PATH_PREFIXES = new Set(['shorts', 'live', 'embed', 'v', 'e'])
            if (segments.length >= 2 && PATH_PREFIXES.has(segments[0])) {
                const id = segments[1]
                if (YT_ID_RE.test(id)) return id
            }
        }
    } catch {
        // Not a URL — already handled bare ID above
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
