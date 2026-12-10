import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'

gsap.registerPlugin(ScrollTrigger, SplitText)

export const MOTION_OK = '(prefers-reduced-motion: no-preference)'
export const DESKTOP_MOTION = `${MOTION_OK} and (min-width: 1001px)`

export const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

/* ------------------------------------------------------------------ */
/* Smooth scrolling (Lenis driven by GSAP's ticker)                    */
/* ------------------------------------------------------------------ */

let lenis = null

export function initSmoothScroll() {
  if (lenis || prefersReducedMotion()) return lenis

  lenis = new Lenis({
    autoRaf: false,
    anchors: true, // smooth-scroll every in-page #anchor link
    lerp: 0.1,
  })

  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add((time) => lenis.raf(time * 1000))
  gsap.ticker.lagSmoothing(0)

  return lenis
}

export const getLenis = () => lenis

/* ------------------------------------------------------------------ */
/* Intro gate: the Hero waits for the preloader before animating in    */
/* ------------------------------------------------------------------ */

let resolveIntro
export const introReady = new Promise((resolve) => {
  resolveIntro = resolve
})
export const markIntroDone = () => resolveIntro()

const INTRO_KEY = 'nada-portfolio-intro-seen'

export function shouldPlayPreloader() {
  if (prefersReducedMotion()) return false
  try {
    return !sessionStorage.getItem(INTRO_KEY)
  } catch {
    return true
  }
}

export function rememberPreloaderSeen() {
  try {
    sessionStorage.setItem(INTRO_KEY, '1')
  } catch {
    /* storage unavailable: the preloader simply plays again */
  }
}

/* ------------------------------------------------------------------ */
/* Shared effects                                                      */
/* ------------------------------------------------------------------ */

/**
 * Masked line-by-line reveal for a heading, played once when it scrolls in.
 * Returns the SplitText instance so callers can revert it on cleanup.
 */
export function revealHeading(element, { start = 'top 85%' } = {}) {
  return SplitText.create(element, {
    type: 'lines,words',
    mask: 'lines',
    linesClass: 'split-line',
    autoSplit: true,
    onSplit: (self) =>
      gsap.from(self.lines, {
        yPercent: 110,
        rotate: 2,
        duration: 1.1,
        ease: 'power4.out',
        stagger: 0.12,
        scrollTrigger: { trigger: element, start, once: true },
      }),
  })
}

/** Reads the palette from the CSS custom properties in index.css. */
export function readPalette() {
  const styles = getComputedStyle(document.documentElement)
  const read = (name) => styles.getPropertyValue(name).trim()
  return {
    bg: read('--color-bg'),
    surface: read('--color-surface'),
    primary: read('--color-primary'),
    primaryLight: read('--color-primary-light'),
    text: read('--color-text'),
    muted: read('--color-muted'),
  }
}

/** "#ff3cac" -> "rgba(255, 60, 172, alpha)" */
export function withAlpha(hex, alpha) {
  const value = hex.replace('#', '')
  const r = parseInt(value.slice(0, 2), 16)
  const g = parseInt(value.slice(2, 4), 16)
  const b = parseInt(value.slice(4, 6), 16)
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}
