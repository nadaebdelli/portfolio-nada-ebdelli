import { useEffect, useState } from 'react'
import './StoryProgress.css'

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
  const [progress, setProgress] = useState(0)
  const [sectionPositions, setSectionPositions] = useState({})

  useEffect(() => {
    const sections = storySections
      .map(({ id }) => document.getElementById(id))
      .filter(Boolean)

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

    const updateSectionPositions = () => {
      const scrollRange = document.documentElement.scrollHeight - window.innerHeight
      const positions = Object.fromEntries(
        sections.map((section) => {
          const sectionCenter =
            section.getBoundingClientRect().top +
            window.scrollY +
            section.offsetHeight / 2 -
            window.innerHeight / 2
          const position =
            scrollRange > 0 ? Math.min(1, Math.max(0, sectionCenter / scrollRange)) : 0

          return [section.id, position]
        }),
      )

      setSectionPositions(positions)
    }

    let frameId = null
    const updateProgress = () => {
      if (frameId !== null) return

      frameId = window.requestAnimationFrame(() => {
        frameId = null
        const scrollRange = document.documentElement.scrollHeight - window.innerHeight
        const scrollRatio =
          scrollRange > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollRange)) : 0

        setProgress(Math.round(scrollRatio * 100))
      })
    }

    updateProgress()
    updateSectionPositions()
    window.addEventListener('scroll', updateProgress, { passive: true })
    window.addEventListener('resize', updateProgress)
    window.addEventListener('resize', updateSectionPositions)
    const resizeObserver = new ResizeObserver(updateSectionPositions)
    resizeObserver.observe(document.documentElement)

    return () => {
      observer.disconnect()
      resizeObserver.disconnect()
      window.removeEventListener('scroll', updateProgress)
      window.removeEventListener('resize', updateProgress)
      window.removeEventListener('resize', updateSectionPositions)
      if (frameId !== null) window.cancelAnimationFrame(frameId)
    }
  }, [])

  return (
    <nav className="story-progress" aria-label="Story sections">
      <div
        className="story-progress__track"
        role="progressbar"
        aria-label="Page reading progress"
        aria-valuemin="0"
        aria-valuemax="100"
        aria-valuenow={progress}
      >
        <span
          className="story-progress__fill"
          style={{ '--story-progress': progress / 100 }}
        />
      </div>

      <ul className="story-progress__links">
        {storySections.map(({ id, label }) => (
          <li
            key={id}
            style={{ top: `${(sectionPositions[id] ?? 0) * 100}%` }}
          >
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
