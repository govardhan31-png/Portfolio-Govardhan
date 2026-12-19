import { useCallback, useEffect, useRef, useState } from 'react';

const GLYPHS = {
  H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  W: ['10001', '10001', '10001', '10101', '10101', '11011', '10001'],
  R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  D: ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
};

const ARENA_W = 1024;
const ARENA_H = 576;

function createBricks() {
  const bricks = [];
  const cell = 13;
  const gap = 3;
  const step = cell + gap;
  const letterCols = 5;
  const letterGap = 14;

  const lines = ['HELLO', 'WORLD'];
  const lineWidth = lines[0].length * letterCols * step + (lines[0].length - 1) * letterGap;
  const startX = (ARENA_W - lineWidth) / 2;
  const startY = 82;
  const lineGapY = 26;

  lines.forEach((word, lineIdx) => {
    const baseY = startY + lineIdx * (7 * step + lineGapY);
    [...word].forEach((char, charIdx) => {
      const pattern = GLYPHS[char];
      const baseX = startX + charIdx * (letterCols * step + letterGap);
      pattern.forEach((rowStr, r) => {
        [...rowStr].forEach((bit, c) => {
          if (bit === '1') {
            bricks.push({
              x: baseX + c * step,
              y: baseY + r * step,
              w: cell,
              h: cell,
              alive: true,
            });
          }
        });
      });
    });
  });

  return bricks;
}

export default function BrickBreaker() {
  const canvasRef = useRef(null);
  const [gameState, setGameState] = useState('ready'); // 'ready' | 'playing' | 'won'
  const [statusText, setStatusText] = useState('Ready');

  const stateRef = useRef({
    status: 'ready',
    bricks: createBricks(),
    paddleX: ARENA_W / 2 - 58,
    paddleW: 116,
    paddleH: 10,
    paddleY: ARENA_H - 64,
    ballX: ARENA_W / 2,
    ballY: ARENA_H - 120,
    ballVX: 4.5,
    ballVY: -5.2,
    ballR: 7,
    keys: { left: false, right: false },
  });

  const resetAndLaunch = useCallback(() => {
    const s = stateRef.current;
    if (s.status === 'won' || s.bricks.every((b) => !b.alive)) {
      s.bricks = createBricks();
    }
    s.paddleX = ARENA_W / 2 - s.paddleW / 2;
    s.ballX = ARENA_W / 2;
    s.ballY = s.paddleY - 16;
    const angle = (Math.random() - 0.5) * 0.9;
    const speed = 6.8;
    s.ballVX = Math.sin(angle) * speed;
    s.ballVY = -Math.cos(angle) * speed;
    s.status = 'playing';
    setGameState('playing');
    setStatusText('Playing');
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = null;

    const tick = () => {
      const s = stateRef.current;

      // Keyboard paddle movement
      if (s.keys.left) s.paddleX -= 9;
      if (s.keys.right) s.paddleX += 9;
      s.paddleX = Math.max(24, Math.min(ARENA_W - s.paddleW - 24, s.paddleX));

      if (s.status === 'playing') {
        s.ballX += s.ballVX;
        s.ballY += s.ballVY;

        // Walls
        if (s.ballX - s.ballR <= 0) {
          s.ballX = s.ballR;
          s.ballVX = Math.abs(s.ballVX);
        } else if (s.ballX + s.ballR >= ARENA_W) {
          s.ballX = ARENA_W - s.ballR;
          s.ballVX = -Math.abs(s.ballVX);
        }

        if (s.ballY - s.ballR <= 0) {
          s.ballY = s.ballR;
          s.ballVY = Math.abs(s.ballVY);
        }

        // Paddle collision
        if (
          s.ballVY > 0 &&
          s.ballY + s.ballR >= s.paddleY &&
          s.ballY - s.ballR <= s.paddleY + s.paddleH &&
          s.ballX + s.ballR >= s.paddleX &&
          s.ballX - s.ballR <= s.paddleX + s.paddleW
        ) {
          const hit = (s.ballX - (s.paddleX + s.paddleW / 2)) / (s.paddleW / 2);
          const bounceAngle = hit * (Math.PI / 3);
          const speed = Math.min(9.5, Math.hypot(s.ballVX, s.ballVY) * 1.015);
          s.ballVX = Math.sin(bounceAngle) * speed;
          s.ballVY = -Math.cos(bounceAngle) * speed;
          s.ballY = s.paddleY - s.ballR - 0.5;
        }

        // Brick collisions
        for (let i = 0; i < s.bricks.length; i++) {
          const b = s.bricks[i];
          if (!b.alive) continue;
          if (
            s.ballX + s.ballR >= b.x &&
            s.ballX - s.ballR <= b.x + b.w &&
            s.ballY + s.ballR >= b.y &&
            s.ballY - s.ballR <= b.y + b.h
          ) {
            b.alive = false;
            const overlapLeft = s.ballX + s.ballR - b.x;
            const overlapRight = b.x + b.w - (s.ballX - s.ballR);
            const overlapTop = s.ballY + s.ballR - b.y;
            const overlapBottom = b.y + b.h - (s.ballY - s.ballR);
            const minX = Math.min(overlapLeft, overlapRight);
            const minY = Math.min(overlapTop, overlapBottom);
            if (minX < minY) {
              s.ballVX = -s.ballVX;
            } else {
              s.ballVY = -s.ballVY;
            }
            break;
          }
        }

        // Check win
        if (s.bricks.every((b) => !b.alive)) {
          s.status = 'won';
          setGameState('won');
          setStatusText('All bricks cleared');
        }

        // Missed paddle -> reset to ready
        if (s.ballY - s.ballR > ARENA_H + 12) {
          s.status = 'ready';
          s.ballX = s.paddleX + s.paddleW / 2;
          s.ballY = s.paddleY - 16;
          setGameState('ready');
          setStatusText('Ready');
        }
      }

      // Draw frame
      ctx.clearRect(0, 0, ARENA_W, ARENA_H);

      // Bricks
      for (let i = 0; i < s.bricks.length; i++) {
        const b = s.bricks[i];
        if (b.alive) {
          ctx.fillStyle = '#e8e4dc';
          ctx.beginPath();
          ctx.roundRect(b.x, b.y, b.w, b.h, 2);
          ctx.fill();
        } else {
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
          ctx.lineWidth = 1;
          ctx.strokeRect(b.x + 0.5, b.y + 0.5, b.w - 1, b.h - 1);
        }
      }

      // Ball (visible when playing)
      if (s.status === 'playing') {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(s.ballX, s.ballY, s.ballR, 0, Math.PI * 2);
        ctx.fill();
      }

      // Paddle
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.roundRect(s.paddleX, s.paddleY, s.paddleW, s.paddleH, 999);
      ctx.fill();

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'ArrowLeft') stateRef.current.keys.left = true;
      if (e.key === 'ArrowRight') stateRef.current.keys.right = true;
    };
    const onKeyUp = (e) => {
      if (e.key === 'ArrowLeft') stateRef.current.keys.left = false;
      if (e.key === 'ArrowRight') stateRef.current.keys.right = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  const handlePointerMove = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = ARENA_W / rect.width;
    const x = (e.clientX - rect.left) * scaleX;
    const s = stateRef.current;
    s.paddleX = Math.max(24, Math.min(ARENA_W - s.paddleW - 24, x - s.paddleW / 2));
  };

  return (
    <section className="relative bg-[#050505] py-20 md:py-28 px-6 md:px-12">
      <div className="max-w-5xl mx-auto">
        <p className="text-xs text-gray-400 underline underline-offset-4 decoration-white/30 mb-8">
          Break it if you can. It still ships.
        </p>

        <div
          role="application"
          aria-roledescription="brick breaker"
          aria-label="Hello World brick breaker mini game"
          onPointerMove={handlePointerMove}
          className="relative w-full aspect-video rounded-xl overflow-hidden bg-[#050505] select-none touch-none"
        >
          <span className="sr-only" aria-live="polite">
            {statusText}
          </span>

          <canvas
            ref={canvasRef}
            width={ARENA_W}
            height={ARENA_H}
            className="w-full h-full block"
          />

          {gameState !== 'playing' && (
            <button
              type="button"
              onClick={resetAndLaunch}
              className="absolute bottom-8 right-8 px-6 py-2.5 bg-[#050505] border border-[var(--accent)]/50 hover:border-[var(--accent)] text-[var(--accent)] font-mono text-xs tracking-[0.3em] uppercase transition-colors cursor-pointer"
            >
              {gameState === 'won' ? 'PLAY AGAIN' : 'PLAY'}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
