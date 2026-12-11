import { useState } from 'react';

interface AevoraLogoProps {
  logoUrl?: string | null;
  showSignature?: boolean;
  tone?: 'on-dark' | 'on-light';
  signatureText?: string;
}

export function AevoraLogo({
  logoUrl,
  showSignature = false,
  tone = 'on-dark',
  signatureText = 'Soluções Empresariais • Tecnologia • Inovação',
}: AevoraLogoProps) {
  const [imgError, setImgError] = useState(false);

  if (logoUrl && !imgError) {
    return (
      <div className="inline-flex items-center gap-3 shrink-0">
        <img
          src={logoUrl}
          alt="AEVORA — Soluções Empresariais, Tecnologia e Inovação"
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="h-9 w-auto max-w-[180px] object-contain"
        />
      </div>
    );
  }

  const wordmarkColor = tone === 'on-dark' ? 'text-white' : 'text-[#06142E]';
  const signatureColor = tone === 'on-dark' ? 'text-slate-300' : 'text-slate-600';

  return (
    <div className="inline-flex items-center gap-2.5 shrink-0">
      <svg
        width="34"
        height="34"
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <defs>
          <linearGradient id="aevoraGoldGrad" x1="6" y1="34" x2="34" y2="6" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#A87E26" />
            <stop offset="50%" stopColor="#C89B3C" />
            <stop offset="100%" stopColor="#E6C26A" />
          </linearGradient>
        </defs>
        {/* Símbolo A dourado com seta ascendente integrada */}
        <path
          d="M20 5L7.5 34H13.2L20 17.8L26.8 34H32.5L20 5Z"
          fill="url(#aevoraGoldGrad)"
        />
        <path
          d="M14.5 26.5L24.5 16.5M24.5 16.5H19M24.5 16.5V22"
          stroke="url(#aevoraGoldGrad)"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      <div className="flex flex-col leading-none">
        <span
          className={`font-display text-lg sm:text-xl font-bold tracking-[0.14em] whitespace-nowrap ${wordmarkColor}`}
        >
          AEVORA
        </span>
        {showSignature && (
          <span className={`mt-1 text-[11px] font-medium tracking-wide whitespace-nowrap ${signatureColor}`}>
            {signatureText}
          </span>
        )}
      </div>
    </div>
  );
}
