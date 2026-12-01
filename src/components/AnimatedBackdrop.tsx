import { useEffect, useRef } from 'react';

interface NetworkNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  layer: number;
  tone: 'cyan' | 'purple' | 'gold' | 'ice';
}

interface PolyShard {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  vr: number;
  sides: 3 | 6;
  tone: 'cyan' | 'purple' | 'gold';
  opacity: number;
}

export function AnimatedBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let animationFrameId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const mouse = {
      targetX: 0,
      targetY: 0,
      currentX: 0,
      currentY: 0,
    };

    const isCompact = () => width < 768;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const nodeCount = isCompact() ? 24 : 48;
    const shardCount = isCompact() ? 5 : 10;

    const tones: Array<NetworkNode['tone']> = ['cyan', 'cyan', 'purple', 'ice', 'gold'];

    const nodes: NetworkNode[] = Array.from({ length: nodeCount }, (_, idx) => {
      // Slightly bias nodes outward so center reading column stays ultra-clean
      const edgeBand = idx % 3 !== 0;
      const x = edgeBand
        ? idx % 2 === 0
          ? Math.random() * width * 0.28
          : width - Math.random() * width * 0.28
        : Math.random() * width;
      return {
        x,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.24,
        vy: (Math.random() - 0.5) * 0.24,
        radius: Math.random() * 1.6 + 0.9,
        layer: Math.random() * 0.8 + 0.35,
        tone: tones[idx % tones.length],
      };
    });

    const shards: PolyShard[] = Array.from({ length: shardCount }, (_, idx) => ({
      x:
        idx % 2 === 0
          ? Math.random() * width * 0.22
          : width - Math.random() * width * 0.22,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.14,
      vy: (Math.random() - 0.5) * 0.14,
      size: 26 + Math.random() * 44,
      rotation: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.0022,
      sides: idx % 3 === 0 ? 6 : 3,
      tone: idx % 4 === 0 ? 'gold' : idx % 2 === 0 ? 'cyan' : 'purple',
      opacity: 0.055 + Math.random() * 0.055,
    }));

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const nx = (e.clientX / Math.max(width, 1) - 0.5) * 2;
      const ny = (e.clientY / Math.max(height, 1) - 0.5) * 2;
      mouse.targetX = nx * 16;
      mouse.targetY = ny * 12;
    };

    if (!prefersReduced) {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
    }
    window.addEventListener('resize', resize);

    const toneRgba = (tone: NetworkNode['tone'] | PolyShard['tone'], alpha: number) => {
      if (tone === 'gold') return `rgba(233, 189, 104, ${alpha})`;
      if (tone === 'purple') return `rgba(137, 87, 245, ${alpha})`;
      if (tone === 'ice') return `rgba(184, 201, 226, ${alpha})`;
      return `rgba(0, 217, 255, ${alpha})`;
    };

    const drawWaveRibbon = (
      baseYRatio: number,
      amp: number,
      freq: number,
      phaseShift: number,
      rows: number,
      tone: 'cyan' | 'purple' | 'gold'
    ) => {
      const cols = isCompact() ? 22 : 44;
      const startX = -20;
      const endX = width + 20;
      const stepX = (endX - startX) / cols;

      for (let r = 0; r < rows; r += 1) {
        const rowOffset = r * 11;
        const rowAlpha = 0.09 + (1 - r / Math.max(rows, 1)) * 0.14;
        for (let c = 0; c <= cols; c += 1) {
          const x = startX + c * stepX + r * 4;
          // Fade out softly in the center reading column on desktop
          const normX = x / Math.max(width, 1);
          const edgeMask = isCompact() ? 0.55 : Math.min(1, Math.abs(normX - 0.5) * 2.1 + 0.22);
          const waveY =
            height * baseYRatio +
            Math.sin(normX * freq + phaseShift + r * 0.38) * amp +
            Math.cos(normX * (freq * 0.6) - phaseShift * 0.7) * (amp * 0.35) +
            rowOffset;

          ctx.beginPath();
          ctx.arc(x + mouse.currentX * 0.25, waveY + mouse.currentY * 0.2, 1.15, 0, Math.PI * 2);
          ctx.fillStyle = toneRgba(tone, rowAlpha * edgeMask);
          ctx.fill();
        }
      }
    };

    const drawIsometricCube = (
      cx: number,
      cy: number,
      size: number,
      rot: number,
      tone: 'cyan' | 'purple' | 'gold',
      alpha: number
    ) => {
      ctx.save();
      ctx.translate(cx + mouse.currentX * 0.35, cy + mouse.currentY * 0.35);
      ctx.rotate(rot);
      ctx.strokeStyle = toneRgba(tone, alpha);
      ctx.lineWidth = 0.9;

      const pts: Array<[number, number]> = [];
      for (let i = 0; i < 6; i += 1) {
        const a = (i / 6) * Math.PI * 2 - Math.PI / 6;
        pts.push([Math.cos(a) * size, Math.sin(a) * size]);
      }

      ctx.beginPath();
      pts.forEach(([px, py], idx) => {
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.closePath();
      ctx.stroke();

      // Inner Y-spokes for 3D wireframe depth
      for (let i = 0; i < 6; i += 2) {
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(pts[i][0], pts[i][1]);
        ctx.stroke();
      }
      ctx.restore();
    };

    let waveTick = 0;

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);
      if (!prefersReduced) {
        waveTick += 0.008;
      }

      mouse.currentX += (mouse.targetX - mouse.currentX) * 0.045;
      mouse.currentY += (mouse.targetY - mouse.currentY) * 0.045;

      // Flowing dotted digital wave meshes along lower band (as in Digital Education Premium refs)
      drawWaveRibbon(0.84, 24, 5.2, waveTick, 4, 'cyan');
      drawWaveRibbon(0.89, 18, 4.1, -waveTick * 0.8 + 1.2, 3, 'purple');
      drawWaveRibbon(0.93, 14, 3.6, waveTick * 0.6 + 2.4, 2, 'gold');

      // Subtle outer 3D isometric wireframe polyhedrons
      if (!isCompact()) {
        drawIsometricCube(width * 0.06, height * 0.24, 22, waveTick * 0.35, 'cyan', 0.14);
        drawIsometricCube(width * 0.94, height * 0.2, 24, -waveTick * 0.3, 'purple', 0.15);
        drawIsometricCube(width * 0.92, height * 0.78, 19, waveTick * 0.25, 'gold', 0.12);
      }

      // Translucent geometric triangles & hexagonal wireframes near edges
      for (const s of shards) {
        if (!prefersReduced) {
          s.x += s.vx;
          s.y += s.vy;
          s.rotation += s.vr;
          if (s.x < -80) s.x = width + 80;
          if (s.x > width + 80) s.x = -80;
          if (s.y < -80) s.y = height + 80;
          if (s.y > height + 80) s.y = -80;
        }

        const px = s.x + mouse.currentX * 0.45;
        const py = s.y + mouse.currentY * 0.45;

        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(s.rotation);
        ctx.beginPath();
        for (let i = 0; i < s.sides; i += 1) {
          const angle = (i / s.sides) * Math.PI * 2;
          const vx = Math.cos(angle) * s.size;
          const vy = Math.sin(angle) * s.size;
          if (i === 0) ctx.moveTo(vx, vy);
          else ctx.lineTo(vx, vy);
        }
        ctx.closePath();
        ctx.fillStyle = toneRgba(s.tone, s.opacity * 0.35);
        ctx.fill();
        ctx.strokeStyle = toneRgba(s.tone, s.opacity * 1.45);
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();
      }

      // Neural network nodes & links
      const maxDist = isCompact() ? 108 : 148;
      for (let i = 0; i < nodes.length; i += 1) {
        const p = nodes[i];
        if (!prefersReduced) {
          p.x += p.vx * p.layer;
          p.y += p.vy * p.layer;
          if (p.x < 0 || p.x > width) p.vx *= -1;
          if (p.y < 0 || p.y > height) p.vy *= -1;
        }

        const px = p.x + mouse.currentX * p.layer;
        const py = p.y + mouse.currentY * p.layer;

        for (let j = i + 1; j < nodes.length; j += 1) {
          const q = nodes[j];
          const qx = q.x + mouse.currentX * q.layer;
          const qy = q.y + mouse.currentY * q.layer;
          const dx = px - qx;
          const dy = py - qy;
          const dist = Math.hypot(dx, dy);

          if (dist < maxDist) {
            const strength = 1 - dist / maxDist;
            ctx.beginPath();
            ctx.moveTo(px, py);
            ctx.lineTo(qx, qy);
            ctx.strokeStyle =
              p.tone === 'purple' || q.tone === 'purple'
                ? `rgba(137, 87, 245, ${strength * 0.14})`
                : p.tone === 'gold' || q.tone === 'gold'
                ? `rgba(233, 189, 104, ${strength * 0.12})`
                : `rgba(0, 217, 255, ${strength * 0.14})`;
            ctx.lineWidth = 0.85;
            ctx.stroke();
          }
        }

        ctx.beginPath();
        ctx.arc(px, py, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = toneRgba(p.tone, p.tone === 'gold' ? 0.55 : 0.42);
        ctx.fill();
      }

      if (!prefersReduced) {
        animationFrameId = window.requestAnimationFrame(drawFrame);
      }
    };

    drawFrame();

    return () => {
      if (animationFrameId) window.cancelAnimationFrame(animationFrameId);
      if (!prefersReduced) {
        window.removeEventListener('pointermove', onPointerMove);
      }
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <div
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden bg-monograph-canvas no-print"
      aria-hidden="true"
    >
      {/* Smooth deep sapphire & holographic halos */}
      <div
        className="absolute -top-[18%] -left-[10%] w-[54vw] h-[54vw] max-w-[740px] max-h-[740px] rounded-full opacity-55 blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(0, 217, 255, 0.16) 0%, rgba(52, 120, 246, 0.06) 52%, transparent 74%)',
          animation: 'auroraDriftOne 26s ease-in-out infinite',
        }}
      />
      <div
        className="absolute top-[12%] -right-[14%] w-[48vw] h-[48vw] max-w-[660px] max-h-[660px] rounded-full opacity-55 blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(137, 87, 245, 0.18) 0%, rgba(52, 120, 246, 0.05) 54%, transparent 75%)',
          animation: 'auroraDriftTwo 30s ease-in-out infinite',
        }}
      />
      <div
        className="absolute -bottom-[22%] left-[24%] w-[52vw] h-[44vw] max-w-[720px] max-h-[580px] rounded-full opacity-45 blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(233, 189, 104, 0.1) 0%, rgba(0, 217, 255, 0.06) 50%, transparent 75%)',
          animation: 'auroraDriftThree 32s ease-in-out infinite',
        }}
      />

      {/* Fine tech coordinate grid */}
      <div className="absolute inset-0 bg-editorial-grid opacity-55" />

      {/* Subtle corner circuit board traces & digital wave accents (corners only, center kept calm) */}
      <svg
        className="hidden sm:block absolute top-0 left-0 w-[340px] h-[220px] text-[#00D9FF]/16"
        viewBox="0 0 340 220"
        fill="none"
      >
        <path
          d="M0 44 H78 L108 74 H210 L236 48 H312"
          stroke="currentColor"
          strokeWidth="1"
        />
        <path
          d="M0 96 H54 L84 126 H168"
          stroke="rgba(137,87,245,0.22)"
          strokeWidth="1"
        />
        <circle cx="210" cy="74" r="3" fill="rgba(0,217,255,0.45)" />
        <circle cx="312" cy="48" r="2.5" fill="rgba(233,189,104,0.55)" />
        <circle cx="168" cy="126" r="2.5" fill="rgba(185,164,255,0.45)" />
      </svg>

      <svg
        className="hidden sm:block absolute bottom-0 right-0 w-[420px] h-[220px] text-[#00D9FF]/14"
        viewBox="0 0 420 220"
        fill="none"
      >
        <path
          d="M420 176 H300 L268 144 H140 L114 170 H44"
          stroke="currentColor"
          strokeWidth="1"
        />
        <path
          d="M420 124 H330 L306 100 H210"
          stroke="rgba(233,189,104,0.2)"
          strokeWidth="1"
        />
        <circle cx="140" cy="144" r="3" fill="rgba(0,217,255,0.42)" />
        <circle cx="44" cy="170" r="2.5" fill="rgba(137,87,245,0.48)" />
        <circle cx="210" cy="100" r="2.5" fill="rgba(233,189,104,0.55)" />
      </svg>

      {/* Subtle neural network & geometric wireframe canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
    </div>
  );
}
