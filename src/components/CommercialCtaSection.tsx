import { ClipboardCheck, Landmark, MessageCircle } from 'lucide-react';
import { buildWhatsAppUrl } from '../data/aevoraContent';

interface CommercialCtaSectionProps {
  title: string;
  description: string;
  buttonLabel: string;
  whatsappNumber: string;
  onOpenDiagnostic?: () => void;
}

export function CommercialCtaSection({
  title,
  description,
  buttonLabel,
  whatsappNumber,
  onOpenDiagnostic,
}: CommercialCtaSectionProps) {
  const quickWhatsAppUrl = buildWhatsAppUrl(
    'Olá, equipa AEVORA! Gostaria de solicitar uma proposta personalizada para o meu negócio.',
    whatsappNumber
  );

  return (
    <section className="py-20 lg:py-24 bg-[#06142E] text-white relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-25"
        style={{
          backgroundImage:
            'radial-gradient(circle at 18% 50%, rgba(200, 155, 60, 0.25), transparent 48%), radial-gradient(circle at 85% 20%, rgba(200, 155, 60, 0.14), transparent 42%)',
        }}
      />

      <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <p className="text-xs font-semibold tracking-wider uppercase text-[#DDB457] mb-3">
          Convite Comercial
        </p>
        <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.65rem] font-bold tracking-tight text-white leading-tight max-w-3xl mx-auto">
          {title}
        </h2>
        <p className="mt-5 text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl mx-auto">
          {description}
        </p>

        <div className="mt-9 flex flex-col sm:flex-row flex-wrap items-center justify-center gap-4">
          {onOpenDiagnostic && (
            <a
              href="/diagnostico-empresarial"
              onClick={(e) => {
                e.preventDefault();
                onOpenDiagnostic();
              }}
              className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 text-sm sm:text-base font-semibold text-[#06142E] bg-[#C89B3C] hover:bg-[#DDB457] rounded-md transition-colors duration-150 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <ClipboardCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Fazer diagnóstico empresarial</span>
            </a>
          )}

          <a
            href={quickWhatsAppUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 text-sm sm:text-base font-semibold text-white bg-white/10 hover:bg-white/15 border border-white/25 rounded-md transition-colors duration-150 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <MessageCircle className="w-4 h-4 text-[#DDB457] shrink-0" aria-hidden="true" />
            <span>{buttonLabel}</span>
          </a>

          <a
            href="#pagamentos"
            className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 text-sm sm:text-base font-semibold text-white bg-white/5 hover:bg-white/10 border border-white/20 rounded-md transition-colors duration-150 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C89B3C]"
          >
            <Landmark className="w-4 h-4 text-[#DDB457] shrink-0" aria-hidden="true" />
            <span>Fazer pagamento</span>
          </a>
        </div>
      </div>
    </section>
  );
}
