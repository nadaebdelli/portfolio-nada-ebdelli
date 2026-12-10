import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { experience } from '../../../data/experience'
import useScrollReveal from '../../../hooks/useScrollReveal'
import useSplitHeadings from '../../../hooks/useSplitHeadings'
import './Experience.css'

gsap.registerPlugin(ScrollTrigger)

const revealTargets = [
  '.experience__label',
  '.experience-card',
]

function Experience() {
  const experienceRef = useRef(null)
  const timelineRef = useRef(null)
  useScrollReveal(experienceRef, revealTargets)
  useSplitHeadings(experienceRef)

  useLayoutEffect(() => {
    const media = gsap.matchMedia()

    media.add(
      '(prefers-reduced-motion: no-preference)',
      () => {
        gsap.fromTo(
          '.experience__progress',
          { scaleY: 0 },
          {
            scaleY: 1,
            transformOrigin: 'top center',
            ease: 'none',
            scrollTrigger: {
              trigger: timelineRef.current,
              start: 'top center',
              end: 'bottom center',
              scrub: true,
            },
          },
        )

        gsap.utils.toArray('.experience-card', timelineRef.current).forEach((card) => {
          ScrollTrigger.create({
            trigger: card,
            start: 'top 58%',
            end: 'bottom 42%',
            toggleClass: { targets: card, className: 'experience-card--active' },
          })
        })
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
          <div className="experience__progress" aria-hidden="true" />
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