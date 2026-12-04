import { useEffect, useRef } from 'react';
import {
  DEFAULT_DESIGN_SETTINGS,
  hexToRgbString,
  SiteDesignSettings,
} from '../lib/designSettings';

interface AnimatedBackdropProps {
  design?: SiteDesignSettings;
}

interface NetworkNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  layer: number;
  tone: 'cyan' | 'purple' | 'violet' | 'ice';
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
  tone: 'cyan' | 'purple' | 'violet';
  opacity: number;
}

interface CodeToken {
  x: number;
  y: number;
  vy: number;
  vx: number;
  text: string;
  size: number;
  tone: 'cyan' | 'purple' | 'violet' | 'ice';
  opacity: number;
  phase: number;
}

const CODE_TOKENS = ['</>', '{ }', '[ ]', '=>', 'fn()', '01', '&&', 'λ', '++', 'SQL', 'AI'];

export function AnimatedBackdrop({ design = DEFAULT_DESIGN_SETTINGS }: AnimatedBackdropProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const designRef = useRef<SiteDesignSettings>(design);
  designRef.current = design;

  const primaryRgb = hexToRgbString(design.accentPrimary, '0, 229, 255');
  const secondaryRgb = hexToRgbString(design.accentSecondary, '168, 85, 247');
  const glowFactor = Math.max(0, design.glowIntensity / 100);

  useEffect(() => {
    if (!design.showAnimatedBackdrop) return;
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

    const nodeCount = isCompact() ? 22 : 52;
    const shardCount = isCompact() ? 4 : 8;
    const tokenCount = isCompact() ? 6 : 12;

    const tones: Array<NetworkNode['tone']> = ['cyan', 'cyan', 'purple', 'violet', 'ice'];

    const nodes: NetworkNode[] = Array.from({ length: nodeCount }, (_, idx) => {
      const edgeBand = idx % 4 !== 0;
      const x = edgeBand
        ? idx % 2 === 0
          ? Math.random() * width * 0.25
          : width - Math.random() * width * 0.28
        : Math.random() * width;
      return {
        x,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.22,
        vy: (Math.random() - 0.5) * 0.22,
        radius: Math.random() * 1.65 + 0.9,
        layer: Math.random() * 0.8 + 0.35,
        tone: tones[idx % tones.length],
      };
    });

    const shards: PolyShard[] = Array.from({ length: shardCount }, (_, idx) => ({
      x:
        idx % 2 === 0
          ? Math.random() * width * 0.16
          : width - Math.random() * width * 0.16,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.12,
      vy: (Math.random() - 0.5) * 0.12,
      size: 22 + Math.random() * 34,
      rotation: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.002,
      sides: idx % 3 === 0 ? 6 : 3,
      tone: idx % 3 === 0 ? 'violet' : idx % 2 === 0 ? 'cyan' : 'purple',
      opacity: 0.055 + Math.random() * 0.055,
    }));

    const codeTokens: CodeToken[] = Array.from({ length: tokenCount }, (_, idx) => {
      const onLeft = idx % 2 === 0;
      const marginBand = isCompact() ? 0.22 : 0.11;
      const x = onLeft
        ? 16 + Math.random() * Math.max(36, width * marginBand)
        : width - 16 - Math.random() * Math.max(36, width * marginBand);
      return {
        x,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.07,
        vy: -(0.1 + Math.random() * 0.15),
        text: CODE_TOKENS[idx % CODE_TOKENS.length],
        size: 11 + (idx % 3) * 1.5,
        tone: tones[idx % tones.length],
        opacity: 0.1 + (idx % 3) * 0.03,
        phase: Math.random() * Math.PI * 2,
      };
    });

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const nx = (e.clientX / Math.max(width, 1) - 0.5) * 2;
      const ny = (e.clientY / Math.max(height, 1) - 0.5) * 2;
      mouse.targetX = nx * 14;
      mouse.targetY = ny * 10;
    };

    if (!prefersReduced) {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
    }
    window.addEventListener('resize', resize);

    let waveTick = 0;

    const drawFrame = () => {
      const cur = designRef.current;
      const pRgb = hexToRgbString(cur.accentPrimary, '0, 229, 255');
      const sRgb = hexToRgbString(cur.accentSecondary, '168, 85, 247');
      const glowMul = Math.max(0.15, Math.min(1.5, cur.glowIntensity / 100));

      const toneRgba = (tone: NetworkNode['tone'] | PolyShard['tone'], alpha: number) => {
        const a = Math.min(1, alpha * glowMul);
        if (tone === 'violet' || tone === 'purple') return `rgba(${sRgb}, ${a})`;
        if (tone === 'ice') return `rgba(224, 242, 254, ${a})`;
        return `rgba(${pRgb}, ${a})`;
      };

      ctx.clearRect(0, 0, width, height);
      if (!prefersReduced) {
        waveTick += 0.008;
      }

      mouse.currentX += (mouse.targetX - mouse.currentX) * 0.045;
      mouse.currentY += (mouse.targetY - mouse.currentY) * 0.045;

      // Signature luminous dotted wave sweeping across the bottom-left and lower horizon
      const cols = isCompact() ? 32 : 76;
      const rows = isCompact() ? 7 : 12;
      const startX = -30;
      const endX = width * (isCompact() ? 0.9 : 0.62);
      const stepX = (endX - startX) / cols;

      for (let r = 0; r < rows; r += 1) {
        const rowRatio = r / Math.max(rows - 1, 1);
        for (let c = 0; c <= cols; c += 1) {
          const colRatio = c / cols;
          const x = startX + c * stepX + r * 5;
          const crestLift = Math.pow(1 - colRatio, 2.2) * (isCompact() ? 95 : 175);
          const wave =
            Math.sin(colRatio * 5.8 + waveTick + r * 0.28) * (16 + rowRatio * 10) +
            Math.cos(colRatio * 3.1 - waveTick * 0.7) * 9;
          const y = height - 8 - crestLift + r * 9.5 + wave;

          const edgeFade = Math.max(0, 1 - Math.pow(colRatio, 1.55));
          const highlightBand = Math.exp(-Math.pow((rowRatio - 0.32) / 0.28, 2));
          const alpha = Math.min(0.95, (0.12 + highlightBand * 0.5) * edgeFade * glowMul);
          if (alpha < 0.02) continue;

          const dotR = 0.9 + highlightBand * 0.85;
          ctx.beginPath();
          ctx.arc(x + mouse.currentX * 0.2, y + mouse.currentY * 0.18, dotR, 0, Math.PI * 2);
          ctx.fillStyle =
            rowRatio < 0.42
              ? `rgba(${pRgb}, ${alpha})`
              : `rgba(${sRgb}, ${alpha * 0.92})`;
          ctx.fill();
        }
      }

      // Secondary delicate horizontal dotted wave near bottom-right
      const rCols = isCompact() ? 18 : 38;
      const rRows = 4;
      const rStartX = width * 0.56;
      const rEndX = width + 24;
      const rStepX = (rEndX - rStartX) / rCols;

      for (let r = 0; r < rRows; r += 1) {
        const rowAlpha = (0.1 + (1 - r / rRows) * 0.18) * glowMul;
        for (let c = 0; c <= rCols; c += 1) {
          const colRatio = c / rCols;
          const x = rStartX + c * rStepX;
          const waveY =
            height * 0.91 +
            Math.sin(colRatio * 4.5 - waveTick * 0.8 + r * 0.45) * 16 -
            Math.pow(colRatio, 1.8) * 34 +
            r * 9;
          ctx.beginPath();
          ctx.arc(x + mouse.currentX * 0.18, waveY + mouse.currentY * 0.15, 1.1, 0, Math.PI * 2);
          ctx.fillStyle =
            r % 2 === 0
              ? `rgba(${pRgb}, ${Math.min(0.9, rowAlpha * colRatio)})`
              : `rgba(${sRgb}, ${Math.min(0.9, rowAlpha * colRatio)})`;
          ctx.fill();
        }
      }

      // Subtle floating code symbols in far outer margins (toggleable in Design Editor)
      if (cur.showCodeSymbols) {
        ctx.textAlign = 'center';
        for (const tk of codeTokens) {
          if (!prefersReduced) {
            tk.x += tk.vx;
            tk.y += tk.vy;
            if (tk.y < -30) tk.y = height + 30;
            if (tk.x < 10) tk.vx = Math.abs(tk.vx);
            if (tk.x > width - 10) tk.vx = -Math.abs(tk.vx);
          }
          const pulse = 0.78 + 0.22 * Math.sin(waveTick * 1.4 + tk.phase);
          const px = tk.x + mouse.currentX * 0.35;
          const py = tk.y + mouse.currentY * 0.28;
          ctx.font = `600 ${tk.size}px "JetBrains Mono", ui-monospace, monospace`;
          ctx.fillStyle = toneRgba(tk.tone, tk.opacity * pulse);
          ctx.fillText(tk.text, px, py);
        }
      }

      // Translucent geometric prism triangles & hexagons near edges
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

        const px = s.x + mouse.currentX * 0.4;
        const py = s.y + mouse.currentY * 0.4;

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
        ctx.fillStyle = toneRgba(s.tone, s.opacity * 0.38);
        ctx.fill();
        ctx.strokeStyle = toneRgba(s.tone, s.opacity * 1.6);
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();
      }

      // Neural network constellation nodes & links
      const maxDist = isCompact() ? 102 : 148;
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
              p.tone === 'purple' || q.tone === 'purple' || p.tone === 'violet'
                ? `rgba(${sRgb}, ${Math.min(0.6, strength * 0.16 * glowMul)})`
                : `rgba(${pRgb}, ${Math.min(0.6, strength * 0.16 * glowMul)})`;
            ctx.lineWidth = 0.85;
            ctx.stroke();
          }
        }

        ctx.beginPath();
        ctx.arc(px, py, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = toneRgba(p.tone, p.tone === 'ice' ? 0.62 : 0.48);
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
  }, [design.showAnimatedBackdrop]);

  return (
    <div
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden no-print"
      aria-hidden="true"
    >
      <div className="absolute inset-0 bg-monograph-canvas design-graded">
        {design.showAnimatedBackdrop && (
          <>
            {/* Luminous Dynamic Accent Ambient Studio Halos */}
            <div
              className="absolute -top-[16%] -left-[10%] w-[52vw] h-[52vw] max-w-[720px] max-h-[720px] rounded-full blur-3xl"
              style={{
                opacity: Math.min(0.85, 0.62 * glowFactor),
                background: `radial-gradient(circle, rgba(${primaryRgb}, 0.24) 0%, rgba(${secondaryRgb}, 0.12) 48%, transparent 74%)`,
                animation: 'auroraDriftOne 26s ease-in-out infinite',
              }}
            />
            <div
              className="absolute top-[8%] -right-[12%] w-[48vw] h-[48vw] max-w-[680px] max-h-[680px] rounded-full blur-3xl"
              style={{
                opacity: Math.min(0.85, 0.62 * glowFactor),
                background: `radial-gradient(circle, rgba(${secondaryRgb}, 0.26) 0%, rgba(${primaryRgb}, 0.12) 52%, transparent 76%)`,
                animation: 'auroraDriftTwo 30s ease-in-out infinite',
              }}
            />
            <div
              className="absolute -bottom-[18%] -left-[8%] w-[48vw] h-[42vw] max-w-[680px] max-h-[540px] rounded-full blur-3xl"
              style={{
                opacity: Math.min(0.8, 0.58 * glowFactor),
                background: `radial-gradient(circle, rgba(${secondaryRgb}, 0.24) 0%, rgba(${primaryRgb}, 0.14) 50%, transparent 75%)`,
                animation: 'auroraDriftThree 32s ease-in-out infinite',
              }}
            />

            {/* Fine tech coordinate grid */}
            <div className="absolute inset-0 bg-editorial-grid opacity-45" />

            {/* Top-Left Luminous Crystal Prism Corner */}
            <svg
              className="hidden sm:block absolute top-0 left-0 w-[230px] h-[230px]"
              style={{ opacity: Math.min(1, 0.45 + glowFactor * 0.55) }}
              viewBox="0 0 230 230"
              fill="none"
            >
              <defs>
                <linearGradient id="bgPrismTL1" x1="0" y1="0" x2="120" y2="150" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor={design.accentSecondary} stopOpacity="0.58" />
                  <stop offset="50%" stopColor="#3B82F6" stopOpacity="0.34" />
                  <stop offset="100%" stopColor={design.accentPrimary} stopOpacity="0.16" />
                </linearGradient>
                <linearGradient id="bgPrismTL2" x1="20" y1="10" x2="130" y2="120" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor={design.accentPrimary} stopOpacity="0.72" />
                  <stop offset="100%" stopColor={design.accentSecondary} stopOpacity="0.18" />
                </linearGradient>
              </defs>
              <polygon points="0,0 135,0 64,116 0,94" fill="url(#bgPrismTL1)" />
              <polygon
                points="0,94 64,116 26,184 0,156"
                fill={`rgba(${primaryRgb}, 0.22)`}
                stroke={design.accentPrimary}
                strokeOpacity="0.55"
                strokeWidth="1"
              />
              <polygon
                points="64,116 135,0 162,48 92,102"
                fill="url(#bgPrismTL2)"
                fillOpacity="0.4"
                stroke="#E0F2FE"
                strokeOpacity="0.45"
                strokeWidth="0.9"
              />
              <line x1="0" y1="42" x2="64" y2="116" stroke="#E0F2FE" strokeOpacity="0.65" strokeWidth="1.2" />
              <circle cx="64" cy="116" r="2.5" fill="#FFFFFF" />
            </svg>

            {/* Bottom-Right Luminous Crystal Facets Corner */}
            <svg
              className="hidden sm:block absolute bottom-0 right-0 w-[280px] h-[230px]"
              style={{ opacity: Math.min(1, 0.45 + glowFactor * 0.55) }}
              viewBox="0 0 280 230"
              fill="none"
            >
              <defs>
                <linearGradient id="bgPrismBR1" x1="280" y1="230" x2="110" y2="90" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor={design.accentSecondary} stopOpacity="0.56" />
                  <stop offset="55%" stopColor="#2563EB" stopOpacity="0.36" />
                  <stop offset="100%" stopColor={design.accentPrimary} stopOpacity="0.14" />
                </linearGradient>
              </defs>
              <polygon points="280,230 120,230 198,118 280,148" fill="url(#bgPrismBR1)" />
              <polygon
                points="198,118 120,230 88,184 152,134"
                fill={`rgba(${primaryRgb}, 0.18)`}
                stroke={design.accentPrimary}
                strokeOpacity="0.58"
                strokeWidth="1"
              />
              <polygon
                points="280,148 198,118 232,68 280,92"
                fill={`rgba(${secondaryRgb}, 0.26)`}
                stroke={design.accentSecondary}
                strokeOpacity="0.55"
                strokeWidth="1"
              />
              <line x1="280" y1="148" x2="152" y2="230" stroke="#E0F2FE" strokeOpacity="0.55" strokeWidth="1.1" />
              <circle cx="198" cy="118" r="2.5" fill="#FFFFFF" />
            </svg>

            {/* Luminous dotted waves, constellation network & subtle floating code canvas */}
            <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
          </>
        )}
      </div>
    </div>
  );
}
