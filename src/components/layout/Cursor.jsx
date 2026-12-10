import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import './Cursor.css'

const INTERACTIVE = 'a, button, video, [role="button"]'

/** Soft follower ring for mouse users; grows over links and buttons. */
function Cursor() {
  const dotRef = useRef(null)
  const ringRef = useRef(null)

  useLayoutEffect(() => {
    const media = gsap.matchMedia()

    media.add('(prefers-reduced-motion: no-preference) and (pointer: fine)', () => {
      const dot = dotRef.current
      const ring = ringRef.current
      gsap.set([dot, ring], { xPercent: -50, yPercent: -50, autoAlpha: 0 })

      const dotX = gsap.quickTo(dot, 'x', { duration: 0.12, ease: 'power3.out' })
      const dotY = gsap.quickTo(dot, 'y', { duration: 0.12, ease: 'power3.out' })
      const ringX = gsap.quickTo(ring, 'x', { duration: 0.5, ease: 'power3.out' })
      const ringY = gsap.quickTo(ring, 'y', { duration: 0.5, ease: 'power3.out' })

      let shown = false
      const move = (event) => {
        if (event.pointerType !== 'mouse') return
        if (!shown) {
          shown = true
          gsap.set([dot, ring], { x: event.clientX, y: event.clientY })
          gsap.to([dot, ring], { autoAlpha: 1, duration: 0.3 })
        }
        dotX(event.clientX)
        dotY(event.clientY)
        ringX(event.clientX)
        ringY(event.clientY)

        const hovering = Boolean(event.target.closest?.(INTERACTIVE))
        ring.classList.toggle('cursor__ring--active', hovering)
      }
      const hide = () => {
        shown = false
        gsap.to([dot, ring], { autoAlpha: 0, duration: 0.3 })
      }

      window.addEventListener('pointermove', move, { passive: true })
      document.documentElement.addEventListener('pointerleave', hide)

      return () => {
        window.removeEventListener('pointermove', move)
        document.documentElement.removeEventListener('pointerleave', hide)
      }
    })

    return () => media.revert()
  }, [])

  return (
    <div className="cursor" aria-hidden="true">
      <span className="cursor__ring" ref={ringRef} />
      <span className="cursor__dot" ref={dotRef} />
    </div>
  )
}

export default Cursor
