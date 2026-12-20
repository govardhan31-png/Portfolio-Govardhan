import { useEffect, useRef } from 'react';
import { ABOUT_SEGMENTS, STACK_ITEMS, STACK_ROWS } from '../data/portfolioData';

export default function About() {
  const sectionRef = useRef(null);
  const headingRef = useRef(null);
  const wordRefs = useRef([]);

  useEffect(() => {
    let rafId = null;
    const totalWords = ABOUT_SEGMENTS.length;

    const updateScroll = () => {
      rafId = null;
      const el = sectionRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;

      // GPU-composited heading slide-in without React re-renders
      const entry = Math.min(1, Math.max(0, (vh - rect.top) / (vh * 0.65)));
      const offset = (1 - entry) * 70;
      if (headingRef.current) {
        headingRef.current.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
      }

      // Direct DOM opacity/color updates for 120fps word-by-word reveal
      const start = vh * 0.85;
      const end = vh * 0.25;
      const progress = Math.min(
        1,
        Math.max(0, (start - rect.top) / (start - end + rect.height * 0.32))
      );

      for (let i = 0; i < totalWords; i++) {
        const span = wordRefs.current[i];
        if (!span) continue;
        const wordStart = i / totalWords;
        const wordEnd = (i + 3) / totalWords;
        const local = Math.min(1, Math.max(0, (progress - wordStart) / (wordEnd - wordStart)));
        span.style.opacity = (0.22 + local * 0.78).toFixed(3);
        span.style.color =
          local > 0.45
            ? ABOUT_SEGMENTS[i].bold
              ? '#ffffff'
              : 'rgb(209, 213, 219)'
            : 'rgb(82, 82, 91)';
      }
    };

    const scheduleUpdate = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(updateScroll);
      }
    };

    updateScroll();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
    };
  }, []);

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
              ref={headingRef}
              style={{ transform: 'translate3d(0, 40px, 0)' }}
              className="text-[18vw] md:text-[9rem] lg:text-[11rem] xl:text-[13rem] font-black tracking-tighter leading-[0.85] heading-gradient will-change-transform"
            >
              Intro
            </h2>
          </div>

          {/* Right Column */}
          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-white/10 bg-white/[0.03] backdrop-blur-sm p-7 sm:p-10 md:p-12 lg:p-14">
              <p className="text-lg sm:text-xl md:text-2xl leading-[1.6] tracking-tight font-normal">
                {ABOUT_SEGMENTS.map((seg, idx) => (
                  <span
                    key={idx}
                    ref={(el) => {
                      wordRefs.current[idx] = el;
                    }}
                    style={{ opacity: 0.22, color: 'rgb(82, 82, 91)' }}
                    className={`transition-colors duration-200 ${
                      seg.bold ? 'font-semibold' : 'font-normal'
                    }`}
                  >
                    {seg.text}{' '}
                  </span>
                ))}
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
