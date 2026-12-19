import { useEffect, useRef, useState } from 'react';
import { PROJECTS } from '../data/portfolioData';
import { ArrowUpRightIcon, GitHubIcon } from './Icons';

export default function Projects() {
  const [modalOpen, setModalOpen] = useState(false);
  const imageRefs = useRef([]);

  useEffect(() => {
    const handleScroll = () => {
      const vh = window.innerHeight;
      imageRefs.current.forEach((imgEl) => {
        if (!imgEl) return;
        const container = imgEl.parentElement;
        if (!container) return;
        const rect = container.getBoundingClientRect();
        const progress = (vh - rect.top) / (vh + rect.height);
        const clamped = Math.min(1, Math.max(0, progress));
        const translate = (clamped - 0.5) * -28;
        imgEl.style.transform = `translate3d(0, ${translate.toFixed(1)}px, 0)`;
      });
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setModalOpen(false);
    };
    if (modalOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', onKeyDown);
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [modalOpen]);

  return (
    <section id="project" className="relative bg-[#050505] py-24 md:py-36 px-6 md:px-12">
      <div className="max-w-7xl mx-auto">
        {/* Header Row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-20 md:mb-28">
          <div className="lg:col-span-6">
            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tighter leading-none">
              <span className="uppercase heading-gradient">SELECTED</span>{' '}
              <span className="font-serif italic font-light text-gray-300 lowercase">work</span>
            </h2>
          </div>

          <div className="lg:col-span-6 lg:max-w-md lg:ml-auto space-y-6">
            <p className="text-sm md:text-base text-gray-400 leading-relaxed">
              As a frontend developer using modern ideas, simplicity design and universal visual
              identification tailored to dedicated and current market.
            </p>
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-contrast)] text-xs md:text-sm font-medium transition-colors cursor-pointer"
            >
              <span>Read More</span>
              <ArrowUpRightIcon className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* 4 Alternating Project Showcases */}
        <div className="space-y-24 md:space-y-36">
          {PROJECTS.map((project, idx) => {
            const isImageRight = idx % 2 === 1;
            return (
              <article
                key={project.number}
                className="group grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center"
              >
                {/* Image Column */}
                <div className={`lg:col-span-7 ${isImageRight ? 'lg:order-2' : 'lg:order-1'}`}>
                  <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.02] aspect-[4/3]">
                    <img
                      ref={(el) => {
                        imageRefs.current[idx] = el;
                      }}
                      src={project.image}
                      alt={project.imageAlt}
                      loading="lazy"
                      className="w-full h-[112%] -mt-[6%] object-cover opacity-90 group-hover:opacity-100 group-hover:scale-105 transition-[opacity,transform] duration-700 ease-expo will-change-transform"
                    />
                  </div>
                </div>

                {/* Text Column */}
                <div
                  className={`lg:col-span-5 space-y-6 ${
                    isImageRight ? 'lg:order-1' : 'lg:order-2'
                  }`}
                >
                  <span className="block font-mono text-xs text-gray-500 tracking-widest">
                    {project.number}
                  </span>

                  <h3 className="text-3xl md:text-4xl lg:text-5xl font-black tracking-tighter leading-[1.08] uppercase">
                    {project.titleParts.map((part, pIdx) =>
                      part.italic ? (
                        <span
                          key={pIdx}
                          className="font-serif italic font-light lowercase text-gray-300"
                        >
                          {part.text}
                        </span>
                      ) : (
                        <span key={pIdx} className="text-white">
                          {part.text}
                        </span>
                      )
                    )}
                  </h3>

                  <p className="text-sm md:text-base text-gray-400 leading-relaxed">
                    {project.description}
                  </p>

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <a
                      href={project.primaryUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-contrast)] text-xs md:text-sm font-medium transition-colors"
                    >
                      <span>{project.primaryLabel}</span>
                      <ArrowUpRightIcon className="w-3.5 h-3.5" />
                    </a>

                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full border border-white/30 text-white text-xs md:text-sm font-medium hover:bg-white hover:text-black transition-colors"
                    >
                      <GitHubIcon className="w-4 h-4" />
                      <span>GitHub</span>
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Coming Soon Overlay Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="More projects coming soon"
          className="fixed inset-0 z-50 bg-[#050505] flex flex-col items-center justify-center px-6 text-center"
        >
          <h1 className="text-5xl sm:text-7xl md:text-8xl font-black tracking-tighter uppercase text-white mb-8">
            COMING SOON
          </h1>
          <button
            type="button"
            onClick={() => setModalOpen(false)}
            className="px-7 py-3 rounded-full bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-contrast)] text-xs md:text-sm font-medium transition-colors cursor-pointer"
          >
            Go Back
          </button>
        </div>
      )}
    </section>
  );
}
