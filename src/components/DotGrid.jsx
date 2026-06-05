import { useEffect, useRef } from 'react'

const SPACING  = 24    // px between dots
const BASE_R   = 0.9   // resting radius
const PEAK_R   = 3.6   // radius at cursor centre
const BASE_A   = 0.18  // resting alpha
const PEAK_A   = 0.60  // alpha at cursor centre
const MAX_DIST = 220   // px — grow effect fades beyond this

export default function DotGrid() {
    const canvasRef = useRef(null)

    useEffect(() => {
        const canvas = canvasRef.current
        const ctx    = canvas.getContext('2d')
        let raf      = null
        let mx       = -9999
        let my       = -9999

        /* ── draw helpers ─────────────────────────────────────── */
        const drawBase = () => {
            const W = canvas.width, H = canvas.height
            ctx.clearRect(0, 0, W, H)
            ctx.fillStyle = `rgba(221,183,255,${BASE_A})`
            ctx.beginPath()
            for (let x = SPACING / 2; x < W + SPACING; x += SPACING)
                for (let y = SPACING / 2; y < H + SPACING; y += SPACING) {
                    ctx.moveTo(x + BASE_R, y)
                    ctx.arc(x, y, BASE_R, 0, Math.PI * 2)
                }
            ctx.fill()
        }

        const drawGrow = () => {
            raf = null
            const W = canvas.width, H = canvas.height

            // 1. fast base pass — all dots, single batch
            drawBase()

            // 2. grow pass — only dots inside MAX_DIST, drawn on top
            for (let x = SPACING / 2; x < W + SPACING; x += SPACING) {
                for (let y = SPACING / 2; y < H + SPACING; y += SPACING) {
                    const dist = Math.sqrt((x - mx) ** 2 + (y - my) ** 2)
                    if (dist >= MAX_DIST) continue

                    // quadratic falloff: 1 at cursor → 0 at MAX_DIST
                    const t = 1 - dist / MAX_DIST
                    const env = t * t

                    const r = BASE_R + env * (PEAK_R - BASE_R)
                    const a = BASE_A + env * (PEAK_A - BASE_A)

                    ctx.beginPath()
                    ctx.arc(x, y, r, 0, Math.PI * 2)
                    ctx.fillStyle = `rgba(221,183,255,${a.toFixed(3)})`
                    ctx.fill()
                }
            }
        }

        /* ── resize ───────────────────────────────────────────── */
        const resize = () => {
            canvas.width  = window.innerWidth
            canvas.height = window.innerHeight
            drawBase()
        }

        /* ── events ───────────────────────────────────────────── */
        const onMove = (e) => {
            mx = e.clientX
            my = e.clientY
            // throttle redraws to one per animation frame
            if (!raf) raf = requestAnimationFrame(drawGrow)
        }

        const onLeave = () => {
            if (raf) { cancelAnimationFrame(raf); raf = null }
            mx = -9999; my = -9999
            drawBase()
        }

        resize()
        window.addEventListener('resize',       resize,  { passive: true })
        window.addEventListener('mousemove',    onMove,  { passive: true })
        document.addEventListener('mouseleave', onLeave)

        return () => {
            cancelAnimationFrame(raf)
            window.removeEventListener('resize',       resize)
            window.removeEventListener('mousemove',    onMove)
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
