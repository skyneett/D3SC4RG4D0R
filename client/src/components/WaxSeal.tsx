import { useId } from 'react';

type Tone = 'wax' | 'error' | 'gold';

interface Palette {
  start: string;
  middle: string;
  end: string;
  ink: string;
  ring: string;
}

const TONES: Record<Tone, Palette> = {
  wax: {
    start: '#B4463F',
    middle: '#8B2E2E',
    end: '#5E1C1C',
    ink: '#F4E9D0',
    ring: '#D8BE7E',
  },
  error: {
    start: '#8A3A34',
    middle: '#6E2222',
    end: '#3E1010',
    ink: '#F4E9D0',
    ring: '#C98F86',
  },
  gold: {
    start: '#E3CB8E',
    middle: '#B8923A',
    end: '#7A5A1E',
    ink: '#2A1B12',
    ring: '#4A2E18',
  },
};

interface WaxSealProps {
  label?: string;
  size?: number;
  tone?: Tone;
  className?: string;
  animate?: boolean;
}

export default function WaxSeal({
  label = 'D',
  size = 96,
  tone = 'wax',
  className = '',
  animate = false,
}: WaxSealProps) {
  const rawId = useId();
  const id = rawId.replace(/[^a-zA-Z0-9_-]/g, '');
  const palette = TONES[tone] || TONES.wax;
  const fontSize = String(label).length > 2 ? 22 : 34;

  return (
    <span className={animate ? 'seal-stamp inline-block' : 'inline-block'}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 200 200"
        className={className}
        role="img"
        aria-label={`Sello ${label}`}
      >
        <defs>
          <radialGradient id={`wax-${id}`} cx="35%" cy="28%" r="75%">
            <stop offset="0" stopColor={palette.start} />
            <stop offset="0.55" stopColor={palette.middle} />
            <stop offset="1" stopColor={palette.end} />
          </radialGradient>
          <filter id={`rough-${id}`} x="-20%" y="-20%" width="140%" height="140%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.08"
              numOctaves="2"
              seed="3"
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale="6"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
        <g filter={`url(#rough-${id})`}>
          <circle cx="100" cy="100" r="78" fill={`url(#wax-${id})`} />
          <circle
            cx="100"
            cy="100"
            r="64"
            fill="none"
            stroke={palette.ring}
            strokeWidth="1.5"
            strokeDasharray="2 5"
            opacity="0.7"
          />
          <path
            d="M100 44l6 16 16 6-16 6-6 16-6-16-16-6 16-6z"
            fill={palette.ring}
            opacity="0.75"
          />
          <text
            x="100"
            y="118"
            textAnchor="middle"
            fontFamily="'Special Elite', 'Courier New', monospace"
            fontSize={fontSize}
            fill={palette.ink}
          >
            {label}
          </text>
        </g>
      </svg>
    </span>
  );
}
