import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { SplitText } from 'gsap/SplitText'
import useScrollReveal from '../../../hooks/useScrollReveal'
import useSplitHeadings from '../../../hooks/useSplitHeadings'
import { MOTION_OK } from '../../../lib/motion'
import "./About.css";

const revealTargets = ['.about__label']

function About() {
  const aboutRef = useRef(null)
  const textRef = useRef(null)
  useScrollReveal(aboutRef, revealTargets)
  useSplitHeadings(aboutRef)

  // The story is "read aloud": each word lights up as it scrolls past.
  useLayoutEffect(() => {
    const media = gsap.matchMedia()

    media.add(MOTION_OK, () => {
      const split = SplitText.create(textRef.current.querySelectorAll('p'), {
        type: 'words',
        wordsClass: 'about__word',
      })

      gsap.fromTo(
        split.words,
        { opacity: 0.18 },
        {
          opacity: 1,
          ease: 'none',
          stagger: 0.1,
          scrollTrigger: {
            trigger: textRef.current,
            start: 'top 80%',
            end: 'bottom 55%',
            scrub: 0.6,
          },
        },
      )

      return () => split.revert()
    })

    return () => media.revert()
  }, [])

  return (
    <section id="about" className="about" ref={aboutRef}>
      <div className="about__label">01 / About me</div>

      <div className="about__content">
        <h2>
          Turning complex needs into
          <span> useful software.</span>
        </h2>

        <div className="about__text" ref={textRef}>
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
