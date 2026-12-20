import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import HeroCanvas from './HeroCanvas';
import WordmarkIntro from './WordmarkIntro';
import { ArrowDownLeftIcon } from './Icons';

const WORDMARK = 'GOVARDHAN';
const FINAL_TITLE = 'PORTFOLIO';
const MORPH_DURATION_MS = 1500;
const FALLBACK_TIMEOUT_MS = 20000;
const HORIZONTAL_PADDING = 48;

const HEADING_CLASSES =
  'flex items-baseline text-[16vw] md:text-[10rem] lg:text-[14rem] font-black tracking-tighter drop-shadow-2xl leading-none uppercase';
const GRADIENT_CLASSES = 'heading-gradient';

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export default function Hero({ onPreloadComplete }) {
  const [titleText, setTitleText] = useState(WORDMARK);
  const [morphStarted, setMorphStarted] = useState(false);
  const [showWordmark, setShowWordmark] = useState(true);
  const [playPortrait, setPlayPortrait] = useState(false);

  const sectionRef = useRef(null);
  const titleGroupRef = useRef(null);
  const ctaGroupRef = useRef(null);
  const headingRef = useRef(null);
  const leftSpanRef = useRef(null);
  const rightSpanRef = useRef(null);
  const roleRef = useRef(null);
  const buttonsRef = useRef(null);
  const portraitAnchorRef = useRef(null);

  const onCompleteRef = useRef(onPreloadComplete);
  useEffect(() => {
    onCompleteRef.current = onPreloadComplete;
  }, [onPreloadComplete]);

  const portraitReady = useMemo(
    () =>
      new Promise((resolve) => {
        const img = new window.Image();
        img.src = '/assets/hero_center.png';
        if (img.complete) resolve();
        else {
          img.onload = resolve;
          img.onerror = resolve;
        }
      }),
    []
  );

  // Lock scrolling while the intro sequence runs
  useEffect(() => {
    window.scrollTo(0, 0);
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, []);

  const getLayoutMetrics = useCallback(() => {
    const mobile = window.innerWidth < 768;
    const section = sectionRef.current;
    const h = section?.offsetHeight || window.innerHeight;
    const w = section?.offsetWidth || window.innerWidth;
    const headingWidth = headingRef.current?.offsetWidth ?? 0;
    const anchorWidth = portraitAnchorRef.current?.offsetWidth ?? Math.min(h * 0.72, 680);
    const desiredGap = mobile ? window.innerWidth * 0.16 : Math.min(anchorWidth * 0.24, 210);
    const maxGap = Math.max(0, w - headingWidth - HORIZONTAL_PADDING * 2);
    return {
      mobile,
      lift: h * (mobile ? -0.22 : 0.24),
      gap: Math.min(desiredGap, maxGap),
    };
  }, []);

  const snapToFinalState = useCallback(() => {
    const { lift, gap } = getLayoutMetrics();
    gsap.set([titleGroupRef.current, ctaGroupRef.current], { y: lift });
    gsap.set([roleRef.current, buttonsRef.current], { y: 0, opacity: 1 });
    gsap.set(leftSpanRef.current, { x: -gap / 2 });
    gsap.set(rightSpanRef.current, { x: gap / 2 });
    setPlayPortrait(true);
  }, [getLayoutMetrics]);

  const completedRef = useRef(false);
  const finishIntro = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    document.body.style.overflow = 'auto';
    gsap.set([titleGroupRef.current, ctaGroupRef.current], { willChange: 'auto' });
    onCompleteRef.current?.();
  }, []);

  // Safety fallback in case fonts/images stall
  useEffect(() => {
    const timer = setTimeout(() => {
      if (!completedRef.current) {
        setTitleText(FINAL_TITLE);
        setMorphStarted(true);
        setShowWordmark(false);
        snapToFinalState();
        finishIntro();
      }
    }, FALLBACK_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, [snapToFinalState, finishIntro]);

  // Stage 2 (HASIBUL -> PORTFOLIO morph) + Stage 3 (split & lift + CTA reveal) + Stage 4 (mosaic assembly)
  useEffect(() => {
    if (!morphStarted || completedRef.current) return;

    let cancelled = false;
    let rafId;
    let gsapCtx;

    const writeText = (text) => {
      if (leftSpanRef.current) leftSpanRef.current.textContent = text.slice(0, 4);
      if (rightSpanRef.current) rightSpanRef.current.textContent = text.slice(4);
    };

    const morphString = (count) =>
      FINAL_TITLE.split('')
        .map((ch, i) => (i < count ? FINAL_TITLE[i] : i < WORDMARK.length ? WORDMARK[i] : ''))
        .join('');

    const runRevealTimeline = () => {
      gsapCtx = gsap.context(() => {
        const { lift, gap } = getLayoutMetrics();
        gsap.set([titleGroupRef.current, ctaGroupRef.current], { willChange: 'transform' });

        const tl = gsap.timeline({ onComplete: finishIntro });
        tl.to([titleGroupRef.current, ctaGroupRef.current], { y: lift, duration: 1.5, ease: 'power3.inOut' }, '+=0.2')
          .fromTo(
            [roleRef.current, buttonsRef.current],
            { y: 50, opacity: 0 },
            { y: 0, opacity: 1, duration: 1.2, stagger: 0.2, ease: 'power3.out' },
            '-=1.0'
          )
          .call(() => setPlayPortrait(true), null, '-=1.2')
          .to(leftSpanRef.current, { x: -gap / 2, duration: 1.5, ease: 'power3.out' }, '<')
          .to(rightSpanRef.current, { x: gap / 2, duration: 1.5, ease: 'power3.out' }, '<');
      }, sectionRef);
    };

    portraitReady.then(() => {
      if (cancelled) return;
      if (prefersReducedMotion()) {
        setTitleText(FINAL_TITLE);
        snapToFinalState();
        finishIntro();
        return;
      }

      const start = performance.now();
      const tick = (now) => {
        if (cancelled) return;
        const progress = Math.min((now - start) / MORPH_DURATION_MS, 1);
        writeText(morphString(Math.round(progress * FINAL_TITLE.length)));
        if (progress < 1) {
          rafId = requestAnimationFrame(tick);
          return;
        }
        setTitleText(FINAL_TITLE);
        runRevealTimeline();
      };
      rafId = requestAnimationFrame(tick);
    });

    return () => {
      cancelled = true;
      if (rafId) cancelAnimationFrame(rafId);
      gsapCtx?.revert();
    };
  }, [morphStarted, portraitReady, getLayoutMetrics, snapToFinalState, finishIntro]);

  return (
    <section
      ref={sectionRef}
      id="home"
      className="relative min-h-screen w-full flex items-end justify-center overflow-hidden bg-[#050505]"
      style={{ background: 'radial-gradient(circle, #222222 0%, #000000 80%)' }}
    >
      {/* Subtle dark wash */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-black/40 backdrop-blur-[2px]" />

      {/* Film grain */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-noise opacity-[0.03] z-10" />

      {/* Hidden sizing anchor for portrait width calculation */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 z-0 flex justify-center pointer-events-none"
      >
        <img
          ref={portraitAnchorRef}
          src="/assets/hero_center.png"
          alt=""
          className="invisible w-auto max-w-none h-[104vh] max-h-[1020px]"
        />
      </div>

      {/* Stage 4: Mosaic Pixel Portrait & Starfield */}
      <HeroCanvas play={playPortrait} />

      {/* Bottom vignette for crisp text readability */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-[#050505] via-[#050505]/70 to-transparent z-10"
      />

      {/* Stage 1 & 2: Centered Wordmark -> PORTFOLIO */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 pointer-events-none select-none w-max">
        <div ref={titleGroupRef} className="relative flex flex-col items-start w-max">
          <h1
            ref={headingRef}
            className={`${HEADING_CLASSES} ${GRADIENT_CLASSES} transition-opacity duration-300 ${
              morphStarted ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <span ref={leftSpanRef}>{titleText.slice(0, 4)}</span>
            <span ref={rightSpanRef}>{titleText.slice(4)}</span>
          </h1>

          {showWordmark && (
            <div
              className={`absolute top-0 left-0 transition-opacity duration-300 ${
                morphStarted ? 'opacity-0' : 'opacity-100'
              }`}
            >
              <WordmarkIntro
                word={WORDMARK}
                className={HEADING_CLASSES}
                letterClassName={GRADIENT_CLASSES}
                dotClassName="bg-gray-200"
                speed={1.15}
                onComplete={() => {
                  setMorphStarted(true);
                  setTimeout(() => setShowWordmark(false), 320);
                }}
              />
            </div>
          )}
        </div>
      </div>

      {/* Stage 3: Role subtitle & glass CTA buttons (aligned with lifted title) */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 pointer-events-none select-none w-max">
        <div ref={ctaGroupRef} className="relative flex flex-col items-start w-max">
          <span aria-hidden="true" className={`${HEADING_CLASSES} invisible`}>
            {FINAL_TITLE}
          </span>

          <p
            ref={roleRef}
            className="absolute -bottom-8 left-1/2 -translate-x-1/2 md:translate-x-0 md:-bottom-12 md:left-4 text-white text-base sm:text-xl md:text-2xl lg:text-4xl drop-shadow-md opacity-0 w-max tracking-tight"
          >
            <span className="font-bold text-white">Electrical &amp; Electronics</span>{' '}
            <span className="font-serif italic font-light text-gray-300">Engineer</span>
          </p>

          <div
            ref={buttonsRef}
            className="absolute -bottom-20 left-1/2 -translate-x-1/2 md:translate-x-0 md:-bottom-12 md:left-auto md:right-4 flex items-center gap-2.5 md:gap-3 pointer-events-auto opacity-0 w-max"
          >
            <a
              href="#contact"
              aria-label="Scroll to contact"
              className="group w-10 h-10 md:w-12 md:h-12 rounded-full bg-black/20 backdrop-blur-md border border-gray-400/30 flex items-center justify-center text-white hover:bg-white/10 hover:border-white/60 transition-all duration-300"
            >
              <ArrowDownLeftIcon className="w-4 h-4 transition-transform duration-300 group-hover:rotate-45" />
            </a>
            <a
              href="#contact"
              className="px-4 py-1.5 md:px-6 md:py-2.5 h-[40px] md:h-[48px] rounded-full bg-black/20 backdrop-blur-md border border-gray-400/30 flex items-center justify-center text-xs md:text-base italic font-light tracking-wider text-gray-200 hover:bg-white/10 hover:border-white/60 transition-all duration-300"
            >
              Contact
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
