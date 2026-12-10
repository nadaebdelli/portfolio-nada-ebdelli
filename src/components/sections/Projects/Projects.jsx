import { useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { DESKTOP_MOTION, MOTION_OK } from '../../../lib/motion'
import useScrollReveal, { batchReveal } from '../../../hooks/useScrollReveal'
import useSplitHeadings from '../../../hooks/useSplitHeadings'
import { projects } from '../../../data/projects'
import './Projects.css'

const revealTargets = [
  '.projects__label',
  '.projects__intro',
  '.epos-showcase',
]

function FeaturedEpos({ project }) {
  const [activeStep, setActiveStep] = useState(0)
  const currentStep = project.workflow[activeStep]
  const workflowRef = useRef(null)
  const stepCount = project.workflow.length

  // The workflow "plays" as you scroll past it; clicking a step still works.
  useLayoutEffect(() => {
    const media = gsap.matchMedia()

    media.add(MOTION_OK, () => {
      let lastIndex = -1
      const trigger = ScrollTrigger.create({
        trigger: workflowRef.current,
        start: 'top 70%',
        end: 'bottom 30%',
        onUpdate: ({ progress }) => {
          const index = Math.min(stepCount - 1, Math.floor(progress * stepCount))
          if (index !== lastIndex) {
            lastIndex = index
            setActiveStep(index)
          }
        },
      })

      return () => trigger.kill()
    })

    return () => media.revert()
  }, [stepCount])

  return (
    <article className="epos-showcase" aria-labelledby="epos-title">
      <header className="epos-showcase__header">
        <div className="epos-showcase__meta">
          <span className="epos-showcase__number">{project.number}</span>
          <span>{project.type}</span>
          <span className="epos-showcase__featured">Featured case study</span>
        </div>
        <h3 id="epos-title">{project.name}</h3>
        <p className="epos-showcase__summary">{project.summary}</p>
      </header>

      <div className="epos-showcase__layout">
        <div className="epos-showcase__media">
          <video
            className="epos-showcase__video"
            controls
            preload="metadata"
            onLoadedMetadata={() => ScrollTrigger.refresh()}
            aria-label={`${project.name} project demo`}
          >
            <source src={project.video} type="video/mp4" />
            Your browser does not support video playback.
          </video>
          <p className="epos-showcase__caption">End-of-studies project walkthrough</p>
        </div>

        <div className="epos-showcase__workflow" ref={workflowRef}>
          <p className="epos-showcase__eyebrow">The exam workflow</p>

          <div className="epos-showcase__steps" aria-label="EPOS workflow steps">
            {project.workflow.map((step, index) => (
              <button
                className="epos-step"
                type="button"
                key={step.title}
                aria-pressed={activeStep === index}
                onClick={() => setActiveStep(index)}
              >
                <span className="epos-step__number">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className="epos-step__title">{step.title}</span>
              </button>
            ))}
          </div>

          <div className="epos-showcase__step-detail" aria-live="polite" aria-atomic="true">
            <p className="epos-showcase__step-count">
              STEP {String(activeStep + 1).padStart(2, '0')} /{' '}
              {String(project.workflow.length).padStart(2, '0')}
            </p>
            <h4>{currentStep.title}</h4>
            <p>{currentStep.detail}</p>
          </div>
        </div>
      </div>

      <div className="epos-showcase__contribution">
        <p className="epos-showcase__eyebrow">My contribution</p>
        <p>{project.contribution}</p>
      </div>

      <ul className="project-card__technologies" aria-label="EPOS technologies">
        {project.technologies.map((technology) => (
          <li key={technology}>{technology}</li>
        ))}
      </ul>
    </article>
  )
}

function Projects() {
  const projectsRef = useRef(null)
  const railRef = useRef(null)
  const trackRef = useRef(null)
  useScrollReveal(projectsRef, revealTargets)
  useSplitHeadings(projectsRef)
  const featuredProject = projects.find((project) => project.featured)
  const supportingProjects = projects.filter((project) => !project.featured)

  // Desktop: supporting projects become a pinned, horizontally scrolling gallery.
  useLayoutEffect(() => {
    const media = gsap.matchMedia()

    media.add(`${DESKTOP_MOTION} and (min-height: 700px)`, () => {
      const rail = railRef.current
      const track = trackRef.current
      rail.classList.add('projects__rail--horizontal')

      // Each slide fills most of the rail so one project is in focus at a time.
      const sizeSlides = () =>
        rail.style.setProperty('--slide-width', `${Math.round(rail.clientWidth * 0.86)}px`)
      sizeSlides()

      const distance = () => Math.max(0, track.scrollWidth - rail.clientWidth)

      const tween = gsap.to(track, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: rail,
          start: 'center center',
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 0.8,
          invalidateOnRefresh: true,
          onRefreshInit: sizeSlides,
          onUpdate: ({ progress }) =>
            rail.style.setProperty('--rail-progress', progress.toFixed(3)),
        },
      })

      // Each slide eases into focus as it travels into the middle of the window.
      const cardTweens = gsap.utils.toArray('.project-card', track).map((card) =>
        gsap.fromTo(
          card,
          { opacity: 0.35, scale: 0.92 },
          {
            opacity: 1,
            scale: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: card,
              containerAnimation: tween,
              start: 'left right',
              end: 'center 60%',
              scrub: true,
            },
          },
        ),
      )

      ScrollTrigger.refresh()

      return () => {
        cardTweens.forEach((cardTween) => cardTween.scrollTrigger?.kill())
        rail.classList.remove('projects__rail--horizontal')
        rail.style.removeProperty('--rail-progress')
        rail.style.removeProperty('--slide-width')
      }
    })

    // Everywhere else the cards keep the regular stacked reveal.
    media.add(
      `${MOTION_OK} and (max-width: 1000px), ${MOTION_OK} and (max-height: 699px)`,
      () => batchReveal(gsap.utils.toArray('.project-card', trackRef.current)),
    )

    return () => media.revert()
  }, [])

  return (
    <section id="projects" className="projects" ref={projectsRef}>
      <div className="projects__label">04 / Selected work</div>

      <div className="projects__content">
        <h2>
          Projects shaped by
          <span> real problems.</span>
        </h2>

        <p className="projects__intro">
          From full-stack products to academic explorations, each project has
          helped me turn a different kind of challenge into something concrete.
        </p>

        {featuredProject && <FeaturedEpos project={featuredProject} />}

        <div className="projects__rail" ref={railRef}>
          <div className="projects__rail-progress" aria-hidden="true">
            <span />
          </div>
        <div className="projects__grid" ref={trackRef}>
          {supportingProjects.map((project) => (
            <article className="project-card" key={project.name}>
              {project.image && (
                <img
                  className="project-card__image"
                  src={project.image}
                  alt={project.imageAlt}
                  loading="lazy"
                />
              )}

              <div className="project-card__header">
                <span className="project-card__number">{project.number}</span>
                <p className="project-card__type">{project.type}</p>
              </div>

              <h3>{project.name}</h3>
              <p className="project-card__summary">{project.summary}</p>
              <p className="project-card__contribution">{project.contribution}</p>

              <ul
                className="project-card__technologies"
                aria-label={`${project.name} technologies`}
              >
                {project.technologies.map((technology) => (
                  <li key={technology}>{technology}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
        </div>
      </div>
    </section>
  )
}

export default Projects
