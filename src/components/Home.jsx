import React, { useState, useEffect } from 'react'
import { fetchFromAPI } from '../utils/fetchFromAPI'
import VideoLink from './VideoLink'
import Videos from './Videos'

const Home = () => {
    const [videoId, setVideoId]   = useState(null)
    const [result, setResult]     = useState(null)   // full API response
    const [isLoading, setLoading] = useState(false)
    const [error, setError]       = useState(null)

    useEffect(() => {
        if (!videoId) return
        setLoading(true)
        setError(null)
        setResult(null)
        fetchFromAPI(videoId)
            .then((data) => setResult(data))
            .catch(() => setError('FETCH FAILED — CHECK LINK OR API KEY'))
            .finally(() => setLoading(false))
    }, [videoId])

    const hasResults = !isLoading && !error &&
        (result?.formats?.length || result?.adaptiveFormats?.length)

    // Best thumbnail from API thumbnails array, or YT CDN fallback
    const thumbnail = result?.thumbnails?.[result.thumbnails.length - 1]?.url
        ?? (videoId ? `https://img.youtube.com/vi/${videoId}/hqdefault.jpg` : null)

    return (
        <main className="flex-1 pt-24 pb-20 px-6 md:px-16 max-w-7xl mx-auto w-full">

            {/* ── Hero ──────────────────────────────────────────── */}
            <section className="text-center mb-16 md:mb-24">
                <div className="animate-fade-up">
                    <p className="font-mono text-xs text-primary/60 tracking-[0.3em] uppercase mb-4">
                        {'// NOVA_FETCH v2.0 · BY SAURABH YADAV'}
                    </p>
                    <h1 className="font-display text-5xl sm:text-6xl lg:text-8xl text-on-background
                                   uppercase tracking-widest mb-5 text-glow-primary leading-none">
                        DECODE<br className="sm:hidden" /> ANY STREAM
                    </h1>
                    <p className="font-sans text-base sm:text-lg text-on-surface-variant max-w-xl mx-auto mb-10 leading-relaxed">
                        High-speed YouTube video &amp; audio extraction.
                        Desktop, mobile, Shorts, live — every format supported.
                    </p>
                </div>

                <div className="animate-fade-up animate-delay-200">
                    <VideoLink onFetch={setVideoId} isLoading={isLoading} />
                </div>
            </section>

            {/* ── Loading ───────────────────────────────────────── */}
            {isLoading && (
                <div className="flex flex-col items-center gap-4 py-16 animate-fade-in">
                    <div className="relative">
                        <div className="w-12 h-12 rounded-full border-2 border-primary/20 border-t-primary animate-spin" />
                        <div className="absolute inset-0 flex items-center justify-center">
                            <div className="w-2 h-2 rounded-full bg-primary animate-pulse-slow" />
                        </div>
                    </div>
                    <p className="font-mono text-xs text-on-surface-variant/50 tracking-[0.2em] uppercase">
                        DECODING STREAM...
                    </p>
                </div>
            )}

            {/* ── Error ─────────────────────────────────────────── */}
            {error && (
                <div className="max-w-lg mx-auto animate-fade-in">
                    <div className="glass-card rounded-xl p-6 border border-error/20 bg-error-container/10 text-center">
                        <span className="material-symbols-outlined text-error mb-3 block" style={{ fontSize: 32 }}>
                            error
                        </span>
                        <p className="font-mono text-sm text-on-error-container/80 tracking-wide">{error}</p>
                        <p className="font-mono text-xs text-on-surface-variant/40 mt-2 tracking-wide">
                            GET A KEY AT RAPIDAPI.COM → YTSTREAM
                        </p>
                    </div>
                </div>
            )}

            {/* ── Results ───────────────────────────────────────── */}
            {hasResults && (
                <section className="animate-fade-up">
                    {/* Section header */}
                    <div className="flex items-center gap-3 mb-6">
                        <div className="h-px flex-1 bg-white/5" />
                        <p className="font-mono text-xs text-on-surface-variant/40 tracking-[0.2em] uppercase">
                            STREAM DECODED
                        </p>
                        <div className="h-px flex-1 bg-white/5" />
                    </div>

                    <Videos
                        formats={result.formats ?? []}
                        adaptiveFormats={result.adaptiveFormats ?? []}
                        title={result.title}
                        videoId={videoId}
                        thumbnail={thumbnail}
                    />
                </section>
            )}

            {/* ── Footer ────────────────────────────────────────── */}
            <footer className="mt-24 pt-8 border-t border-white/5">
                <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                    <div className="text-center md:text-left">
                        <p className="font-display text-sm text-on-surface uppercase tracking-widest mb-1">
                            NOVA_FETCH
                        </p>
                        <p className="font-mono text-[11px] text-on-surface-variant/30 tracking-wide">
                            ENGINEERED BY{' '}
                            <a href="https://saurabh-yadav.me" target="_blank" rel="noopener noreferrer"
                               className="text-primary/60 hover:text-primary transition-colors">
                                SAURABH YADAV
                            </a>
                            {' '}· FOR PERSONAL USE · RESPECT COPYRIGHT
                        </p>
                    </div>

                    <div className="flex items-center gap-4">
                        <FooterIcon
                            href="https://github.com/itsSauraj/YoutubeVideoDownloader"
                            icon="code"
                            label="GitHub"
                        />
                        <FooterIcon
                            href="https://youtube.saurabh-yadav.me"
                            icon="play_circle"
                            label="YouTube"
                        />
                        <FooterIcon
                            href="https://saurabh-yadav.me"
                            icon="language"
                            label="Portfolio"
                        />
                    </div>
                </div>
            </footer>
        </main>
    )
}

const FooterIcon = ({ href, icon, label }) => (
    <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={label}
        className="w-9 h-9 rounded border border-white/5 flex items-center justify-center
                   text-on-surface-variant hover:text-primary hover:border-primary/30
                   transition-all duration-200"
    >
        <span className="material-symbols-outlined" style={{ fontSize: 18 }}>{icon}</span>
    </a>
)

export default Home
