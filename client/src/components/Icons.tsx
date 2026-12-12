export interface IconProps {
  size?: number;
  className?: string;
  strokeWidth?: number;
}

function baseProps(size: number, className: string, strokeWidth: number) {
  return {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    className,
    'aria-hidden': true,
  };
}

export function LinkIcon({ size = 20, className = '', strokeWidth = 1.6 }: IconProps) {
  return (
    <svg {...baseProps(size, className, strokeWidth)}>
      <path d="M10 13a5 5 0 0 0 7.1.1l2-2a5 5 0 0 0-7.1-7.1l-1.1 1.1" />
      <path d="M14 11a5 5 0 0 0-7.1-.1l-2 2A5 5 0 0 0 12 20l1.1-1.1" />
    </svg>
  );
}

export function MusicIcon({ size = 20, className = '', strokeWidth = 1.6 }: IconProps) {
  return (
    <svg {...baseProps(size, className, strokeWidth)}>
      <path d="M9 18V5l10-2v13" />
      <circle cx="6" cy="18" r="3" />
      <circle cx="16" cy="16" r="3" />
    </svg>
  );
}

export function FilmIcon({ size = 20, className = '', strokeWidth = 1.6 }: IconProps) {
  return (
    <svg {...baseProps(size, className, strokeWidth)}>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M7 4v16M17 4v16M3 9h4M3 15h4M17 9h4M17 15h4" />
    </svg>
  );
}

export function DownloadIcon({ size = 20, className = '', strokeWidth = 1.6 }: IconProps) {
  return (
    <svg {...baseProps(size, className, strokeWidth)}>
      <path d="M12 3v12" />
      <path d="m7 10 5 5 5-5" />
      <path d="M4 19h16" />
    </svg>
  );
}

export function CheckIcon({ size = 20, className = '', strokeWidth = 1.8 }) {
  return (
    <svg {...baseProps(size, className, strokeWidth)}>
      <path d="m4 12.5 5 5L20 6.5" />
    </svg>
  );
}

export function AlertIcon({ size = 20, className = '', strokeWidth = 1.6 }: IconProps) {
  return (
    <svg {...baseProps(size, className, strokeWidth)}>
      <path d="M12 3 2.5 20h19L12 3Z" />
      <path d="M12 9v5M12 17.5v.1" />
    </svg>
  );
}

export function VolumeOnIcon({ size = 20, className = '', strokeWidth = 1.6 }: IconProps) {
  return (
    <svg {...baseProps(size, className, strokeWidth)}>
      <path d="M4 9v6h4l5 4V5L8 9H4Z" />
      <path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" />
    </svg>
  );
}

export function VolumeOffIcon({ size = 20, className = '', strokeWidth = 1.6 }: IconProps) {
  return (
    <svg {...baseProps(size, className, strokeWidth)}>
      <path d="M4 9v6h4l5 4V5L8 9H4Z" />
      <path d="m17 9 4 6M21 9l-4 6" />
    </svg>
  );
}

export function XIcon({ size = 20, className = '', strokeWidth = 1.6 }: IconProps) {
  return (
    <svg {...baseProps(size, className, strokeWidth)}>
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}

export function PasteIcon({ size = 20, className = '', strokeWidth = 1.6 }: IconProps) {
  return (
    <svg {...baseProps(size, className, strokeWidth)}>
      <rect x="7" y="4" width="10" height="4" rx="1" />
      <path d="M9 4H6a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-3" />
      <path d="M8 12h8M8 16h5" />
    </svg>
  );
}

export function ArrowRightIcon({ size = 20, className = '', strokeWidth = 1.6 }: IconProps) {
  return (
    <svg {...baseProps(size, className, strokeWidth)}>
      <path d="M4 12h16" />
      <path d="m14 6 6 6-6 6" />
    </svg>
  );
}

export function BookOpenIcon({ size = 20, className = '', strokeWidth = 1.6 }: IconProps) {
  return (
    <svg {...baseProps(size, className, strokeWidth)}>
      <path d="M12 6c-2-1.5-5-2-8-1.5v14C7 18 10 18.5 12 20c2-1.5 5-2 8-1.5v-14C17 4 14 4.5 12 6Z" />
      <path d="M12 6v14" />
    </svg>
  );
}

export function KeyIcon({ size = 20, className = '', strokeWidth = 1.6 }: IconProps) {
  return (
    <svg {...baseProps(size, className, strokeWidth)}>
      <circle cx="8" cy="15" r="4" />
      <path d="m11 12 8-8M15 4h4v4" />
    </svg>
  );
}

export function ClockIcon({ size = 20, className = '', strokeWidth = 1.6 }: IconProps) {
  return (
    <svg {...baseProps(size, className, strokeWidth)}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}

export function ShieldIcon({ size = 20, className = '', strokeWidth = 1.6 }: IconProps) {
  return (
    <svg {...baseProps(size, className, strokeWidth)}>
      <path d="M12 3 5 6v6c0 4.4 3 7.6 7 9 4-1.4 7-4.6 7-9V6l-7-3Z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

export function YoutubeIcon({ size = 20, className = '', strokeWidth = 1.6 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M21.6 7.2a2.8 2.8 0 0 0-2-2C17.9 4.7 12 4.7 12 4.7s-5.9 0-7.6.5a2.8 2.8 0 0 0-2 2A29 29 0 0 0 2 12a29 29 0 0 0 .4 4.8 2.8 2.8 0 0 0 2 2c1.7.5 7.6.5 7.6.5s5.9 0 7.6-.5a2.8 2.8 0 0 0 2-2A29 29 0 0 0 22 12a29 29 0 0 0-.4-4.8ZM10 15.3V8.7L15.5 12 10 15.3Z" />
    </svg>
  );
}
