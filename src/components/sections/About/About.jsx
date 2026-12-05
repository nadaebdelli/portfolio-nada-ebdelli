import { useRef } from 'react'
import useScrollReveal from '../../../hooks/useScrollReveal'
import "./About.css";

const revealTargets = ['.about__label', '.about__content > h2', '.about__text p']

function About() {
  const aboutRef = useRef(null)
  useScrollReveal(aboutRef, revealTargets)

  return (
    <section id="about" className="about" ref={aboutRef}>
      <div className="about__label">01 / About me</div>

      <div className="about__content">
        <h2>
          Turning complex needs into
          <span> useful software.</span>
        </h2>

        <div className="about__text">
          <p>
            I&apos;m Nada Ebdelli, a computer engineer and full-stack developer
            from Monastir, Tunisia. I enjoy understanding how people and
            organizations work, then translating their needs into clear use
            cases and maintainable software.
          </p>

          <p>
            My experience covers full-stack development, software quality, and
            production-shaped engineering. I&apos;m comfortable adapting to the
            right technology for the problem across frontend, backend,
            databases, testing, containers, and cloud platforms.
          </p>

          <p>
            After completing my end-of-studies project, I&apos;m continuing to
            deepen my skills in data engineering and AI engineering—from
            reliable data pipelines and evaluation to retrieval-augmented
            systems, observability, and safe tool-using workflows.
          </p>
        </div>
      </div>
    </section>
  );
}

export default About;
