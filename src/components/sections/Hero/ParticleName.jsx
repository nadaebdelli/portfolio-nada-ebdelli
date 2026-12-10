import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import useCanvasLoop from '../../../hooks/useCanvasLoop'
import { introReady, prefersReducedMotion, readPalette, withAlpha } from '../../../lib/motion'

const REPEL_RADIUS = 90

/**
 * Re-draws the hero name ("Nada.") as particles that assemble after the intro,
 * shy away from the cursor and scatter into a starfield as the hero scrolls away.
 * The real text stays in the DOM (made transparent) for SEO and screen readers.
 * Renders into its parent section, which must be position: relative.
 */
function ParticleName({ targetSelector }) {
  const canvasRef = useRef(null)
  const [enabled] = useState(() => !prefersReducedMotion())
  const live = useRef({ started: false, scatter: 0, mouse: { x: -9999, y: -9999 } })

  useEffect(() => {
    const canvas = canvasRef.current
    if (!enabled || !canvas) return undefined
    const hero = canvas.parentElement
    hero.classList.add('hero--particles')
    let cancelled = false
    introReady.then(() => {
      if (!cancelled) live.current.started = true
    })

    const trigger = ScrollTrigger.create({
      trigger: hero,
      start: 'top top',
      end: 'bottom top',
      scrub: true,
      onUpdate: (self) => {
        live.current.scatter = self.progress
      },
    })

    const move = (event) => {
      if (event.pointerType !== 'mouse') return
      const rect = canvas.getBoundingClientRect()
      live.current.mouse = { x: event.clientX - rect.left, y: event.clientY - rect.top }
    }
    const leave = () => {
      live.current.mouse = { x: -9999, y: -9999 }
    }
    window.addEventListener('pointermove', move, { passive: true })
    document.documentElement.addEventListener('pointerleave', leave)

    return () => {
      cancelled = true
      trigger.kill()
      hero.classList.remove('hero--particles')
      window.removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('pointerleave', leave)
    }
  }, [enabled])

  useCanvasLoop(canvasRef, {
    enabled,
    setup: ({ width, height, previous }) => {
      const hero = canvasRef.current.parentElement
      const target = hero.querySelector(targetSelector)
      const copy = hero.querySelector('.hero__copy')
      if (!target) return previous

      // Where the name sits inside the hero, ignoring the scroll-out drift of the copy.
      const canvasBox = canvasRef.current.getBoundingClientRect()
      const box = target.getBoundingClientRect()
      const drift = copy
        ? Number(gsap.getProperty(copy, 'y')) +
          (Number(gsap.getProperty(copy, 'yPercent')) * copy.offsetHeight) / 100
        : 0
      const left = box.left - canvasBox.left
      const middle = box.top - canvasBox.top - drift + box.height / 2

      // Rasterise the name off screen and sample its filled pixels.
      const styles = getComputedStyle(target)
      const fontSize = parseFloat(styles.fontSize)
      const offscreen = document.createElement('canvas')
      offscreen.width = Math.ceil(width)
      offscreen.height = Math.ceil(height)
      const draft = offscreen.getContext('2d', { willReadFrequently: true })
      draft.font = `${styles.fontWeight} ${styles.fontSize} ${styles.fontFamily}`
      if ('letterSpacing' in draft) draft.letterSpacing = styles.letterSpacing
      draft.textBaseline = 'middle'
      draft.fillStyle = '#000'
      draft.fillText(target.textContent, left, middle)

      const pixels = draft.getImageData(0, 0, offscreen.width, offscreen.height).data
      const gap = Math.max(3, Math.round(fontSize / 26))
      const targets = []
      for (let y = 0; y < offscreen.height; y += gap) {
        for (let x = 0; x < offscreen.width; x += gap) {
          if (pixels[(y * offscreen.width + x) * 4 + 3] > 128) targets.push([x, y])
        }
      }
      const limit = width < 700 ? 650 : 1400
      const picked = gsap.utils.shuffle(targets).slice(0, limit)

      const old = previous?.particles ?? []
      const particles = picked.map(([tx, ty], index) => {
        const existing = old[index]
        return {
          x: existing?.x ?? Math.random() * width,
          y: existing?.y ?? Math.random() * height,
          vx: 0,
          vy: 0,
          alpha: existing?.alpha ?? 0,
          tx,
          ty,
          // Where this particle drifts to as the hero scrolls away.
          sx: Math.random() * width,
          sy: Math.random() * height,
          size: 1.6 + Math.random() * 1.4,
          light: Math.random() < 0.3,
          seed: Math.random() * Math.PI * 2,
        }
      })
      return { particles, palette: readPalette() }
    },
    draw: ({ ctx, width, height, time, state }) => {
      ctx.clearRect(0, 0, width, height)
      if (!state || !live.current.started) return

      const { particles, palette } = state
      const scatter = gsap.parseEase('sine.out')(live.current.scatter)
      const { x: mouseX, y: mouseY } = live.current.mouse
      const strong = withAlpha(palette.primary, 1)
      const light = withAlpha(palette.primaryLight, 1)

      for (const particle of particles) {
        const goalX = particle.tx + (particle.sx - particle.tx) * scatter
        const goalY = particle.ty + (particle.sy - particle.ty) * scatter

        const dx = particle.x - mouseX
        const dy = particle.y - mouseY
        const distance = Math.hypot(dx, dy)
        if (distance < REPEL_RADIUS && distance > 0.01) {
          const force = (1 - distance / REPEL_RADIUS) * 5
          particle.vx += (dx / distance) * force
          particle.vy += (dy / distance) * force
        }

        particle.vx = (particle.vx + (goalX - particle.x) * 0.055) * 0.8
        particle.vy = (particle.vy + (goalY - particle.y) * 0.055) * 0.8
        particle.x += particle.vx
        particle.y += particle.vy
        particle.alpha += (1 - particle.alpha) * 0.04

        const twinkle = 1 - scatter * (0.5 + 0.35 * Math.sin(time * 2.2 + particle.seed))
        ctx.globalAlpha = particle.alpha * twinkle
        ctx.fillStyle = particle.light ? light : strong
        const size = particle.size * (1 - scatter * 0.3)
        ctx.fillRect(particle.x - size / 2, particle.y - size / 2, size, size)
      }
      ctx.globalAlpha = 1
    },
  })

  if (!enabled) return null
  return <canvas ref={canvasRef} className="hero__particles" aria-hidden="true" />
}

export default ParticleName
