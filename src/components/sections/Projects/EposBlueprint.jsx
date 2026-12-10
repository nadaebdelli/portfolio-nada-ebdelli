import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { MOTION_OK } from '../../../lib/motion'
import './EposBlueprint.css'

/*
 * EPOS architecture, drawn only from facts in the project/experience data:
 * an Angular 18 PWA and a Flutter app (offline grading + sync) talking to six
 * Spring Boot microservices, backed by PostgreSQL and a FastAPI psychometric /
 * BI module, shipped with Docker on Azure.
 */

const SERVICE_X = [60, 170, 280, 390, 500, 610]
const SERVICE_WIDTH = 90
const serviceCentre = (index) => SERVICE_X[index] + SERVICE_WIDTH / 2

const METRICS = [
  { value: 1500, suffix: '+', label: 'automated tests' },
  { value: 82, suffix: '', label: 'Flyway migrations' },
  { value: 4, suffix: '', label: 'CI pipelines' },
]

// Routes the glowing "requests" travel along once the diagram is built.
const PACKET_ROUTES = [
  `M220 70 V120 H${serviceCentre(1)} V150`,
  `M540 70 V120 H${serviceCentre(4)} V150`,
  `M${serviceCentre(2)} 206 V262 H240 V290`,
  `M${serviceCentre(5)} 206 V262 H530 V290`,
  `M220 70 V120 H${serviceCentre(3)} V150`,
]

function Node({ x, y, width, height, title, subtitle, className = '' }) {
  return (
    <g className={`bp-node ${className}`}>
      <rect x={x} y={y} width={width} height={height} rx="10" />
      <text x={x + width / 2} y={y + (subtitle ? height / 2 - 4 : height / 2 + 5)} className="bp-node__title">
        {title}
      </text>
      {subtitle && (
        <text x={x + width / 2} y={y + height / 2 + 13} className="bp-node__subtitle">
          {subtitle}
        </text>
      )}
    </g>
  )
}

function EposBlueprint() {
  const rootRef = useRef(null)
  const metricRefs = useRef([])

  useLayoutEffect(() => {
    const media = gsap.matchMedia()

    media.add(MOTION_OK, () => {
      const root = rootRef.current
      const q = gsap.utils.selector(root)

      // Prepare every connector to be "drawn" from 0 to its full length.
      const lines = q('.bp-line')
      lines.forEach((line) => {
        const length = line.getTotalLength()
        gsap.set(line, { strokeDasharray: length, strokeDashoffset: length })
      })

      const counters = METRICS.map(() => ({ value: 0 }))
      const renderCounters = () =>
        counters.forEach((counter, index) => {
          const element = metricRefs.current[index]
          if (element) {
            element.textContent = `${Math.round(counter.value).toLocaleString('en-US')}${METRICS[index].suffix}`
          }
        })
      renderCounters()

      const draw = () => ({ strokeDashoffset: 0, ease: 'none', stagger: 0.04 })
      const pop = { autoAlpha: 0, scale: 0.6, transformOrigin: '50% 50%', ease: 'back.out(2)', stagger: 0.06 }

      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: root,
          start: 'top 82%',
          end: 'bottom 55%',
          scrub: 0.6,
        },
      })

      timeline
        .from(q('.bp-tier--clients'), pop)
        .to(q('.bp-line--clients'), draw())
        .to(q('.bp-line--bus-top'), draw())
        .to(q('.bp-line--drop'), draw())
        .from(q('.bp-tier--services'), pop)
        .to(q('.bp-line--rise'), draw())
        .to(q('.bp-line--bus-bottom'), draw())
        .to(q('.bp-line--data'), draw())
        .from(q('.bp-tier--data'), pop)
        .to(q('.bp-line--frame'), { strokeDashoffset: 0, ease: 'none' })
        .from(q('.bp-label'), { autoAlpha: 0, y: 6, stagger: 0.05 }, '<')
        .to(counters, { value: (index) => METRICS[index].value, ease: 'power1.out', onUpdate: renderCounters }, '<')
        .to(q('.bp-packet'), { autoAlpha: 1 }, '>-0.1')

      // Packets loop along their routes; paused while the diagram is off screen.
      const routes = q('.bp-route')
      const packets = q('.bp-packet')
      const loops = packets.map((packet, index) => {
        const route = routes[index]
        const length = route.getTotalLength()
        const travel = { t: 0 }
        return gsap.to(travel, {
          t: 1,
          duration: 1.6 + index * 0.35,
          delay: index * 0.4,
          ease: 'power1.inOut',
          repeat: -1,
          repeatDelay: 0.6,
          paused: true,
          onUpdate: () => {
            const point = route.getPointAtLength(travel.t * length)
            packet.setAttribute('cx', point.x)
            packet.setAttribute('cy', point.y)
          },
        })
      })
      const playLoops = (active) => loops.forEach((loop) => (active ? loop.play() : loop.pause()))
      const visibility = new IntersectionObserver(([entry]) => playLoops(entry.isIntersecting))
      visibility.observe(root)

      return () => {
        visibility.disconnect()
        loops.forEach((loop) => loop.kill())
      }
    }, rootRef)

    return () => media.revert()
  }, [])

  return (
    <figure className="epos-blueprint" ref={rootRef}>
      <div className="epos-blueprint__scroller">
        <svg
          className="epos-blueprint__svg"
          viewBox="0 0 760 400"
          role="img"
          aria-labelledby="epos-blueprint-title"
        >
          <title id="epos-blueprint-title">
            EPOS architecture: an Angular PWA and an offline-capable Flutter app connect to six
            Spring Boot microservices, backed by PostgreSQL and a FastAPI psychometric module,
            deployed with Docker on Azure.
          </title>

          {/* Deployment frame */}
          <rect className="bp-line bp-line--frame" x="40" y="136" width="680" height="226" rx="16" />
          <g className="bp-label">
            <rect className="bp-label__bg" x="556" y="126" width="146" height="20" rx="10" />
            <text x="629" y="140">Docker · Azure</text>
          </g>

          {/* Connectors */}
          <path className="bp-line bp-line--clients" d="M220 70 V120" />
          <path className="bp-line bp-line--clients" d="M540 70 V120" />
          <path className="bp-line bp-line--bus-top" d={`M${serviceCentre(0)} 120 H${serviceCentre(5)}`} />
          {SERVICE_X.map((_, index) => (
            <path key={`drop-${index}`} className="bp-line bp-line--drop" d={`M${serviceCentre(index)} 120 V150`} />
          ))}
          {SERVICE_X.map((_, index) => (
            <path key={`rise-${index}`} className="bp-line bp-line--rise" d={`M${serviceCentre(index)} 206 V262`} />
          ))}
          <path className="bp-line bp-line--bus-bottom" d={`M${serviceCentre(0)} 262 H${serviceCentre(5)}`} />
          <path className="bp-line bp-line--data" d="M240 262 V290" />
          <path className="bp-line bp-line--data" d="M530 262 V290" />

          <g className="bp-label">
            <text x="556" y="100" className="bp-label--accent">offline grading · sync</text>
          </g>

          {/* Tiers */}
          <g className="bp-tier bp-tier--clients">
            <Node x={120} y={20} width={200} height={50} title="Angular 18 PWA" subtitle="Web app" />
          </g>
          <g className="bp-tier bp-tier--clients">
            <Node x={440} y={20} width={200} height={50} title="Flutter app" subtitle="Mobile · offline-first" />
          </g>

          {SERVICE_X.map((x, index) => (
            <g key={`service-${index}`} className="bp-tier bp-tier--services">
              <Node
                x={x}
                y={150}
                width={SERVICE_WIDTH}
                height={56}
                title="Spring Boot"
                subtitle={`service ${String(index + 1).padStart(2, '0')}`}
                className="bp-node--service"
              />
            </g>
          ))}

          <g className="bp-tier bp-tier--data">
            <Node x={150} y={290} width={180} height={50} title="PostgreSQL" subtitle="Flyway-migrated" />
          </g>
          <g className="bp-tier bp-tier--data">
            <Node x={420} y={290} width={220} height={50} title="FastAPI module" subtitle="Psychometric decision support" />
          </g>

          {/* Packet routes (invisible) and packets */}
          {PACKET_ROUTES.map((route, index) => (
            <path key={`route-${index}`} className="bp-route" d={route} />
          ))}
          {PACKET_ROUTES.map((_, index) => (
            <circle key={`packet-${index}`} className="bp-packet" r="4" cx="-20" cy="-20" />
          ))}
        </svg>
      </div>

      <figcaption className="epos-blueprint__metrics">
        {METRICS.map((metric, index) => (
          <span key={metric.label} className="epos-blueprint__metric">
            <strong
              ref={(element) => {
                metricRefs.current[index] = element
              }}
            >
              {metric.value.toLocaleString('en-US')}
              {metric.suffix}
            </strong>
            {metric.label}
          </span>
        ))}
      </figcaption>
    </figure>
  )
}

export default EposBlueprint
