import { useState } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import Services from './components/Services';
import Projects from './components/Projects';
import BrickBreaker from './components/BrickBreaker';
import Contact from './components/Contact';

export default function App() {
  const [introDone, setIntroDone] = useState(false);

  return (
    <div className="min-h-screen bg-[#050505] text-white">
      <Navbar visible={introDone} />
      <main>
        <Hero onPreloadComplete={() => setIntroDone(true)} />
        <About />
        <Services />
        <Projects />
        <BrickBreaker />
        <Contact />
      </main>
    </div>
  );
}
