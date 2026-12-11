import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  Landmark,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from 'lucide-react';
import {
  buildWhatsAppUrl,
  formatContactRequestForWhatsApp,
} from '../data/aevoraContent';
import {
  isSupabaseConfigured,
  submitContactRequestToSupabase,
} from '../lib/supabase';
import type { ContactInfo, ContactRequestPayload, ServiceItem } from '../types/aevora';

interface ContactSectionProps {
  title: string;
  services: ServiceItem[];
  contact: ContactInfo;
  preselectedService?: string;
  onOpenDiagnostic?: () => void;
}

interface FormErrors {
  fullName?: string;
  companyName?: string;
  phone?: string;
  email?: string;
  service?: string;
  needDescription?: string;
}

export function ContactSection({
  title,
  services,
  contact,
  preselectedService,
  onOpenDiagnostic,
}: ContactSectionProps) {
  const [formData, setFormData] = useState<ContactRequestPayload>({
    fullName: '',
    companyName: '',
    phone: '',
    email: '',
    service: preselectedService || services[0]?.title || 'Consultoria Empresarial e Estratégia',
    needDescription: '',
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMode, setSubmitMode] = useState<'idle' | 'supabase_saved' | 'whatsapp_ready'>('idle');
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [copiedSummary, setCopiedSummary] = useState(false);

  useEffect(() => {
    if (preselectedService) {
      setFormData((prev) => ({ ...prev, service: preselectedService }));
    }
  }, [preselectedService]);

  const serviceOptions = [
    ...services.map((s) => s.title),
    'AEVORA Jobs — Reposicionamento Profissional Estratégico',
    'Outro desafio ou solução personalizada',
  ];

  const validate = (): FormErrors => {
    const nextErrors: FormErrors = {};

    if (!formData.fullName.trim() || formData.fullName.trim().length < 2) {
      nextErrors.fullName = 'Indique o seu nome completo.';
    }

    if (!formData.companyName.trim() || formData.companyName.trim().length < 2) {
      nextErrors.companyName = 'Indique o nome da empresa ou organização.';
    }

    const digitsOnly = formData.phone.replace(/[^\d+]/g, '');
    if (!digitsOnly || digitsOnly.replace(/\+/g, '').length < 9) {
      nextErrors.phone = 'Indique um número de telefone ou WhatsApp válido (mínimo 9 dígitos).';
    }

    if (formData.email?.trim()) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.email.trim())) {
        nextErrors.email = 'Introduza um endereço de e-mail válido.';
      }
    }

    if (!formData.service.trim()) {
      nextErrors.service = 'Selecione o serviço pretendido.';
    }

    if (!formData.needDescription.trim() || formData.needDescription.trim().length < 10) {
      nextErrors.needDescription = 'Descreva brevemente a necessidade ou objectivo (mínimo 10 caracteres).';
    }

    return nextErrors;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setCopiedSummary(false);

    const validationErrors = validate();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setIsSubmitting(true);

    if (isSupabaseConfigured) {
      const result = await submitContactRequestToSupabase(formData);
      setIsSubmitting(false);

      if (!result.ok) {
        setSubmitError(
          result.error || 'Não foi possível registar na base de dados. Utilize o encaminhamento direto via WhatsApp abaixo.'
        );
        setSubmitMode('whatsapp_ready');
        return;
      }

      setSubmitMode('supabase_saved');
      return;
    }

    setIsSubmitting(false);
    setSubmitMode('whatsapp_ready');
  };

  const formattedMessage = formatContactRequestForWhatsApp(formData);
  const whatsappHandoffUrl = buildWhatsAppUrl(formattedMessage, contact.whatsappNumber);

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(formattedMessage);
      setCopiedSummary(true);
    } catch {
      setCopiedSummary(false);
    }
  };

  const handleReset = () => {
    setSubmitMode('idle');
    setSubmitError(null);
    setCopiedSummary(false);
    setFormData({
      fullName: '',
      companyName: '',
      phone: '',
      email: '',
      service: services[0]?.title || 'Consultoria Empresarial e Estratégia',
      needDescription: '',
    });
  };

  return (
    <section id="contactos" className="py-20 lg:py-28 bg-white text-slate-900 border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          {/* Left direct contact column */}
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold tracking-wider uppercase text-[#A87E26] mb-3">
              Solicitar Proposta
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#06142E] leading-tight">
              {title}
            </h2>
            <p className="mt-4 text-base text-slate-600 leading-relaxed">
              Partilhe o contexto da sua empresa ou desafio profissional. A equipa AEVORA analisa a sua necessidade e responde com objetividade.
            </p>

            <div className="mt-10 space-y-5 pt-8 border-t border-slate-200">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-lg bg-[#06142E] text-[#DDB457] flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500">Localização</p>
                  <p className="mt-0.5 font-display text-base font-bold text-[#06142E]">
                    {contact.location}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-lg bg-[#06142E] text-[#DDB457] flex items-center justify-center shrink-0">
                  <Phone className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500">Telefone / WhatsApp</p>
                  <a
                    href={contact.phoneHref}
                    className="mt-0.5 inline-block font-display text-base font-bold text-[#06142E] hover:text-[#A87E26] transition-colors tabular-nums"
                  >
                    {contact.phoneDisplay}
                  </a>
                </div>
              </div>

              {contact.institutionalEmail && (
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-lg bg-[#06142E] text-[#DDB457] flex items-center justify-center shrink-0">
                    <Mail className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-500">E-mail institucional</p>
                    <a
                      href={`mailto:${contact.institutionalEmail}`}
                      className="mt-0.5 inline-block font-display text-base font-bold text-[#06142E] hover:text-[#A87E26] transition-colors break-all"
                    >
                      {contact.institutionalEmail}
                    </a>
                  </div>
                </div>
              )}

              <div className="pt-3 flex flex-wrap gap-3">
                <a
                  href={contact.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#06142E] hover:bg-[#0C2147] rounded-md transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4 text-[#DDB457]" aria-hidden="true" />
                  <span>Falar connosco</span>
                </a>

                <a
                  href={contact.phoneHref}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#06142E] bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-md transition-colors whitespace-nowrap"
                >
                  <Phone className="w-4 h-4 text-[#A87E26]" aria-hidden="true" />
                  <span>Ligar agora</span>
                </a>

                {contact.institutionalEmail && (
                  <a
                    href={`mailto:${contact.institutionalEmail}`}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#06142E] bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-md transition-colors whitespace-nowrap"
                  >
                    <Mail className="w-4 h-4 text-[#A87E26]" aria-hidden="true" />
                    <span>Enviar e-mail</span>
                  </a>
                )}

                <a
                  href="#pagamentos"
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#06142E] bg-[#C89B3C]/20 hover:bg-[#C89B3C]/30 border border-[#C89B3C]/40 rounded-md transition-colors whitespace-nowrap"
                >
                  <Landmark className="w-4 h-4 text-[#A87E26]" aria-hidden="true" />
                  <span>Fazer pagamento</span>
                </a>

                {onOpenDiagnostic && (
                  <a
                    href="/diagnostico-empresarial"
                    onClick={(e) => {
                      e.preventDefault();
                      onOpenDiagnostic();
                    }}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#06142E] bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-md transition-colors whitespace-nowrap"
                  >
                    <ClipboardCheck className="w-4 h-4 text-[#A87E26]" aria-hidden="true" />
                    <span>Diagnóstico empresarial</span>
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Right validated form column */}
          <div className="lg:col-span-7">
            <div className="p-6 sm:p-9 rounded-xl bg-slate-50 border border-slate-200">
              {submitMode === 'idle' ? (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="fullName"
                        className="block text-sm font-semibold text-[#06142E] mb-1.5"
                      >
                        Nome completo <span className="text-red-600">*</span>
                      </label>
                      <input
                        id="fullName"
                        name="fullName"
                        type="text"
                        required
                        value={formData.fullName}
                        onChange={(e) => {
                          setFormData({ ...formData, fullName: e.target.value });
                          if (errors.fullName) setErrors({ ...errors, fullName: undefined });
                        }}
                        placeholder="Ex.: António Manuel"
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-md text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#06142E] focus:ring-1 focus:ring-[#06142E]"
                      />
                      {errors.fullName && (
                        <p className="mt-1.5 text-xs text-red-700 flex items-center gap-1.5">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>{errors.fullName}</span>
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="companyName"
                        className="block text-sm font-semibold text-[#06142E] mb-1.5"
                      >
                        Empresa <span className="text-red-600">*</span>
                      </label>
                      <input
                        id="companyName"
                        name="companyName"
                        type="text"
                        required
                        value={formData.companyName}
                        onChange={(e) => {
                          setFormData({ ...formData, companyName: e.target.value });
                          if (errors.companyName) setErrors({ ...errors, companyName: undefined });
                        }}
                        placeholder="Ex.: Grupo Horizonte Lda"
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-md text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#06142E] focus:ring-1 focus:ring-[#06142E]"
                      />
                      {errors.companyName && (
                        <p className="mt-1.5 text-xs text-red-700 flex items-center gap-1.5">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>{errors.companyName}</span>
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="phone"
                        className="block text-sm font-semibold text-[#06142E] mb-1.5"
                      >
                        Telefone <span className="text-red-600">*</span>
                      </label>
                      <input
                        id="phone"
                        name="phone"
                        type="tel"
                        required
                        value={formData.phone}
                        onChange={(e) => {
                          setFormData({ ...formData, phone: e.target.value });
                          if (errors.phone) setErrors({ ...errors, phone: undefined });
                        }}
                        placeholder="Ex.: +244 926 537 616"
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-md text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#06142E] focus:ring-1 focus:ring-[#06142E] tabular-nums"
                      />
                      {errors.phone && (
                        <p className="mt-1.5 text-xs text-red-700 flex items-center gap-1.5">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>{errors.phone}</span>
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="email"
                        className="block text-sm font-semibold text-[#06142E] mb-1.5"
                      >
                        E-mail <span className="text-slate-400 font-normal">(opcional)</span>
                      </label>
                      <input
                        id="email"
                        name="email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => {
                          setFormData({ ...formData, email: e.target.value });
                          if (errors.email) setErrors({ ...errors, email: undefined });
                        }}
                        placeholder="Ex.: contacto@empresa.co.ao"
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-md text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#06142E] focus:ring-1 focus:ring-[#06142E]"
                      />
                      {errors.email && (
                        <p className="mt-1.5 text-xs text-red-700 flex items-center gap-1.5">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>{errors.email}</span>
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="service"
                      className="block text-sm font-semibold text-[#06142E] mb-1.5"
                    >
                      Serviço pretendido <span className="text-red-600">*</span>
                    </label>
                    <select
                      id="service"
                      name="service"
                      value={formData.service}
                      onChange={(e) => setFormData({ ...formData, service: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-md text-slate-900 focus:outline-none focus:border-[#06142E] focus:ring-1 focus:ring-[#06142E]"
                    >
                      {serviceOptions.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="needDescription"
                      className="block text-sm font-semibold text-[#06142E] mb-1.5"
                    >
                      Descrição do projecto <span className="text-red-600">*</span>
                    </label>
                    <textarea
                      id="needDescription"
                      name="needDescription"
                      rows={4}
                      required
                      value={formData.needDescription}
                      onChange={(e) => {
                        setFormData({ ...formData, needDescription: e.target.value });
                        if (errors.needDescription) {
                          setErrors({ ...errors, needDescription: undefined });
                        }
                      }}
                      placeholder="Descreva os principais desafios, prazos ou objectivos que pretende alcançar."
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-md text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#06142E] focus:ring-1 focus:ring-[#06142E]"
                    />
                    {errors.needDescription && (
                      <p className="mt-1.5 text-xs text-red-700 flex items-center gap-1.5">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{errors.needDescription}</span>
                      </p>
                    )}
                  </div>

                  <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 text-sm font-semibold text-[#06142E] bg-[#C89B3C] hover:bg-[#DDB457] disabled:opacity-60 rounded-md transition-colors duration-150 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06142E]"
                    >
                      <Send className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{isSubmitting ? 'A processar...' : 'Enviar solicitação'}</span>
                    </button>

                    <p className="text-xs text-slate-500">
                      {isSupabaseConfigured
                        ? 'Registo seguro na plataforma e encaminhamento direto.'
                        : 'Os dados validados são formatados para envio imediato no WhatsApp oficial.'}
                    </p>
                  </div>
                </form>
              ) : (
                <div className="space-y-6">
                  <div className="flex items-start gap-3.5">
                    <CheckCircle2 className="w-6 h-6 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <h3 className="font-display text-xl font-bold text-[#06142E]">
                        {submitMode === 'supabase_saved'
                          ? 'Solicitação registada com sucesso'
                          : 'Solicitação preparada para envio via WhatsApp'}
                      </h3>
                      <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                        {submitMode === 'supabase_saved'
                          ? 'Os seus dados foram guardados com segurança no sistema da AEVORA. Caso deseje atendimento imediato, pode igualmente iniciar a conversa no WhatsApp com a mensagem já preenchida.'
                          : 'Para garantir entrega imediata diretamente à equipa comercial da AEVORA, clique no botão abaixo para abrir o WhatsApp com os seus dados preenchidos automaticamente.'}
                      </p>
                      {submitError && (
                        <p className="mt-2 text-xs text-amber-800 font-medium">{submitError}</p>
                      )}
                    </div>
                  </div>

                  <div className="p-4 rounded-lg bg-white border border-slate-200 text-xs text-slate-700 whitespace-pre-wrap leading-relaxed font-sans">
                    {formattedMessage}
                  </div>

                  <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3">
                    <a
                      href={whatsappHandoffUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2.5 px-6 py-3 text-sm font-semibold text-white bg-[#06142E] hover:bg-[#0C2147] rounded-md transition-colors whitespace-nowrap"
                    >
                      <MessageCircle className="w-4 h-4 text-[#DDB457] shrink-0" aria-hidden="true" />
                      <span>Enviar agora pelo WhatsApp</span>
                    </a>

                    <button
                      type="button"
                      onClick={handleCopySummary}
                      className="inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 rounded-md transition-colors whitespace-nowrap"
                    >
                      <Copy className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{copiedSummary ? 'Mensagem copiada' : 'Copiar mensagem'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleReset}
                      className="inline-flex items-center justify-center px-4 py-3 text-sm font-medium text-slate-600 hover:text-[#06142E] transition-colors whitespace-nowrap"
                    >
                      Nova solicitação
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
