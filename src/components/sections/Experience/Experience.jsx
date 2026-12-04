import { experience } from '../../../data/experience'
import './Experience.css'

function Experience() {
  return (
    <section id="experience" className="experience">
      <div className="experience__label">03 / Experience</div>

      <div className="experience__content">
        <h2>
          Building systems from
          <span> requirements to reality.</span>
        </h2>

        <div className="experience__timeline">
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