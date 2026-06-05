import { useEffect, useRef } from 'react'

const SPACING  = 24      // px between dots
const BASE_R   = 0.9     // dot radius at rest
const WAVE_R   = 2.8     // extra radius at wave peak
const BASE_A   = 0.06    // dot alpha at rest
const WAVE_A   = 0.55    // extra alpha at wave peak
const WAVELENGTH = 90    // px per wave cycle
const SPEED    = 1.2     // wave cycles per second

export default function DotGrid() {
    const canvasRef = useRef(null)

    useEffect(() => {
        const canvas = canvasRef.current
        const ctx = canvas.getContext('2d')
        let raf

        const resize = () => {
            canvas.width  = window.innerWidth
            canvas.height = window.innerHeight
        }
        resize()
        window.addEventListener('resize', resize, { passive: true })

        const draw = (timestamp) => {
            const t = timestamp * 0.001
            const W = canvas.width
            const H = canvas.height
            ctx.clearRect(0, 0, W, H)

            const cx = W / 2
            const cy = H / 2
            // max possible distance (corner of viewport)
            const maxDist = Math.sqrt(cx * cx + cy * cy)

            for (let x = SPACING / 2; x < W + SPACING; x += SPACING) {
                for (let y = SPACING / 2; y < H + SPACING; y += SPACING) {
                    const dx = x - cx
                    const dy = y - cy
                    const dist = Math.sqrt(dx * dx + dy * dy)
                    const normDist = dist / maxDist  // 0 at center → 1 at corner

                    // Outward ripple: sin(dist/wavelength − time×speed)
                    const phase = (dist / WAVELENGTH) - (t * SPEED * Math.PI * 2)
                    const wave  = Math.sin(phase) * 0.5 + 0.5  // 0..1

                    // Envelope: full amplitude at center, tapers at edges
                    // sqrt gives a softer falloff than linear
                    const envelope = Math.sqrt(Math.max(0, 1 - normDist))

                    const r = BASE_R + wave * envelope * WAVE_R
                    const a = BASE_A + wave * envelope * WAVE_A

                    ctx.beginPath()
                    ctx.arc(x, y, r, 0, Math.PI * 2)
                    ctx.fillStyle = `rgba(221,183,255,${a.toFixed(3)})`
                    ctx.fill()
                }
            }

            raf = requestAnimationFrame(draw)
        }

        raf = requestAnimationFrame(draw)

        return () => {
            cancelAnimationFrame(raf)
            window.removeEventListener('resize', resize)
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
