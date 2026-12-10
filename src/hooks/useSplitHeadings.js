import { useLayoutEffect } from 'react'
import gsap from 'gsap'
import { MOTION_OK, revealHeading } from '../lib/motion'

/** Masked line reveal for every heading matching `selector` inside the container. */
function useSplitHeadings(containerRef, selector = 'h2') {
  useLayoutEffect(() => {
    const media = gsap.matchMedia()

    media.add(MOTION_OK, () => {
      const splits = gsap.utils
        .toArray(selector, containerRef.current)
        .map((heading) => revealHeading(heading))

      return () => splits.forEach((split) => split.revert())
    })

    return () => media.revert()
  }, [containerRef, selector])
}

export default useSplitHeadings
