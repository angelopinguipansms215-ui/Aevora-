import { MessageCircle } from 'lucide-react';
import { buildWhatsAppUrl } from '../data/aevoraContent';

interface WhatsAppFloatingButtonProps {
  whatsappNumber: string;
}

export function WhatsAppFloatingButton({ whatsappNumber }: WhatsAppFloatingButtonProps) {
  const href = buildWhatsAppUrl(
    'Olá, equipa AEVORA! Estou a visitar o website e gostaria de falar com um consultor.',
    whatsappNumber
  );

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Falar com a AEVORA pelo WhatsApp"
      className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 inline-flex items-center gap-2.5 h-12 px-4 sm:px-5 rounded-full bg-[#06142E] text-white border border-[#C89B3C]/60 shadow-lg hover:bg-[#0C2147] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C89B3C]"
    >
      <MessageCircle className="w-5 h-5 text-[#DDB457] shrink-0" aria-hidden="true" />
      <span className="hidden sm:inline text-sm font-semibold whitespace-nowrap">
        WhatsApp
      </span>
    </a>
  );
}
