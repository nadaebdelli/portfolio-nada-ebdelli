import { useRef, useState } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import useScrollReveal from '../../../hooks/useScrollReveal'
import { projects } from '../../../data/projects'
import './Projects.css'

const revealTargets = [
  '.projects__label',
  '.projects__content > h2',
  '.projects__intro',
  '.epos-showcase',
  '.project-card',
]

function FeaturedEpos({ project }) {
  const [activeStep, setActiveStep] = useState(0)
  const currentStep = project.workflow[activeStep]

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

        <div className="epos-showcase__workflow">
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
  useScrollReveal(projectsRef, revealTargets)
  const featuredProject = projects.find((project) => project.featured)
  const supportingProjects = projects.filter((project) => !project.featured)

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

        <div className="projects__grid">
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
    </section>
  )
}

export default Projects
