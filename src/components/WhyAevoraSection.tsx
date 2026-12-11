import { ShieldCheck, Quote } from 'lucide-react';
import type { TestimonialItem } from '../types/aevora';

interface WhyAevoraSectionProps {
  title: string;
  differentiators: string[];
  testimonials: TestimonialItem[];
}

export function WhyAevoraSection({
  title,
  differentiators,
  testimonials,
}: WhyAevoraSectionProps) {
  return (
    <section className="py-20 lg:py-28 bg-slate-50 text-slate-900 border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <p className="text-xs font-semibold tracking-wider uppercase text-[#A87E26] mb-3">
            Porquê escolher a AEVORA?
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#06142E] leading-tight">
            {title}
          </h2>
        </div>

        {/* 6 Differentiators */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {differentiators.map((item, index) => (
            <div
              key={index}
              className="p-6 rounded-xl bg-white border border-slate-200 flex items-start gap-4"
            >
              <div className="w-9 h-9 rounded-lg bg-[#06142E]/5 border border-[#06142E]/10 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5 text-[#06142E]" aria-hidden="true" />
              </div>
              <div>
                <span className="text-xs font-semibold text-[#A87E26] tabular-nums">
                  0{index + 1}
                </span>
                <p className="mt-1 font-display text-base font-bold text-[#06142E] leading-snug">
                  {item}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Space reserved for real verified testimonials / partner records */}
        <div className="mt-14 pt-12 border-t border-slate-200">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <h3 className="font-display text-xl font-bold text-[#06142E]">
                Registo de Parceiros e Testemunhos Verificados
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Espaço dedicado exclusivamente a avaliações e casos reais publicados pela equipa AEVORA após validação com os nossos clientes.
              </p>
            </div>
          </div>

          {testimonials.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {testimonials.map((t) => (
                <blockquote
                  key={t.id}
                  className="p-6 rounded-xl bg-white border border-slate-200 flex flex-col justify-between"
                >
                  <div>
                    <Quote className="w-5 h-5 text-[#C89B3C] mb-3" aria-hidden="true" />
                    <p className="text-sm text-slate-700 leading-relaxed">{t.quote}</p>
                  </div>
                  <footer className="mt-5 pt-4 border-t border-slate-100 text-xs text-slate-600">
                    <span className="font-semibold text-[#06142E]">{t.authorName}</span>
                    <span aria-hidden="true" className="mx-1.5">
                      ·
                    </span>
                    <span>
                      {t.role}, {t.company}
                    </span>
                  </footer>
                </blockquote>
              ))}
            </div>
          ) : (
            <div className="p-6 rounded-xl bg-white border border-dashed border-slate-300 text-sm text-slate-600">
              Esta secção encontra-se preparada para receber testemunhos reais, certificações institucionais e resultados documentados através do painel administrativo autenticado, sem recurso a métricas fictícias.
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
