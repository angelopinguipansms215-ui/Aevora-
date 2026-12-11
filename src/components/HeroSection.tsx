import { useState } from 'react';
import { ArrowRight, MessageCircle, Compass } from 'lucide-react';
import { buildWhatsAppUrl } from '../data/aevoraContent';

interface HeroSectionProps {
  title: string;
  subtitle: string;
  signature: string;
  location: string;
  heroImageUrl: string;
  whatsappNumber: string;
}

export function HeroSection({
  title,
  subtitle,
  signature,
  location,
  heroImageUrl,
  whatsappNumber,
}: HeroSectionProps) {
  const [imageFailed, setImageFailed] = useState(false);

  const specialistWhatsAppUrl = buildWhatsAppUrl(
    'Olá, equipa AEVORA! Gostaria de falar com um especialista sobre soluções para a minha empresa.',
    whatsappNumber
  );

  return (
    <section
      id="inicio"
      className="relative bg-[#06142E] text-white pt-28 pb-20 lg:pt-36 lg:pb-28 overflow-hidden"
    >
      {/* Subtle architectural line grid conveying upward progression and connection */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'radial-gradient(circle at 82% 22%, rgba(200, 155, 60, 0.22), transparent 44%), linear-gradient(to right, rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.04) 1px, transparent 1px)',
          backgroundSize: '100% 100%, 72px 72px, 72px 72px',
        }}
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-stretch">
          {/* Left editorial column */}
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-xs sm:text-sm font-medium tracking-wide text-[#DDB457] mb-5">
              <span>{location}</span>
              <span aria-hidden="true" className="mx-2 text-slate-500">
                ·
              </span>
              <span className="text-slate-300">{signature}</span>
            </p>

            <h1 className="font-display text-3xl sm:text-5xl lg:text-[3.25rem] font-bold tracking-tight leading-[1.12] text-white max-w-2xl">
              {title}
            </h1>

            <p className="mt-6 text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
              {subtitle}
            </p>

            <div className="mt-9 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
              <a
                href="#servicos"
                className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 text-sm sm:text-base font-semibold text-[#06142E] bg-[#C89B3C] hover:bg-[#DDB457] rounded-md transition-colors duration-150 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <span>Conhecer serviços</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </a>

              <a
                href={specialistWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 text-sm sm:text-base font-semibold text-white bg-white/5 hover:bg-white/10 border border-white/20 rounded-md transition-colors duration-150 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C89B3C]"
              >
                <MessageCircle className="w-4 h-4 text-[#DDB457] shrink-0" />
                <span>Falar connosco</span>
              </a>
            </div>
          </div>

          {/* Right visual composition column */}
          <div className="lg:col-span-6 flex items-stretch">
            <div className="relative w-full min-h-[300px] sm:min-h-[380px] lg:min-h-[460px] rounded-xl overflow-hidden border border-white/15 bg-[#0C2147]">
              {!imageFailed ? (
                <img
                  src={heroImageUrl}
                  alt="Ambiente executivo corporativo da AEVORA representando estratégia empresarial, tecnologia e crescimento"
                  referrerPolicy="no-referrer"
                  onError={() => setImageFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#0C2147] via-[#06142E] to-[#040D1E]">
                  <Compass className="w-12 h-12 text-[#C89B3C] mb-4" />
                  <p className="font-display text-lg font-semibold text-white">
                    AEVORA — Estratégia, Tecnologia & Crescimento
                  </p>
                </div>
              )}

              {/* Measured bottom contrast scrim */}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#06142E]/85 via-[#06142E]/20 to-transparent"
              />

              {/* Subtle ascending structural geometry accent */}
              <svg
                aria-hidden="true"
                viewBox="0 0 120 120"
                className="absolute top-4 right-4 w-16 h-16 text-[#C89B3C]/65 pointer-events-none"
                fill="none"
              >
                <path d="M18 102L102 18M102 18H54M102 18V66" stroke="currentColor" strokeWidth="2.5" />
              </svg>

              <div className="absolute bottom-0 inset-x-0 p-6 sm:p-7">
                <p className="text-xs font-medium text-[#DDB457] tracking-wide">
                  Estratégia · Tecnologia · Execução
                </p>
                <p className="mt-1.5 text-sm sm:text-base font-medium text-white max-w-md">
                  Soluções integradas orientadas para eficiência operacional, posicionamento e expansão comercial.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
