import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { AGENCY_TERMS_VERSION } from '@/lib/agency-copy';

export const metadata = {
  title: 'Términos para agencias | Terms for agencies | MexicoHomeFinder',
  robots: { index: true, follow: true },
};

// DRAFT: have a Mexican lawyer review before launch.
// Items marked CONFIRM are business decisions, not legal boilerplate.

const es: [string, string][] = [
  ['1. Qué es esto', 'Estos términos aplican a agencias, brokers y agentes ("la Agencia") que solicitan publicar sus propiedades en MexicoHomeFinder.com ("MHF") mediante el formulario de la página de agencias.'],
  ['2. Periodo gratuito', 'MHF publicará las propiedades de la Agencia sin costo durante 6 meses a partir de su publicación. Concluido ese periodo, la tarifa anual será de USD $99 más IVA hasta 20 propiedades, USD $199 más IVA de 21 a 50 propiedades y USD $399 más IVA de 51 a 100 propiedades. MHF avisará a la Agencia antes de que termine el periodo gratuito y no realizará ningún cobro sin su aceptación expresa y por escrito. [CONFIRM: más de 100 propiedades; moneda de cobro]'],
  ['3. Autorización para importar contenido', 'Al marcar la casilla de autorización, la Agencia autoriza a MHF a copiar de su sitio web las propiedades publicadas, incluyendo fotografías, descripciones, precios y datos de las propiedades, y a publicarlas, almacenarlas, traducirlas, redimensionarlas y editarlas en MexicoHomeFinder.com con el único fin de promover dichas propiedades. La autorización no es exclusiva y no transfiere la titularidad de ningún contenido.'],
  ['4. Declaraciones de la Agencia', 'La Agencia declara que (a) tiene facultades para otorgar esta autorización en nombre propio y de su agencia; (b) cuenta con los derechos o licencias necesarios sobre el contenido de su sitio web, incluyendo fotografías, y con el consentimiento de los propietarios cuando sea necesario; y (c) la información es veraz y está actualizada. La Agencia es responsable de la exactitud de sus anuncios.'],
  ['5. Revisión y publicación', 'MHF puede revisar, corregir, rechazar, ocultar o retirar cualquier propiedad a su criterio, por ejemplo por información incompleta, duplicada o contraria a la ley.'],
  ['6. Consultas de compradores', 'Las consultas de compradores se envían a los datos de contacto de la Agencia. MHF no actúa como intermediario en la operación. MHF recibe una copia de cada consulta únicamente para medir el funcionamiento del sitio. MHF nunca cobrará a la Agencia comisión ni cuota alguna por consultas o contactos.'],
  ['7. Retiro', 'La Agencia puede solicitar en cualquier momento el retiro de una o todas sus propiedades escribiendo a jack@mexicohomefinder.com. MHF las retirará sin demora injustificada. [CONFIRM: plazo concreto, p. ej. 5 días hábiles]'],
  ['8. Sin exclusividad', 'Estos términos no obligan a la Agencia a publicar de forma exclusiva en MHF.'],
  ['9. Datos personales', 'MHF tratará los datos personales de la Agencia conforme a su Aviso de Privacidad y a la Ley Federal de Protección de Datos Personales en Posesión de los Particulares. Guardamos el registro de este consentimiento (fecha, texto aceptado y versión de estos términos).'],
  ['10. Limitación de responsabilidad', 'MHF no garantiza un número de visitas, consultas ni operaciones. MHF no es responsable por contenido proporcionado por la Agencia ni por reclamaciones de terceros sobre dicho contenido, que la Agencia asume.'],
  ['11. Cambios y ley aplicable', 'MHF puede actualizar estos términos y lo notificará a la Agencia. Se rigen por las leyes de México. [CONFIRM: jurisdicción y tribunales competentes]'],
];

const en: [string, string][] = [
  ['1. What this is', 'These terms apply to agencies, brokers and agents (the "Agency") that request to list their properties on MexicoHomeFinder.com ("MHF") through the agencies page form.'],
  ['2. Free period', 'MHF will publish the Agency’s properties at no cost for 6 months from publication. After that period the annual fee will be USD $99 plus IVA for up to 20 properties, USD $199 plus IVA for 21 to 50 properties and USD $399 plus IVA for 51 to 100 properties. MHF will notify the Agency before the free period ends and will not charge anything without the Agency’s express written agreement. [CONFIRM: over 100 properties; billing currency]'],
  ['3. Authorisation to import content', 'By ticking the authorisation box, the Agency authorises MHF to copy the properties published on its website — including photographs, descriptions, prices and property data — and to publish, store, translate, resize and edit them on MexicoHomeFinder.com solely to promote those properties. The authorisation is non-exclusive and does not transfer ownership of any content.'],
  ['4. Agency representations', 'The Agency represents that (a) it has authority to give this authorisation for itself and its agency; (b) it holds the rights or licences needed over the content of its website, including photographs, and has owners’ consent where required; and (c) the information is accurate and current. The Agency is responsible for the accuracy of its listings.'],
  ['5. Review and publication', 'MHF may review, correct, reject, hide or remove any property at its discretion, for example if information is incomplete, duplicated or unlawful.'],
  ['6. Buyer enquiries', 'Buyer enquiries are sent to the Agency’s contact details. MHF does not act as an intermediary in any transaction. MHF receives a copy of each enquiry solely to monitor how the site is performing. MHF will never charge the Agency any commission or fee for enquiries or leads.'],
  ['7. Removal', 'The Agency may ask at any time for one or all of its properties to be removed by emailing jack@mexicohomefinder.com. MHF will remove them without undue delay. [CONFIRM: specific timeframe, e.g. 5 business days]'],
  ['8. No exclusivity', 'These terms do not require the Agency to list exclusively with MHF.'],
  ['9. Personal data', 'MHF will process the Agency’s personal data under its Privacy Notice and Mexico’s Federal Law on Protection of Personal Data Held by Private Parties. We keep a record of this consent (date, wording accepted and terms version).'],
  ['10. Limitation of liability', 'MHF does not guarantee any number of visits, enquiries or transactions. MHF is not responsible for content provided by the Agency or third-party claims about that content, which the Agency assumes.'],
  ['11. Changes and governing law', 'MHF may update these terms and will notify the Agency. They are governed by the laws of Mexico. [CONFIRM: jurisdiction and courts]'],
];

function Block({ title, items }: { title: string; items: [string, string][] }) {
  return (
    <section className="mb-16">
      <h2 className="text-3xl sm:text-4xl font-light mb-8">{title}</h2>
      {items.map(([h, p]) => (
        <div key={h} className="mb-6">
          <h3 className="text-lg font-normal mb-1">{h}</h3>
          <p className="text-[var(--brand-muted)] leading-relaxed">{p}</p>
        </div>
      ))}
    </section>
  );
}

export default function AgencyTermsPage() {
  return (
    <>
      <Header />
      <main className="pt-28 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-4xl sm:text-5xl font-light mb-3">Términos y Condiciones para agencias</h1>
          <p className="text-sm text-[var(--brand-muted)] mb-12">Versión / Version: {AGENCY_TERMS_VERSION}</p>
          <Block title="Español" items={es} />
          <Block title="English" items={en} />
        </div>
      </main>
      <Footer />
    </>
  );
}
