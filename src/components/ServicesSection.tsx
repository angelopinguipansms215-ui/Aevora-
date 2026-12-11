import { useState } from 'react';
import {
  Megaphone,
  Globe,
  Cpu,
  TrendingUp,
  Users,
  Palette,
  Target,
  Briefcase,
  Video,
  FolderKanban,
  Check,
  MessageCircle,
  Sparkles,
} from 'lucide-react';
import { buildWhatsAppUrl } from '../data/aevoraContent';
import type { ServiceCategory, ServiceItem } from '../types/aevora';

interface ServicesSectionProps {
  title: string;
  subtitle: string;
  services: ServiceItem[];
  whatsappNumber: string;
  techImageUrl: string;
  onSelectServiceForForm?: (serviceTitle: string) => void;
}

const CATEGORY_TABS: { id: ServiceCategory; label: string }[] = [
  { id: 'all', label: 'Todos os serviços' },
  { id: 'strategy', label: 'Estratégia & Comercial' },
  { id: 'technology', label: 'Tecnologia & IA' },
  { id: 'marketing', label: 'Marca & Comunicação' },
  { id: 'people', label: 'Pessoas & Gestão' },
];

const ICON_MAP = {
  Megaphone,
  Globe,
  Cpu,
  TrendingUp,
  Users,
  Palette,
  Target,
  Briefcase,
  Video,
  FolderKanban,
};

export function ServicesSection({
  title,
  subtitle,
  services,
  whatsappNumber,
  techImageUrl,
  onSelectServiceForForm,
}: ServicesSectionProps) {
  const [activeCategory, setActiveCategory] = useState<ServiceCategory>('all');
  const [techImgError, setTechImgError] = useState(false);

  const filteredServices =
    activeCategory === 'all'
      ? services
      : services.filter((service) => service.category === activeCategory);

  return (
    <section id="servicos" className="py-20 lg:py-28 bg-slate-50 text-slate-900 border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section header paired with architectural visual */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center mb-12 lg:mb-14">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold tracking-wider uppercase text-[#A87E26] mb-3">
              Nossos Serviços
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#06142E] leading-tight">
              {title}
            </h2>
            <p className="mt-4 text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
              {subtitle}
            </p>
          </div>

          <div className="lg:col-span-5">
            <div className="h-44 sm:h-48 rounded-xl overflow-hidden border border-slate-200 bg-[#06142E] relative">
              {!techImgError ? (
                <img
                  src={techImageUrl}
                  alt="Representação visual de tecnologia, inovação e crescimento ascendente da AEVORA"
                  referrerPolicy="no-referrer"
                  onError={() => setTechImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-[#06142E] text-[#DDB457]">
                  <Sparkles className="w-8 h-8" />
                </div>
              )}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#06142E]/75 via-transparent to-transparent"
              />
              <p className="absolute bottom-3.5 left-4 right-4 text-xs font-medium text-slate-100">
                10 frentes integradas · Atendimento direto com a equipa AEVORA
              </p>
            </div>
          </div>
        </div>

        {/* Interactive category tabs */}
        <div
          className="flex flex-wrap items-center gap-2 mb-10 pb-6 border-b border-slate-200"
          role="tablist"
          aria-label="Filtrar serviços por área"
        >
          {CATEGORY_TABS.map((tab) => {
            const isSelected = activeCategory === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveCategory(tab.id)}
                className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#06142E] ${
                  isSelected
                    ? 'bg-[#06142E] text-white'
                    : 'bg-white text-slate-700 border border-slate-200 hover:border-slate-300 hover:text-[#06142E]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* 10 Service Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 lg:gap-7">
          {filteredServices.map((service) => {
            const IconComponent = ICON_MAP[service.iconName] || Briefcase;
            const whatsappHref = buildWhatsAppUrl(service.whatsappMessage, whatsappNumber);

            return (
              <article
                key={service.id}
                className="bg-white rounded-xl border border-slate-200 p-7 flex flex-col justify-between transition-colors duration-150 hover:border-[#C89B3C]/70"
              >
                <div>
                  <div className="flex items-start justify-between gap-4 mb-5">
                    <div className="w-11 h-11 rounded-lg bg-[#06142E] text-[#DDB457] flex items-center justify-center shrink-0">
                      <IconComponent className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <span className="font-display text-xs font-bold text-slate-400 tabular-nums">
                      {service.number}
                    </span>
                  </div>

                  <h3 className="font-display text-lg font-bold text-[#06142E] leading-snug">
                    {service.title}
                  </h3>

                  <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                    {service.description}
                  </p>

                  <div className="mt-5 pt-5 border-t border-slate-100">
                    <p className="text-xs font-semibold text-[#06142E] mb-2.5">
                      Benefícios principais
                    </p>
                    <ul className="space-y-2">
                      {service.benefits.map((benefit, idx) => (
                        <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-700">
                          <Check
                            className="w-4 h-4 text-[#A87E26] shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <span>{benefit}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mt-7 pt-5 border-t border-slate-100 flex flex-col gap-2.5">
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 w-full px-4 py-2.5 text-sm font-semibold text-white bg-[#06142E] hover:bg-[#0C2147] rounded-md transition-colors duration-150 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C89B3C]"
                  >
                    <MessageCircle className="w-4 h-4 text-[#DDB457] shrink-0" aria-hidden="true" />
                    <span>Solicitar este serviço</span>
                  </a>

                  {onSelectServiceForForm && (
                    <button
                      type="button"
                      onClick={() => onSelectServiceForForm(service.title)}
                      className="text-xs font-medium text-slate-500 hover:text-[#06142E] py-1 transition-colors text-center"
                    >
                      Ou preencher no formulário de proposta
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
