import { useEffect } from 'react';
import { X } from 'lucide-react';
import type { LegalConfig } from '../types/aevora';

interface LegalModalProps {
  doc: 'privacy' | 'terms' | 'retention' | null;
  legal: LegalConfig;
  onClose: () => void;
}

export function LegalModal({ doc, legal, onClose }: LegalModalProps) {
  useEffect(() => {
    if (!doc) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [doc, onClose]);

  if (!doc) return null;

  const title =
    doc === 'privacy'
      ? 'Política de Privacidade'
      : doc === 'terms'
      ? 'Termos e Condições'
      : 'Política de Retenção de Dados';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#040D1E]/80 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
    >
      <div className="w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-xl bg-white text-slate-900 border border-slate-200 shadow-2xl p-6 sm:p-8">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#A87E26]">
              AEVORA · Informação Legal
            </p>
            <h2 id="legal-modal-title" className="mt-1 font-display text-2xl font-bold text-[#06142E]">
              {title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 inline-flex items-center justify-center rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
            aria-label="Fechar documento legal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-6 space-y-4 text-sm text-slate-600 leading-relaxed">
          {doc === 'privacy' && (
            <>
              {legal.privacyPolicy.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
              {legal.dataRetentionPolicy && (
                <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700">
                  <strong className="text-[#06142E]">Retenção e conservação de dados: </strong>
                  {legal.dataRetentionPolicy}
                </div>
              )}
            </>
          )}

          {doc === 'terms' &&
            legal.termsAndConditions.map((paragraph, idx) => <p key={idx}>{paragraph}</p>)}

          {doc === 'retention' && <p>{legal.dataRetentionPolicy}</p>}
        </div>

        <div className="mt-8 pt-4 border-t border-slate-200 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 text-sm font-semibold text-white bg-[#06142E] hover:bg-[#0C2147] rounded-md transition-colors"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
}
