import { Lock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { AevoraLogo } from './AevoraLogo';
import type { ContactInfo } from '../types/aevora';

interface FooterProps {
  brandSignature: string;
  logoUrl?: string | null;
  contact: ContactInfo;
  onOpenLegal: (doc: 'privacy' | 'terms' | 'retention') => void;
  onOpenAdmin: () => void;
  onNavigatePath?: (path: string) => void;
}

export function Footer({
  brandSignature,
  logoUrl,
  contact,
  onOpenLegal,
  onOpenAdmin,
  onNavigatePath,
}: FooterProps) {
  const socialLinks = [
    { label: 'Instagram', url: contact.instagramUrl, status: 'Ativo' },
    { label: 'Facebook', url: contact.facebookUrl, status: 'Ativo' },
    { label: 'LinkedIn', url: contact.linkedinUrl, status: 'A configurar' },
    { label: 'YouTube', url: contact.youtubeUrl, status: 'A configurar' },
  ];

  return (
    <footer className="bg-[#040D1E] text-slate-300 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-white/10">
          {/* Brand lockup */}
          <div className="lg:col-span-5 space-y-4">
            <AevoraLogo
              logoUrl={logoUrl}
              tone="on-dark"
              showSignature={true}
              signatureText={brandSignature}
            />
            <p className="text-sm text-slate-400 leading-relaxed max-w-md pt-2">
              Transformamos desafios empresariais em oportunidades de crescimento através de estratégia, tecnologia, inovação e desenvolvimento comercial.
            </p>
          </div>

          {/* Direct Contacts */}
          <div className="lg:col-span-4 space-y-3">
            <h3 className="font-display text-sm font-bold text-white tracking-wide">
              Contactos Institucionais
            </h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-center gap-2.5 text-slate-300">
                <MapPin className="w-4 h-4 text-[#C89B3C] shrink-0" aria-hidden="true" />
                <span>{contact.location}</span>
              </li>
              <li>
                <a
                  href={contact.phoneHref}
                  className="inline-flex items-center gap-2.5 text-slate-300 hover:text-white transition-colors tabular-nums"
                >
                  <Phone className="w-4 h-4 text-[#C89B3C] shrink-0" aria-hidden="true" />
                  <span>{contact.phoneDisplay}</span>
                </a>
              </li>
              <li>
                <a
                  href={contact.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 text-slate-300 hover:text-[#DDB457] transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-[#C89B3C] shrink-0" aria-hidden="true" />
                  <span>WhatsApp Oficial AEVORA</span>
                </a>
              </li>
              <li className="flex items-center gap-2.5 text-slate-400">
                <Mail className="w-4 h-4 text-[#C89B3C] shrink-0" aria-hidden="true" />
                {contact.institutionalEmail ? (
                  <a
                    href={`mailto:${contact.institutionalEmail}`}
                    className="text-slate-300 hover:text-white transition-colors"
                  >
                    {contact.institutionalEmail}
                  </a>
                ) : (
                  <span className="text-xs text-slate-400">
                    E-mail institucional (configurável no painel administrativo)
                  </span>
                )}
              </li>
            </ul>
          </div>

          {/* Social channels & Portals */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="font-display text-sm font-bold text-white tracking-wide">
              Portais & Redes Sociais
            </h3>
            <ul className="space-y-2.5 text-sm">
              {onNavigatePath && (
                <>
                  <li>
                    <a
                      href="/aevora-jobs/entrevista"
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigatePath('/aevora-jobs/entrevista');
                      }}
                      className="text-[#DDB457] hover:text-white transition-colors font-medium"
                    >
                      Sala de Entrevista — AEVORA Jobs
                    </a>
                  </li>
                  <li>
                    <a
                      href="/diagnostico-empresarial"
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigatePath('/diagnostico-empresarial');
                      }}
                      className="text-[#DDB457] hover:text-white transition-colors font-medium"
                    >
                      Diagnóstico Empresarial
                    </a>
                  </li>
                </>
              )}
              {socialLinks
                .filter((social) => Boolean(social.url))
                .map((social) => (
                  <li key={social.label}>
                    <a
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-slate-200 hover:text-[#DDB457] transition-colors font-medium"
                    >
                      {social.label}
                    </a>
                  </li>
                ))}
              <li>
                <a
                  href="#pagamentos"
                  className="text-slate-200 hover:text-[#DDB457] transition-colors font-medium"
                >
                  Pagamentos AEVORA (BIC / IBAN)
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-400">
          <p>© 2026 AEVORA. Todos os direitos reservados.</p>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <button
              type="button"
              onClick={() => onOpenLegal('privacy')}
              className="hover:text-white transition-colors"
            >
              Política de Privacidade
            </button>
            <button
              type="button"
              onClick={() => onOpenLegal('terms')}
              className="hover:text-white transition-colors"
            >
              Termos e Condições
            </button>
            <button
              type="button"
              onClick={() => onOpenLegal('retention')}
              className="hover:text-white transition-colors"
            >
              Retenção de Dados
            </button>
            <a href="#pagamentos" className="hover:text-white transition-colors">
              Pagamentos
            </a>
            <a href="#contactos" className="hover:text-white transition-colors">
              Contactos
            </a>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="inline-flex items-center gap-1.5 text-slate-400 hover:text-[#DDB457] transition-colors"
            >
              <Lock className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Área Administrativa</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
