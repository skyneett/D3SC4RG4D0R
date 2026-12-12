import type { ReactNode } from 'react';

interface PageSpreadProps {
  left: ReactNode;
  right: ReactNode;
}

export default function PageSpread({ left, right }: PageSpreadProps) {
  return (
    <div className="relative mx-auto w-full max-w-book">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-x-8 -bottom-10 h-20 rounded-[50%] bg-black/50 blur-3xl"
      />

      <div className="relative hidden overflow-hidden rounded-[3px] shadow-book lg:grid lg:grid-cols-[1fr_22px_1fr]">
        <div className="page page-left paper-sheet overflow-hidden">{left}</div>
        <div className="spine" aria-hidden="true" />
        <div className="page page-right paper-sheet overflow-hidden">{right}</div>
      </div>

      <div className="space-y-6 lg:hidden">
        <div className="page paper-sheet overflow-hidden">{left}</div>
        <div className="page paper-sheet overflow-hidden">{right}</div>
      </div>
    </div>
  );
}
