import { useEffect, useMemo, useRef } from "react"

// Dotted globe centred on the Horn of Africa with arcs from Bosaso to four labels on its right.
// draw(lonDeg, arcProgress[]) redraws it imperatively; dots are grouped by depth into three
// paths, so one redraw is a handful of attribute writes (cheap enough to run on scroll).
const RAD = Math.PI / 180
const CX = 108, CY = 110, R = 90, LAT0 = 12 * RAD
const SL0 = Math.sin(LAT0), CL0 = Math.cos(LAT0)
export const ARC_Y = [27.5, 82.5, 137.5, 192.5]
const RADII = [0.85, 1.2, 1.55]
const BOS_LA = 11.28 * RAD, BOS_LO = 49.18 * RAD

export type GlobeHandle = { draw: (lonDeg: number, arcQ: number[]) => void }

export function Globe({ handle }: { handle: (h: GlobeHandle) => void }) {
  const svg = useRef<SVGSVGElement>(null)
  const pts = useMemo(() => {
    const p: [number, number, number][] = [] // [sinLat, cosLat, lon]
    for (let la = -80; la <= 80; la += 7) for (let lo = -180; lo < 180; lo += 7) p.push([Math.sin(la * RAD), Math.cos(la * RAD), lo * RAD])
    return p
  }, [])

  useEffect(() => {
    const el = svg.current
    if (!el) return
    const dots = Array.from(el.querySelectorAll<SVGPathElement>(".g-dot"))
    const arcs = Array.from(el.querySelectorAll<SVGPathElement>(".g-arc"))
    const ends = Array.from(el.querySelectorAll<SVGCircleElement>(".g-end"))
    const marks = Array.from(el.querySelectorAll<SVGCircleElement>(".g-home, .g-pulse"))
    const draw = (lonDeg: number, arcQ: number[]) => {
      const lon0 = lonDeg * RAD
      const d = ["", "", ""]
      for (const [sla, cla, lo] of pts) {
        const dl = lo - lon0, cdl = Math.cos(dl), c = SL0 * sla + CL0 * cla * cdl
        if (c <= 0.04) continue
        const b = c > 0.66 ? 2 : c > 0.33 ? 1 : 0, r = RADII[b]
        const x = CX + R * cla * Math.sin(dl), y = CY - R * (CL0 * sla - SL0 * cla * cdl)
        d[b] += `M${(x - r).toFixed(1)} ${y.toFixed(1)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`
      }
      dots.forEach((p, i) => p.setAttribute("d", d[i]))
      const dl = BOS_LO - lon0
      const bx = CX + R * Math.cos(BOS_LA) * Math.sin(dl)
      const by = CY - R * (CL0 * Math.sin(BOS_LA) - SL0 * Math.cos(BOS_LA) * Math.cos(dl))
      marks.forEach((m) => { m.setAttribute("cx", bx.toFixed(1)); m.setAttribute("cy", by.toFixed(1)) })
      arcs.forEach((a, i) => {
        const ey = ARC_Y[i], qx = (bx + 240) / 2 + 10, qy = Math.min(by, ey) - 34
        a.setAttribute("d", `M${bx.toFixed(1)} ${by.toFixed(1)} Q${qx.toFixed(1)} ${qy.toFixed(1)} 237 ${ey}`)
        const L = a.getTotalLength() || 1, q = arcQ[i] ?? 1
        a.style.strokeDasharray = String(L)
        a.style.strokeDashoffset = (L * (1 - q)).toFixed(1)
        ends[i].style.opacity = String(Math.min(1, Math.max(0, (q - 0.85) / 0.15)))
      })
    }
    draw(45, [1, 1, 1, 1])
    handle({ draw })
  }, [pts, handle])

  return (
    <svg ref={svg} className="block h-auto w-full" viewBox="0 0 240 220" aria-hidden>
      <circle className="g-rim" cx={CX} cy={CY} r={R} />
      <path className="g-dot" opacity=".26" />
      <path className="g-dot" opacity=".48" />
      <path className="g-dot" opacity=".76" />
      {ARC_Y.map((ey) => (
        <g key={ey}><path className="g-arc" /><circle className="g-end" cx="237" cy={ey} r="2.6" /></g>
      ))}
      <circle className="g-pulse" r="3.5" />
      <circle className="g-home" r="3.8" />
    </svg>
  )
}
