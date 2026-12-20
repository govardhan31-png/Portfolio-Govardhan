import { useEffect, useState } from 'react';
import { NAV_ITEMS } from '../data/portfolioData';

export default function Navbar({ visible = true }) {
  const [scrolled, setScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeId, setActiveId] = useState('home');
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    let rafId = null;

    const handleScroll = () => {
      rafId = null;
      const scrollY = window.scrollY;
      setScrolled(scrollY > 40);

      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min(1, Math.max(0, scrollY / docHeight)) : 0;
      setScrollProgress(progress);

      const viewportMid = scrollY + window.innerHeight * 0.35;
      let current = 'home';
      for (const item of NAV_ITEMS) {
        const el = document.getElementById(item.id);
        if (el && el.offsetTop <= viewportMid) {
          current = item.id;
        }
      }
      setActiveId(current);
    };

    const scheduleScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(handleScroll);
      }
    };

    handleScroll();
    window.addEventListener('scroll', scheduleScroll, { passive: true });
    window.addEventListener('resize', scheduleScroll, { passive: true });
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleScroll);
      window.removeEventListener('resize', scheduleScroll);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  return (
    <>
      <nav
        aria-label="Main"
        className={`fixed top-0 left-0 w-full z-50 h-[77.8px] transition-[transform,opacity,background-color,border-color,backdrop-filter] duration-700 ease-expo ${
          visible ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0 pointer-events-none'
        } ${
          scrolled
            ? 'bg-[#050505]/75 backdrop-blur-md border-b border-white/10'
            : 'bg-transparent border-b border-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto h-full px-6 md:px-12 flex items-center justify-between">
          <a
            href="#home"
            className="text-xs md:text-sm font-bold tracking-[0.22em] uppercase text-white hover:opacity-80 transition-opacity"
          >
            <span className="hidden md:inline">GOVARDHAN B</span>
            <span className="md:hidden">GOVARDHAN</span>
          </a>

          <ul className="hidden md:flex items-center gap-7 lg:gap-9">
            {NAV_ITEMS.map((item) => {
              const isActive = activeId === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={item.href}
                    className={`relative py-1.5 text-[11px] font-medium tracking-[0.2em] uppercase transition-colors duration-300 ${
                      isActive ? 'text-white' : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    {item.label}
                    <span
                      className={`absolute left-0 bottom-0 h-[1.5px] bg-white transition-all duration-300 ease-expo ${
                        isActive ? 'w-full opacity-100' : 'w-0 opacity-0'
                      }`}
                    />
                  </a>
                </li>
              );
            })}
          </ul>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            className="md:hidden flex flex-col justify-center items-end gap-1.5 w-10 h-10 text-white focus:outline-none"
          >
            <span
              className={`block h-[1.5px] bg-white transition-all duration-300 ${
                mobileOpen ? 'w-6 rotate-45 translate-y-[3.75px]' : 'w-6'
              }`}
            />
            <span
              className={`block h-[1.5px] bg-white transition-all duration-300 ${
                mobileOpen ? 'w-6 -rotate-45 -translate-y-[3.75px]' : 'w-4'
              }`}
            />
          </button>
        </div>

        <div
          aria-hidden="true"
          className={`absolute bottom-0 left-0 h-[1px] bg-white/60 transition-opacity duration-300 ${
            scrolled ? 'opacity-100' : 'opacity-0'
          }`}
          style={{ width: `${scrollProgress * 100}%` }}
        />
      </nav>

      {/* Mobile Menu Overlay */}
      <div
        className={`fixed inset-0 z-40 bg-[#050505]/95 backdrop-blur-xl flex flex-col justify-center px-8 md:hidden transition-all duration-500 ease-expo ${
          mobileOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        <ul className="space-y-6">
          {NAV_ITEMS.map((item, idx) => (
            <li
              key={item.id}
              style={{ transitionDelay: mobileOpen ? `${idx * 45}ms` : '0ms' }}
              className={`transition-all duration-500 ease-expo ${
                mobileOpen ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
              }`}
            >
              <a
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`block text-3xl font-black tracking-tight uppercase ${
                  activeId === item.id ? 'text-[var(--accent)]' : 'text-white/80 hover:text-white'
                }`}
              >
                <span className="font-mono text-xs text-gray-500 mr-4">0{idx + 1}</span>
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
