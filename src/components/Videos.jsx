import React, { useState, useEffect } from 'react'

const QUALITY_ORDER = ['2160p', '1440p', '1080p', '720p', '480p', '360p', '240p', '144p']

const QUALITY_DISPLAY = {
    '2160p': ['4K UHD',   '2160P'],
    '1440p': ['2K QHD',   '1440P'],
    '1080p': ['1080P HD', 'FULL HD'],
    '720p':  ['720P',     'HD'],
    '480p':  ['480P',     'SD'],
    '360p':  ['360P',     'STANDARD'],
    '240p':  ['240P',     'MOBILE'],
    '144p':  ['144P',     'MINIMAL'],
}

const formatBytes = (bytes) => {
    if (!bytes) return null
    const mb = Number(bytes) / (1024 * 1024)
    if (mb >= 1024) return `${(mb / 1024).toFixed(1)} GB`
    return `${Math.round(mb)} MB`
}

// Codec preference for browser playback: avc1 mp4 > any mp4 > webm > anything
const codecScore = (fmt) => {
    const m = fmt.mimeType ?? ''
    if (m.includes('video/mp4') && m.includes('avc1')) return 0
    if (m.includes('video/mp4')) return 1
    if (m.includes('video/webm') && m.includes('vp9')) return 2
    return 3
}

const Videos = ({ formats, adaptiveFormats, title, videoId, thumbnail }) => {
    // Combine both arrays — adaptiveFormats has all high qualities
    const all = [...(formats ?? []), ...(adaptiveFormats ?? [])]

    // Video: one card per quality label, best codec wins
    const videoMap = new Map()
    all.filter((v) => v.qualityLabel && v.url).forEach((v) => {
        const existing = videoMap.get(v.qualityLabel)
        if (!existing || codecScore(v) < codecScore(existing)) videoMap.set(v.qualityLabel, v)
    })
    const videoFormats = [...videoMap.values()].sort((a, b) => {
        const ai = QUALITY_ORDER.indexOf(a.qualityLabel)
        const bi = QUALITY_ORDER.indexOf(b.qualityLabel)
        return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi)
    })

    // Audio-only: dedupe by audioQuality, best bitrate wins
    const audioMap = new Map()
    all.filter((v) => !v.qualityLabel && v.mimeType?.includes('audio') && v.url).forEach((v) => {
        const key = v.audioQuality ?? v.itag
        const existing = audioMap.get(key)
        if (!existing || (v.bitrate ?? 0) > (existing.bitrate ?? 0)) audioMap.set(key, v)
    })
    const audioFormats = [...audioMap.values()].slice(0, 4)

    const [active, setActive] = useState(null)
    useEffect(() => { setActive(videoFormats[0] ?? null) }, [formats]) // eslint-disable-line

    if (!videoFormats.length && !audioFormats.length) return null

    const bestThumb = thumbnail || (videoId ? `https://img.youtube.com/vi/${videoId}/hqdefault.jpg` : null)
    const displayTitle = title || 'UNTITLED VIDEO'

    return (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in">

            {/* ── Left: Preview ─────────────────────────────────── */}
            <div className="lg:col-span-5">
                <div className="glass-card rounded-xl overflow-hidden p-5 h-full flex flex-col gap-5">

                    {/* Thumbnail / player */}
                    <div className="relative aspect-video rounded-lg overflow-hidden border border-white/5 group bg-surface-container-lowest">
                        {active?.url ? (
                            <video
                                key={active.url}
                                controls
                                className="w-full h-full object-cover"
                                poster={bestThumb || undefined}
                            >
                                <source src={active.url} type="video/mp4" />
                            </video>
                        ) : bestThumb ? (
                            <img src={bestThumb} alt={displayTitle}
                                 className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center">
                                <span className="material-symbols-outlined text-primary/30" style={{ fontSize: 48 }}>
                                    play_circle
                                </span>
                            </div>
                        )}

                        {/* Gradient overlay on thumbnail */}
                        {!active?.url && (
                            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                        )}

                        {/* Quality badge */}
                        {active?.qualityLabel && (
                            <div className="absolute top-3 left-3">
                                <span className="bg-primary/20 backdrop-blur-md border border-primary/30
                                                 text-primary px-2.5 py-0.5 rounded font-mono text-[10px]
                                                 tracking-widest uppercase">
                                    {active.qualityLabel}
                                </span>
                            </div>
                        )}
                    </div>

                    {/* Metadata */}
                    <div>
                        <h3 className="font-display text-lg text-on-background uppercase leading-tight line-clamp-2 mb-2">
                            {displayTitle}
                        </h3>
                        <p className="flex items-center gap-1.5 text-on-surface-variant font-mono text-[11px] tracking-wide">
                            <span className="material-symbols-outlined" style={{ fontSize: 14 }}>person</span>
                            SAURABH_YADAV · NOVA_FETCH
                        </p>
                    </div>

                    {/* Stats */}
                    {active && (
                        <div className="mt-auto grid grid-cols-2 gap-3">
                            <StatBox label="FORMAT" value={
                                active.mimeType?.split(';')[0]?.split('/')[1]?.toUpperCase() ?? 'MP4'
                            } />
                            <StatBox label="SIZE" value={formatBytes(active.contentLength) ?? '—'} />
                        </div>
                    )}
                </div>
            </div>

            {/* ── Right: Download options ────────────────────────── */}
            <div className="lg:col-span-7 flex flex-col gap-6">

                {/* Video quality */}
                {videoFormats.length > 0 && (
                    <div>
                        <p className="section-label">
                            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>videocam</span>
                            VIDEO QUALITY
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {videoFormats.map((fmt) => {
                                const [label, sub] = QUALITY_DISPLAY[fmt.qualityLabel] ?? [fmt.qualityLabel, '']
                                const isActive = active?.itag === fmt.itag
                                const size = formatBytes(fmt.contentLength)
                                return (
                                    <div
                                        key={fmt.itag}
                                        onClick={() => setActive(fmt)}
                                        className={`quality-card ${isActive ? 'active' : ''}`}
                                    >
                                        <div>
                                            <h5 className="font-display text-lg text-on-background uppercase mb-0.5">
                                                {label}
                                            </h5>
                                            <p className="font-mono text-[11px] text-on-surface-variant tracking-wide">
                                                {sub}{size ? ` // ${size}` : ''}
                                            </p>
                                        </div>
                                        <a
                                            href={fmt.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            onClick={(e) => e.stopPropagation()}
                                            title="Open in new tab to download"
                                            className="flex-shrink-0 w-10 h-10 rounded-full
                                                       bg-surface-container-highest text-primary
                                                       flex items-center justify-center
                                                       hover:bg-primary hover:text-on-primary-container
                                                       transition-all duration-200 active:scale-90"
                                        >
                                            <span className="material-symbols-outlined" style={{ fontSize: 18 }}>
                                                download
                                            </span>
                                        </a>
                                    </div>
                                )
                            })}
                        </div>
                    </div>
                )}

                {/* Audio only */}
                {audioFormats.length > 0 && (
                    <div>
                        <p className="section-label">
                            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>audiotrack</span>
                            AUDIO ONLY
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {audioFormats.map((fmt, i) => {
                                const ext = fmt.mimeType?.split(';')[0]?.split('/')[1]?.toUpperCase() ?? 'AUDIO'
                                const quality = fmt.audioQuality?.replace('AUDIO_QUALITY_', '') ?? `TRACK ${i + 1}`
                                const size = formatBytes(fmt.contentLength)
                                return (
                                    <div key={fmt.itag} className="quality-card">
                                        <div>
                                            <h5 className="font-display text-lg text-on-background uppercase mb-0.5">
                                                {quality}
                                            </h5>
                                            <p className="font-mono text-[11px] text-on-surface-variant tracking-wide">
                                                {ext}{size ? ` // ${size}` : ''}
                                            </p>
                                        </div>
                                        <a
                                            href={fmt.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            title="Open in new tab to download"
                                            className="flex-shrink-0 w-10 h-10 rounded-full
                                                       bg-surface-container-highest text-primary
                                                       flex items-center justify-center
                                                       hover:bg-primary hover:text-on-primary-container
                                                       transition-all duration-200 active:scale-90"
                                        >
                                            <span className="material-symbols-outlined" style={{ fontSize: 18 }}>
                                                download
                                            </span>
                                        </a>
                                    </div>
                                )
                            })}
                        </div>
                    </div>
                )}

                {/* Hint */}
                <p className="font-mono text-[11px] text-on-surface-variant/40 tracking-wide flex items-center gap-1.5">
                    <span className="material-symbols-outlined" style={{ fontSize: 14 }}>info</span>
                    CLICK A CARD TO PREVIEW · TAP <span className="text-on-surface-variant/60">⬇</span> TO OPEN DOWNLOAD URL
                </p>
            </div>
        </div>
    )
}

const StatBox = ({ label, value }) => (
    <div className="bg-surface-container-high/40 p-3.5 rounded border border-white/5">
        <p className="font-mono text-[10px] text-on-surface-variant/50 tracking-widest uppercase mb-1">{label}</p>
        <p className="font-mono text-xs text-primary tracking-wide">{value}</p>
    </div>
)

export default Videos
