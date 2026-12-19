import { useEffect, useRef, useState } from 'react';
import {
  COMPONENTS_SHOWCASE,
  STORE_URL,
  WHATSAPP_COMPONENTS_URL,
} from '../data/portfolioData';
import { ArrowUpRightIcon, WhatsAppIcon } from './Icons';

function ComponentPreview({ item, isActive }) {
  if (item.hasReel) {
    return (
      <div className="relative w-full h-56 rounded-xl overflow-hidden bg-black border border-white/10">
        <video
          src={item.reelSrc}
          autoPlay
          loop
          muted
          playsInline
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  switch (item.id) {
    case 'lucid':
      return (
        <div className="w-full h-56 rounded-xl bg-gradient-to-b from-white/[0.06] to-black border border-white/10 flex flex-col items-center justify-center p-4 gap-4">
          <div className="text-[10px] font-mono uppercase tracking-[0.2em] text-gray-400">
            Glass Segmented Bar
          </div>
          <div className="flex items-center gap-1 p-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 shadow-inner">
            <span className="px-3 py-1 rounded-full bg-white/20 text-[10px] font-medium text-white shadow">
              Home
            </span>
            <span className="px-3 py-1 rounded-full text-[10px] text-gray-400">Explore</span>
            <span className="px-3 py-1 rounded-full text-[10px] text-gray-400">Saved</span>
          </div>
        </div>
      );
    case 'sigil':
      return (
        <div className="w-full h-56 rounded-xl bg-gradient-to-b from-white/[0.06] to-black border border-white/10 flex flex-col items-center justify-center p-4 gap-3">
          <div className="text-[10px] font-mono uppercase tracking-[0.18em] text-gray-400">
            OTP Verification
          </div>
          <div className="flex items-center gap-1.5">
            {['4', '8', '2', '9'].map((digit, i) => (
              <span
                key={i}
                className={`w-7 h-9 rounded-md border flex items-center justify-center font-mono text-xs ${
                  isActive
                    ? 'border-[var(--accent)]/60 bg-[var(--accent)]/10 text-white'
                    : 'border-white/15 bg-white/5 text-gray-400'
                }`}
              >
                {digit}
              </span>
            ))}
          </div>
          <span className="text-[9px] font-mono text-emerald-400/90 tracking-widest uppercase">
            Verified
          </span>
        </div>
      );
    case 'quarto':
      return (
        <div className="w-full h-56 rounded-xl bg-gradient-to-b from-white/[0.06] to-black border border-white/10 flex flex-col items-center justify-center p-4 gap-3">
          <div className="grid grid-cols-2 gap-1.5">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="w-10 h-10 rounded-lg border border-white/20 bg-white/[0.04] flex items-center justify-center font-mono text-[10px] text-gray-300"
              >
                0{n}
              </div>
            ))}
          </div>
          <span className="text-[9px] font-mono text-gray-500 tracking-widest uppercase">
            Fold → One
          </span>
        </div>
      );
    case 'parachute':
      return (
        <div className="w-full h-56 rounded-xl bg-gradient-to-b from-white/[0.06] to-black border border-white/10 flex flex-col items-center justify-center p-4 gap-3">
          <div className="px-4 py-2 rounded-full border border-[var(--accent)]/40 bg-[var(--accent)]/10 text-[var(--accent)] text-[11px] font-medium flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[var(--accent)] animate-pulse" />
            <span>Download</span>
          </div>
          <div className="w-24 h-1 rounded-full bg-white/10 overflow-hidden">
            <div className="w-2/3 h-full bg-[var(--accent)]/70 rounded-full" />
          </div>
        </div>
      );
    case 'quench':
    default:
      return (
        <div className="w-full h-56 rounded-xl bg-gradient-to-b from-white/[0.06] to-black border border-white/10 flex flex-col items-center justify-center p-4 gap-3">
          <div className="px-5 py-2 rounded-lg bg-white text-black text-[11px] font-semibold tracking-wide shadow">
            Submit ✓
          </div>
          <span className="text-[9px] font-mono text-gray-500 tracking-widest uppercase">
            Spring Feedback
          </span>
        </div>
      );
  }
}

export default function ComponentsShelf() {
  const wrapperRef = useRef(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [progress, setProgress] = useState(0);
  const totalCards = COMPONENTS_SHOWCASE.length;

  useEffect(() => {
    const handleScroll = () => {
      const el = wrapperRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollable = el.offsetHeight - window.innerHeight;
      if (scrollable <= 0) return;

      const raw = Math.min(1, Math.max(0, -rect.top / scrollable));
      setProgress(raw);
      const nextIdx = Math.min(totalCards - 1, Math.floor(raw * totalCards));
      setActiveIdx(nextIdx);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, [totalCards]);

  const jumpToCard = (idx) => {
    setActiveIdx(idx);
    const nextProgress = idx / (totalCards - 1);
    setProgress(nextProgress);

    const el = wrapperRef.current;
    if (!el) return;
    const scrollable = el.offsetHeight - window.innerHeight;
    if (scrollable > 0) {
      const targetTop = el.offsetTop + (idx / totalCards) * scrollable + 10;
      window.scrollTo({ top: targetTop, behavior: 'smooth' });
    }
  };

  return (
    <section
      id="components"
      ref={wrapperRef}
      aria-roledescription="carousel"
      aria-label="Components for sale"
      className="relative bg-[#050505] lg:min-h-[240vh]"
    >
      <div className="lg:sticky lg:top-[78px] lg:min-h-[calc(100vh-78px)] flex flex-col justify-between py-16 md:py-20 px-6 md:px-12 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Sticky Rail */}
          <div className="lg:col-span-4 flex flex-col">
            <div className="border border-white/10 bg-[#070709] p-6 md:p-8 space-y-5">
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tighter leading-[0.95] text-white">
                Interface parts that behave under pressure.
              </h2>
              <p className="text-xs sm:text-sm text-gray-400 leading-relaxed">
                6 components, 66.1 KB in total, every one of them a live demo with no framework and
                no build step.
              </p>
            </div>

            <div className="border border-t-0 border-white/10 bg-[#070709] p-6 md:p-8 space-y-3">
              <a
                href={STORE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3.5 px-5 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-contrast)] font-bold tracking-[0.15em] text-xs uppercase flex items-center justify-center gap-2 shadow-[0_0_28px_-6px_var(--accent)] transition-colors"
              >
                <span>BROWSE ALL 97</span>
                <ArrowUpRightIcon className="w-3.5 h-3.5" />
              </a>
              <a
                href={WHATSAPP_COMPONENTS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3.5 px-5 border border-white/25 hover:border-white text-white font-bold tracking-[0.15em] text-xs uppercase flex items-center justify-center transition-colors"
              >
                MESSAGE ME
              </a>
            </div>
          </div>

          {/* Right Horizontal Card Shelf */}
          <div className="lg:col-span-8 overflow-hidden">
            <div
              className="flex items-start gap-4 transition-transform duration-500 ease-expo will-change-transform pt-3"
              style={{
                transform: `translate3d(-${activeIdx * 110}px, 0, 0)`,
              }}
            >
              {COMPONENTS_SHOWCASE.map((item, idx) => {
                const isActive = idx === activeIdx;
                const distance = Math.abs(idx - activeIdx);
                const opacity = isActive ? 1 : Math.max(0.45, 1 - distance * 0.14);

                return (
                  <div
                    key={item.id}
                    style={{ opacity }}
                    className="shrink-0 w-[210px] sm:w-[225px] flex flex-col gap-3 transition-opacity duration-300"
                  >
                    <div
                      onClick={() => jumpToCard(idx)}
                      className={`relative rounded-xl p-3 bg-[#0d0d0f] cursor-pointer transition-all duration-300 ${
                        isActive
                          ? 'border-2 border-[var(--accent)]/55 shadow-[0_0_30px_-10px_rgba(232,228,220,0.22)]'
                          : 'border border-white/10 hover:border-white/30'
                      }`}
                    >
                      {item.hasReel && (
                        <span className="absolute -top-2.5 left-3 z-20 px-2 py-0.5 bg-[#ea4c23] text-white font-mono text-[9px] font-bold tracking-widest uppercase">
                          REEL
                        </span>
                      )}

                      <ComponentPreview item={item} isActive={isActive} />

                      <div className="mt-3 space-y-1.5">
                        <div className="flex items-baseline justify-between gap-2">
                          <h3 className="text-sm font-bold text-white tracking-tight">
                            {item.name}
                          </h3>
                          <span className="font-mono text-xs text-gray-300">{item.price}</span>
                        </div>

                        <p className="text-[11px] text-gray-400 truncate">{item.subtitle}</p>

                        <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-1 font-mono text-[9px] tracking-[0.12em] uppercase text-gray-500">
                          <span className="truncate">
                            {item.size} · {item.deps} · {item.category}
                          </span>
                          <a
                            href={item.demoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="shrink-0 inline-flex items-center gap-0.5 text-white hover:text-[var(--accent)] transition-colors"
                          >
                            <span>LIVE DEMO</span>
                            <ArrowUpRightIcon className="w-2.5 h-2.5" />
                          </a>
                        </div>
                      </div>
                    </div>

                    <a
                      href={`https://wa.me/8801736978962?text=${encodeURIComponent(
                        `Hi Hasibul, I'd like to enquire about the ${item.name} component (${item.price}).`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-full border border-white/15 bg-white/[0.02] hover:border-white/40 hover:bg-white/[0.06] text-[11px] text-gray-300 hover:text-white transition-colors"
                    >
                      <WhatsAppIcon className="w-3.5 h-3.5" />
                      <span>Enquire on WhatsApp</span>
                    </a>
                  </div>
                );
              })}

              {/* Card #7: Full Catalogue */}
              <div className="shrink-0 w-[225px] flex flex-col gap-3">
                <div className="rounded-xl p-4 bg-[#0d0d0f] border border-white/15 flex flex-col justify-between min-h-[346px]">
                  <div className="space-y-3">
                    <span className="block font-mono text-[9px] tracking-[0.18em] uppercase text-gray-500">
                      THE FULL CATALOGUE
                    </span>
                    <div>
                      <div className="text-4xl font-black tracking-tighter text-white leading-none">
                        97
                      </div>
                      <div className="text-xs text-gray-400 mt-1">components &amp; templates</div>
                    </div>
                    <p className="text-[11px] text-gray-400 leading-relaxed">
                      Every one a live demo you can drag before you pay for it.
                    </p>
                  </div>

                  <div className="space-y-3 pt-4 border-t border-white/10">
                    <div className="text-[9px] font-mono tracking-[0.16em] uppercase text-[var(--accent)]">
                      BROWSE THE SHOP
                    </div>
                    <div className="flex items-baseline justify-between text-[11px]">
                      <span className="text-white font-medium">Everything else</span>
                      <span className="font-mono text-gray-400">from $19</span>
                    </div>
                    <div className="text-[10px] text-gray-500">the other 91 pieces</div>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {['VANILLA', '0 DEPS', 'MIT LICENCE'].map((tag) => (
                        <span
                          key={tag}
                          className="px-1.5 py-0.5 rounded bg-white/[0.05] border border-white/10 font-mono text-[8px] tracking-wider text-gray-400"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <a
                  href={STORE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-full border border-[var(--accent)]/40 bg-[var(--accent)]/10 hover:bg-[var(--accent)] hover:text-black text-[11px] font-medium text-[var(--accent)] transition-colors"
                >
                  <span>Browse all 97</span>
                  <ArrowUpRightIcon className="w-3 h-3" />
                </a>
              </div>
            </div>

            {/* Shelf Controls */}
            <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                {COMPONENTS_SHOWCASE.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => jumpToCard(idx)}
                    aria-label={`Go to ${item.name}`}
                    className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                      idx === activeIdx
                        ? 'w-7 bg-[var(--accent)]'
                        : 'w-2 bg-white/25 hover:bg-white/50'
                    }`}
                  />
                ))}
              </div>

              <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#ea4c23]">
                ↓ SCROLL TO SPIN THE SHELF
              </span>

              <span className="font-mono text-xs text-gray-400">
                {activeIdx + 1} / {totalCards}
              </span>
            </div>
          </div>
        </div>

        {/* Bottom Telemetry Bar */}
        <div className="mt-12 pt-4 border-t border-white/10 flex items-center gap-4 font-mono text-[10px] tracking-[0.18em] uppercase text-gray-500">
          <span className="shrink-0">SCROLL = SHELF</span>
          <div className="flex-1 h-[1px] bg-white/10 relative overflow-hidden">
            <div
              className="absolute left-0 top-0 h-full bg-[var(--accent)] transition-all duration-150"
              style={{ width: `${Math.max(4, progress * 100)}%` }}
            />
          </div>
          <span className="shrink-0 text-gray-400">P {progress.toFixed(2)}</span>
        </div>
      </div>
    </section>
  );
}
