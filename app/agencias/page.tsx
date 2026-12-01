import type { Metadata } from 'next';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import WhatsAppButton from '@/components/WhatsAppButton';
import AgenciasClient from './AgenciasClient';

export const metadata: Metadata = {
  title: 'Publica tus propiedades gratis 3 meses | List free for 3 months',
  description:
    'Agencias y agentes en México: publica tus propiedades gratis durante 3 meses en Mexico Home Finder. Nosotros subimos tu inventario. / Agencies and agents in Mexico: list free for 3 months — we upload your inventory for you.',
};

export default function AgenciasPage() {
  return (
    <>
      <Header />
      <AgenciasClient />
      <Footer />
      <WhatsAppButton
        message="Hola, tengo una pregunta sobre publicar mis propiedades en Mexico Home Finder."
        label="Escríbenos por WhatsApp"
      />
    </>
  );
}
