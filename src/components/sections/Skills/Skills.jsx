import { useRef, useState } from 'react'
import useScrollReveal from '../../../hooks/useScrollReveal'
import useSplitHeadings from '../../../hooks/useSplitHeadings'
import { skillGroups } from '../../../data/skills'
import SkillConstellation from './SkillConstellation'
import './Skills.css'

const revealTargets = [
  '.skills__label',
  '.skills__intro',
  '.skill-card',
]


function Skills() {
  const skillsRef = useRef(null)
  const [highlightGroup, setHighlightGroup] = useState(null)
  const [litGroup, setLitGroup] = useState(-1)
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
      </div>

      <div className="skills__stage">
        <SkillConstellation
          groups={skillGroups}
          highlightGroup={highlightGroup}
          onActiveGroupChange={setLitGroup}
        />
        <div className="skills__grid">
          {skillGroups.map((group, groupIndex) => (
            <article
              className={[
                'skill-card',
                groupIndex <= litGroup && 'skill-card--lit',
                groupIndex === litGroup && 'skill-card--current',
              ]
                .filter(Boolean)
                .join(' ')}
              key={group.title}
              onMouseEnter={() => setHighlightGroup(groupIndex)}
              onMouseLeave={() => setHighlightGroup(null)}
            >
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