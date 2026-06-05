import { useEffect, useRef } from 'react'

const SPACING    = 24     // px between dots
const BASE_R     = 0.9    // resting radius
const WAVE_R     = 2.8    // max extra radius at wave peak
const BASE_A     = 0.06   // resting alpha
const WAVE_A     = 0.55   // max extra alpha at wave peak
const WAVELENGTH = 80     // px per wave cycle
const SPEED      = 1.4    // wave cycles per second
const MAX_DIST   = 260    // px — wave fades out beyond this from cursor

export default function DotGrid() {
    const canvasRef = useRef(null)

    useEffect(() => {
        const canvas = canvasRef.current
        const ctx    = canvas.getContext('2d')
        let raf      = null
        let mx       = -9999   // mouse x
        let my       = -9999   // mouse y
        let active   = false   // is mouse on the page?

        /* ── resize ─────────────────────────────────────────── */
        const resize = () => {
            canvas.width  = window.innerWidth
            canvas.height = window.innerHeight
            drawBase()
        }

        /* ── static base frame (no hover) ───────────────────── */
        const drawBase = () => {
            const W = canvas.width, H = canvas.height
            ctx.clearRect(0, 0, W, H)
            // batch all same-colour dots into one path — fast
            ctx.fillStyle = `rgba(221,183,255,${BASE_A})`
            ctx.beginPath()
            for (let x = SPACING / 2; x < W + SPACING; x += SPACING) {
                for (let y = SPACING / 2; y < H + SPACING; y += SPACING) {
                    ctx.moveTo(x + BASE_R, y)
                    ctx.arc(x, y, BASE_R, 0, Math.PI * 2)
                }
            }
            ctx.fill()
        }

        /* ── animated frame (while hovering) ────────────────── */
        const drawFrame = (ts) => {
            if (!active) { drawBase(); return }

            const t = ts * 0.001
            const W = canvas.width, H = canvas.height
            ctx.clearRect(0, 0, W, H)

            for (let x = SPACING / 2; x < W + SPACING; x += SPACING) {
                for (let y = SPACING / 2; y < H + SPACING; y += SPACING) {
                    const dx   = x - mx
                    const dy   = y - my
                    const dist = Math.sqrt(dx * dx + dy * dy)

                    if (dist > MAX_DIST) {
                        // outside wave radius → base dot
                        ctx.beginPath()
                        ctx.arc(x, y, BASE_R, 0, Math.PI * 2)
                        ctx.fillStyle = `rgba(221,183,255,${BASE_A})`
                        ctx.fill()
                        continue
                    }

                    // ripple propagating outward from cursor
                    const phase = (dist / WAVELENGTH) - (t * SPEED * Math.PI * 2)
                    const wave  = Math.sin(phase) * 0.5 + 0.5              // 0..1

                    // quadratic envelope: full at cursor, zero at MAX_DIST
                    const norm = dist / MAX_DIST
                    const env  = (1 - norm) * (1 - norm)

                    const r = BASE_R + wave * env * WAVE_R
                    const a = BASE_A + wave * env * WAVE_A

                    ctx.beginPath()
                    ctx.arc(x, y, r, 0, Math.PI * 2)
                    ctx.fillStyle = `rgba(221,183,255,${a.toFixed(3)})`
                    ctx.fill()
                }
            }

            raf = requestAnimationFrame(drawFrame)
        }

        /* ── events ──────────────────────────────────────────── */
        const onMove = (e) => {
            mx = e.clientX
            my = e.clientY
            if (!active) {
                active = true
                raf = requestAnimationFrame(drawFrame)
            }
        }

        const onLeave = () => {
            active = false
            cancelAnimationFrame(raf)
            raf = null
            drawBase()
        }

        resize()
        window.addEventListener('resize',      resize,  { passive: true })
        window.addEventListener('mousemove',   onMove,  { passive: true })
        document.addEventListener('mouseleave', onLeave)

        return () => {
            cancelAnimationFrame(raf)
            window.removeEventListener('resize',      resize)
            window.removeEventListener('mousemove',   onMove)
            document.removeEventListener('mouseleave', onLeave)
        }
    }, [])

    return (
        <canvas
            ref={canvasRef}
            className="fixed inset-0 pointer-events-none"
            style={{ zIndex: 0 }}
        />
    )
}
