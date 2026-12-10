import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import useCanvasLoop from '../../../hooks/useCanvasLoop'
import { DESKTOP_MOTION, prefersReducedMotion, readPalette, withAlpha } from '../../../lib/motion'
import './SkillConstellation.css'

const DUST_COUNT = 420
const PERSPECTIVE = 2.8
const BASE_PITCH = -0.32

/* ---------- small vector helpers ---------- */

const normalize = ([x, y, z]) => {
  const length = Math.hypot(x, y, z) || 1
  return [x / length, y / length, z / length]
}
const cross = ([ax, ay, az], [bx, by, bz]) => [ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx]

/** Evenly spread points on a unit sphere. */
function fibonacciSphere(count) {
  const golden = Math.PI * (3 - Math.sqrt(5))
  return Array.from({ length: count }, (_, index) => {
    const y = 1 - (index / Math.max(1, count - 1)) * 2
    const radius = Math.sqrt(1 - y * y)
    const theta = golden * index
    return [Math.cos(theta) * radius, y, Math.sin(theta) * radius]
  })
}

/** Each skill group gets its own region of the sphere; its skills ring around it. */
function buildSkillPoints(groups) {
  const centres = fibonacciSphere(groups.length)
  const points = []
  groups.forEach((group, groupIndex) => {
    const centre = centres[groupIndex]
    const helper = Math.abs(centre[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]
    const u = normalize(cross(centre, helper))
    const v = cross(centre, u)
    group.skills.forEach((label, skillIndex) => {
      const angle = (skillIndex / group.skills.length) * Math.PI * 2 + groupIndex
      const spread = 0.3 + (skillIndex % 2) * 0.16
      const sin = Math.sin(spread)
      const cos = Math.cos(spread)
      points.push({
        label,
        group: groupIndex,
        order: points.length,
        position: normalize([
          centre[0] * cos + (u[0] * Math.cos(angle) + v[0] * Math.sin(angle)) * sin,
          centre[1] * cos + (u[1] * Math.cos(angle) + v[1] * Math.sin(angle)) * sin,
          centre[2] * cos + (u[2] * Math.cos(angle) + v[2] * Math.sin(angle)) * sin,
        ]),
        ignitedAt: null,
      })
    })
  })
  return points
}

/** Rotate (yaw, then pitch) and project onto the canvas. */
function project([x, y, z], yaw, pitch, centreX, centreY, radius) {
  const cosY = Math.cos(yaw)
  const sinY = Math.sin(yaw)
  const x1 = x * cosY + z * sinY
  const z1 = -x * sinY + z * cosY
  const cosP = Math.cos(pitch)
  const sinP = Math.sin(pitch)
  const y2 = y * cosP - z1 * sinP
  const z2 = y * sinP + z1 * cosP
  const scale = PERSPECTIVE / (PERSPECTIVE - z2)
  return { x: centreX + x1 * radius * scale, y: centreY + y2 * radius * scale, z: z2, scale }
}

/**
 * Pins and scrubs its parent element (the stage that also holds the skill cards),
 * so the parent must be laid out around it.
 */
function SkillConstellation({ groups, highlightGroup, onActiveGroupChange }) {
  const rootRef = useRef(null)
  const canvasRef = useRef(null)
  const progress = useRef(0)
  const highlight = useRef(null)
  const rotation = useRef({ yaw: 0.6, pitch: BASE_PITCH, velocity: 0, dragging: false })
  const [activeGroup, setActiveGroup] = useState(() =>
    prefersReducedMotion() ? groups.length - 1 : -1,
  )

  const dust = useMemo(() => fibonacciSphere(DUST_COUNT), [])
  const points = useMemo(() => buildSkillPoints(groups), [groups])

  useEffect(() => {
    highlight.current = highlightGroup
  }, [highlightGroup])

  useEffect(() => {
    onActiveGroupChange?.(activeGroup)
  }, [activeGroup, onActiveGroupChange])

  // Scroll lights the skills up, group by group. On desktop the stage is pinned
  // so the whole toolbox lights up while the sphere stays in view.
  useLayoutEffect(() => {
    if (prefersReducedMotion()) {
      progress.current = 1
      return undefined
    }
    const stage = rootRef.current.parentElement

    const onUpdate = (self) => {
      progress.current = self.progress
      const litCount = self.progress * (points.length + 1)
      const latest = points[Math.min(points.length - 1, Math.floor(litCount) - 1)]
      const group = litCount >= 1 && latest ? latest.group : -1
      setActiveGroup((current) => (current === group ? current : group))
    }

    const media = gsap.matchMedia()
    media.add(
      {
        pinned: `${DESKTOP_MOTION} and (min-height: 700px)`,
        flowing: '(max-width: 1000px), (max-height: 699px)',
      },
      ({ conditions }) => {
        const trigger = ScrollTrigger.create(
          conditions.pinned
            ? {
                trigger: stage,
                start: 'center center',
                end: '+=140%',
                pin: true,
                scrub: 0.5,
                onUpdate,
              }
            : {
                trigger: stage,
                start: 'top 70%',
                end: 'bottom 60%',
                scrub: 0.5,
                onUpdate,
              },
        )
        return () => trigger.kill()
      },
    )
    return () => media.revert()
  }, [points])

  // Drag to spin (mouse / pen only, so touch keeps scrolling the page).
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || prefersReducedMotion()) return undefined
    let lastX = 0
    let lastY = 0

    const down = (event) => {
      if (event.pointerType === 'touch') return
      rotation.current.dragging = true
      lastX = event.clientX
      lastY = event.clientY
      canvas.setPointerCapture(event.pointerId)
    }
    const move = (event) => {
      if (!rotation.current.dragging) return
      const state = rotation.current
      state.velocity = (event.clientX - lastX) * 0.006
      state.yaw += state.velocity
      state.pitch = gsap.utils.clamp(-1.1, 0.6, state.pitch + (event.clientY - lastY) * 0.004)
      lastX = event.clientX
      lastY = event.clientY
    }
    const up = () => {
      rotation.current.dragging = false
    }

    canvas.addEventListener('pointerdown', down)
    canvas.addEventListener('pointermove', move)
    canvas.addEventListener('pointerup', up)
    canvas.addEventListener('pointercancel', up)
    return () => {
      canvas.removeEventListener('pointerdown', down)
      canvas.removeEventListener('pointermove', move)
      canvas.removeEventListener('pointerup', up)
      canvas.removeEventListener('pointercancel', up)
    }
  }, [])

  useCanvasLoop(canvasRef, {
    setup: () => ({ palette: readPalette(), still: prefersReducedMotion() }),
    draw: ({ ctx, width, height, time, delta, state }) => {
      const { palette, still } = state
      const spin = rotation.current
      if (!spin.dragging && !still) {
        spin.yaw += delta * 0.14 + spin.velocity
        spin.velocity *= 0.94
        spin.pitch += (BASE_PITCH - spin.pitch) * 0.02
      }

      const centreX = width / 2
      const centreY = height / 2
      const radius = Math.min(width, height) * 0.36
      const litCount = progress.current * (points.length + 1)
      const focus = highlight.current

      ctx.clearRect(0, 0, width, height)

      // Soft core glow.
      const glow = ctx.createRadialGradient(centreX, centreY, radius * 0.1, centreX, centreY, radius * 1.35)
      glow.addColorStop(0, withAlpha(palette.primary, 0.14))
      glow.addColorStop(1, withAlpha(palette.primary, 0))
      ctx.fillStyle = glow
      ctx.fillRect(0, 0, width, height)

      // Dust shell.
      for (const point of dust) {
        const p = project(point, spin.yaw, spin.pitch, centreX, centreY, radius)
        const depth = (p.z + 1) / 2
        const size = 0.6 + depth * 1.1
        ctx.fillStyle = withAlpha(palette.primaryLight, 0.08 + depth * 0.38)
        ctx.fillRect(p.x - size / 2, p.y - size / 2, size, size)
      }

      const projected = points.map((point) => {
        const intensity = gsap.utils.clamp(0, 1, litCount - point.order)
        if (intensity > 0 && point.ignitedAt === null) point.ignitedAt = time
        if (intensity === 0) point.ignitedAt = null
        const dim = focus === null || focus === undefined || focus === point.group ? 1 : 0.3
        return {
          ...project(point.position, spin.yaw, spin.pitch, centreX, centreY, radius),
          point,
          intensity: intensity * dim,
        }
      })

      // Links between neighbouring skills of the same group, arcing above the surface.
      ctx.lineWidth = 1
      for (let index = 1; index < projected.length; index += 1) {
        const a = projected[index - 1]
        const b = projected[index]
        if (a.point.group !== b.point.group) continue
        const strength = Math.min(a.intensity, b.intensity)
        if (strength <= 0) continue
        const mid = normalize(a.point.position.map((value, axis) => value + b.point.position[axis]))
        const lifted = project(mid.map((value) => value * 1.14), spin.yaw, spin.pitch, centreX, centreY, radius)
        const depth = (Math.min(a.z, b.z) + 1) / 2
        ctx.strokeStyle = withAlpha(palette.primary, strength * (0.15 + depth * 0.5))
        ctx.beginPath()
        ctx.moveTo(a.x, a.y)
        ctx.quadraticCurveTo(lifted.x, lifted.y, b.x, b.y)
        ctx.stroke()
      }

      // Skill points, pulse rings and labels (back to front).
      projected.sort((a, b) => a.z - b.z)
      ctx.font = '500 12px "DM Sans", sans-serif'
      ctx.textBaseline = 'middle'
      for (const item of projected) {
        const depth = (item.z + 1) / 2
        const isFocus = focus === item.point.group

        if (item.intensity <= 0) {
          ctx.fillStyle = withAlpha(palette.primaryLight, 0.12 + depth * 0.2)
          ctx.beginPath()
          ctx.arc(item.x, item.y, 1.6 * item.scale, 0, Math.PI * 2)
          ctx.fill()
          continue
        }

        const age = item.point.ignitedAt === null ? 9 : time - item.point.ignitedAt
        if (age < 1.2 && !still) {
          ctx.strokeStyle = withAlpha(palette.primary, (1 - age / 1.2) * 0.8)
          ctx.beginPath()
          ctx.arc(item.x, item.y, 4 + age * 26, 0, Math.PI * 2)
          ctx.stroke()
        }

        const size = (2.2 + item.intensity * 2.2 + (isFocus ? 1.5 : 0)) * item.scale
        ctx.fillStyle = withAlpha(palette.primary, 0.25 + item.intensity * depth * 0.75)
        ctx.shadowColor = palette.primary
        ctx.shadowBlur = 12 * item.intensity * depth
        ctx.beginPath()
        ctx.arc(item.x, item.y, size, 0, Math.PI * 2)
        ctx.fill()
        ctx.shadowBlur = 0

        item.size = size
      }

      // Labels front-to-back; skip any that would collide with a nearer one.
      const placed = []
      for (let index = projected.length - 1; index >= 0; index -= 1) {
        const item = projected[index]
        if (item.z <= -0.2 || item.intensity <= 0.15) continue
        const labelWidth = ctx.measureText(item.point.label).width
        const box = { x: item.x + item.size + 6, y: item.y - 8, w: labelWidth, h: 16 }
        const overlaps = placed.some(
          (other) =>
            box.x < other.x + other.w &&
            box.x + box.w > other.x &&
            box.y < other.y + other.h &&
            box.y + box.h > other.y,
        )
        if (overlaps) continue
        placed.push(box)
        const depth = (item.z + 1) / 2
        ctx.fillStyle = withAlpha(palette.text, item.intensity * (0.25 + depth * 0.75))
        ctx.fillText(item.point.label, box.x, item.y)
      }
    },
  })

  return (
    <figure className="constellation" ref={rootRef}>
      <canvas
        ref={canvasRef}
        className="constellation__canvas"
        aria-hidden="true"
      />
      <figcaption className="constellation__caption" aria-hidden="true">
        <span className="constellation__caption-label">
          {activeGroup >= 0 ? 'Now lighting' : 'Scroll to light up my toolbox'}
        </span>
        {activeGroup >= 0 && (
          <span className="constellation__caption-group">{groups[activeGroup].title}</span>
        )}
      </figcaption>
    </figure>
  )
}

export default SkillConstellation
