import Hero from './components/sections/Hero/Hero';
import Navbar from './components/layout/Navbar';
import About from './components/sections/About/About';
import Skills from './components/sections/Skills/Skills';
import Experience from './components/sections/Experience/Experience';
import ProcessMarquee from './components/sections/ProcessMarquee/ProcessMarquee';
import Projects from './components/sections/Projects/Projects';
import Contact from './components/sections/Contact/Contact';
import StoryProgress from './components/layout/StoryProgress';
import Preloader from './components/layout/Preloader';
import Cursor from './components/layout/Cursor';

function App() {
  return (
    <>
      <Preloader />
      <Cursor />
      <Navbar />
      <StoryProgress />
      <main>
        <Hero />
        <About />
        <Skills />
        <Experience />
        <ProcessMarquee />
        <Projects />
        <Contact />
      </main>
    </>
  );
}

export default App;
