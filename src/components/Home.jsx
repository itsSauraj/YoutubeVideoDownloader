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
            .catch(() => setError('Could not fetch video. Check the link and try again.'))
            .finally(() => setIsLoading(false))
    }, [videoId])

    return (
        <Box
            sx={{
                minHeight: '100vh',
                background: 'url(/background.jpg) no-repeat center center/cover',
                display: 'flex',
                justifyContent: 'flex-start',
                alignItems: 'center',
                flexDirection: 'column',
                pt: '60px',
                pb: '40px',
            }}
        >
            {/* Header */}
            <Box sx={{ textAlign: 'center', mb: 4 }}>
                <Typography
                    variant='h4'
                    fontWeight='bold'
                    sx={{
                        color: '#fff',
                        letterSpacing: 1,
                        textShadow: '0 2px 12px rgba(0,0,0,0.6)',
                        mb: 0.5,
                    }}
                >
                    YouTube Downloader
                </Typography>
                <Typography variant='body2' sx={{ color: '#ffffff99' }}>
                    Paste any YouTube link to get download links
                </Typography>
            </Box>

            <VideoLink setVideoId={setVideoId} isLoading={isLoading} />

            {isLoading && (
                <Fade in>
                    <Box sx={{ mt: 6, textAlign: 'center' }}>
                        <CircularProgress sx={{ color: '#FF0000' }} />
                        <Typography variant='body2' sx={{ color: '#ffffff99', mt: 2 }}>
                            Fetching video formats...
                        </Typography>
                    </Box>
                </Fade>
            )}

            {error && (
                <Fade in>
                    <Box
                        sx={{
                            mt: 4,
                            px: 3,
                            py: 2,
                            background: 'rgba(255,50,50,0.15)',
                            border: '1px solid rgba(255,100,100,0.3)',
                            borderRadius: '8px',
                            maxWidth: 480,
                            textAlign: 'center',
                        }}
                    >
                        <Typography color='#ff6b6b'>{error}</Typography>
                    </Box>
                </Fade>
            )}

            {!isLoading && !error && videos.length > 0 && (
                <Fade in>
                    <Box sx={{ width: '100%' }}>
                        <Videos videos={videos} />
                    </Box>
                </Fade>
            )}
        </Box>
    )
}

export default Home
