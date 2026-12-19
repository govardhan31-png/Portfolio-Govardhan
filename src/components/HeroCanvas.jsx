import { useEffect, useRef } from 'react';

export default function HeroCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId = null;
    let isDisposed = false;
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

      // Build background stars/dust
      const starCount = Math.floor((width * height) / 9500);
      stars = Array.from({ length: starCount }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        size: Math.random() < 0.75 ? 1.2 : 2,
        baseAlpha: 0.08 + Math.random() * 0.25,
        phase: Math.random() * Math.PI * 2,
        speed: 0.4 + Math.random() * 1.1,
      }));

      if (!img.complete || img.naturalWidth === 0) return;

      // Fit portrait in center matching reference proportions
      const targetHeight = Math.min(height * 0.9, 860);
      const aspect = img.naturalWidth / img.naturalHeight;
      const targetWidth = targetHeight * aspect;
      const offsetX = (width - targetWidth) / 2;
      const offsetY = height - targetHeight + Math.min(height * 0.03, 24);

      const offscreen = document.createElement('canvas');
      offscreen.width = Math.max(1, Math.floor(targetWidth));
      offscreen.height = Math.max(1, Math.floor(targetHeight));
      const octx = offscreen.getContext('2d', { willReadFrequently: true });
      if (!octx) return;

      octx.drawImage(img, 0, 0, offscreen.width, offscreen.height);
      const imageData = octx.getImageData(0, 0, offscreen.width, offscreen.height).data;

      const step = width < 640 ? 4 : 5;
      const tileSize = width < 640 ? 3.1 : 3.9;
      const nextTiles = [];

      for (let py = 0; py < offscreen.height; py += step) {
        for (let px = 0; px < offscreen.width; px += step) {
          const idx = (py * offscreen.width + px) * 4;
          const a = imageData[idx + 3];
          if (a < 45) continue;

          const r = imageData[idx];
          const g = imageData[idx + 1];
          const b = imageData[idx + 2];

          // Luminance & cool slate-blue/silver mosaic palette
          const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

          // Subtle edge fade at very bottom of suit
          const verticalFade =
            py > offscreen.height * 0.85
              ? 1 - (py - offscreen.height * 0.85) / (offscreen.height * 0.15)
              : 1;

          // Preserve skin warmth slightly while leaning cool slate/silver overall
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

          const alpha = Math.max(0.18, Math.min(0.98, (a / 255) * (0.35 + lum * 0.72) * verticalFade));

          // Deterministic subtle dropout in dark suit area for mosaic texture
          const hash = Math.sin(px * 12.9898 + py * 78.233) * 43758.5453;
          const rand = hash - Math.floor(hash);
          if (lum < 0.12 && rand < 0.18) continue;

          nextTiles.push({
            ox: offsetX + px,
            oy: offsetY + py,
            x: offsetX + px,
            y: offsetY + py,
            size: tileSize,
            color: `${tr},${tg},${tb}`,
            baseAlpha: alpha,
            phase: rand * Math.PI * 2,
            shimmerSpeed: 0.8 + rand * 1.8,
          });
        }
      }

      tiles = nextTiles;
    };

    const render = (timeMs) => {
      if (isDisposed) return;
      const t = timeMs * 0.001;
      const rect = canvas.getBoundingClientRect();
      const width = rect.width || window.innerWidth;
      const height = rect.height || window.innerHeight;

      ctx.clearRect(0, 0, width, height);

      // Draw drifting background stars
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const alpha = s.baseAlpha * (0.65 + 0.35 * Math.sin(t * s.speed + s.phase));
        ctx.fillStyle = `rgba(210, 222, 240, ${alpha.toFixed(3)})`;
        ctx.fillRect(s.x, s.y, s.size, s.size);
      }

      // Draw mosaic portrait tiles
      const radiusSq = 110 * 110;
      for (let i = 0; i < tiles.length; i++) {
        const tile = tiles[i];
        let targetX = tile.ox;
        let targetY = tile.oy;
        let boost = 0;

        if (mouse.active) {
          const dx = tile.ox - mouse.x;
          const dy = tile.oy - mouse.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < radiusSq && distSq > 0.001) {
            const dist = Math.sqrt(distSq);
            const force = (1 - dist / 110) * 14;
            targetX += (dx / dist) * force;
            targetY += (dy / dist) * force;
            boost = (1 - dist / 110) * 0.25;
          }
        }

        tile.x += (targetX - tile.x) * 0.16;
        tile.y += (targetY - tile.y) * 0.16;

        const twinkle = 0.9 + 0.1 * Math.sin(t * tile.shimmerSpeed + tile.phase);
        const alpha = Math.min(1, tile.baseAlpha * twinkle + boost);
        ctx.fillStyle = `rgba(${tile.color}, ${alpha.toFixed(3)})`;
        ctx.fillRect(tile.x, tile.y, tile.size, tile.size);
      }

      animationFrameId = window.requestAnimationFrame(render);
    };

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
    animationFrameId = window.requestAnimationFrame(render);

    return () => {
      isDisposed = true;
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
