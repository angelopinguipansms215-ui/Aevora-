import { useState } from 'react';
import { Building2 } from 'lucide-react';
import type { PillarItem } from '../types/aevora';

interface AboutSectionProps {
  title: string;
  paragraphs: string[];
  mission: string;
  vision: string;
  values: string[];
  pillars: PillarItem[];
  aboutImageUrl: string;
}

export function AboutSection({
  title,
  paragraphs,
  mission,
  vision,
  values,
  pillars,
  aboutImageUrl,
}: AboutSectionProps) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <section id="sobre" className="py-20 lg:py-28 bg-white text-slate-900 border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-stretch">
          {/* Narrative & Identity */}
          <div className="lg:col-span-7 flex flex-col justify-center">
            <p className="text-xs font-semibold tracking-wider uppercase text-[#A87E26] mb-3">
              Sobre a AEVORA
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#06142E] leading-tight">
              {title}
            </h2>

            <div className="mt-6 space-y-4 text-base sm:text-[17px] text-slate-600 leading-relaxed">
              {paragraphs.map((text, idx) => (
                <p key={idx}>{text}</p>
              ))}
            </div>

            {/* Mission & Vision separated by subtle hairline */}
            <div className="mt-10 pt-8 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-8">
              <div>
                <h3 className="font-display text-sm font-bold text-[#06142E] tracking-wide">
                  Missão
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">{mission}</p>
              </div>
              <div>
                <h3 className="font-display text-sm font-bold text-[#06142E] tracking-wide">
                  Visão
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">{vision}</p>
              </div>
            </div>

            {/* Values as clean unboxed typographic list */}
            <div className="mt-8 pt-6 border-t border-slate-200">
              <h3 className="font-display text-sm font-bold text-[#06142E] tracking-wide mb-3">
                Valores Institucionais
              </h3>
              <p className="text-sm text-slate-700 leading-relaxed">
                {values.map((value, idx) => (
                  <span key={value}>
                    <span className="font-medium text-[#06142E]">{value}</span>
                    {idx < values.length - 1 && (
                      <span aria-hidden="true" className="mx-2.5 text-[#C89B3C]">
                        ·
                      </span>
                    )}
                  </span>
                ))}
              </p>
            </div>
          </div>

          {/* Editorial photography */}
          <div className="lg:col-span-5 flex items-stretch">
            <div className="w-full min-h-[320px] lg:min-h-full rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
              {!imageFailed ? (
                <img
                  src={aboutImageUrl}
                  alt="Equipa de consultoria estratégica da AEVORA em reunião de planeamento empresarial"
                  referrerPolicy="no-referrer"
                  onError={() => setImageFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-slate-100">
                  <Building2 className="w-10 h-10 text-[#06142E] mb-3" />
                  <p className="font-display text-base font-semibold text-[#06142E]">
                    Consultoria Estratégica AEVORA
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Three strategic pillars */}
        <div className="mt-16 pt-12 border-t border-slate-200 grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {pillars.map((pillar) => (
            <div
              key={pillar.number}
              className="p-7 rounded-xl bg-slate-50 border border-slate-200/90 flex flex-col justify-between"
            >
              <div>
                <span className="font-display text-xs font-bold tracking-wider text-[#A87E26] tabular-nums">
                  Pilar {pillar.number}
                </span>
                <h3 className="mt-2 font-display text-xl font-bold text-[#06142E]">
                  {pillar.title}
                </h3>
                <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                  {pillar.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
