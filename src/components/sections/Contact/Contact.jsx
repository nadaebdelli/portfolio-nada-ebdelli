import { useRef } from 'react'
import {
  FaEnvelope,
  FaFileArrowDown,
  FaGithub,
  FaLinkedin,
  FaPhone,
  FaWhatsapp,
} from 'react-icons/fa6'
import resumePdf from '../../../assets/documents/Nada_Ebdelli_CV.pdf'
import useScrollReveal from '../../../hooks/useScrollReveal'
import useSplitHeadings from '../../../hooks/useSplitHeadings'
import './Contact.css'

const revealTargets = [
  '.contact__label',
  '.contact__eyebrow',
  '.contact__intro',
  '.contact-link',
  '.contact__resume',
  '.contact__footer',
]

const contactLinks = [
  {
    label: 'Email',
    icon: FaEnvelope,
    value: 'nada.ebdelli@enicar.ucar.tn',
    href: 'mailto:nada.ebdelli@enicar.ucar.tn',
  },
  {
    label: 'Personal email',
    icon: FaEnvelope,
    value: 'nadaebdelli4@gmail.com',
    href: 'mailto:nadaebdelli4@gmail.com',
  },
  {
    label: 'Phone',
    icon: FaPhone,
    value: '+216 99 014 453',
    href: 'tel:+21699014453',
  },
  {
    label: 'WhatsApp',
    icon: FaWhatsapp,
    value: 'Chat on WhatsApp',
    href: 'https://wa.me/21699014453',
    external: true,
  },
  {
    label: 'GitHub',
    icon: FaGithub,
    value: 'github.com/NADAEB21',
    href: 'https://github.com/NADAEB21',
    external: true,
  },
  {
    label: 'LinkedIn',
    icon: FaLinkedin,
    value: 'linkedin.com/in/nada-ebdelli-2a844621b',
    href: 'https://www.linkedin.com/in/nada-ebdelli-2a844621b/',
    external: true,
  },
]

function Contact() {
  const contactRef = useRef(null)
  useScrollReveal(contactRef, revealTargets)
  useSplitHeadings(contactRef)

  return (
    <section id="contact" className="contact" ref={contactRef}>
      <div className="contact__label">05 / Contact</div>

      <div className="contact__content">
        <p className="contact__eyebrow">Have a project or opportunity?</p>
        <h2>
          Let&apos;s make
          <span> something useful.</span>
        </h2>
        <p className="contact__intro">
          I&apos;m always glad to connect about thoughtful products, engineering,
          and emerging technology.
        </p>

        <div className="contact__links">
          {contactLinks.map(({ icon: Icon, ...link }) => (
            <a
              className="contact-link"
              href={link.href}
              key={link.label}
              target={link.external ? '_blank' : undefined}
              rel={link.external ? 'noreferrer' : undefined}
            >
              <span className="contact-link__icon" aria-hidden="true">
                <Icon />
              </span>
              <span className="contact-link__label">{link.label}</span>
              <span className="contact-link__value">{link.value}</span>
              <span className="contact-link__arrow" aria-hidden="true">
                ↗
              </span>
            </a>
          ))}
        </div>

        <a className="contact__resume" href={resumePdf} download="Nada-Ebdelli-CV.pdf">
          <FaFileArrowDown aria-hidden="true" /> Download my CV
        </a>

        <p className="contact__footer">Nada Ebdelli · Computer Engineer</p>
      </div>
    </section>
  )
}

export default Contact
