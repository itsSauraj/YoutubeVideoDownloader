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

// Is this format a muxed (video+audio) stream that plays in a <video> tag?
// formats[] items have audioQuality field; adaptiveFormats[] video-only items don't.
const isMuxed = (fmt) => Boolean(fmt.audioQuality && fmt.qualityLabel)

const Videos = ({ formats, adaptiveFormats, title, videoId, thumbnail }) => {
    const allFormats   = [...(formats ?? []), ...(adaptiveFormats ?? [])]

    // ── Muxed streams: video + audio, safe for <video> player ──────────────
    const muxedFormats = (formats ?? [])
        .filter((v) => v.qualityLabel && v.url && v.audioQuality)
        .sort((a, b) => {
            const ai = QUALITY_ORDER.indexOf(a.qualityLabel)
            const bi = QUALITY_ORDER.indexOf(b.qualityLabel)
            return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi)
        })

    // ── Download cards: one per quality, best bitrate wins ──────────────────
    // Prefer muxed (has audio) over video-only for same quality label
    const videoMap = new Map()
    allFormats.filter((v) => v.qualityLabel && v.url).forEach((v) => {
        const cur = videoMap.get(v.qualityLabel)
        if (!cur) { videoMap.set(v.qualityLabel, v); return }
        // Prefer muxed (audio+video) over video-only
        if (!isMuxed(cur) && isMuxed(v)) { videoMap.set(v.qualityLabel, v); return }
        // Same muxed status → prefer higher bitrate
        if (isMuxed(cur) === isMuxed(v) && (v.bitrate ?? 0) > (cur.bitrate ?? 0)) {
            videoMap.set(v.qualityLabel, v)
        }
    })
    const downloadVideoFormats = [...videoMap.values()].sort((a, b) => {
        const ai = QUALITY_ORDER.indexOf(a.qualityLabel)
        const bi = QUALITY_ORDER.indexOf(b.qualityLabel)
        return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi)
    })

    // ── Audio-only: dedupe by quality tier, best bitrate wins ───────────────
    const audioMap = new Map()
    allFormats
        .filter((v) => !v.qualityLabel && v.mimeType?.includes('audio') && v.url)
        .forEach((v) => {
            const key = v.audioQuality ?? 'UNKNOWN'
            const cur = audioMap.get(key)
            if (!cur || (v.bitrate ?? 0) > (cur.bitrate ?? 0)) audioMap.set(key, v)
        })
    const audioFormats = [...audioMap.values()].slice(0, 4)

    // ── Player: use best muxed stream ───────────────────────────────────────
    const playerStream = muxedFormats[0] ?? null

    // ── Highlight state for download cards ──────────────────────────────────
    const [highlighted, setHighlighted] = useState(null)
    useEffect(() => { setHighlighted(downloadVideoFormats[0]?.itag ?? null) }, [formats]) // eslint-disable-line

    if (!downloadVideoFormats.length && !audioFormats.length) return null

    const bestThumb   = thumbnail || (videoId ? `https://img.youtube.com/vi/${videoId}/hqdefault.jpg` : null)
    const displayTitle = title || 'UNTITLED VIDEO'
    const activeCard  = downloadVideoFormats.find((v) => v.itag === highlighted) ?? downloadVideoFormats[0]

    return (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in">

            {/* ── Left: Preview ──────────────────────────────────── */}
            <div className="lg:col-span-5">
                <div className="glass-card rounded-xl overflow-hidden p-5 h-full flex flex-col gap-5">

                    {/* Player — only muxed streams work here */}
                    <div className="relative aspect-video rounded-lg overflow-hidden border border-white/5
                                    bg-surface-container-lowest">
                        {playerStream ? (
                            <video
                                key={playerStream.url}
                                controls
                                className="w-full h-full object-cover"
                                poster={bestThumb || undefined}
                            >
                                {/* Use the actual mimeType so the browser knows the codec */}
                                <source
                                    src={playerStream.url}
                                    type={playerStream.mimeType?.split(';')[0] ?? 'video/mp4'}
                                />
                            </video>
                        ) : bestThumb ? (
                            <img
                                src={bestThumb}
                                alt={displayTitle}
                                className="w-full h-full object-cover"
                            />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center">
                                <span className="material-symbols-outlined text-primary/30" style={{ fontSize: 48 }}>
                                    play_circle
                                </span>
                            </div>
                        )}

                        {!playerStream && (
                            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                        )}

                        {playerStream?.qualityLabel && (
                            <div className="absolute top-3 left-3">
                                <span className="bg-primary/20 backdrop-blur-md border border-primary/30
                                                 text-primary px-2.5 py-0.5 rounded font-mono text-[10px] tracking-widest uppercase">
                                    {playerStream.qualityLabel} · PREVIEW
                                </span>
                            </div>
                        )}
                    </div>

                    {/* Title */}
                    <div>
                        <h3 className="font-display text-lg text-on-background uppercase leading-tight line-clamp-2 mb-2">
                            {displayTitle}
                        </h3>
                        <p className="flex items-center gap-1.5 text-on-surface-variant font-mono text-[11px] tracking-wide">
                            <span className="material-symbols-outlined" style={{ fontSize: 14 }}>person</span>
                            SAURABH_YADAV · NOVA_FETCH
                        </p>
                    </div>

                    {/* Stats for highlighted download card */}
                    {activeCard && (
                        <div className="mt-auto grid grid-cols-2 gap-3">
                            <StatBox
                                label="FORMAT"
                                value={activeCard.mimeType?.split(';')[0]?.split('/')[1]?.toUpperCase() ?? 'MP4'}
                            />
                            <StatBox
                                label="SIZE"
                                value={formatBytes(activeCard.contentLength) ?? '—'}
                            />
                        </div>
                    )}
                </div>
            </div>

            {/* ── Right: Download options ────────────────────────── */}
            <div className="lg:col-span-7 flex flex-col gap-6">

                {/* Video quality download cards */}
                {downloadVideoFormats.length > 0 && (
                    <div>
                        <p className="section-label">
                            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>videocam</span>
                            VIDEO QUALITY
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {downloadVideoFormats.map((fmt) => {
                                const [label, sub] = QUALITY_DISPLAY[fmt.qualityLabel] ?? [fmt.qualityLabel, '']
                                const isHighlighted = highlighted === fmt.itag
                                const size = formatBytes(fmt.contentLength)
                                const muxed = isMuxed(fmt)
                                return (
                                    <div
                                        key={fmt.itag}
                                        onClick={() => setHighlighted(fmt.itag)}
                                        className={`quality-card cursor-pointer ${isHighlighted ? 'active' : ''}`}
                                    >
                                        <div className="min-w-0">
                                            <h5 className="font-display text-lg text-on-background uppercase mb-0.5">
                                                {label}
                                            </h5>
                                            <p className="font-mono text-[11px] text-on-surface-variant tracking-wide">
                                                {sub}{size ? ` // ${size}` : ''}
                                            </p>
                                            {/* Badge: muxed = has audio, adaptive = video-only */}
                                            <span className={`inline-block mt-1 font-mono text-[9px] tracking-widest px-1.5 py-0.5 rounded
                                                ${muxed
                                                    ? 'bg-green-900/30 text-green-400 border border-green-700/30'
                                                    : 'bg-surface-container-high text-on-surface-variant/50 border border-white/5'
                                                }`}>
                                                {muxed ? '✓ AUDIO+VIDEO' : 'VIDEO ONLY'}
                                            </span>
                                        </div>
                                        <a
                                            href={fmt.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            onClick={(e) => e.stopPropagation()}
                                            title={muxed ? 'Download (audio + video)' : 'Download (video only — no audio)'}
                                            className="flex-shrink-0 w-10 h-10 rounded-full
                                                       bg-surface-container-highest text-primary
                                                       flex items-center justify-center
                                                       hover:bg-primary hover:text-on-primary-container
                                                       transition-all duration-200 active:scale-90"
                                        >
                                            <span className="material-symbols-outlined" style={{ fontSize: 18 }}>download</span>
                                        </a>
                                    </div>
                                )
                            })}
                        </div>
                    </div>
                )}

                {/* Audio-only */}
                {audioFormats.length > 0 && (
                    <div>
                        <p className="section-label">
                            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>audiotrack</span>
                            AUDIO ONLY
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {audioFormats.map((fmt, i) => {
                                const ext     = fmt.mimeType?.split(';')[0]?.split('/')[1]?.toUpperCase() ?? 'AUDIO'
                                const quality = fmt.audioQuality?.replace('AUDIO_QUALITY_', '') ?? `TRACK ${i + 1}`
                                const size    = formatBytes(fmt.contentLength)
                                const kbps    = fmt.bitrate ? `${Math.round(fmt.bitrate / 1000)}KBPS` : null
                                return (
                                    <div key={fmt.itag} className="quality-card">
                                        <div>
                                            <h5 className="font-display text-lg text-on-background uppercase mb-0.5">
                                                {quality}
                                            </h5>
                                            <p className="font-mono text-[11px] text-on-surface-variant tracking-wide">
                                                {ext}{kbps ? ` · ${kbps}` : ''}{size ? ` // ${size}` : ''}
                                            </p>
                                        </div>
                                        <a
                                            href={fmt.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            title="Download audio"
                                            className="flex-shrink-0 w-10 h-10 rounded-full
                                                       bg-surface-container-highest text-primary
                                                       flex items-center justify-center
                                                       hover:bg-primary hover:text-on-primary-container
                                                       transition-all duration-200 active:scale-90"
                                        >
                                            <span className="material-symbols-outlined" style={{ fontSize: 18 }}>download</span>
                                        </a>
                                    </div>
                                )
                            })}
                        </div>
                    </div>
                )}

                {/* Info note */}
                <div className="font-mono text-[11px] text-on-surface-variant/40 tracking-wide space-y-1">
                    <p className="flex items-center gap-1.5">
                        <span className="material-symbols-outlined" style={{ fontSize: 14 }}>info</span>
                        PREVIEW PLAYS THE MUXED STREAM (AUDIO + VIDEO).
                    </p>
                    <p className="pl-5">
                        HIGH-QUALITY DOWNLOADS ARE VIDEO-ONLY — OPEN LINK IN NEW TAB TO SAVE.
                    </p>
                </div>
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
