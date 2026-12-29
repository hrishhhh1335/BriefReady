import { useEffect, useRef } from 'react';
import './CursorGrid.css';

export interface CursorGridProps {
  cellSize?: number;
  gridStyle?: 'lines' | 'dots' | 'plus';
  intro?: boolean;
  clickPulse?: boolean;
  ambient?: number;
  gridOpacity?: number;
  fillOpacity?: number;
  maxOpacity?: number;
  edgeFade?: number;
  lightMode?: boolean;
  color?: string;
  gridColor?: string;
  className?: string;
}

function parseHexColor(hex: string): [number, number, number] {
  const cleaned = hex.replace('#', '').trim();
  const normalized =
    cleaned.length === 3
      ? cleaned
          .split('')
          .map((ch) => ch + ch)
          .join('')
      : cleaned;
  const num = Number.parseInt(normalized, 16);
  if (Number.isNaN(num)) return [96, 165, 250];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0 || 1e-6));
  return t * t * (3 - 2 * t);
}

export function CursorGrid({
  cellSize = 56,
  gridStyle = 'lines',
  intro = true,
  clickPulse = false,
  ambient = 0,
  gridOpacity = 0.22,
  fillOpacity = 0.12,
  maxOpacity = 0.95,
  edgeFade = 0.15,
  lightMode = false,
  color = '#60A5FA',
  gridColor = '#38BDF8',
  className = '',
}: CursorGridProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const [cr, cg, cb] = parseHexColor(color);
    const [gr, gg, gb] = parseHexColor(gridColor);
    const cell = Math.max(16, cellSize);

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;

    interface Pulse {
      x: number;
      y: number;
      startedAt: number;
      duration: number;
      maxRadius: number;
    }

    const pulses: Pulse[] = [];

    const resize = () => {
      const parent = canvas.parentElement;
      const rect = parent
        ? parent.getBoundingClientRect()
        : { width: window.innerWidth, height: window.innerHeight };
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const startTime = performance.now();
    if (intro) {
      const maxRadius = Math.hypot(width * 0.5, height * 0.5) + cell * 2;
      pulses.push({
        x: width * 0.5,
        y: height * 0.5,
        startedAt: startTime,
        duration: 1450,
        maxRadius,
      });
    }

    const handleClick = (e: MouseEvent) => {
      if (!clickPulse) return;
      const rect = canvas.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      const maxRadius = Math.hypot(width, height) * 0.65;
      pulses.push({
        x: px,
        y: py,
        startedAt: performance.now(),
        duration: 1100,
        maxRadius,
      });
    };

    window.addEventListener('resize', resize);
    if (clickPulse) {
      window.addEventListener('pointerdown', handleClick);
    }

    const computeEdgeMask = (cx: number, cy: number): number => {
      if (edgeFade <= 0) return 1;
      const nx = Math.min(cx / width, (width - cx) / width);
      const ny = Math.min(cy / height, (height - cy) / height);
      const edgeDist = Math.min(nx, ny);
      return smoothstep(0, edgeFade, edgeDist);
    };

    const draw = (now: number) => {
      ctx.clearRect(0, 0, width, height);

      // Remove finished pulses
      for (let i = pulses.length - 1; i >= 0; i -= 1) {
        if (now - pulses[i].startedAt > pulses[i].duration) {
          pulses.splice(i, 1);
        }
      }

      const cols = Math.ceil(width / cell);
      const rows = Math.ceil(height / cell);
      const offsetX = (width - cols * cell) * 0.5;
      const offsetY = (height - rows * cell) * 0.5;

      const waveBand = cell * 2.6;
      const baseGridAlpha = lightMode ? gridOpacity * 0.9 : gridOpacity;

      // Subtle full-field baseline grid lines
      if (gridStyle === 'lines' && baseGridAlpha > 0) {
        ctx.lineWidth = 1;
        for (let col = 0; col <= cols; col += 1) {
          const x = offsetX + col * cell + 0.5;
          const edge = computeEdgeMask(x, height * 0.5);
          ctx.strokeStyle = `rgba(${gr}, ${gg}, ${gb}, ${(baseGridAlpha * edge).toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, height);
          ctx.stroke();
        }
        for (let row = 0; row <= rows; row += 1) {
          const y = offsetY + row * cell + 0.5;
          const edge = computeEdgeMask(width * 0.5, y);
          ctx.strokeStyle = `rgba(${gr}, ${gg}, ${gb}, ${(baseGridAlpha * edge).toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(width, y);
          ctx.stroke();
        }
      }

      // Per-cell radial pulse glow & highlights
      for (let row = 0; row < rows; row += 1) {
        const y = offsetY + row * cell;
        const cy = y + cell * 0.5;
        for (let col = 0; col < cols; col += 1) {
          const x = offsetX + col * cell;
          const cx = x + cell * 0.5;

          const edgeMask = computeEdgeMask(cx, cy);
          if (edgeMask <= 0.01) continue;

          let intensity = 0;

          if (ambient > 0) {
            const wave = 0.5 + 0.5 * Math.sin(now * 0.0018 + col * 0.45 + row * 0.35);
            intensity = Math.max(intensity, wave * ambient);
          }

          for (let p = 0; p < pulses.length; p += 1) {
            const pulse = pulses[p];
            const rawT = clamp01((now - pulse.startedAt) / pulse.duration);
            const eased = 1 - Math.pow(1 - rawT, 3);
            const radius = eased * pulse.maxRadius;
            const dist = Math.hypot(cx - pulse.x, cy - pulse.y);
            const delta = Math.abs(dist - radius);

            if (delta < waveBand) {
              const band = Math.pow(1 - delta / waveBand, 2);
              const envelope = (1 - rawT * 0.72) * smoothstep(0, 0.08, rawT);
              intensity = Math.max(intensity, band * envelope);
            }
          }

          const finalEnergy = clamp01(intensity) * edgeMask;

          if (gridStyle === 'dots') {
            const dotAlpha = Math.max(baseGridAlpha * edgeMask, finalEnergy * maxOpacity);
            const r = 1.4 + finalEnergy * 2.1;
            ctx.fillStyle =
              finalEnergy > 0.08
                ? `rgba(${cr}, ${cg}, ${cb}, ${dotAlpha.toFixed(3)})`
                : `rgba(${gr}, ${gg}, ${gb}, ${dotAlpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(cx, cy, r, 0, Math.PI * 2);
            ctx.fill();
            continue;
          }

          if (gridStyle === 'plus') {
            const arm = 4 + finalEnergy * 4;
            const plusAlpha = Math.max(baseGridAlpha * edgeMask, finalEnergy * maxOpacity);
            ctx.strokeStyle =
              finalEnergy > 0.08
                ? `rgba(${cr}, ${cg}, ${cb}, ${plusAlpha.toFixed(3)})`
                : `rgba(${gr}, ${gg}, ${gb}, ${plusAlpha.toFixed(3)})`;
            ctx.lineWidth = 1 + finalEnergy * 0.8;
            ctx.beginPath();
            ctx.moveTo(cx - arm, cy);
            ctx.lineTo(cx + arm, cy);
            ctx.moveTo(cx, cy - arm);
            ctx.lineTo(cx, cy + arm);
            ctx.stroke();
            continue;
          }

          if (finalEnergy <= 0.01) continue;

          // Subtle luminous cell fill
          const cellFillAlpha = finalEnergy * fillOpacity * (lightMode ? 1.1 : 1.35);
          ctx.fillStyle = `rgba(${cr}, ${cg}, ${cb}, ${clamp01(cellFillAlpha).toFixed(3)})`;
          ctx.fillRect(x + 1, y + 1, cell - 2, cell - 2);

          // Highlighted cell border
          const borderAlpha = clamp01(finalEnergy * maxOpacity);
          ctx.strokeStyle = `rgba(${cr}, ${cg}, ${cb}, ${borderAlpha.toFixed(3)})`;
          ctx.lineWidth = lightMode ? 1.15 : 1.25;
          ctx.strokeRect(x + 0.5, y + 0.5, cell, cell);
        }
      }

      if (pulses.length > 0 || ambient > 0 || clickPulse) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    rafId = window.requestAnimationFrame(draw);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      if (clickPulse) {
        window.removeEventListener('pointerdown', handleClick);
      }
    };
  }, [
    cellSize,
    gridStyle,
    intro,
    clickPulse,
    ambient,
    gridOpacity,
    fillOpacity,
    maxOpacity,
    edgeFade,
    lightMode,
    color,
    gridColor,
  ]);

  return (
    <div className={`cursor-grid-container ${className}`} aria-hidden="true">
      <canvas ref={canvasRef} className="cursor-grid-canvas" />
    </div>
  );
}

export default CursorGrid;
