import { useState } from 'react';
import { SERVICES } from '../data/portfolioData';
import { ArrowDownRightIcon } from './Icons';

export default function Services() {
  const [openIndex, setOpenIndex] = useState(0);

  const toggleIndex = (idx) => {
    setOpenIndex((prev) => (prev === idx ? -1 : idx));
  };

  return (
    <section id="service" className="relative bg-[#050505] py-24 md:py-32 px-6 md:px-12">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-end mb-12 md:mb-16">
          <h2 className="text-4xl sm:text-5xl md:text-7xl lg:text-8xl font-black tracking-tighter leading-[1.05] md:leading-[0.9] text-right uppercase heading-gradient">
            WHAT WE
            <br />
            CAN DO
          </h2>
        </div>

        <div className="border-t border-white/10">
          {SERVICES.map((service, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={service.number}
                className={`group border-b border-white/10 transition-colors duration-300 ease-swift ${
                  isOpen
                    ? 'bg-[var(--surface-lit)] text-[var(--surface-lit-ink)]'
                    : 'bg-transparent text-white hover:bg-[var(--surface-lit)] hover:text-[var(--surface-lit-ink)]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleIndex(idx)}
                  aria-expanded={isOpen}
                  className="w-full py-6 md:py-8 px-4 md:px-8 flex items-center justify-between gap-4 text-left cursor-pointer focus:outline-none"
                >
                  <div className="flex items-center gap-6 md:gap-12">
                    <span
                      className={`font-mono text-xs md:text-sm tracking-widest transition-colors ${
                        isOpen
                          ? 'text-[var(--surface-lit-ink-soft)]'
                          : 'text-gray-500 group-hover:text-[var(--surface-lit-ink-soft)]'
                      }`}
                    >
                      {service.number}
                    </span>
                    <h3 className="text-lg sm:text-2xl md:text-3xl font-black tracking-tight uppercase">
                      {service.title}
                    </h3>
                  </div>

                  <span
                    className={`shrink-0 transition-transform duration-300 ease-expo ${
                      isOpen ? '-rotate-90' : 'rotate-0'
                    }`}
                  >
                    <ArrowDownRightIcon className="w-5 h-5 md:w-7 md:h-7" />
                  </span>
                </button>

                <div
                  className={`grid transition-[grid-template-rows,opacity] duration-400 ease-expo ${
                    isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="px-4 md:px-8 pb-8 md:pb-10 pt-2 md:pl-[5.5rem] grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
                      <ul className="md:col-span-6 space-y-2.5 text-sm md:text-base text-[var(--surface-lit-ink-soft)]">
                        {service.bullets.map((bullet) => (
                          <li key={bullet} className="flex items-start gap-3">
                            <span
                              aria-hidden="true"
                              className="mt-2 w-1.5 h-1.5 shrink-0 bg-[var(--surface-lit-ink)]"
                            />
                            <span>{bullet}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="md:col-span-6 flex flex-col gap-6">
                        <p className="text-sm md:text-base leading-relaxed text-[var(--surface-lit-ink-soft)]">
                          {service.description}
                        </p>

                        {service.hasProjectsCta && (
                          <a
                            href="#project"
                            className="relative w-full py-3.5 px-6 bg-[#111111] text-white text-xs font-bold tracking-[0.22em] uppercase flex items-center justify-center hover:bg-black transition-colors"
                          >
                            <span
                              aria-hidden="true"
                              className="absolute top-1.5 left-1.5 w-2 h-2 border-t border-l border-white/45"
                            />
                            <span
                              aria-hidden="true"
                              className="absolute top-1.5 right-1.5 w-2 h-2 border-t border-r border-white/45"
                            />
                            <span
                              aria-hidden="true"
                              className="absolute bottom-1.5 left-1.5 w-2 h-2 border-b border-l border-white/45"
                            />
                            <span
                              aria-hidden="true"
                              className="absolute bottom-1.5 right-1.5 w-2 h-2 border-b border-r border-white/45"
                            />
                            VIEW PROJECTS
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
