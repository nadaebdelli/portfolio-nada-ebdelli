import { useEffect, useRef } from 'react'
import gsap from 'gsap'

/**
 * Drives a <canvas> from GSAP's ticker (so it stays in sync with Lenis/ScrollTrigger).
 * Handles devicePixelRatio, resizing, and pauses while the canvas is off screen.
 *
 * `setup({ ctx, width, height, canvas })` runs on every resize and may return state.
 * `draw({ ctx, width, height, time, delta, state })` runs each visible frame.
 */
function useCanvasLoop(canvasRef, { setup, draw, enabled = true }) {
  // Keep the latest callbacks without restarting the loop on every render.
  const callbacks = useRef({ setup, draw })
  useEffect(() => {
    callbacks.current = { setup, draw }
  })

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !enabled) return undefined

    const ctx = canvas.getContext('2d')
    let width = 0
    let height = 0
    let state = null
    let visible = false
    let lastTime = 0

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      width = rect.width
      height = rect.height
      canvas.width = Math.max(1, Math.round(width * ratio))
      canvas.height = Math.max(1, Math.round(height * ratio))
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
      state = callbacks.current.setup?.({ ctx, width, height, canvas, previous: state }) ?? state
    }

    const tick = (time) => {
      if (!visible || !width) return
      const delta = lastTime ? Math.min(time - lastTime, 0.05) : 0.016
      lastTime = time
      callbacks.current.draw({ ctx, width, height, time, delta, state })
    }

    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(canvas)
    resize()

    const visibilityObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      lastTime = 0
    })
    visibilityObserver.observe(canvas)

    gsap.ticker.add(tick)

    return () => {
      gsap.ticker.remove(tick)
      resizeObserver.disconnect()
      visibilityObserver.disconnect()
    }
  }, [canvasRef, enabled])
}

export default useCanvasLoop
