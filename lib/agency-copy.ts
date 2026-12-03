// Bilingual copy for /agencias. Spanish first.
// Anything marked CONFIRM needs a business decision before launch.

export type Lang = 'es' | 'en';

export const copy = {
  es: {
    nav: { form: 'Publicar gratis' },
    badge: 'Para agencias, brokers y agentes en todo México',
    h1: 'Publica tus propiedades gratis durante 3 meses',
    sub: 'Nosotros subimos tu inventario a Mexico Home Finder. Tú no tienes que cargar ni una sola propiedad.',
    cta: 'Quiero publicar gratis',
    cta2: 'Cómo funciona',
    howTitle: 'Tú no mueves un dedo',
    howSub: 'Nos encargamos de todo el trabajo pesado.',
    steps: [
      { t: 'Nos dejas tu sitio web', d: 'Solo necesitamos tus datos y la dirección de tu página. Tarda menos de un minuto.' },
      { t: 'Nosotros importamos tu inventario', d: 'Copiamos tus propiedades —fotos, descripciones y precios— a nuestra plataforma y las revisamos una por una.' },
      { t: 'Recibes consultas directas', d: 'Los compradores te contactan a ti. Tus propiedades salen con tu nombre y tus datos de contacto. Nosotros también recibimos una copia de cada consulta, solo para medir qué tan bien funciona el sitio, nunca para cobrarte por contactos.' },
    ],
    bizTitle: 'Cómo funciona nuestro negocio',
    bizIntro: 'Somos un portal joven. Antes de pedirte cualquier compromiso comercial, primero tenemos que demostrarte que el sitio te aporta valor.',
    biz: [
      { t: 'Hoy', d: 'Publicamos tus propiedades sin costo y sin contrato. Tienes control total de tu inventario desde tu panel.' },
      { t: 'Durante 3 meses', d: 'Tú ves si el sitio te trae consultas. Nosotros recibimos una copia de ellas para medir cómo funciona la plataforma.' },
      { t: 'Después de 3 meses', d: 'Si el sitio te ha traído beneficios, te proponemos una tarifa anual modesta para seguir publicando. Si no, retiramos tus propiedades y no pagas nada.' },
    ],
    bizNote: 'Nunca cobramos por contactos ni comisiones. No se cobra nada sin tu aceptación expresa.',
    trafficTitle: 'Nuestro tráfico',
    trafficAlt: 'Google Analytics 4 de mexicohomefinder.com',
    worksTitle: 'Así funciona el sitio',
    worksSub: 'Simple para el comprador, directo para ti.',
    works: [
      { t: 'El comprador busca', d: 'Filtra por ciudad, tipo de propiedad y precio, en español o inglés.' },
      { t: 'Encuentra tu propiedad', d: 'Ve tu ficha con fotos, precio y descripción.' },
      { t: 'Te envía su consulta', d: 'Completa el formulario de contacto de esa propiedad.' },
      { t: 'Te llega directo a ti', d: 'La consulta llega a tu correo con los datos del comprador. Tú respondes y cierras.' },
    ],
    promiseTitle: 'Nunca cobraremos por los contactos',
    promise: 'Ni comisión, ni cuota por contacto, ni por consulta. Los contactos son tuyos.',
    priceTitle: 'Después de los 3 meses',
    priceSub: 'Una tarifa anual simple. Sin comisiones ni cobro por contactos.',
    priceUnit: 'al año + IVA',
    tiers: [
      { n: 'Hasta 20 propiedades', p: '$99' },
      { n: '21 a 50 propiedades', p: '$199' },
      { n: '51 a 100 propiedades', p: '$399' },
    ],
    priceNote: 'Precios en USD. ¿Más de 100 propiedades? Escríbenos. No se cobra nada sin tu aceptación expresa.',
    statsTitle: 'Resultados que puedes comprobar',
    statsSub: 'Datos reales de Google Analytics 4 de mexicohomefinder.com.',
    statLabels: ['Usuarios activos', 'Sesiones', 'Visitas a fichas de propiedades'],
    shotCaption: 'Captura de pantalla de Google Analytics 4',
    benefitsTitle: 'Por qué publicar con nosotros',
    benefits: [
      { t: '3 meses gratis', d: 'Sin costo para publicar tus propiedades durante 3 meses.' },
      { t: 'Compradores extranjeros', d: 'Una plataforma pensada para compradores de Estados Unidos y Canadá que buscan en México.' },
      { t: 'Bilingüe', d: 'Tu inventario se muestra en español e inglés.' },
      { t: 'Los contactos son tuyos', d: 'Las consultas llegan directamente a ti. No nos interponemos entre tú y el cliente.' },
      { t: 'Sin exclusividad', d: 'Sigue publicando donde ya lo haces. Tienes control total de tu inventario desde tu panel: edita, actualiza o elimina tus propiedades cuando quieras.' },
      { t: 'Cobertura nacional', d: 'Para agencias de San Miguel de Allende, Puerto Vallarta, Los Cabos, Mérida, Playa del Carmen y todo el país.' },
    ],
    formTitle: 'Empieza hoy',
    formSub: 'Déjanos tus datos y nos encargamos del resto.',
    f: {
      agency: 'Nombre de tu agencia', first: 'Nombre', last: 'Apellido', email: 'Correo electrónico', phone: 'Teléfono / WhatsApp',
      url: 'Sitio web de tu agencia', urlPh: 'www.tuagencia.com',
      consent: 'Autorizo a Mexico Home Finder a copiar las propiedades publicadas en el sitio web indicado —incluyendo fotografías, descripciones y precios— y a publicarlas en MexicoHomeFinder.com. Confirmo que tengo facultades para dar esta autorización en nombre de mi agencia y que cuento con los derechos sobre ese contenido.',
      terms: 'Ver Términos y Condiciones', privacy: 'Aviso de Privacidad',
      submit: 'Enviar', sending: 'Enviando…',
    },
    err: {
      required: 'Completa todos los campos.', email: 'Correo electrónico no válido.', url: 'Dirección web no válida.',
      consent: 'Debes aceptar la autorización para continuar.', generic: 'Algo salió mal. Inténtalo de nuevo.',
      rate: 'Demasiados intentos. Espera un minuto.',
    },
    ok: { t: '¡Gracias!', d: 'Recibimos tu solicitud. Te enviamos un correo para que crees tu contraseña y accedas a tu panel, donde verás tus propiedades antes de que se publiquen.' },
    faqTitle: 'Preguntas frecuentes',
    faq: [
      { q: '¿De verdad es gratis?', a: 'Sí. Publicar tus propiedades es gratis durante 3 meses.' },
      // CONFIRM: what happens after 3 months (paid plan? stays free?). Do not launch with a promise you haven't decided.
      { q: '¿Qué pasa después de los 3 meses?', a: 'Después de los 3 meses la tarifa anual es de $99 USD + IVA hasta 20 propiedades, $199 USD + IVA de 21 a 50 y $399 USD + IVA de 51 a 100. Te avisaremos antes de que termine el periodo y no se te cobra nada sin tu aceptación expresa. Nunca cobraremos por contactos ni comisiones.' },
      { q: '¿Cómo obtienen mis propiedades?', a: 'Con tu autorización, copiamos las propiedades publicadas en tu sitio web. Revisamos cada una antes de publicarla.' },
      { q: '¿Puedo controlar mis propiedades una vez publicadas?', a: 'Sí. Tienes control total de tu inventario desde tu panel: puedes editar fotos, textos, precios y amenidades, y eliminar cualquier propiedad en cualquier momento.' },
      { q: '¿Quién recibe las consultas de los compradores?', a: 'Tú. Las consultas se envían directamente a tu correo. Nosotros recibimos una copia solo para medir qué tan bien funciona el sitio; nunca cobramos por contactos.' },
      { q: '¿Tengo que ser miembro de AMPI?', a: 'No. Está abierto a agencias, brokers y agentes independientes con sitio web propio.' },
    ],
    footNote: 'Mexico Home Finder es un portal de propiedades en México.',
  },
  en: {
    nav: { form: 'List for free' },
    badge: 'For agencies, brokers and agents across Mexico',
    h1: 'List your properties free for 3 months',
    sub: 'We put your inventory on Mexico Home Finder for you. You don’t have to upload a single property.',
    cta: 'I want to list for free',
    cta2: 'How it works',
    howTitle: 'You don’t lift a finger',
    howSub: 'We do all the heavy lifting.',
    steps: [
      { t: 'Give us your website', d: 'We only need your details and your website address. It takes under a minute.' },
      { t: 'We import your inventory', d: 'We copy your listings — photos, descriptions and prices — onto our platform and review each one.' },
      { t: 'You get direct enquiries', d: 'Buyers contact you. Your listings carry your name and contact details. We also get a copy of every enquiry, only to monitor how well the site is working, never to charge you for leads.' },
    ],
    bizTitle: 'How our business works',
    bizIntro: 'We are a young listings site. Before we ask you for any kind of commercial agreement, we first need to show you value.',
    biz: [
      { t: 'Today', d: 'We list your properties at no cost and with no contract. You have full control of your inventory from your dashboard.' },
      { t: 'For 3 months', d: 'You see whether the site brings you enquiries. We receive a copy of them to monitor how the platform is performing.' },
      { t: 'After 3 months', d: 'If the site has brought you benefit, we will offer a modest annual fee to stay listed. If not, we take your listings down and you pay nothing.' },
    ],
    bizNote: 'We never charge for leads or take commission. Nothing is charged without your express agreement.',
    trafficTitle: 'Our Traffic',
    trafficAlt: 'Google Analytics 4 for mexicohomefinder.com',
    worksTitle: 'How the site works',
    worksSub: 'Simple for the buyer, direct for you.',
    works: [
      { t: 'The buyer searches', d: 'They filter by city, property type and price, in Spanish or English.' },
      { t: 'They find your property', d: 'They see your listing with photos, price and description.' },
      { t: 'They send an enquiry', d: 'They fill in the contact form on that property.' },
      { t: 'It comes straight to you', d: 'The enquiry lands in your inbox with the buyer’s details. You reply and close.' },
    ],
    promiseTitle: 'We will never charge for leads',
    promise: 'No commission, no per-lead fee, no per-enquiry fee. The leads are yours.',
    priceTitle: 'After the 3 months',
    priceSub: 'One simple annual fee. No commission and no charge for leads.',
    priceUnit: 'per year + IVA',
    tiers: [
      { n: 'Up to 20 listings', p: '$99' },
      { n: '21 to 50 listings', p: '$199' },
      { n: '51 to 100 listings', p: '$399' },
    ],
    priceNote: 'Prices in USD. More than 100 listings? Get in touch. Nothing is charged without your express agreement.',
    statsTitle: 'Results you can check',
    statsSub: 'Real Google Analytics 4 data from mexicohomefinder.com.',
    statLabels: ['Active users', 'Sessions', 'Property page views'],
    shotCaption: 'Google Analytics 4 screenshot',
    benefitsTitle: 'Why list with us',
    benefits: [
      { t: '3 months free', d: 'No cost to list your properties for three months.' },
      { t: 'Foreign buyers', d: 'A platform built for US and Canadian buyers searching in Mexico.' },
      { t: 'Bilingual', d: 'Your inventory is shown in Spanish and English.' },
      { t: 'Leads are yours', d: 'Enquiries go straight to you. We never sit between you and the client.' },
      { t: 'No exclusivity', d: 'Keep listing wherever you already do. You have full control of your inventory from your dashboard: edit, update or delete your listings whenever you like.' },
      { t: 'Nationwide', d: 'For agencies in San Miguel de Allende, Puerto Vallarta, Los Cabos, Mérida, Playa del Carmen and across the country.' },
    ],
    formTitle: 'Start today',
    formSub: 'Leave your details and we’ll take care of the rest.',
    f: {
      agency: 'Your agency name', first: 'First name', last: 'Last name', email: 'Email', phone: 'Phone / WhatsApp',
      url: 'Your agency website', urlPh: 'www.youragency.com',
      consent: 'I authorise Mexico Home Finder to copy the properties published on the website above — including photographs, descriptions and prices — and to publish them on MexicoHomeFinder.com. I confirm I have the authority to give this permission on behalf of my agency and that I hold the rights to that content.',
      terms: 'View Terms and Conditions', privacy: 'Privacy Notice',
      submit: 'Submit', sending: 'Sending…',
    },
    err: {
      required: 'Please fill in every field.', email: 'Invalid email address.', url: 'Invalid website address.',
      consent: 'You must tick the authorisation to continue.', generic: 'Something went wrong. Please try again.',
      rate: 'Too many attempts. Please wait a minute.',
    },
    ok: { t: 'Thank you!', d: 'We’ve received your request. We’ve emailed you a link to set your password and open your dashboard, where you’ll see your properties before they go live.' },
    faqTitle: 'Frequently asked questions',
    faq: [
      { q: 'Is it really free?', a: 'Yes. Listing your properties is free for 3 months.' },
      { q: 'What happens after 3 months?', a: 'After the 3 months the annual fee is $99 USD + IVA for up to 20 listings, $199 USD + IVA for 21 to 50 and $399 USD + IVA for 51 to 100. We’ll let you know before the period ends and you are never charged without your express agreement. We will never charge for leads or take commission.' },
      { q: 'How do you get my listings?', a: 'With your permission, we copy the properties published on your website. We review each one before it goes live.' },
      { q: 'Can I control my listings once they are published?', a: 'Yes. You have full control of your inventory from your dashboard: edit photos, text, prices and amenities, and delete any listing at any time.' },
      { q: 'Who receives buyer enquiries?', a: 'You do. Enquiries go straight to your email. We receive a copy only to monitor how well the site is working; we never charge for leads.' },
      { q: 'Do I need to be an AMPI member?', a: 'No. It’s open to agencies, brokers and independent agents with their own website.' },
    ],
    footNote: 'Mexico Home Finder is a Mexico property portal.',
  },
} as const;

// Bump when the agency terms change; stored with each consent.
export const AGENCY_TERMS_VERSION = '2026-12-draft';

// GA4 figures + screenshots. Fill these in, then drop the images in /public/images/agencias/.
// Unfilled values are hidden in production and shown as dashed placeholders in dev.
export const GA_STATS: (string | null)[] = [null, null, null];
export const GA_PERIOD: string | null = null; // e.g. '1 Jun – 30 Nov 2026'
export const GA_SHOTS: { src: string | null; alt: { es: string; en: string } }[] = [
  { src: null, alt: { es: 'Informe de adquisición de usuarios en GA4', en: 'GA4 user acquisition report' } },
  { src: null, alt: { es: 'Informe de páginas y pantallas en GA4', en: 'GA4 pages and screens report' } },
];
