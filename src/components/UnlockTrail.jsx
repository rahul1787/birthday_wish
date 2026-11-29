import { useMemo } from 'react'
import useMedia from '../hooks/useMedia'
import './UnlockTrail.css'

// PIN-unlock background: the blue night sky with twinkling stars (no line, glow or trail). Pure CSS animation, no JS loops.

// Anchor curve (viewBox 1003 x 777). It is NOT drawn; it only fixes where the existing sparkle stars sit.
const PTS = [[-40, 366], [0, 376], [60, 396], [120, 458], [170, 490], [220, 512], [280, 495], [330, 512], [390, 530], [450, 550],
  [520, 582], [580, 612], [640, 642], [700, 640], [760, 636], [820, 652], [880, 622], [940, 602], [1003, 607], [1043, 610]]

// Catmull-Rom -> cubic Bezier, so the curve passes smoothly through every point.
const seg = i => {
  const p0 = PTS[Math.max(i - 1, 0)], p1 = PTS[i], p2 = PTS[i + 1], p3 = PTS[Math.min(i + 2, PTS.length - 1)]
  return [p1, [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6], p2]
}
const at = (i, t) => {
  const [p0, p1, p2, p3] = seg(i), u = 1 - t
  return [0, 1].map(k => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k])
}

// Small seeded random generator: the "random" layout is identical on every load (no jumping on re-render).
const rng = seed => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }

// Four-point sparkle stars (existing ones, kept as they were).
const sparkle = (x, y, s) => `M${x} ${y - s}Q${x + s * .14} ${y - s * .14} ${x + s} ${y}Q${x + s * .14} ${y + s * .14} ${x} ${y + s}Q${x - s * .14} ${y + s * .14} ${x - s} ${y}Q${x - s * .14} ${y - s * .14} ${x} ${y - s}Z`
const TRAIL_STARS = (() => {
  const r = rng(21), out = []
  for (let n = 0; n < 13; n++) {
    const i = 1 + Math.floor(r() * (PTS.length - 3)), [x, y] = at(i, r()), side = r() < .5 ? -1 : 1
    out.push({ x: x + (r() - .5) * 60, y: y + side * (34 + r() * 90), s: 4 + r() * 8, gold: r() < .45, d: 2.6 + r() * 3.6, dl: -r() * 6, lo: .15 + r() * .3 })
  }
  return out
})()

// Stars across the whole screen (percent positions): tiny white ones plus a few golden / glowing ones. Never in rows, never crowded.
const makeField = n => {
  const r = rng(99), pts = []
  for (let tries = 0; pts.length < n && tries < n * 60; tries++) {
    const p = { x: 1.5 + r() * 97, y: 2 + r() * 96 }
    if (pts.every(q => Math.hypot((p.x - q.x) * 1.5, p.y - q.y) > 7.5)) pts.push(p)
  }
  return pts.map(p => {
    const k = r(), kind = k < .14 ? 'spark' : k < .5 ? 'glow' : 'tiny'
    return { ...p, kind, gold: r() < .22, s: kind === 'spark' ? 9 + r() * 7 : kind === 'glow' ? 2.2 + r() * 1.4 : 1.2 + r() * 1.1, d: 2.4 + r() * 4.6, dl: -r() * 7, lo: .12 + r() * .35 }
  })
}

// Extra tiny stars (added on top of the existing ones): small white stars, a few golden, some with a soft glow. Fixed positions, never in rows or crowded.
const makeExtra = (n, avoid) => {
  const r = rng(313), pts = []
  for (let tries = 0; pts.length < n && tries < n * 80; tries++) {
    const p = { x: 1.5 + r() * 97, y: 2 + r() * 96 }
    if (avoid.every(q => Math.hypot((p.x - q.x) * 1.5, p.y - q.y) > 5) && pts.every(q => Math.hypot((p.x - q.x) * 1.5, p.y - q.y) > 6)) pts.push(p)
  }
  return pts.map(p => {
    const glow = r() < .3
    return { ...p, kind: glow ? 'glow' : 'tiny', gold: r() < .22, s: glow ? 2 + r() * 1.2 : 1 + r() * 1.1, d: 2.2 + r() * 5, dl: -r() * 8, lo: .08 + r() * .3 }
  })
}

export default function UnlockTrail() {
  const mobile = useMedia('(max-width: 720px)')
  const field = useMemo(() => makeField(mobile ? 26 : 44), [mobile])
  const extra = useMemo(() => makeExtra(mobile ? 18 : 32, field), [mobile, field])
  const k = mobile ? 1.9 : 1 // keeps the sparkle size on narrow screens, where the artwork is scaled down

  return (
    <div className="ut" aria-hidden>
      <div className="ut-stars">
        {[...field, ...extra].map((s, i) => (
          <span key={i} className={`ut-star ut-${s.kind}${s.gold ? ' ut-gold' : ''}`}
            style={{ left: s.x + '%', top: s.y + '%', width: s.s, height: s.s, '--d': s.d + 's', '--dl': s.dl + 's', '--lo': s.lo }} />
        ))}
      </div>
      <svg className="ut-svg" viewBox={mobile ? '0 0 1003 777' : '0 30 1003 777'} preserveAspectRatio={mobile ? 'xMidYMax meet' : 'xMidYMid slice'}>
        {TRAIL_STARS.map((s, i) => (
          <path key={i} className="ut-tstar" d={sparkle(+s.x.toFixed(1), +s.y.toFixed(1), +(s.s * (k > 1 ? 1.6 : 1)).toFixed(1))}
            fill={s.gold ? '#f0cb78' : '#fff'} style={{ '--d': s.d + 's', '--dl': s.dl + 's', '--lo': s.lo }} />
        ))}
      </svg>
    </div>
  )
}
