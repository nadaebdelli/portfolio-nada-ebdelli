import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin'
import { experience } from '../../../data/experience'
import useScrollReveal from '../../../hooks/useScrollReveal'
import useSplitHeadings from '../../../hooks/useSplitHeadings'
import { MOTION_OK } from '../../../lib/motion'
import './Experience.css'

gsap.registerPlugin(ScrollTrigger, ScrambleTextPlugin)

const revealTargets = [
  '.experience__label',
  '.experience-card',
]

function Experience() {
  const experienceRef = useRef(null)
  const timelineRef = useRef(null)
  const journeyRef = useRef(null)
  useScrollReveal(experienceRef, revealTargets)
  useSplitHeadings(experienceRef)

  // A comet travels a winding path down the timeline; each card lights up as it arrives.
  useLayoutEffect(() => {
    const media = gsap.matchMedia()

    media.add(
      {
        motion: MOTION_OK,
        compact: `${MOTION_OK} and (max-width: 700px)`,
      },
      ({ conditions }) => {
        if (!conditions.motion) return undefined

        const timeline = timelineRef.current
        const svg = journeyRef.current
        const track = svg.querySelector('.experience__journey-track')
        const path = svg.querySelector('.experience__journey-path')
        const comet = svg.querySelector('.experience__comet')
        const trail = [...svg.querySelectorAll('.experience__comet-trail')]
        const cards = gsap.utils.toArray('.experience-card', timeline)
        const periods = cards.map((card) => card.querySelector('.experience-card__period'))
        const periodText = periods.map((period) => period.textContent)
        timeline.classList.add('experience__timeline--journey')

        let samples = []
        let markerLengths = []
        let total = 0
        const reached = cards.map(() => false)

        const build = () => {
          const box = svg.getBoundingClientRect()
          const amplitude = conditions.compact ? 10 : 26
          const markers = cards.map((card) => {
            const rect = card.querySelector('.experience-card__marker').getBoundingClientRect()
            return { x: rect.left + rect.width / 2 - box.left, y: rect.top + rect.height / 2 - box.top }
          })
          const points = [{ x: markers[0].x, y: 0 }, ...markers, { x: markers[0].x, y: box.height }]

          let d = `M${points[0].x} ${points[0].y}`
          for (let index = 1; index < points.length; index += 1) {
            const from = points[index - 1]
            const to = points[index]
            const swing = (index % 2 ? 1 : -1) * amplitude
            const span = to.y - from.y
            d += ` C${from.x + swing} ${from.y + span * 0.35} ${to.x + swing} ${from.y + span * 0.65} ${to.x} ${to.y}`
          }
          track.setAttribute('d', d)
          path.setAttribute('d', d)

          total = path.getTotalLength()
          samples = Array.from({ length: 300 }, (_, index) => {
            const length = (index / 299) * total
            return { length, y: path.getPointAtLength(length).y }
          })
          markerLengths = markers.map((marker) => samples.find((sample) => sample.y >= marker.y - 0.5)?.length ?? total)
          gsap.set(path, { strokeDasharray: total })
        }

        // Path length at which the path reaches a given height (path only ever goes down).
        const lengthAtY = (y) => {
          let low = 0
          let high = samples.length - 1
          while (low < high) {
            const middle = (low + high) >> 1
            if (samples[middle].y < y) low = middle + 1
            else high = middle
          }
          return samples[low]?.length ?? 0
        }

        const render = (progress) => {
          if (!total) return
          const height = svg.getBoundingClientRect().height
          const length = lengthAtY(progress * height)
          gsap.set(path, { strokeDashoffset: total - length })

          const head = path.getPointAtLength(length)
          gsap.set(comet, { attr: { cx: head.x, cy: head.y }, autoAlpha: progress > 0 && progress < 1 ? 1 : 0 })
          trail.forEach((dot, index) => {
            const point = path.getPointAtLength(Math.max(0, length - (index + 1) * 14))
            gsap.set(dot, { attr: { cx: point.x, cy: point.y }, autoAlpha: progress > 0 && progress < 1 ? 0.5 - index * 0.14 : 0 })
          })

          markerLengths.forEach((markerLength, index) => {
            const isReached = length >= markerLength - 1
            if (isReached === reached[index]) return
            reached[index] = isReached
            cards[index].classList.toggle('experience-card--active', isReached)
            if (isReached) {
              gsap.to(periods[index], {
                duration: 0.8,
                scrambleText: { text: periodText[index], chars: '0123456789', speed: 0.6 },
              })
            }
          })
        }

        build()
        const trigger = ScrollTrigger.create({
          trigger: timeline,
          start: 'top center',
          end: 'bottom center',
          scrub: 0.4,
          onRefresh: (self) => {
            build()
            render(self.progress)
          },
          onUpdate: (self) => render(self.progress),
        })
        render(trigger.progress)

        return () => {
          trigger.kill()
          timeline.classList.remove('experience__timeline--journey')
          cards.forEach((card) => card.classList.remove('experience-card--active'))
          periods.forEach((period, index) => {
            period.textContent = periodText[index]
          })
          track.removeAttribute('d')
          path.removeAttribute('d')
        }
      },
      timelineRef,
    )

    return () => media.revert()
  }, [])

  return (
    <section id="experience" className="experience" ref={experienceRef}>
      <div className="experience__label">03 / Experience</div>

      <div className="experience__content">
        <h2>
          Building systems from
          <span> requirements to reality.</span>
        </h2>

        <div className="experience__timeline" ref={timelineRef}>
          <svg className="experience__journey" ref={journeyRef} aria-hidden="true">
            <path className="experience__journey-track" />
            <path className="experience__journey-path" />
            <circle className="experience__comet-trail" r="4" cx="0" cy="0" />
            <circle className="experience__comet-trail" r="3" cx="0" cy="0" />
            <circle className="experience__comet-trail" r="2" cx="0" cy="0" />
            <circle className="experience__comet" r="5.5" cx="0" cy="0" />
          </svg>
          {experience.map((item) => (
            <article className="experience-card" key={`${item.organization}-${item.period}`}>
              <div className="experience-card__marker" />

              <p className="experience-card__period">{item.period}</p>

              <p className="experience-card__organization">
                {item.organization}
              </p>

              <h3>{item.role}</h3>

              <p className="experience-card__summary">{item.summary}</p>

              <ul className="experience-card__contributions">
                {item.contributions.map((contribution) => (
                  <li key={contribution}>{contribution}</li>
                ))}
              </ul>

              <div className="experience-card__technologies">
                {item.technologies.map((technology) => (
                  <span key={technology}>{technology}</span>
                ))}
              </div>

              {item.metrics && (
                <p className="experience-card__metrics">{item.metrics}</p>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Experience