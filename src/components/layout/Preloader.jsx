import { useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import {
  getLenis,
  markIntroDone,
  rememberPreloaderSeen,
  shouldPlayPreloader,
} from '../../lib/motion'
import './Preloader.css'

function Preloader() {
  const [visible, setVisible] = useState(shouldPlayPreloader)
  const rootRef = useRef(null)
  const counterRef = useRef(null)

  useLayoutEffect(() => {
    if (!visible) {
      markIntroDone()
      return undefined
    }

    const lenis = getLenis()
    lenis?.stop()
    window.scrollTo(0, 0)

    const ctx = gsap.context(() => {
      const count = { value: 0 }

      gsap
        .timeline({
          onComplete: () => {
            rememberPreloaderSeen()
            lenis?.start()
            setVisible(false)
          },
        })
        .from('.preloader__name span', {
          yPercent: 110,
          duration: 0.8,
          ease: 'power4.out',
          stagger: 0.06,
        })
        .to(
          count,
          {
            value: 100,
            duration: 1.3,
            ease: 'power2.inOut',
            onUpdate: () => {
              if (counterRef.current) {
                counterRef.current.textContent = String(Math.round(count.value)).padStart(3, '0')
              }
            },
          },
          0,
        )
        .to('.preloader__bar span', { scaleX: 1, duration: 1.3, ease: 'power2.inOut' }, 0)
        .to('.preloader__content', { autoAlpha: 0, y: -30, duration: 0.45, ease: 'power2.in' })
        // Let the Hero start animating while the curtain lifts.
        .add(markIntroDone, '-=0.05')
        .to(rootRef.current, { yPercent: -100, duration: 0.9, ease: 'power4.inOut' }, '<')
    }, rootRef)

    return () => {
      ctx.revert()
      lenis?.start()
    }
  }, [visible])

  if (!visible) return null

  return (
    <div className="preloader" ref={rootRef} aria-hidden="true">
      <div className="preloader__content">
        <p className="preloader__name">
          {'Nada.'.split('').map((letter, index) => (
            <span key={index} className={letter === '.' ? 'preloader__dot' : undefined}>
              {letter}
            </span>
          ))}
        </p>
        <p className="preloader__tagline">Computer Engineer · Full-Stack Developer</p>
        <div className="preloader__bar">
          <span />
        </div>
        <p className="preloader__counter" ref={counterRef}>
          000
        </p>
      </div>
    </div>
  )
}

export default Preloader
