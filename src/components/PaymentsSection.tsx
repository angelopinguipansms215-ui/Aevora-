import { useState } from 'react';
import { Check, Copy, Info, Landmark, MessageCircle } from 'lucide-react';
import type { BankInfo } from '../types/aevora';

interface PaymentsSectionProps {
  bankInfo: BankInfo;
  whatsappNumber: string;
}

export function PaymentsSection({ bankInfo, whatsappNumber }: PaymentsSectionProps) {
  const [copied, setCopied] = useState(false);

  const cleanIban = bankInfo.ibanRaw.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
  const cleanPhone = whatsappNumber.replace(/[^\d]/g, '');
  const receiptWhatsappUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(
    bankInfo.receiptWhatsappText
  )}`;

  const handleCopyIban = async () => {
    try {
      await navigator.clipboard.writeText(cleanIban);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 3500);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = cleanIban;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'absolute';
      textarea.style.left = '-9999px';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        setCopied(true);
        window.setTimeout(() => setCopied(false), 3500);
      } finally {
        document.body.removeChild(textarea);
      }
    }
  };

  return (
    <section
      id="pagamentos"
      className="py-20 lg:py-28 bg-slate-50 text-slate-900 border-b border-slate-200/80"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <p className="text-xs font-semibold tracking-wider uppercase text-[#A87E26] mb-3">
            Transferência Bancária
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#06142E] leading-tight">
            {bankInfo.sectionTitle}
          </h2>
          <p className="mt-4 text-base sm:text-lg text-slate-600 leading-relaxed">
            {bankInfo.sectionSubtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Left banking details card */}
          <div className="lg:col-span-7 bg-[#06142E] text-white rounded-xl border border-white/10 p-7 sm:p-9 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-4 pb-6 border-b border-white/15">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-lg bg-white/10 text-[#DDB457] flex items-center justify-center shrink-0">
                    <Landmark className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-300">Dados para transferência bancária</p>
                    <p className="font-display text-lg font-bold text-white">
                      Banco {bankInfo.bankName}
                    </p>
                  </div>
                </div>
                <span className="text-xs font-semibold tracking-wider uppercase text-[#DDB457]">
                  Angola
                </span>
              </div>

              <dl className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <dt className="text-xs font-medium text-slate-400">Banco</dt>
                  <dd className="mt-1 font-display text-base font-bold text-white">
                    {bankInfo.bankName}
                  </dd>
                </div>

                <div>
                  <dt className="text-xs font-medium text-slate-400">Titular da Conta</dt>
                  <dd className="mt-1 font-display text-base font-bold text-white">
                    {bankInfo.accountHolder}
                  </dd>
                </div>

                <div className="sm:col-span-2">
                  <dt className="text-xs font-medium text-slate-400">IBAN</dt>
                  <dd className="mt-2 p-4 rounded-lg bg-white/5 border border-white/15 font-mono text-base sm:text-lg font-semibold tracking-wide text-[#DDB457] tabular-nums break-all">
                    {bankInfo.ibanFormatted}
                  </dd>
                  <p className="mt-2 text-xs text-slate-400 tabular-nums">
                    Formato sem pontuação para cópia: <span className="text-slate-200 font-mono">{cleanIban}</span>
                  </p>
                </div>

                <div className="sm:col-span-2">
                  <dt className="text-xs font-medium text-slate-400">Moeda</dt>
                  <dd className="mt-1 text-sm text-slate-200 leading-relaxed">
                    {bankInfo.currencyNote}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="mt-8 pt-6 border-t border-white/15 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3.5">
              <button
                type="button"
                onClick={handleCopyIban}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-[#06142E] bg-[#C89B3C] hover:bg-[#DDB457] rounded-md transition-colors duration-150 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>IBAN copiado</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Copiar IBAN</span>
                  </>
                )}
              </button>

              <a
                href={receiptWhatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2.5 px-5 py-3 text-sm font-semibold text-white bg-white/10 hover:bg-white/15 border border-white/20 rounded-md transition-colors duration-150 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C89B3C]"
              >
                <MessageCircle className="w-4 h-4 text-[#DDB457] shrink-0" aria-hidden="true" />
                <span>Enviar comprovativo pelo WhatsApp</span>
              </a>
            </div>
          </div>

          {/* Right instructions card */}
          <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-7 sm:p-9 flex flex-col justify-between">
            <div>
              <h3 className="font-display text-xl font-bold text-[#06142E]">
                Como proceder ao pagamento
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Siga os cinco passos abaixo para garantir o registo e validação segura do seu serviço junto da nossa equipa.
              </p>

              <ol className="mt-6 space-y-4">
                {bankInfo.instructions.map((step, index) => (
                  <li key={index} className="flex items-start gap-3.5">
                    <span className="w-7 h-7 rounded-md bg-[#06142E] text-[#DDB457] font-display text-xs font-bold flex items-center justify-center shrink-0 tabular-nums">
                      0{index + 1}
                    </span>
                    <span className="text-sm text-slate-700 leading-relaxed pt-0.5">
                      {step}
                    </span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="mt-8 p-4 rounded-lg bg-slate-50 border border-slate-200 flex items-start gap-3">
              <Info className="w-4 h-4 text-[#A87E26] shrink-0 mt-0.5" aria-hidden="true" />
              <p className="text-xs text-slate-600 leading-relaxed">
                A confirmação do pagamento é realizada manualmente pela equipa AEVORA após receção e validação do comprovativo bancário enviado via WhatsApp.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
