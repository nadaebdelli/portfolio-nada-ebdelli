import { useLayoutEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

function useScrollReveal(containerRef, selectors) {
  useLayoutEffect(() => {
    const media = gsap.matchMedia()

    media.add(
      '(prefers-reduced-motion: no-preference)',
      () => {
        const targets = selectors.flatMap((selector) =>
          gsap.utils.toArray(selector, containerRef.current),
        )
        const animations = new Set()
        const triggers = ScrollTrigger.batch(targets, {
          start: 'top 88%',
          once: true,
          interval: 0.12,
          batchMax: 4,
          onEnter: (elements) => {
            const animation = gsap.fromTo(
              elements,
              { autoAlpha: 0, y: 36, scale: 0.96 },
              {
                autoAlpha: 1,
                y: 0,
                scale: 1,
                duration: 0.72,
                ease: 'back.out(1.25)',
                stagger: 0.1,
                overwrite: 'auto',
              },
            )
            animations.add(animation)
            animation.eventCallback('onComplete', () => animations.delete(animation))
          },
        })

        return () => {
          triggers.forEach((trigger) => trigger.kill())
          animations.forEach((animation) => animation.kill())
        }
      },
      containerRef,
    )

    return () => media.revert()
  }, [containerRef, selectors])
}

export default useScrollReveal
