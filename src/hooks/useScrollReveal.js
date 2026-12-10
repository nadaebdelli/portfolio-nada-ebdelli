import { useLayoutEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

/** Hide `targets` now and fade/slide them in as they enter. Returns a cleanup. */
export function batchReveal(targets) {
  gsap.set(targets, { autoAlpha: 0, y: 40 })

  const triggers = ScrollTrigger.batch(targets, {
    start: 'top 90%',
    once: true,
    onEnter: (elements) =>
      gsap.to(elements, {
        autoAlpha: 1,
        y: 0,
        duration: 0.8,
        ease: 'power3.out',
        stagger: 0.08,
        overwrite: true,
        clearProps: 'transform',
      }),
  })

  return () => triggers.forEach((trigger) => trigger.kill())
}

/**
 * Reveals elements as they scroll into view.
 *
 * Targets are hidden up front (before first paint, thanks to useLayoutEffect)
 * so they never flash visible -> hidden -> visible. Once revealed, GSAP clears
 * its inline transform so CSS hover effects take over without conflict.
 */
function useScrollReveal(containerRef, selectors) {
  useLayoutEffect(() => {
    const media = gsap.matchMedia()

    media.add(
      '(prefers-reduced-motion: no-preference)',
      () => {
        const targets = selectors.flatMap((selector) =>
          gsap.utils.toArray(selector, containerRef.current),
        )
        if (!targets.length) return undefined

        return batchReveal(targets)
      },
      containerRef,
    )

    return () => media.revert()
  }, [containerRef, selectors])
}

export default useScrollReveal
