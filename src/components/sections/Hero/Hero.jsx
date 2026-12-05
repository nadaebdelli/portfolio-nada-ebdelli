import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import portrait from '../../../assets/images/nada-portrait.png'
import "./Hero.css";

function Hero() {
  const heroRef = useRef(null)

  useLayoutEffect(() => {
    const media = gsap.matchMedia()

    media.add('(prefers-reduced-motion: no-preference)', () => {
      const timeline = gsap.timeline({ defaults: { ease: 'power3.out' } })

      timeline
        .from('.hero__eyebrow', { autoAlpha: 0, y: 18, duration: 0.6 })
        .from('.hero__title', { autoAlpha: 0, y: 30, duration: 0.8 }, '-=0.3')
        .from('.hero__description', { autoAlpha: 0, y: 22, duration: 0.7 }, '-=0.45')
        .from('.hero__actions', { autoAlpha: 0, y: 14, duration: 0.55 }, '-=0.4')

      gsap.from('.hero__visual', {
        autoAlpha: 0,
        scale: 0.94,
        y: 20,
        duration: 1,
        ease: 'power2.out',
        delay: 0.25,
      })

      gsap.to('.hero__portrait-frame', {
        y: -8,
        duration: 5,
        ease: 'sine.inOut',
        repeat: -1,
        yoyo: true,
        delay: 1.4,
      })

      gsap.to('.hero__orbit--outer', {
        rotation: 360,
        duration: 45,
        ease: 'none',
        repeat: -1,
      })
    }, heroRef)

    media.add(
      '(prefers-reduced-motion: no-preference) and (pointer: fine)',
      () => {
        const visual = heroRef.current?.querySelector('.hero__visual')
        const frame = heroRef.current?.querySelector('.hero__portrait-frame')

        if (!visual || !frame) return

        const tiltX = gsap.quickTo(frame, 'rotationX', {
          duration: 0.55,
          ease: 'power3.out',
        })
        const tiltY = gsap.quickTo(frame, 'rotationY', {
          duration: 0.55,
          ease: 'power3.out',
        })

        const movePortrait = (event) => {
          if (event.pointerType === 'touch') return

          const bounds = visual.getBoundingClientRect()
          const x = ((event.clientX - bounds.left) / bounds.width - 0.5) * 2
          const y = ((event.clientY - bounds.top) / bounds.height - 0.5) * 2

          tiltX(y * -5)
          tiltY(x * 6)
        }

        const resetPortrait = () => {
          tiltX(0)
          tiltY(0)
        }

        visual.addEventListener('pointermove', movePortrait)
        visual.addEventListener('pointerleave', resetPortrait)

        return () => {
          visual.removeEventListener('pointermove', movePortrait)
          visual.removeEventListener('pointerleave', resetPortrait)
          gsap.set(frame, { rotationX: 0, rotationY: 0 })
        }
      },
      heroRef,
    )

    return () => media.revert()
  }, [])

  return (
    <section id="hero" className="hero" ref={heroRef}>
      <div className="hero__inner">
        <div className="hero__copy">
          <p className="hero__eyebrow">Computer Engineer · Full-Stack Developer</p>

          <h1 className="hero__title">
            Hi, I&apos;m <span>Nada.</span>
          </h1>

          <p className="hero__description">
            I turn real-world needs into reliable, implementable digital
            products—and I&apos;m building toward the next generation of AI-powered
            systems.
          </p>

          <div className="hero__actions">
            <a className="hero__button" href="#projects">
              Explore my work
            </a>
            <a className="hero__contact" href="#contact">
              Let&apos;s connect <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>

        <div className="hero__visual">
          <div className="hero__orbit hero__orbit--outer" aria-hidden="true" />
          <div className="hero__orbit hero__orbit--inner" aria-hidden="true" />
          <div className="hero__portrait-frame">
            <img className="hero__portrait" src={portrait} alt="Portrait of Nada Ebdelli" />
          </div>
          <span className="hero__orbit-dot" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}

export default Hero;
