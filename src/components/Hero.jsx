import HeroCanvas from './HeroCanvas';
import { ArrowDownLeftIcon } from './Icons';

export default function Hero() {
  return (
    <section
      id="home"
      className="relative min-h-screen w-full bg-[#050505] overflow-hidden flex flex-col justify-end pb-12 md:pb-16 pt-24"
    >
      {/* Subtle radial atmosphere */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(255,255,255,0.05),transparent_55%)]"
      />

      {/* Film grain */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-noise opacity-[0.03] z-10"
      />

      {/* Mosaic Pixel Portrait & Starfield */}
      <HeroCanvas />

      {/* Bottom vignette for crisp text readability */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-[#050505] via-[#050505]/70 to-transparent z-10"
      />

      {/* Foreground Typography & CTAs */}
      <div className="relative z-20 max-w-7xl w-full mx-auto px-6 md:px-12">
        <h1 className="text-[15.5vw] md:text-[10rem] lg:text-[14rem] font-black tracking-tighter uppercase leading-none text-center select-none heading-gradient">
          <span>PORT</span>
          <span>FOLIO</span>
        </h1>

        <div className="mt-4 md:mt-6 flex items-center justify-between gap-4">
          <p className="text-xl sm:text-2xl md:text-3xl lg:text-4xl tracking-tight">
            <span className="font-bold text-white">React Native</span>{' '}
            <span className="font-serif italic font-light text-gray-300">Developer</span>
          </p>

          <div className="flex items-center gap-2.5 md:gap-3">
            <a
              href="#contact"
              aria-label="Scroll to contact"
              className="w-10 h-10 md:w-11 md:h-11 rounded-full bg-black/20 backdrop-blur-md border border-gray-400/30 flex items-center justify-center text-white hover:bg-white/10 hover:border-white/60 transition-all duration-300"
            >
              <ArrowDownLeftIcon className="w-4 h-4" />
            </a>
            <a
              href="#contact"
              className="px-4 py-1.5 md:px-6 md:py-2.5 h-[42px] md:h-[45.6px] rounded-full bg-black/20 backdrop-blur-md border border-gray-400/30 flex items-center justify-center text-xs md:text-sm font-medium text-white hover:bg-white/10 hover:border-white/60 transition-all duration-300"
            >
              Contact
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
