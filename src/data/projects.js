import eposVideo from '../assets/videos/epos_vid.mp4'
import eposPoster from '../assets/videos/epos-poster.webp'
import ferCeGraphic from '../assets/images/fer-ce-card.svg'
import myCityGraphic from '../assets/images/mycity-card.svg'
import pentestlabGraphic from '../assets/images/pentestlab-card.svg'
import testingQaGraphic from '../assets/images/multi-level-testing-qa-card.svg'

export const projects = [
  {
    number: '01',
    name: 'EPOS',
    repo: 'https://github.com/NADAEB21/epos-pfe',
    type: 'End-of-studies project',
    summary:
      'A practical-exam assessment platform that supports the full workflow, from planning and convocations to live grading and audited corrections.',
    contribution:
      'Built six Spring Boot microservices, an Angular 18 PWA, and a Flutter app. I also translated stakeholder needs into implementable use cases and contributed to a FastAPI psychometric decision-support module.',
    technologies: [
      'Spring Boot',
      'Angular',
      'Flutter',
      'FastAPI',
      'PostgreSQL',
      'Docker',
    ],
    video: eposVideo,
    poster: eposPoster,
    featured: true,
    workflow: [
      {
        title: 'Plan',
        detail:
          'Set up practical exam sessions and prepare candidate convocations.',
      },
      {
        title: 'Assess',
        detail:
          'Support examiners as they grade candidates during the practical exam.',
      },
      {
        title: 'Work offline',
        detail:
          'Continue grading without a connection, then synchronize when connectivity returns.',
      },
      {
        title: 'Secure marks',
        detail:
          'Keep submitted marks locked and track corrections through an audit trail.',
      },
    ],
  },
  {
    number: '02',
    name: 'MYCITY',
    repo: 'https://github.com/NADAEB21/smart-city-platform',
    type: 'Smart-city platform · 2025',
    summary:
      'An early smart-city microservices project exploring how services built with different API protocols can work together.',
    contribution:
      'Developed an orchestrator to aggregate distributed data from REST, SOAP, GraphQL, and gRPC services into a unified citizen dashboard. It was my first hands-on experience with microservices, and a project I plan to develop further.',
    technologies: ['Spring Boot', 'Microservices', 'REST', 'SOAP', 'GraphQL', 'gRPC'],
    image: myCityGraphic,
    imageAlt: 'MYCITY architecture: REST, SOAP, GraphQL, and gRPC services feeding a Spring Boot orchestrator and unified citizen dashboard',
  },
  {
    number: '03',
    name: 'FER-CE',
    type: 'Academic AI research project',
    summary:
      'An exploration of Vision-Language Models for classifying compound facial expressions in the RAF-CE dataset.',
    contribution:
      'Worked with BLIP-2 and LoRA fine-tuning, using face detection and alignment to prepare images for a 14-class classification task. The project focused on implementation and feasibility rather than claiming production-ready performance.',
    technologies: ['BLIP-2', 'PyTorch', 'LoRA', 'MTCNN', 'RAF-CE', 'Google Colab'],
    image: ferCeGraphic,
    imageAlt: 'Conceptual FER-CE workflow comparing vision-only and vision-language approaches',
  },
  {
    number: '04',
    name: 'PENTESTLAB',
    repo: 'https://github.com/NADAEB21/PentestLab',
    type: 'Academic cybersecurity project',
    summary:
      'A web platform for organizing security scans and keeping track of target assets and scan history.',
    contribution:
      'Built a scan orchestration workflow around Nmap, Nikto, and Gobuster, with project and scan persistence in SQLite. This was an academic project, not professional cybersecurity experience.',
    technologies: ['React', 'Flask', 'SQLite', 'Nmap', 'Nikto', 'Gobuster'],
    image: pentestlabGraphic,
    imageAlt: 'PENTESTLAB architecture showing the React interface, Flask backend with scope validation, scan orchestration, SQLite records, and PDF report',
  },
  {
    number: '05',
    name: 'Multi-Level Testing & QA',
    type: 'Software testing & quality assurance',
    summary:
      'A structured, multi-level testing project for a canteen application.',
    contribution:
      'Organized the test plan and cases in Kiwi TCMS, then applied different testing types and levels using Selenium for end-to-end tests, SonarQube for code analysis, Karma/Jasmine for JavaScript tests, JUnit, and k6 for load testing.',
    technologies: ['Kiwi TCMS', 'Selenium E2E', 'SonarQube', 'Karma/Jasmine', 'JUnit', 'k6'],
    image: testingQaGraphic,
    imageAlt: 'Testing workflow showing Kiwi TCMS test planning, unit, end-to-end, and load tests, and SonarQube code analysis',
  },
]
