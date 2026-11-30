import { MessageCircle } from 'lucide-react';

// Floating WhatsApp contact button. Opens a chat with the MHF number.
const WHATSAPP_NUMBER = '524151881551';

export default function WhatsAppButton({
  message = 'Hello! I have a question about Mexico Home Finder.',
  label = 'Chat on WhatsApp',
}: {
  message?: string;
  label?: string;
}) {
  const href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      title={label}
      className="fixed bottom-5 right-5 sm:bottom-6 sm:right-6 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition-transform hover:scale-105 focus:outline-none focus-visible:ring-4 focus-visible:ring-[#25D366]/40"
    >
      <MessageCircle className="h-7 w-7" strokeWidth={2} aria-hidden="true" />
    </a>
  );
}
