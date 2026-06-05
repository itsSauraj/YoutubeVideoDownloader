import React, { useState, useEffect } from 'react'
import { Box, CircularProgress, Typography, Fade } from '@mui/material'
import { fetchFromAPI } from '../utils/fetchFromAPI'
import VideoLink from './VideoLink'
import Videos from './Videos'

const Home = () => {
    const [videoId, setVideoId] = useState(null)
    const [videos, setVideos] = useState([])
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState(null)

    useEffect(() => {
        if (!videoId) return
        setIsLoading(true)
        setError(null)
        setVideos([])
        fetchFromAPI(videoId)
            .then((data) => setVideos(data.formats || []))
            .catch(() => setError('Could not fetch video. Check the link or your API key.'))
            .finally(() => setIsLoading(false))
    }, [videoId])

    const hasResults = !isLoading && !error && videos.length > 0

    return (
        <Box
            sx={{
                minHeight: 'calc(100vh - 56px)',
                background: 'url(/background.jpg) no-repeat center center/cover',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
            }}
        >
            {/* Hero */}
            <Box
                sx={{
                    width: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    pt: { xs: 6, sm: 10 },
                    pb: hasResults ? 4 : { xs: 10, sm: 16 },
                    transition: 'padding 0.3s ease',
                }}
            >
                <Typography
                    variant='h3'
                    fontWeight={800}
                    sx={{
                        color: '#fff',
                        textAlign: 'center',
                        fontSize: { xs: '1.8rem', sm: '2.5rem', md: '3rem' },
                        textShadow: '0 2px 20px rgba(0,0,0,0.7)',
                        mb: 1,
                        lineHeight: 1.15,
                    }}
                >
                    Download Any YouTube Video
                </Typography>
                <Typography
                    sx={{
                        color: 'rgba(255,255,255,0.65)',
                        mb: 4,
                        fontSize: { xs: '0.9rem', sm: '1rem' },
                        textAlign: 'center',
                        px: 2,
                    }}
                >
                    Paste a link — desktop, mobile, Shorts, or share URL
                </Typography>
                <VideoLink setVideoId={setVideoId} isLoading={isLoading} />
            </Box>

            {/* Loading */}
            {isLoading && (
                <Fade in>
                    <Box sx={{ textAlign: 'center', py: 6 }}>
                        <CircularProgress size={40} sx={{ color: '#FF0000' }} />
                        <Typography variant='body2' sx={{ color: 'rgba(255,255,255,0.5)', mt: 2 }}>
                            Fetching formats...
                        </Typography>
                    </Box>
                </Fade>
            )}

            {/* Error */}
            {error && (
                <Fade in>
                    <Box
                        sx={{
                            mx: 2,
                            px: 3,
                            py: 2,
                            background: 'rgba(220,38,38,0.15)',
                            border: '1px solid rgba(220,38,38,0.35)',
                            borderRadius: '10px',
                            maxWidth: 500,
                            textAlign: 'center',
                        }}
                    >
                        <Typography sx={{ color: '#fca5a5' }}>{error}</Typography>
                    </Box>
                </Fade>
            )}

            {/* Results */}
            {hasResults && (
                <Fade in>
                    <Box sx={{ width: '100%', pb: 8 }}>
                        <Videos videos={videos} />
                    </Box>
                </Fade>
            )}

            {/* Footer */}
            <Box sx={{ mt: 'auto', py: 3, textAlign: 'center' }}>
                <Typography variant='caption' sx={{ color: 'rgba(255,255,255,0.3)' }}>
                    For personal use only · Respect copyright
                </Typography>
            </Box>
        </Box>
    )
}

export default Home
