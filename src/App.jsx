import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import Services from './components/Services';
import Projects from './components/Projects';
import ComponentsShelf from './components/ComponentsShelf';
import BrickBreaker from './components/BrickBreaker';
import Contact from './components/Contact';

export default function App() {
  return (
    <div className="min-h-screen bg-[#050505] text-white">
      <Navbar />
      <main>
        <Hero />
        <About />
        <Services />
        <Projects />
        <ComponentsShelf />
        <BrickBreaker />
        <Contact />
      </main>
    </div>
  );
}
