interface OrnamentProps {
  className?: string;
  size?: number;
}

export function Fleuron({ className = '', size = 64 }: OrnamentProps) {
  return (
    <svg
      width={size}
      height={size * 0.32}
      viewBox="0 0 160 40"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M4 20h42c8 0 12-10 20-10s12 10 20 10 12-10 20-10 12 10 20 10h30"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M80 8c4 7 9 10 16 12-7 2-12 5-16 12-4-7-9-10-16-12 7-2 12-5 16-12Z"
        fill="currentColor"
      />
      <path
        d="M28 20c8-8 14-8 20 0-6 8-12 8-20 0Z"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <path
        d="M112 20c8-8 14-8 20 0-6 8-12 8-20 0Z"
        stroke="currentColor"
        strokeWidth="1.4"
      />
    </svg>
  );
}

export function Divider({ className = '', tone = 'gold' }: OrnamentProps & { tone?: 'gold' | 'dark' }) {
  const color = tone === 'dark' ? 'text-paper/60' : 'text-gold';
  return (
    <div className={`flex items-center gap-3 ${color} ${className}`} aria-hidden="true">
      <span className="h-px flex-1 bg-gradient-to-r from-transparent to-current opacity-70" />
      <Fleuron size={54} />
      <span className="h-px flex-1 bg-gradient-to-l from-transparent to-current opacity-70" />
    </div>
  );
}

export function CornerOrnament({ className = '', size = 64 }: OrnamentProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 96 96"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M8 88V32C8 18.7 18.7 8 32 8h56"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M20 88V38c0-9.9 8.1-18 18-18h50"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.55"
      />
      <path
        d="M38 38c12 0 20 8 20 20M50 50c7 0 12 5 12 12"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <circle cx="26" cy="26" r="2.4" fill="currentColor" />
    </svg>
  );
}

export function FrameCorners({ className = '', size = 54 }: OrnamentProps) {
  return (
    <div className={`pointer-events-none absolute inset-0 ${className}`} aria-hidden="true">
      <CornerOrnament size={size} className="absolute left-2 top-2 text-gold/60" />
      <CornerOrnament size={size} className="absolute right-2 top-2 rotate-90 text-gold/60" />
      <CornerOrnament size={size} className="absolute bottom-2 right-2 rotate-180 text-gold/60" />
      <CornerOrnament size={size} className="absolute bottom-2 left-2 -rotate-90 text-gold/60" />
    </div>
  );
}

export function StarRow({ count = 5, className = '' }: OrnamentProps & { count?: number }) {
  return (
    <div className={`flex items-center gap-1 text-gold ${className}`} aria-label={`${count} de 5 estrellas`}>
      {Array.from({ length: count }).map((_, index) => (
        <svg key={index} width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="m12 2.6 2.7 6.2 6.7.6-5.1 4.4 1.5 6.6L12 17l-5.8 3.4 1.5-6.6-5.1-4.4 6.7-.6L12 2.6Z" />
        </svg>
      ))}
    </div>
  );
}

export function InkDrop({ className = '' }: OrnamentProps) {
  return (
    <span className={`ink-loader ${className}`} aria-hidden="true" />
  );
}
