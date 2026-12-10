import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { MOTION_OK } from '../../../lib/motion'
import './ProcessMarquee.css'

const principles = [
  'Understand the need',
  'Define use cases',
  'Build with purpose',
  'Validate the details',
  'Improve continuously',
]

function ProcessGroup() {
  return (
    <div className="process-marquee__group">
      {principles.map((principle) => (
        <span className="process-marquee__item" key={principle}>
          {principle}
          <span className="process-marquee__dot" aria-hidden="true" />
        </span>
      ))}
    </div>
  )
}

function ProcessMarquee() {
  const rootRef = useRef(null)
  const trackRef = useRef(null)

  // Scroll-reactive marquee: speeds up with scroll velocity, follows scroll direction
  // and leans into fast scrolls.
  useLayoutEffect(() => {
    const media = gsap.matchMedia()

    media.add(MOTION_OK, () => {
      const root = rootRef.current
      const track = trackRef.current
      root.classList.add('process-marquee--scripted')

      const loop = gsap.to(track, { xPercent: -50, duration: 34, ease: 'none', repeat: -1 })
      // Start deep inside the repeats so a negative timeScale (scrolling up) can run backwards.
      loop.totalTime(loop.duration() * 1000)
      const skewTo = gsap.quickTo(track, 'skewX', { duration: 0.4, ease: 'power3.out' })
      let direction = 1

      const trigger = ScrollTrigger.create({
        onUpdate: (self) => {
          const velocity = self.getVelocity()
          if (self.direction !== direction) direction = self.direction
          const boost = Math.min(Math.abs(velocity) / 250, 6)
          gsap.to(loop, {
            timeScale: direction * (1 + boost),
            duration: 0.25,
            overwrite: true,
            onComplete: () => gsap.to(loop, { timeScale: direction, duration: 1.2 }),
          })
          skewTo(gsap.utils.clamp(-8, 8, velocity / -250))
        },
      })

      const settle = gsap.delayedCall(0.2, () => skewTo(0)).pause()
      const onScrollEnd = () => settle.restart(true)
      window.addEventListener('scroll', onScrollEnd, { passive: true })

      const pause = () => gsap.to(loop, { timeScale: 0, duration: 0.5, overwrite: true })
      const resume = () => gsap.to(loop, { timeScale: direction, duration: 0.5, overwrite: true })
      root.addEventListener('mouseenter', pause)
      root.addEventListener('mouseleave', resume)

      return () => {
        trigger.kill()
        settle.kill()
        window.removeEventListener('scroll', onScrollEnd)
        root.removeEventListener('mouseenter', pause)
        root.removeEventListener('mouseleave', resume)
        root.classList.remove('process-marquee--scripted')
      }
    })

    return () => media.revert()
  }, [])

  return (
    <div className="process-marquee" ref={rootRef}>
      <p className="process-marquee__accessible">
        My approach: understand the need, define use cases, build with purpose,
        validate the details, and improve continuously.
      </p>
      <div className="process-marquee__track" aria-hidden="true" ref={trackRef}>
        <ProcessGroup />
        <ProcessGroup />
      </div>
    </div>
  )
}

export default ProcessMarquee
