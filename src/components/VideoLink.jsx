import React, { useState } from 'react'

// YouTube video ID: 11 chars, alphanumeric + _ -
const YT_ID_RE = /^[a-zA-Z0-9_-]{11}$/

const extractVideoId = (input) => {
    const trimmed = input.trim()
    if (YT_ID_RE.test(trimmed)) return trimmed
    try {
        const url = new URL(trimmed)
        const host = url.hostname.replace(/^(www\.|m\.|music\.)/, '')
        if (host === 'youtu.be') {
            const id = url.pathname.slice(1).split('/')[0]
            if (YT_ID_RE.test(id)) return id
        }
        if (host === 'youtube.com') {
            const v = url.searchParams.get('v')
            if (v && YT_ID_RE.test(v)) return v
            const segments = url.pathname.split('/').filter(Boolean)
            const PATH_PREFIXES = new Set(['shorts', 'live', 'embed', 'v', 'e'])
            if (segments.length >= 2 && PATH_PREFIXES.has(segments[0])) {
                const id = segments[1]
                if (YT_ID_RE.test(id)) return id
            }
        }
    } catch { /* not a URL */ }
    return null
}

const VideoLink = ({ onFetch, isLoading }) => {
    const [value, setValue] = useState('')
    const [error, setError] = useState('')

    const handleSubmit = (e) => {
        e.preventDefault()
        setError('')
        const id = extractVideoId(value)
        if (!id) {
            setError('INVALID URL — PASTE A YOUTUBE LINK OR VIDEO ID')
            return
        }
        onFetch(id)
    }

    return (
        <div className="w-full max-w-3xl mx-auto">
            <form onSubmit={handleSubmit}>
                <div className="glass-card rounded-lg p-1.5 flex flex-col sm:flex-row gap-1.5
                                ring-1 ring-transparent focus-within:ring-primary/30
                                transition-all duration-300 focus-within:shadow-[0_0_30px_rgba(221,183,255,0.1)]">
                    <div className="relative flex-grow">
                        <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2
                                         text-primary pointer-events-none" style={{ fontSize: 20 }}>
                            link
                        </span>
                        <input
                            type="text"
                            value={value}
                            onChange={(e) => { setValue(e.target.value); setError('') }}
                            disabled={isLoading}
                            placeholder="PASTE YOUTUBE URL — ANY FORMAT..."
                            className="w-full bg-surface-container-lowest border border-white/5 rounded
                                       pl-11 pr-4 py-4 text-on-surface font-mono text-xs tracking-wide
                                       placeholder:text-on-surface-variant/40 focus:outline-none
                                       focus:border-primary/50 input-glow transition-all duration-200
                                       disabled:opacity-50 disabled:cursor-not-allowed"
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={isLoading}
                        className="flex items-center justify-center gap-2 bg-primary text-on-primary-container
                                   font-mono text-xs font-bold px-8 py-4 rounded tracking-widest uppercase
                                   transition-all duration-200 active:scale-95 hover:brightness-110
                                   disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100
                                   whitespace-nowrap group"
                    >
                        {isLoading ? (
                            <>
                                <span className="material-symbols-outlined animate-spin" style={{ fontSize: 18 }}>progress_activity</span>
                                FETCHING...
                            </>
                        ) : (
                            <>
                                <span className="material-symbols-outlined group-hover:rotate-12 transition-transform duration-300"
                                      style={{ fontSize: 18 }}>bolt</span>
                                FETCH VIDEO
                            </>
                        )}
                    </button>
                </div>
            </form>

            {error && (
                <p className="mt-2 text-center font-mono text-xs text-error/80 tracking-wider animate-fade-in">
                    ⚠ {error}
                </p>
            )}

            {/* Format hints */}
            <div className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-1">
                {['youtube.com/watch?v=', 'youtu.be/', '/shorts/', '/live/'].map((hint) => (
                    <span key={hint} className="font-mono text-[10px] text-on-surface-variant/30 tracking-wide">
                        {hint}
                    </span>
                ))}
            </div>
        </div>
    )
}

export default VideoLink
