import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import './StoryProgress.css'

gsap.registerPlugin(ScrollTrigger)

const storySections = [
  { id: 'hero', label: 'Introduction' },
  { id: 'about', label: 'About me' },
  { id: 'skills', label: 'Skills' },
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'contact', label: 'Contact' },
]

function StoryProgress() {
  const [activeSection, setActiveSection] = useState('hero')
  const [sectionPositions, setSectionPositions] = useState({})
  const trackRef = useRef(null)
  const fillRef = useRef(null)

  useEffect(() => {
    const sections = storySections
      .map(({ id }) => document.getElementById(id))
      .filter(Boolean)

    // Active chapter: only fires when a section crosses the middle band.
    const observer = new IntersectionObserver(
      (entries) => {
        const activeEntry = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]

        if (activeEntry) setActiveSection(activeEntry.target.id)
      },
      { rootMargin: '-42% 0px -42% 0px', threshold: 0 },
    )
    sections.forEach((section) => observer.observe(section))

    // Dot positions only change when the layout changes, so compute them on refresh.
    const updateSectionPositions = () => {
      const scrollRange = ScrollTrigger.maxScroll(window)
      setSectionPositions(
        Object.fromEntries(
          sections.map((section) => {
            const sectionCenter =
              section.getBoundingClientRect().top +
              window.scrollY +
              section.offsetHeight / 2 - window.innerHeight / 2
            const position =
              scrollRange > 0 ? Math.min(1, Math.max(0, sectionCenter / scrollRange)) : 0
            return [section.id, position]
          }),
        ),
      )
    }

    // Progress bar: written straight to the DOM, no React re-render per frame.
    const progressTrigger = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: ({ progress }) => {
        fillRef.current?.style.setProperty('--story-progress', progress)
        trackRef.current?.setAttribute('aria-valuenow', Math.round(progress * 100))
      },
      onRefresh: ({ progress }) => {
        fillRef.current?.style.setProperty('--story-progress', progress)
        updateSectionPositions()
      },
    })

    return () => {
      observer.disconnect()
      progressTrigger.kill()
    }
  }, [])

  return (
    <nav className="story-progress" aria-label="Story sections">
      <div
        ref={trackRef}
        className="story-progress__track"
        role="progressbar"
        aria-label="Page reading progress"
        aria-valuemin="0"
        aria-valuemax="100"
        aria-valuenow="0"
      >
        <span ref={fillRef} className="story-progress__fill" style={{ '--story-progress': 0 }} />
      </div>

      <ul className="story-progress__links">
        {storySections.map(({ id, label }) => (
          <li key={id} style={{ top: `${(sectionPositions[id] ?? 0) * 100}%` }}>
            <a
              href={`#${id}`}
              aria-label={label}
              aria-current={activeSection === id ? 'location' : undefined}
            >
              <span className="story-progress__dot" aria-hidden="true" />
              <span className="story-progress__label">{label}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}

export default StoryProgress
