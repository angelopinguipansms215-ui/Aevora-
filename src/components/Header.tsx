import { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';
import { AevoraLogo } from './AevoraLogo';

import { buildWhatsAppUrl } from '../data/aevoraContent';

interface HeaderProps {
  logoUrl?: string | null;
  activeSection?: string;
  whatsappNumber?: string;
  onNavigate?: (sectionId: string) => void;
}

const NAV_ITEMS = [
  { id: 'inicio', label: 'Início', href: '#inicio' },
  { id: 'sobre', label: 'Sobre nós', href: '#sobre' },
  { id: 'servicos', label: 'Serviços', href: '#servicos' },
  { id: 'processo', label: 'Como trabalhamos', href: '#processo' },
  { id: 'aevora-jobs', label: 'AEVORA Jobs', href: '#aevora-jobs' },
  { id: 'pagamentos', label: 'Pagamentos', href: '#pagamentos' },
  { id: 'contactos', label: 'Contactos', href: '#contactos' },
];

export function Header({
  logoUrl,
  activeSection,
  whatsappNumber,
  onNavigate,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 16);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLinkClick = (sectionId: string) => {
    setMobileOpen(false);
    if (onNavigate) {
      onNavigate(sectionId);
    }
  };

  const proposalWhatsAppUrl = buildWhatsAppUrl(
    'Olá, equipa AEVORA! Gostaria de solicitar uma proposta personalizada para a minha empresa.',
    whatsappNumber
  );

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-colors duration-200 ${
        scrolled
          ? 'bg-[#06142E]/95 backdrop-blur-md border-b border-white/10 shadow-sm'
          : 'bg-[#06142E]/90 backdrop-blur-sm border-b border-white/5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
        {/* Zone 1: Brand mark */}
        <a
          href="#inicio"
          onClick={() => handleLinkClick('inicio')}
          className="focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C89B3C] rounded shrink-0"
          aria-label="AEVORA — Página inicial"
        >
          <AevoraLogo logoUrl={logoUrl} tone="on-dark" showSignature={false} />
        </a>

        {/* Zone 2: Single-line navigation links */}
        <nav className="hidden lg:flex items-center gap-5" aria-label="Navegação principal">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                onClick={() => handleLinkClick(item.id)}
                className={`text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C89B3C] ${
                  isActive
                    ? 'text-[#DDB457] border-[#C89B3C]'
                    : 'text-slate-200 border-transparent hover:text-white hover:border-[#C89B3C]/60'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Primary CTA + Mobile menu button */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href={proposalWhatsAppUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-[#06142E] bg-[#C89B3C] hover:bg-[#DDB457] rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            Solicitar proposta
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-md text-slate-200 hover:text-white hover:bg-white/10 transition-colors focus-visible:outline-2 focus-visible:outline-[#C89B3C]"
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? 'Fechar menu' : 'Abrir menu'}
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div
          id="mobile-nav-drawer"
          className="lg:hidden bg-[#06142E] border-t border-white/10 px-4 py-5 shadow-xl"
        >
          <nav className="flex flex-col gap-1" aria-label="Menu móvel">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                href={item.href}
                onClick={() => handleLinkClick(item.id)}
                className="px-3 py-3 text-base font-medium text-slate-100 hover:text-[#DDB457] hover:bg-white/5 rounded-md transition-colors"
              >
                {item.label}
              </a>
            ))}
            <div className="pt-3 mt-2 border-t border-white/10">
              <a
                href={proposalWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-center w-full px-5 py-3 text-sm font-semibold text-[#06142E] bg-[#C89B3C] hover:bg-[#DDB457] rounded-md transition-colors"
              >
                Solicitar proposta
              </a>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
