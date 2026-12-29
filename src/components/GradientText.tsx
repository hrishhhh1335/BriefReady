import { CSSProperties, ReactNode } from 'react';
import './GradientText.css';

export interface GradientTextProps {
  children: ReactNode;
  className?: string;
  colors?: string[];
  animationSpeed?: number;
  variant?: 'flow' | 'shimmer' | 'pulse';
  glow?: number;
  scale?: number;
  pauseOnHover?: boolean;
}

export function GradientText({
  children,
  className = '',
  colors = ['#60A5FA', '#38BDF8', '#34D399'],
  animationSpeed = 4.5,
  variant = 'flow',
  glow = 0,
  scale = 2.5,
  pauseOnHover = false,
}: GradientTextProps) {
  const safeColors = colors.length >= 2 ? colors : ['#60A5FA', '#38BDF8', '#34D399'];
  const gradientStops = [...safeColors, safeColors[0]].join(', ');
  const clampedGlow = Math.max(0, Math.min(1, glow));
  const bgScale = Math.max(1, scale);

  const style: CSSProperties = {
    backgroundImage: `linear-gradient(90deg, ${gradientStops})`,
    backgroundSize: `${bgScale * 100}% 100%`,
    animationDuration: `${animationSpeed}s`,
    ['--gt-glow' as string]: clampedGlow,
  };

  const rootClasses = [
    'animated-gradient-text',
    `variant-${variant}`,
    pauseOnHover ? 'pause-on-hover' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <span className={rootClasses}>
      <span
        className={`text-content ${clampedGlow > 0 ? 'text-content-glow' : ''}`}
        style={style}
      >
        {children}
      </span>
    </span>
  );
}

export default GradientText;
