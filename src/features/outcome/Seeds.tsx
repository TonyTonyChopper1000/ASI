import { useEffect, useRef } from 'react'

const GOLDEN_ANGLE = 2.399963

interface Props {
  total: number
  grounded: number
  count: number
}

/** One dot for every proposal, packed like the seeds of a sunflower. */
export function Seeds({ total, grounded, count }: Props) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current!
    const draw = () => {
      const { clientWidth: w, clientHeight: h } = canvas
      const ratio = Math.min(devicePixelRatio || 1, 2)
      canvas.width = Math.round(w * ratio)
      canvas.height = Math.round(h * ratio)
      const g = canvas.getContext('2d')!
      g.scale(ratio, ratio)
      const unit = Math.max(0, Math.min(w, h) / 2 - 8) / Math.sqrt(total)
      for (let i = 0; i < total; i++) {
        const a = i * GOLDEN_ANGLE
        const r = unit * Math.sqrt(i + 0.5)
        const built = i < count
        g.beginPath()
        g.arc(w / 2 + r * Math.cos(a), h / 2 + r * Math.sin(a), unit * (built ? 0.72 : 0.5), 0, Math.PI * 2)
        if (built) {
          g.fillStyle = i < grounded ? '#ffc400' : '#fff'
          g.fill()
        } else {
          g.strokeStyle = '#ffffff99'
          g.lineWidth = 1.3
          g.stroke()
        }
      }
    }
    const observer = new ResizeObserver(draw)
    observer.observe(canvas)
    return () => observer.disconnect()
  }, [total, grounded, count])
  return <canvas ref={ref} className="seeds" role="img" aria-label={`${total} dots, one for each proposal. ${count} are filled in as grounded.`} />
}
