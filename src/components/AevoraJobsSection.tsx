import { useState } from 'react';
import { Award, CheckCircle2, FileText, Info, MessageCircle } from 'lucide-react';
import { buildWhatsAppUrl } from '../data/aevoraContent';

interface AevoraJobsSectionProps {
  badge: string;
  title: string;
  subtitle: string;
  description: string;
  services: string[];
  ctaLabel: string;
  notice: string;
  jobsImageUrl: string;
  whatsappNumber: string;
  onOpenInterview?: () => void;
}

export function AevoraJobsSection({
  badge,
  title,
  subtitle,
  description,
  services,
  ctaLabel,
  notice,
  jobsImageUrl,
  whatsappNumber,
  onOpenInterview,
}: AevoraJobsSectionProps) {
  const [imgError, setImgError] = useState(false);

  const jobsWhatsAppHref = buildWhatsAppUrl(
    'Olá, equipa AEVORA Jobs! Gostaria de saber mais sobre os serviços de reposicionamento profissional estratégico e valorização do meu perfil.',
    whatsappNumber
  );

  return (
    <section
      id="aevora-jobs"
      className="py-20 lg:py-28 bg-[#0A1931] text-white border-b border-white/10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-stretch">
          {/* Left image showcase */}
          <div className="lg:col-span-5 flex items-stretch order-2 lg:order-1">
            <div className="relative w-full min-h-[340px] lg:min-h-full rounded-xl overflow-hidden border border-white/15 bg-[#06142E]">
              {!imgError ? (
                <img
                  src={jobsImageUrl}
                  alt="Profissional preparada para o mercado corporativo com o apoio estratégico da AEVORA Jobs"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-[#06142E]">
                  <Award className="w-12 h-12 text-[#C89B3C] mb-3" />
                  <p className="font-display text-lg font-semibold text-white">
                    AEVORA Jobs — Carreira & Posicionamento
                  </p>
                </div>
              )}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#06142E]/85 via-transparent to-transparent"
              />
              <div className="absolute bottom-5 left-5 right-5">
                <p className="text-xs font-medium text-[#DDB457]">
                  Divisão de Posicionamento Profissional
                </p>
                <p className="mt-1 text-sm font-medium text-white">
                  Apresentação estratégica de competências e perfil executivo.
                </p>
              </div>
            </div>
          </div>

          {/* Right editorial content */}
          <div className="lg:col-span-7 flex flex-col justify-center order-1 lg:order-2">
            <p className="text-xs font-semibold tracking-wider uppercase text-[#DDB457] mb-3">
              {badge} · {subtitle}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white leading-tight">
              {title}
            </h2>
            <p className="mt-5 text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl">
              {description}
            </p>

            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {services.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-3 p-4 rounded-lg bg-white/5 border border-white/10"
                >
                  <CheckCircle2
                    className="w-4 h-4 text-[#DDB457] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span className="text-sm text-slate-100 leading-snug">{item}</span>
                </div>
              ))}
            </div>

            <div className="mt-8 flex flex-col sm:flex-row flex-wrap gap-3.5">
              {onOpenInterview && (
                <a
                  href="/aevora-jobs/entrevista"
                  onClick={(e) => {
                    e.preventDefault();
                    onOpenInterview();
                  }}
                  className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 text-sm sm:text-base font-semibold text-[#06142E] bg-[#C89B3C] hover:bg-[#DDB457] rounded-md transition-colors duration-150 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <FileText className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Iniciar entrevista profissional</span>
                </a>
              )}

              <a
                href={jobsWhatsAppHref}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center justify-center gap-2.5 px-6 py-3.5 text-sm sm:text-base font-semibold rounded-md transition-colors duration-150 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                  onOpenInterview
                    ? 'text-white bg-white/10 hover:bg-white/15 border border-white/20'
                    : 'text-[#06142E] bg-[#C89B3C] hover:bg-[#DDB457]'
                }`}
              >
                <MessageCircle
                  className={`w-4 h-4 shrink-0 ${onOpenInterview ? 'text-[#DDB457]' : ''}`}
                  aria-hidden="true"
                />
                <span>{ctaLabel}</span>
              </a>
            </div>

            <div className="mt-7 p-4 rounded-lg bg-[#06142E]/70 border border-white/15 flex items-start gap-3">
              <Info className="w-4 h-4 text-[#DDB457] shrink-0 mt-0.5" aria-hidden="true" />
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                <span className="font-semibold text-white">Nota institucional:</span> {notice}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
