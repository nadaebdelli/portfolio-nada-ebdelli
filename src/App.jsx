import Hero from './components/sections/Hero/Hero';
import Navbar from './components/layout/Navbar';
import About from './components/sections/About/About';
import Skills from './components/sections/Skills/Skills';
import Experience from './components/sections/Experience/Experience';
function App() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <About />
        <Skills />
        <Experience />
        <section id="projects">Projects</section>
        <section id="contact">Contact</section>
      </main>
    </>
  );
}

export default App;
