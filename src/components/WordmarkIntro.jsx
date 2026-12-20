import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';

const LAUNCH_ANGLE = 63;

const measurePivotMetrics = (char, el, boxHeight) => {
  try {
    const canvas =
      measurePivotMetrics.canvas || (measurePivotMetrics.canvas = document.createElement('canvas'));
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    const style = getComputedStyle(el);
    ctx.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    const metrics = ctx.measureText(char);
    if (!Number.isFinite(metrics.actualBoundingBoxLeft)) return null;
    const baseline =
      (boxHeight - (metrics.fontBoundingBoxAscent + metrics.fontBoundingBoxDescent)) / 2 +
      metrics.fontBoundingBoxAscent;
    return {
      cx: (metrics.actualBoundingBoxRight - metrics.actualBoundingBoxLeft) / 2,
      bottom: baseline + metrics.fontBoundingBoxDescent,
      height: metrics.actualBoundingBoxAscent + metrics.actualBoundingBoxDescent,
    };
  } catch {
    return null;
  }
};

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export default function WordmarkIntro({
  word,
  pivotIndex,
  className = '',
  letterClassName = '',
  dotClassName = 'bg-gray-200',
  loop = false,
  speed = 1.15,
  onComplete,
}) {
  const wrapperRef = useRef(null);
  const headingRef = useRef(null);
  const dotRef = useRef(null);
  const glowRef = useRef(null);
  const letterRefs = useRef([]);
  const onCompleteRef = useRef(onComplete);
  const [resizeTick, setResizeTick] = useState(0);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  const chars = useMemo(() => Array.from(word), [word]);

  const resolvedPivot = useMemo(() => {
    if (Number.isInteger(pivotIndex) && chars[pivotIndex]?.trim()) return pivotIndex;
    const idx = chars.findIndex((ch) => 'Iil1'.includes(ch));
    return idx === -1 ? Math.floor(chars.length / 2) : idx;
  }, [chars, pivotIndex]);

  useLayoutEffect(() => {
    const wrapper = wrapperRef.current;
    const heading = headingRef.current;
    const dot = dotRef.current;
    const glow = glowRef.current;
    const letters = letterRefs.current.slice(0, chars.length);
    const pivotEl = letters[resolvedPivot];

    if (!wrapper || !heading || !dot || !glow || !pivotEl) return;

    const otherIndices = letters
      .map((el, i) => (el && i !== resolvedPivot && chars[i].trim() ? i : -1))
      .filter((i) => i !== -1);

    if (prefersReducedMotion()) {
      gsap.set(letters.filter(Boolean), { opacity: 1 });
      gsap.set(dot, { opacity: 0 });
      const timer = setTimeout(() => onCompleteRef.current?.(), 250);
      return () => clearTimeout(timer);
    }

    let ctx;
    let cancelled = false;
    let cleanupResize = () => {};

    gsap.set(letters.filter(Boolean), { opacity: 0 });
    gsap.set(dot, { opacity: 0 });

    (document.fonts?.ready ?? Promise.resolve()).then(() => {
      if (cancelled) return;

      ctx = gsap.context(() => {
        gsap.set([...letters.filter(Boolean), dot], { clearProps: 'transform' });

        const wrapRect = wrapper.getBoundingClientRect();
        const fontSize = parseFloat(getComputedStyle(heading).fontSize) || 16;

        const boxes = letters.map((el) => {
          if (!el) return null;
          const r = el.getBoundingClientRect();
          return {
            left: r.left - wrapRect.left,
            top: r.top - wrapRect.top,
            w: r.width,
            h: r.height,
            cx: r.left - wrapRect.left + r.width / 2,
            cy: r.top - wrapRect.top + r.height / 2,
          };
        });

        const pivotBox = boxes[resolvedPivot];
        const metrics = measurePivotMetrics(chars[resolvedPivot], pivotEl, pivotBox.h) ?? {
          cx: pivotBox.w / 2,
          bottom: pivotBox.h,
          height: pivotBox.h * 0.78,
        };

        const pivotOrigin = {
          x: pivotBox.left + metrics.cx,
          y: pivotBox.top + metrics.bottom,
        };
        const pivotHeight = metrics.height;
        const dotSize = fontSize * 0.24;

        gsap.set(pivotEl, {
          transformOrigin: `${(metrics.cx / pivotBox.w) * 100}% ${(metrics.bottom / pivotBox.h) * 100}%`,
        });
        gsap.set(dot, {
          width: dotSize,
          height: dotSize,
          left: pivotOrigin.x - dotSize / 2,
          top: pivotOrigin.y + fontSize * 0.1,
        });

        const tipAtAngle = (deg) => {
          const rad = (deg * Math.PI) / 180;
          return {
            x: pivotOrigin.x + Math.sin(rad) * pivotHeight,
            y: pivotOrigin.y - Math.cos(rad) * pivotHeight,
          };
        };

        const dropOffset = -(wrapRect.top + pivotOrigin.y) - fontSize;
        const glowSize = fontSize * 2.6;
        gsap.set(glow, {
          width: glowSize,
          height: glowSize,
          left: 0,
          top: 0,
          xPercent: -50,
          yPercent: -50,
        });

        const flashGlow = (tl, pt, peakOpacity, at) => {
          tl.set(glow, { x: pt.x, y: pt.y }, at)
            .to(glow, { opacity: peakOpacity, duration: 0.05, ease: 'none' }, at)
            .to(glow, { opacity: 0, duration: 0.34, ease: 'power2.out' }, at + 0.05);
        };

        const launchLetter = (tl, index, fromPt, at) => {
          const el = letters[index];
          const box = boxes[index];
          const dx = fromPt.x - box.cx;
          const dy = fromPt.y - box.cy;
          const dur = 0.5 + Math.min(Math.abs(dx) / 900, 0.32);
          const arcLift = -(Math.abs(dx) * 0.3 + fontSize * 0.25);
          const spin = (dx > 0 ? -1 : 1) * gsap.utils.random(170, 300);

          tl.set(el, { x: dx, y: dy, rotation: spin, scale: 0.3, opacity: 0, transformOrigin: '50% 50%' }, at)
            .to(el, { opacity: 1, scale: 1, duration: dur * 0.45 }, at)
            .to(el, { x: 0, duration: dur, ease: 'power1.out' }, at)
            .to(el, { y: Math.min(dy, 0) + arcLift, duration: dur * 0.45, ease: 'power2.out' }, at)
            .to(el, { y: 0, duration: dur * 0.55, ease: 'power2.in' }, at + dur * 0.45)
            .to(el, { rotation: 0, duration: dur, ease: 'power2.out' }, at)
            .to(el, { y: -fontSize * 0.05, duration: 0.09, ease: 'power2.out' }, at + dur)
            .to(el, { y: 0, duration: 0.16, ease: 'power2.in' }, at + dur + 0.09);

          return at + dur;
        };

        const launchSide = (tl, angle, indices, startAt) => {
          if (!indices.length) return startAt;
          const tip = tipAtAngle(angle);
          tl.to(pivotEl, { rotation: angle, duration: 0.4, ease: 'back.out(1.4)', overwrite: !loop && 'auto' }, startAt)
            .to(pivotEl, { rotation: angle + (angle < 0 ? 6 : -6), duration: 0.08 }, startAt + 0.34)
            .to(pivotEl, { rotation: angle, duration: 0.3, ease: 'elastic.out(1, 0.5)' }, startAt + 0.42);

          let endAt = startAt;
          indices.forEach((idx, n) => {
            const launchAt = startAt + 0.34 + n * 0.1;
            flashGlow(tl, tip, Math.max(0.15, 0.5 - n * 0.1), launchAt);
            endAt = Math.max(endAt, launchLetter(tl, idx, tip, launchAt));
          });
          return endAt;
        };

        const master = gsap.timeline({
          defaults: { ease: 'power2.out' },
          repeat: loop ? -1 : 0,
          repeatDelay: loop ? 1.1 : 0,
          onComplete: () => {
            if (!loop) onCompleteRef.current?.();
          },
        });

        master
          .timeScale(speed)
          .set(wrapper, { opacity: 1 })
          .set(letters.filter(Boolean), { opacity: 0, x: 0, y: 0, rotation: 0, scale: 1 })
          .set(pivotEl, { opacity: 0, y: dropOffset, rotation: 0 })
          .set(dot, { opacity: 0, y: dropOffset, scale: 1 });

        const introScale = 0.5;
        const dropTl = gsap.timeline({ defaults: { ease: 'power2.out' } });

        // Bouncing dot lands first
        const dotBounce = fontSize * 0.4;
        dropTl
          .set(dot, { opacity: 1 }, 0)
          .to(dot, { y: 0, duration: 0.42, ease: 'power2.in' }, 0)
          .to(dot, { scaleX: 0.82, scaleY: 1.22, duration: 0.28, ease: 'power1.in' }, 0.14)
          .to(dot, { scaleX: 1.4, scaleY: 0.52, duration: 0.06 }, 0.42)
          .to(dot, { y: -dotBounce, duration: 0.2 }, 0.48)
          .to(dot, { scaleX: 1, scaleY: 1, duration: 0.18 }, 0.48)
          .to(dot, { y: 0, duration: 0.18, ease: 'power2.in' }, 0.68)
          .to(dot, { scaleX: 0.92, scaleY: 1.08, duration: 0.14, ease: 'power1.in' }, 0.72)
          .to(dot, { scaleX: 1.2, scaleY: 0.74, duration: 0.05 }, 0.86)
          .to(dot, { scaleX: 1, scaleY: 1, duration: 0.36, ease: 'elastic.out(1, 0.42)' }, 0.91);

        flashGlow(dropTl, pivotOrigin, 0.4, 0.42);
        flashGlow(dropTl, pivotOrigin, 0.24, 0.86);

        // Pivot letter drops onto the point with squash-and-stretch
        const pivotBounce = fontSize * 0.13;
        dropTl
          .set(pivotEl, { opacity: 1 }, 0.8)
          .to(pivotEl, { y: 0, duration: 0.34, ease: 'power2.in' }, 0.8)
          .to(pivotEl, { scaleX: 0.86, scaleY: 1.16, duration: 0.24, ease: 'power1.in' }, 0.88)
          .to(pivotEl, { scaleX: 1.32, scaleY: 0.64, duration: 0.06 }, 1.14)
          .to(pivotEl, { y: -pivotBounce, duration: 0.1 }, 1.2)
          .to(pivotEl, { scaleX: 1, scaleY: 1, duration: 0.12 }, 1.2)
          .to(pivotEl, { y: 0, duration: 0.1, ease: 'power2.in' }, 1.3)
          .to(pivotEl, { scaleX: 1.12, scaleY: 0.88, duration: 0.05 }, 1.4)
          .to(pivotEl, { scaleX: 1, scaleY: 1, duration: 0.38, ease: 'elastic.out(1, 0.4)' }, 1.45)
          .fromTo(pivotEl, { rotation: -9 }, { rotation: 0, duration: 0.5, ease: 'elastic.out(1, 0.36)' }, 1.19);

        flashGlow(dropTl, pivotOrigin, 0.6, 1.14);
        flashGlow(dropTl, pivotOrigin, 0.26, 1.4);

        master.add(dropTl.timeScale(introScale), 0);

        const leftIndices = otherIndices.filter((i) => i < resolvedPivot).reverse();
        const rightIndices = otherIndices.filter((i) => i > resolvedPivot);

        let cursor = 1.4 / introScale;
        cursor = launchSide(master, -LAUNCH_ANGLE, leftIndices, cursor);
        cursor = launchSide(master, LAUNCH_ANGLE, rightIndices, leftIndices.length ? cursor - 0.3 : cursor);

        master
          .to(pivotEl, { rotation: 0, duration: 0.5, ease: 'elastic.out(1, 0.55)' }, cursor - 0.16)
          .to(dot, { opacity: 0, scale: 0, duration: 0.3, ease: 'power2.in' }, cursor - 0.12);

        let resizeTimer;
        let lastWidth = window.innerWidth;
        const onResize = () => {
          if (Math.abs(window.innerWidth - lastWidth) < 60) return;
          lastWidth = window.innerWidth;
          clearTimeout(resizeTimer);
          resizeTimer = setTimeout(() => {
            if (loop) setResizeTick((t) => t + 1);
            else if (master.progress() < 1) master.progress(1);
          }, 150);
        };
        window.addEventListener('resize', onResize);
        cleanupResize = () => {
          clearTimeout(resizeTimer);
          window.removeEventListener('resize', onResize);
        };
      }, wrapper);
    });

    return () => {
      cancelled = true;
      cleanupResize();
      ctx?.revert();
    };
  }, [chars, resolvedPivot, loop, speed, resizeTick]);

  return (
    <div ref={wrapperRef} aria-hidden="true" className="relative opacity-0">
      <h1 ref={headingRef} className={className}>
        {chars.map((ch, i) => (
          <span
            key={`${ch}-${i}`}
            ref={(el) => {
              letterRefs.current[i] = el;
            }}
            className={`inline-block will-change-transform ${letterClassName}`}
          >
            {ch === ' ' ? '\u00A0' : ch}
          </span>
        ))}
      </h1>
      <span ref={dotRef} className={`absolute rounded-full pointer-events-none ${dotClassName}`} />
      <span
        ref={glowRef}
        className="absolute rounded-full opacity-0 pointer-events-none"
        style={{
          background: 'radial-gradient(circle, rgba(255,255,255,0.6) 0%, rgba(255,255,255,0) 70%)',
        }}
      />
    </div>
  );
}
