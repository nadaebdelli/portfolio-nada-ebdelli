import { useRef } from 'react'
import useScrollReveal from '../../../hooks/useScrollReveal'
import useSplitHeadings from '../../../hooks/useSplitHeadings'
import './Skills.css'

const revealTargets = [
  '.skills__label',
  '.skills__intro',
  '.skill-card',
]

const skillGroups = [
  {
    title: 'Frontend',
    skills: ['Angular', 'React', 'Next.js', 'TypeScript', 'JavaScript', 'HTML/CSS'],
  },
  {
    title: 'Backend',
    skills: ['Spring Boot', 'Node.js', 'Flask', 'FastAPI', 'Python', 'Java'],
  },
  {
    title: 'Data & Storage',
    skills: ['PostgreSQL', 'MySQL', 'SQL', 'DuckDB', 'Hadoop', 'Spark'],
  },
  {
    title: 'Quality & Delivery',
    skills: ['JUnit', 'Selenium', 'k6', 'Docker', 'GitHub Actions', 'SonarCloud'],
  },
  {
    title: 'AI Direction',
    skills: ['RAG', 'Embeddings', 'Evaluation', 'Data Pipelines', 'PyTorch', 'Ollama'],
  },
  {
    title: 'Cloud & Infrastructure',
    skills: ['Azure', 'Kubernetes', 'Terraform', 'Linux', 'Git/GitHub'],
  },
]

function Skills() {
  const skillsRef = useRef(null)
  useScrollReveal(skillsRef, revealTargets)
  useSplitHeadings(skillsRef)

  return (
    <section id="skills" className="skills" ref={skillsRef}>
      <div className="skills__label">02 / Toolbox</div>

      <div className="skills__content">
        <h2>
          Flexible tools for
          <span> meaningful solutions.</span>
        </h2>

        <p className="skills__intro">
          I choose technologies according to the problem, the product, and the
          level of reliability required.
        </p>

        <div className="skills__grid">
          {skillGroups.map((group) => (
            <article className="skill-card" key={group.title}>
              <h3>{group.title}</h3>

              <ul>
                {group.skills.map((skill) => (
                  <li key={skill}>{skill}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Skills