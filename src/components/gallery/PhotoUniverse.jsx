import { useEffect, useMemo, useRef, useState } from 'react'
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { getPhotos } from '../../config/photos'
import useMedia from '../../hooks/useMedia'
import PhotoImage from './PhotoImage'

// DESIGN C — floating photo universe. [x%, y%, depth(z px), width px, rotZ°, rotY°, float s]
const DESKTOP = [
  [8, 14, -260, 150, -8, 14, 9], [30, 6, -120, 170, 6, -10, 11], [56, 12, -340, 130, -4, 18, 10], [78, 8, -60, 200, 9, -14, 12],
  [14, 56, 40, 230, -6, 10, 10], [40, 44, -200, 150, 5, -16, 13], [62, 58, 120, 270, -9, 12, 9], [84, 52, -150, 160, 7, -12, 11],
  [26, 80, -80, 170, 4, 10, 12], [50, 78, -300, 130, -7, -14, 10],
]
const MOBILE = [
  [6, 8, -160, 110, -8, 12, 9], [52, 5, -60, 130, 6, -10, 11], [26, 24, 20, 150, -4, 10, 10], [58, 34, -120, 112, 8, -12, 12],
  [4, 46, -40, 130, -6, 12, 10], [50, 56, 40, 160, 5, -10, 13], [8, 70, -100, 118, -9, 12, 9], [56, 78, -180, 110, 7, -12, 11],
  [28, 88, 0, 130, 4, 10, 12], [60, 14, -260, 90, -7, -14, 10],
]

function Stars() {
  const ref = useRef(null)
  useEffect(() => {
    const c = ref.current, ctx = c.getContext('2d'), dpr = Math.min(2, window.devicePixelRatio || 1)
    let stars = [], raf, t = 0, vis = true
    const size = () => {
      const w = c.clientWidth, h = c.clientHeight; c.width = w * dpr; c.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const n = Math.round((w * h) / 2600)
      stars = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h, r: Math.random() ** 3 * 1.5 + .25, a: .35 + Math.random() * .65, tw: Math.random() < .12 ? .6 + Math.random() * 1.6 : 0, p: Math.random() * 6, tint: Math.random() < .12 ? '#ffd6c0' : Math.random() < .2 ? '#cfe0ff' : '#ffffff' }))
      draw()
    }
    const draw = () => {
      ctx.clearRect(0, 0, c.clientWidth, c.clientHeight)
      for (const s of stars) { ctx.globalAlpha = s.tw ? s.a * (.55 + .45 * Math.sin(t * s.tw + s.p)) : s.a; ctx.fillStyle = s.tint; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 7); ctx.fill() }
    }
    const loop = () => { raf = requestAnimationFrame(loop); if (vis) { t += .016; draw() } }
    size(); loop()
    const ro = new ResizeObserver(size); ro.observe(c)
    const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting }); io.observe(c)
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect() }
  }, [])
  return <canvas ref={ref} className="stars" aria-hidden />
}

function Float({ p, i, def, mx, my, focus, setFocus }) {
  const [l, t, z, w, rz, ry, fl] = def
  const depth = (z + 360) / 700 // 0 far … 1 near — nearer photos shift more with the mouse
  const x = useTransform(mx, v => v * (20 + depth * 70)), y = useTransform(my, v => v * (14 + depth * 46))
  const on = focus === i
  return (
    <motion.div className={`uni-item ${on ? 'on' : ''}`} style={{ left: l + '%', top: t + '%', width: w, x, y, z, rotateZ: rz, rotateY: ry, zIndex: on ? 50 : Math.round(z + 400) }}
      initial={{ opacity: 0, scale: .6 }} whileInView={{ opacity: .55 + depth * .45, scale: 1 }} viewport={{ once: true }} transition={{ duration: 1.1, delay: i * .08 }}>
      <div className="uni-float" style={{ animationDuration: fl + 's', animationDelay: -i * 1.7 + 's' }} onClick={() => setFocus(f => (f === i ? null : i))}>
        <div className="uni-card">
          <PhotoImage photo={p} seed={i + 5} /><span className="uni-gloss" />
          <div className="uni-cap">{p.caption || ''}</div>
        </div>
      </div>
    </motion.div>
  )
}

export default function PhotoUniverse() {
  const mobile = useMedia('(max-width: 720px)')
  const photos = useMemo(() => getPhotos('photoUniverse', 10), [])
  const layout = mobile ? MOBILE : DESKTOP
  const rx = useMotionValue(0), ry = useMotionValue(0)
  const mx = useSpring(rx, { stiffness: 60, damping: 16 }), my = useSpring(ry, { stiffness: 60, damping: 16 })
  const tiltX = useTransform(my, v => -v * 7), tiltY = useTransform(mx, v => v * 9)
  const [focus, setFocus] = useState(null)
  // mouse (or finger drag) position, -0.5 … 0.5, drives the parallax
  const move = e => {
    const r = e.currentTarget.getBoundingClientRect()
    rx.set((e.clientX - r.left) / r.width - 0.5); ry.set((e.clientY - r.top) / r.height - 0.5)
  }
  const leave = () => { rx.set(0); ry.set(0) }
  return (
    <div className="uni" onPointerMove={move} onPointerLeave={leave}>
      <Stars />
      <div className="uni-nebula" aria-hidden />
      <motion.div className="uni-stage" style={{ rotateX: tiltX, rotateY: tiltY }}>
        {photos.map((p, i) => <Float key={p.id} p={p} i={i} def={layout[i]} mx={mx} my={my} focus={focus} setFocus={setFocus} />)}
      </motion.div>
    </div>
  )
}
