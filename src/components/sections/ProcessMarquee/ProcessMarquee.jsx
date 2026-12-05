import './ProcessMarquee.css'

const principles = [
  'Understand the need',
  'Define use cases',
  'Build with purpose',
  'Validate the details',
  'Improve continuously',
]

function ProcessGroup() {
  return (
    <div className="process-marquee__group">
      {principles.map((principle) => (
        <span className="process-marquee__item" key={principle}>
          {principle}
          <span className="process-marquee__dot" aria-hidden="true" />
        </span>
      ))}
    </div>
  )
}

function ProcessMarquee() {
  return (
    <div className="process-marquee">
      <p className="process-marquee__accessible">
        My approach: understand the need, define use cases, build with purpose,
        validate the details, and improve continuously.
      </p>
      <div className="process-marquee__track" aria-hidden="true">
        <ProcessGroup />
        <ProcessGroup />
      </div>
    </div>
  )
}

export default ProcessMarquee
