import { useEffect, useRef } from 'react'

/**
 * Móvil 3D hecho con CSS (sin WebGL): marco con grosor, isla, reflejo y sombra de contacto.
 * La pantalla muestra un vídeo (se reproduce solo cuando está en pantalla) o una imagen.
 * Con ratón, se inclina siguiendo el cursor; con movimiento reducido o en táctil se queda quieto.
 *
 * <PhoneMockup src={asset('videos/short.mp4')} poster={asset('videos/short.jpg')} alt="Short de marca" />
 */
type Props = {
  src: string
  poster?: string
  alt: string
  ancho?: number                          // ancho del móvil en px (alto ≈ 2.05 × ancho)
  inclinacion?: { x: number; y: number }  // grados en reposo
  interactivo?: boolean
  marco?: string                          // color del marco
  className?: string
}

export default function PhoneMockup({ src, poster, alt, ancho = 300, inclinacion = { x: 8, y: -18 },
  interactivo = true, marco = '#101218', className = '' }: Props) {
  const scene = useRef<HTMLDivElement>(null), body = useRef<HTMLDivElement>(null)
  const glare = useRef<HTMLDivElement>(null), video = useRef<HTMLVideoElement>(null)
  const esVideo = /\.(mp4|webm|mov)(\?|#|$)/i.test(src)
  const alto = Math.round(ancho * 2.05), radio = ancho * 0.17, bisel = Math.max(7, ancho * 0.034)
  const grosor = Math.max(6, ancho * 0.03), capas = 8

  useEffect(() => {
    const el = scene.current!, b = body.current!, g = glare.current!
    const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches
    const pon = (rx: number, ry: number) => {
      b.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`
      g.style.background = `linear-gradient(${110 + ry * 2.5}deg, transparent 30%, rgba(255,255,255,${0.08 + Math.abs(ry) / 250}) 47%, transparent 60%)`
    }
    pon(inclinacion.x, inclinacion.y)

    let visible = false
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      const v = video.current
      if (v && !reducido) visible ? v.play().catch(() => {}) : v.pause()
    }, { threshold: 0.15 })
    io.observe(el)
    if (!interactivo || reducido || !matchMedia('(hover: hover)').matches) return () => io.disconnect()

    let raf = 0, tx = inclinacion.x, ty = inclinacion.y, cx = tx, cy = ty
    const mover = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      const nx = (e.clientX - (r.left + r.width / 2)) / innerWidth, ny = (e.clientY - (r.top + r.height / 2)) / innerHeight
      ty = inclinacion.y + nx * 28; tx = inclinacion.x - ny * 18
    }
    const tick = () => {
      raf = requestAnimationFrame(tick)
      if (!visible || (Math.abs(tx - cx) < 0.01 && Math.abs(ty - cy) < 0.01)) return
      cx += (tx - cx) * 0.08; cy += (ty - cy) * 0.08; pon(cx, cy)
    }
    addEventListener('pointermove', mover); raf = requestAnimationFrame(tick)
    return () => { removeEventListener('pointermove', mover); cancelAnimationFrame(raf); io.disconnect() }
  }, [inclinacion.x, inclinacion.y, interactivo])

  const capa = { position: 'absolute', inset: 0, borderRadius: radio } as const
  return (
    <div ref={scene} className={className} style={{ position: 'relative', width: ancho, height: alto, perspective: ancho * 5 }}>
      <div aria-hidden style={{ position: 'absolute', left: '8%', right: '8%', bottom: -ancho * 0.1, height: ancho * 0.14,
        borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(10,19,48,.38), transparent)', filter: 'blur(8px)' }} />
      <div ref={body} style={{ position: 'relative', width: '100%', height: '100%', transformStyle: 'preserve-3d', willChange: 'transform' }}>
        {/* Canto: capas apiladas hacia atrás para que el móvil tenga grosor al girar */}
        {Array.from({ length: capas }, (_, i) => (
          <div key={i} aria-hidden style={{ ...capa, transform: `translateZ(${-((i + 1) * grosor) / capas}px)`,
            background: `linear-gradient(90deg, #3b3f4a, ${marco} 18%, #2a2e37 50%, ${marco} 82%, #3b3f4a)` }} />
        ))}
        <div style={{ ...capa, background: marco, padding: bisel,
          boxShadow: 'inset 0 0 0 1.5px rgba(255,255,255,.14), inset 0 0 0 3px rgba(0,0,0,.55), 0 40px 80px -30px rgba(10,19,48,.45)' }}>
          <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden', background: '#000', borderRadius: radio - bisel * 0.85 }}>
            {esVideo
              ? <video ref={video} src={src} poster={poster} muted loop playsInline preload="metadata" aria-label={alt}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
              : <img src={src} alt={alt} loading="lazy" decoding="async"
                  style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />}
            <div aria-hidden style={{ position: 'absolute', top: bisel * 0.9, left: '50%', width: ancho * 0.3, height: ancho * 0.085,
              transform: 'translateX(-50%)', borderRadius: 999, background: '#000' }} />
            <div ref={glare} aria-hidden style={{ position: 'absolute', inset: 0, pointerEvents: 'none', mixBlendMode: 'screen' }} />
          </div>
        </div>
      </div>
    </div>
  )
}
