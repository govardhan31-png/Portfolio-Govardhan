import { useEffect, useRef, useState } from 'react';
import { ABOUT_SEGMENTS, STACK_ITEMS, STACK_ROWS } from '../data/portfolioData';

export default function About() {
  const sectionRef = useRef(null);
  const [revealProgress, setRevealProgress] = useState(0);
  const [introOffset, setIntroOffset] = useState(40);

  useEffect(() => {
    const updateScroll = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;

      // Intro heading subtle vertical slide-in as section enters
      const entry = Math.min(1, Math.max(0, (vh - rect.top) / (vh * 0.65)));
      setIntroOffset((1 - entry) * 70);

      // Word-by-word reveal progress across the bio card
      const start = vh * 0.85;
      const end = vh * 0.25;
      const raw = (start - rect.top) / (start - end + rect.height * 0.32);
      setRevealProgress(Math.min(1, Math.max(0, raw)));
    };

    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', updateScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('resize', updateScroll);
    };
  }, []);

  const totalWords = ABOUT_SEGMENTS.length;

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative bg-[#050505] py-24 md:py-36 px-6 md:px-12 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Column */}
          <div className="lg:col-span-5 lg:sticky lg:top-28">
            <p className="text-[10px] md:text-[11px] uppercase tracking-[0.32em] text-gray-500 mb-4 md:mb-6">
              ABOUT ME
            </p>
            <h2
              style={{ transform: `translate3d(0, ${introOffset.toFixed(1)}px, 0)` }}
              className="text-[18vw] md:text-[9rem] lg:text-[11rem] xl:text-[13rem] font-black tracking-tighter leading-[0.85] heading-gradient transition-transform duration-150 ease-out"
            >
              Intro
            </h2>
          </div>

          {/* Right Column */}
          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-white/10 bg-white/[0.03] backdrop-blur-sm p-7 sm:p-10 md:p-12 lg:p-14">
              <p className="text-lg sm:text-xl md:text-2xl leading-[1.6] tracking-tight font-normal">
                {ABOUT_SEGMENTS.map((seg, idx) => {
                  const wordStart = idx / totalWords;
                  const wordEnd = (idx + 3) / totalWords;
                  const local = Math.min(
                    1,
                    Math.max(0, (revealProgress - wordStart) / (wordEnd - wordStart))
                  );
                  const opacity = 0.22 + local * 0.78;
                  const color =
                    local > 0.45
                      ? seg.bold
                        ? '#ffffff'
                        : 'rgb(209, 213, 219)'
                      : 'rgb(82, 82, 91)';

                  return (
                    <span
                      key={idx}
                      style={{ opacity, color }}
                      className={`transition-colors duration-200 ${
                        seg.bold ? 'font-semibold' : 'font-normal'
                      }`}
                    >
                      {seg.text}{' '}
                    </span>
                  );
                })}
              </p>
            </div>
          </div>
        </div>

        {/* The Stack Sub-section */}
        <div className="mt-20 md:mt-28 border-t border-white/10 pt-10 md:pt-12">
          <p className="text-[10px] md:text-[11px] uppercase tracking-[0.32em] text-gray-500 mb-8">
            THE STACK
          </p>

          <ul className="sr-only">
            {STACK_ITEMS.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>

          <div className="space-y-3.5 mask-fade-x marquee-paused overflow-hidden">
            {STACK_ROWS.map((row, rowIdx) => {
              const isReverse = rowIdx % 2 === 1;
              return (
                <div key={rowIdx} className="flex w-max">
                  <div
                    className={`flex items-center gap-3 pr-3 ${
                      isReverse ? 'animate-marquee-right' : 'animate-marquee-left'
                    }`}
                  >
                    {[...row, ...row].map((tech, idx) => (
                      <span
                        key={`${tech}-${idx}`}
                        className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full border border-white/10 bg-white/[0.03] text-xs md:text-sm text-gray-300 whitespace-nowrap hover:border-white/30 hover:text-white transition-colors"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-white/40" aria-hidden="true" />
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
