import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import './index.css'
import App from './App.jsx'

gsap.registerPlugin(ScrollTrigger)

// Re-measure every ScrollTrigger once fonts and media have settled the layout,
// otherwise reveal/scrub start points are computed against a stale page height.
const refreshScrollTriggers = () => ScrollTrigger.refresh()
document.fonts?.ready.then(refreshScrollTriggers)
window.addEventListener('load', refreshScrollTriggers, { once: true })

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
