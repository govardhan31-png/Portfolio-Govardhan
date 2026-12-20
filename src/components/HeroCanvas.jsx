import { useEffect, useRef } from 'react';

const easeInOutCubic = (t) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

const smoothstep = (edge0, edge1, x) => {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
};

export default function HeroCanvas({ play = false }) {
  const canvasRef = useRef(null);
  const playRef = useRef(play);
  const revealStartRef = useRef(play ? performance.now() : null);

  useEffect(() => {
    playRef.current = play;
    if (play && revealStartRef.current === null) {
      revealStartRef.current = performance.now();
    }
  }, [play]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    let animationFrameId = null;
    let isDisposed = false;
    let isVisible = true;
    let tiles = [];
    let stars = [];
    const mouse = { x: -9999, y: -9999, active: false };

    const img = new Image();
    img.src = '/assets/hero_center.png';

    const buildScene = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = rect.width || window.innerWidth;
      const height = rect.height || window.innerHeight;

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Dense ambient cosmic particles across the entire viewport
      const starCount = Math.floor((width * height) / 2800);
      stars = Array.from({ length: starCount }, (_, idx) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 8,
        vy: (Math.random() - 0.5) * 8,
        size: idx % 5 === 0 ? 2.1 : idx % 2 === 0 ? 1.5 : 1.1,
        baseAlpha: 0.1 + Math.random() * 0.34,
        phase: Math.random() * Math.PI * 2,
        speed: 0.5 + Math.random() * 1.3,
      }));

      if (!img.complete || img.naturalWidth === 0) return;

      // Fit portrait in center slightly larger for stronger visual presence
      const targetHeight = Math.min(height * 1.04, 1020);
      const aspect = img.naturalWidth / img.naturalHeight;
      const targetWidth = targetHeight * aspect;
      const offsetX = (width - targetWidth) / 2;
      const offsetY = height - targetHeight + Math.min(height * 0.06, 48);

      const offscreen = document.createElement('canvas');
      offscreen.width = Math.max(1, Math.floor(targetWidth));
      offscreen.height = Math.max(1, Math.floor(targetHeight));
      const octx = offscreen.getContext('2d', { willReadFrequently: true });
      if (!octx) return;

      octx.drawImage(img, 0, 0, offscreen.width, offscreen.height);
      const imageData = octx.getImageData(0, 0, offscreen.width, offscreen.height).data;

      // Finer grid step for higher particle density & crisp portrait detail
      const step = width < 640 ? 3 : 4;
      const tileSize = width < 640 ? 2.5 : 3.2;
      const nextTiles = [];

      for (let py = 0; py < offscreen.height; py += step) {
        for (let px = 0; px < offscreen.width; px += step) {
          const idx = (py * offscreen.width + px) * 4;
          const a = imageData[idx + 3];
          if (a < 45) continue;

          const r = imageData[idx];
          const g = imageData[idx + 1];
          const b = imageData[idx + 2];

          const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

          const verticalFade =
            py > offscreen.height * 0.85
              ? 1 - (py - offscreen.height * 0.85) / (offscreen.height * 0.15)
              : 1;

          const isWarmSkin = r > g + 15 && r > b + 20 && lum > 0.25;
          const tr = isWarmSkin
            ? Math.min(245, Math.round(115 + lum * 130))
            : Math.min(235, Math.round(35 + lum * 175));
          const tg = isWarmSkin
            ? Math.min(242, Math.round(120 + lum * 122))
            : Math.min(240, Math.round(48 + lum * 182));
          const tb = isWarmSkin
            ? Math.min(250, Math.round(135 + lum * 115))
            : Math.min(255, Math.round(75 + lum * 180));

          const alpha = Math.max(
            0.18,
            Math.min(0.98, (a / 255) * (0.35 + lum * 0.72) * verticalFade)
          );

          const hash = Math.sin(px * 12.9898 + py * 78.233) * 43758.5453;
          const rand = hash - Math.floor(hash);
          if (lum < 0.12 && rand < 0.14) continue;

          const rand2 = Math.sin(px * 45.164 + py * 19.37) * 43758.5453;
          const r2 = rand2 - Math.floor(rand2);
          const rand3 = Math.sin(px * 91.7 + py * 37.9) * 24634.6345;
          const r3 = rand3 - Math.floor(rand3);
          const rand4 = Math.sin(px * 127.1 + py * 311.7) * 43758.5453;
          const r4 = rand4 - Math.floor(rand4);

          const depth = r2;
          // Spread starting particles uniformly across the entire viewport & outer edges
          const airX = (r3 * 1.24 - 0.12) * width;
          const airY = (r4 * 1.24 - 0.12) * height;
          const distCenter = Math.abs(px / offscreen.width - 0.5) * 2;
          const delay = rand * 0.8 + distCenter * 0.35;
          const dur = 1.05 + r2 * 0.8;

          nextTiles.push({
            ox: offsetX + px,
            oy: offsetY + py,
            x: airX,
            y: airY,
            airX,
            airY,
            depth,
            delay,
            dur,
            size: tileSize,
            // Pre-cached CSS color string avoids per-frame string allocation
            rgb: `rgb(${tr},${tg},${tb})`,
            baseAlpha: alpha,
            phase: rand * Math.PI * 2,
            curvePhase: r3,
            shimmerSpeed: 0.8 + rand * 1.8,
          });
        }
      }

      tiles = nextTiles;
    };

    const render = (timeMs) => {
      if (isDisposed || !isVisible) {
        animationFrameId = null;
        return;
      }

      const t = timeMs * 0.001;
      const rect = canvas.getBoundingClientRect();
      const width = rect.width || window.innerWidth;
      const height = rect.height || window.innerHeight;

      ctx.clearRect(0, 0, width, height);

      const uReveal =
        playRef.current && revealStartRef.current !== null
          ? (timeMs - revealStartRef.current) * 0.001
          : -1;
      const isRevealing = uReveal >= 0;

      // 1. Draw drifting ambient particles across the full screen
      ctx.fillStyle = 'rgb(215, 226, 245)';
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const sx = (s.x + t * s.vx + width * 10) % width;
        const sy = (s.y + t * s.vy + height * 10) % height;
        ctx.globalAlpha = s.baseAlpha * (0.6 + 0.4 * Math.sin(t * s.speed + s.phase));
        ctx.fillRect(sx, sy, s.size, s.size);
      }

      // 2. Draw portrait particles: floating across the screen during intro, then swirling home
      const radiusSq = 110 * 110;
      const introFadeIn = smoothstep(0.0, 0.9, t);

      for (let i = 0; i < tiles.length; i++) {
        const tile = tiles[i];

        if (!isRevealing) {
          // Pre-reveal: show ~35% of particles drifting gently across the whole screen
          if (i % 3 !== 0) continue;
          const drift = 12 + 24 * (1 - tile.depth);
          const fx = tile.airX + Math.sin(t * 0.42 + tile.phase) * drift;
          const fy = tile.airY + Math.cos(t * 0.34 + tile.phase * 1.3) * drift;
          const speck = 2.0 + (0.9 - 2.0) * tile.depth;
          ctx.globalAlpha =
            introFadeIn *
            (0.18 + 0.38 * (1 - tile.depth)) *
            (0.65 + 0.35 * Math.sin(t * tile.shimmerSpeed + tile.phase));
          ctx.fillStyle = tile.rgb;
          ctx.fillRect(fx, fy, speck, speck);
          continue;
        }

        const appear = smoothstep(0.0, 0.7, uReveal - tile.delay * 0.3);
        if (appear <= 0.001) continue;

        const fly = Math.max(0, Math.min(1, (uReveal - tile.delay) / tile.dur));
        const k = easeInOutCubic(fly);

        const driftScale = (10 + 26 * (1 - tile.depth)) * (1 - k);
        const airX = tile.airX + Math.sin(t * 0.35 + tile.phase) * driftScale;
        const airY = tile.airY + Math.cos(t * 0.27 + tile.phase * 1.45) * driftScale;

        let targetX = airX + (tile.ox - airX) * k;
        let targetY = airY + (tile.oy - airY) * k;

        if (k > 0.001 && k < 0.999) {
          const dxHome = tile.ox - airX;
          const dyHome = tile.oy - airY;
          const arc = 0.22 * Math.sin(Math.PI * k) * (tile.curvePhase - 0.5);
          targetX += -dyHome * arc;
          targetY += dxHome * arc;
        }

        let boost = 0;
        if (mouse.active && k > 0.5) {
          const dx = targetX - mouse.x;
          const dy = targetY - mouse.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < radiusSq && distSq > 0.001) {
            const dist = Math.sqrt(distSq);
            const force = (1 - dist / 110) * 16 * k;
            targetX += (dx / dist) * force;
            targetY += (dy / dist) * force;
            boost = (1 - dist / 110) * 0.25 * k;
          }
        }

        if (k >= 0.999) {
          tile.x += (targetX - tile.x) * 0.2;
          tile.y += (targetY - tile.y) * 0.2;
        } else {
          tile.x = targetX;
          tile.y = targetY;
        }

        const land = smoothstep(0.55, 1.0, k);
        const speckSize = 2.4 + (0.95 - 2.4) * tile.depth;
        const size = speckSize + (tile.size - speckSize) * land;

        const twinkle = 0.9 + 0.1 * Math.sin(t * tile.shimmerSpeed + tile.phase);
        const flyAlpha = (0.3 + 0.55 * (1 - tile.depth)) * (1 - land) + land;
        ctx.globalAlpha = Math.min(1, tile.baseAlpha * twinkle * appear * flyAlpha + boost);
        ctx.fillStyle = tile.rgb;
        ctx.fillRect(tile.x, tile.y, size, size);
      }

      ctx.globalAlpha = 1;
      animationFrameId = window.requestAnimationFrame(render);
    };

    const startLoop = () => {
      if (!isDisposed && isVisible && animationFrameId === null) {
        animationFrameId = window.requestAnimationFrame(render);
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible) startLoop();
      },
      { threshold: 0.01 }
    );
    observer.observe(canvas);

    const handlePointerMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
      mouse.active = true;
    };

    const handlePointerLeave = () => {
      mouse.active = false;
    };

    img.onload = () => {
      if (!isDisposed) buildScene();
    };
    if (img.complete) buildScene();

    window.addEventListener('resize', buildScene);
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerleave', handlePointerLeave);
    startLoop();

    return () => {
      isDisposed = true;
      observer.disconnect();
      if (animationFrameId) window.cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', buildScene);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerleave', handlePointerLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 w-full h-full pointer-events-none z-10"
    />
  );
}
