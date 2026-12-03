'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { allowedStatuses, effectiveStatus, STATUS_LABELS, type ListingStatus } from '@/lib/listing-status';
import { LogOut, User, Home, Plus, Eye, Edit, CheckCircle, AlertCircle, XCircle, Clock, Globe, MessageSquare, ArrowRight, Download, Check } from 'lucide-react';

const copy = {
  en: {
    welcome: 'Welcome to your dashboard',
    welcomeSub: 'Manage your property listings on Mexico Home Finder.',
    listings: 'Your listings',
    createBtn: 'List a property',
    editBtn: 'Edit',
    marketStatus: 'Market status',
    statusError: 'Could not update the status. Please try again.',
    viewBtn: 'View on site',
    logout: 'Sign out',
    noListingsYet: 'No listings yet',
    noListingsDesc: 'Get started by listing your first property.',
    unlimitedNote: 'Listing on Mexico Home Finder is free for 3 months. No commission and no charge for leads.',
    stats: { live: 'Live listings', views: 'Views (30 days)', enquiries: 'Enquiries (30 days)' },
    recent: {
      title: 'Recent enquiries',
      empty: 'No enquiries yet. When a buyer contacts you about one of your properties, it will show up here and in your inbox.',
      about: 'About',
      reply: 'Reply by email',
      call: 'Call',
      noMsg: 'No message',
    },
    perListing: { views: 'views', enquiries: 'enquiries', last30: 'last 30 days', total: 'total' },
    cta: {
      title: "Don't enter your properties one by one. We'll import them all for you.",
      body: 'Just give us the address of your own website. We copy every listing — photos, prices and descriptions — and you review them here before they go live. It takes you about 1 minute.',
      steps: ['Send us your website address', 'We import all your listings', 'You review and we publish'],
      button: 'Import my listings from my website',
      manual: 'Or add them yourself, one at a time:',
    },
    progress: {
      title: "We're importing your listings",
      body: 'We have your website address and your permission. Your listings will appear below for you to review. You do not need to do anything else.',
      website: 'Your website',
      steps: ['Request received', 'Importing your listings', 'You review them here', 'Live on the site'],
      another: 'Use a different website',
    },
    done: {
      title: 'Your listings have been imported',
      body: 'We copied the listings from your website. Check them below: they go live as soon as our team approves them.',
    },
    importNote: 'You have given us permission to replicate the listings from your own website. Once that is done, they will appear here for you to see before they go live. Alternatively, you can enter listings yourself by clicking "List a property" below.',
    importedNote: 'We have copied the listings from your website. Review them below: they will go live once our team approves them. You can also add more listings yourself with "List a property".',
    status: {
      draft: 'Draft',
      pending: 'Under review',
      approved: 'Approved & Live',
      active: 'Live',
      resubmit: 'Update required',
      rejected: 'Rejected',
    },
    statusMsg: {
      approved: 'Your property is live on Mexico Home Finder.',
      pending: "Being reviewed. We'll notify you by email.",
      resubmit: "Please update your listing and resubmit.",
    },
    rejection: {
      title: 'Listing not approved',
      feedbackLabel: 'Reason:',
    },
  },
  es: {
    welcome: 'Bienvenido a tu panel',
    welcomeSub: 'Administra tus propiedades en Mexico Home Finder.',
    listings: 'Tus publicaciones',
    createBtn: 'Publicar una propiedad',
    editBtn: 'Editar',
    marketStatus: 'Estado en el mercado',
    statusError: 'No se pudo actualizar el estado. Inténtalo de nuevo.',
    viewBtn: 'Ver en el sitio',
    logout: 'Cerrar sesión',
    noListingsYet: 'Sin publicaciones aún',
    noListingsDesc: 'Comienza publicando tu primera propiedad.',
    unlimitedNote: 'Publicar en Mexico Home Finder es gratis durante 3 meses. Sin comisiones y sin cobro por contactos.',
    stats: { live: 'Publicadas', views: 'Visitas (30 días)', enquiries: 'Consultas (30 días)' },
    recent: {
      title: 'Consultas recientes',
      empty: 'Aún no hay consultas. Cuando un comprador te contacte por una de tus propiedades, aparecerá aquí y en tu correo.',
      about: 'Sobre',
      reply: 'Responder por correo',
      call: 'Llamar',
      noMsg: 'Sin mensaje',
    },
    perListing: { views: 'visitas', enquiries: 'consultas', last30: 'últimos 30 días', total: 'total' },
    cta: {
      title: 'No captures tus propiedades una por una. Nosotros las importamos todas por ti.',
      body: 'Solo danos la dirección de tu propio sitio web. Copiamos todas tus propiedades — fotos, precios y descripciones — y tú las revisas aquí antes de que se publiquen. Te toma 1 minuto.',
      steps: ['Envíanos la dirección de tu sitio', 'Importamos todas tus propiedades', 'Tú revisas y nosotros publicamos'],
      button: 'Importar mis propiedades desde mi sitio web',
      manual: 'O agrégalas tú mismo, una por una:',
    },
    progress: {
      title: 'Estamos importando tus propiedades',
      body: 'Ya tenemos la dirección de tu sitio y tu autorización. Tus propiedades aparecerán abajo para que las revises. No necesitas hacer nada más.',
      website: 'Tu sitio web',
      steps: ['Solicitud recibida', 'Importando tus propiedades', 'Las revisas aquí', 'Publicadas en el sitio'],
      another: 'Usar otro sitio web',
    },
    done: {
      title: 'Tus propiedades fueron importadas',
      body: 'Copiamos las propiedades de tu sitio web. Revísalas abajo: se publicarán en cuanto nuestro equipo las apruebe.',
    },
    importNote: 'Nos has autorizado a replicar las propiedades de tu propio sitio web. Cuando esté listo, aparecerán aquí para que las revises antes de que se publiquen. También puedes publicar propiedades tú mismo con el botón "Publicar una propiedad" que ves abajo.',
    importedNote: 'Ya copiamos las propiedades de tu sitio web. Revísalas abajo: se publicarán cuando nuestro equipo las apruebe. También puedes agregar más con "Publicar una propiedad".',
    status: {
      draft: 'Borrador',
      pending: 'En revisión',
      approved: 'Aprobada y publicada',
      active: 'Publicada',
      resubmit: 'Actualización requerida',
      rejected: 'Rechazada',
    },
    statusMsg: {
      approved: 'Tu propiedad está publicada en Mexico Home Finder.',
      pending: 'En revisión. Te notificaremos por correo.',
      resubmit: 'Por favor actualiza tu publicación y vuelve a enviarla.',
    },
    rejection: {
      title: 'Publicación no aprobada',
      feedbackLabel: 'Motivo:',
    },
  },
};

type PropertyData = {
  id: string;
  title: string;
  neighborhood: string;
  state: string;
  status: 'draft' | 'pending' | 'active' | 'rejected';
  listing_type?: 'sale' | 'rent';
  listing_status?: string | null;
  approval_status: 'pending' | 'approved' | 'resubmit' | 'rejected';
  rejection_reason?: string;
};

type Stat = { views30: number; viewsTotal: number; enquiries30: number; enquiriesTotal: number };

type Enquiry = {
  id: string;
  property_id: string;
  property_title: string | null;
  buyer_name: string;
  buyer_email: string;
  buyer_phone: string | null;
  buyer_message: string | null;
  created_at: string;
};

type AgentUser = {
  id: string;
  user_id: string;
  email: string;
  name?: string;
  company_name?: string;
};

export default function DashboardLandingPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [agentUser, setAgentUser] = useState<AgentUser | null>(null);
  const [properties, setProperties] = useState<PropertyData[]>([]);
  const [lang, setLang] = useState<'en' | 'es'>('en');
  const [importConsent, setImportConsent] = useState(false);
  const [importStatus, setImportStatus] = useState<string | null>(null);
  const [importWebsite, setImportWebsite] = useState<string | null>(null);
  const [stats, setStats] = useState<Record<string, Stat>>({});
  const [recent, setRecent] = useState<Enquiry[]>([]);

  const c = copy[lang];

  useEffect(() => {
    checkUser();
  }, []);

  const checkUser = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();

      if (!session) {
        router.push('/list-property/login');
        return;
      }

      // Get agent_user row via auth UID
      const { data: agentUserData, error: agentError } = await supabase
        .from('agent_users')
        .select('id, user_id, email, name, company_name')
        .eq('user_id', session.user.id)
        .single();

      if (agentError || !agentUserData) {
        // Signed in but no agent profile yet: finish setting it up instead of bouncing back to login
        router.push('/list-property/onboarding');
        return;
      }

      setAgentUser(agentUserData);

      fetch('/api/agent/import-status', { headers: { Authorization: `Bearer ${session.access_token}` } })
        .then((r) => r.json())
        .then((d) => {
          setImportConsent(!!d.consent);
          setImportStatus(d.status ?? null);
          setImportWebsite(d.website ?? null);
        })
        .catch(() => {});

      fetch('/api/agent/stats', { headers: { Authorization: `Bearer ${session.access_token}` } })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => { if (d?.perProperty) setStats(d.perProperty); if (Array.isArray(d?.recent)) setRecent(d.recent); })
        .catch(() => {});

      // Get their properties
      const { data: propertiesData } = await supabase
        .from('properties')
        .select('id, title, neighborhood, state, status, approval_status, rejection_reason, listing_type, listing_status')
        .eq('agent_user_id', agentUserData.id)
        .order('created_at', { ascending: false });

      setProperties(propertiesData || []);

    } catch (err) {
      console.error('Error checking user:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (id: string, next: ListingStatus) => {
    const previous = properties.find((p) => p.id === id)?.listing_status ?? null;
    setProperties((list) => list.map((p) => (p.id === id ? { ...p, listing_status: next } : p)));
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const res = await fetch(`/api/agent/properties/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session?.access_token ?? ''}` },
        body: JSON.stringify({ listing_status: next }),
      });
      if (!res.ok) throw new Error('failed');
    } catch {
      setProperties((list) => list.map((p) => (p.id === id ? { ...p, listing_status: previous } : p)));
      alert(c.statusError);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/');
  };

  const handleAddListing = () => {
    // Only callable when gatingStatus === 'can_add'
    router.push('/list-property/dashboard/properties');
  };

  const getStatusBadge = (approval_status: string) => {
    switch (approval_status) {
      case 'draft':
        return <span className="flex items-center gap-1.5 px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm"><Clock className="w-4 h-4" />{c.status.draft}</span>;
      case 'pending':
        return <span className="flex items-center gap-1.5 px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full text-sm"><AlertCircle className="w-4 h-4" />{c.status.pending}</span>;
      case 'approved':
        return <span className="flex items-center gap-1.5 px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm"><CheckCircle className="w-4 h-4" />{c.status.approved}</span>;
      case 'resubmit':
        return <span className="flex items-center gap-1.5 px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-sm"><AlertCircle className="w-4 h-4" />{c.status.resubmit}</span>;
      case 'rejected':
        return <span className="flex items-center gap-1.5 px-3 py-1 bg-red-100 text-red-700 rounded-full text-sm"><XCircle className="w-4 h-4" />{c.status.rejected}</span>;
      default:
        return null;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!agentUser) return null;

  const displayName = agentUser.name || agentUser.email;

  const sum = (k: keyof Stat) => Object.values(stats).reduce((n, x) => n + x[k], 0);
  const liveCount = properties.filter((p) => p.approval_status === 'approved').length;
  const importDone = importConsent && importStatus === 'imported';
  const importPending = importConsent && !importDone;
  const fmt = (n: number) => n.toLocaleString(lang === 'es' ? 'es-MX' : 'en-US');

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="flex items-center gap-2.5">
              <img src="/logo.svg" alt="Mexico Home Finder" className="h-9 w-auto" />
            </Link>
            <div className="flex items-center gap-4">
              <div className="flex items-center bg-gray-100 rounded-lg p-1 text-sm font-medium">
                <button
                  onClick={() => setLang('en')}
                  className={`px-3 py-1 rounded-md transition ${lang === 'en' ? 'bg-white shadow text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}
                >
                  EN
                </button>
                <button
                  onClick={() => setLang('es')}
                  className={`px-3 py-1 rounded-md transition ${lang === 'es' ? 'bg-white shadow text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}
                >
                  ES
                </button>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <User className="w-4 h-4" />
                <span className="hidden sm:inline">{displayName}</span>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">{c.logout}</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">

        {/* Welcome */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{c.welcome}</h1>
          <p className="text-gray-500 mt-1">{c.welcomeSub}</p>
        </div>

        {/* IMPORT: the main call to action for agents who have not asked us to import yet */}
        {!importConsent && (
          <div className="rounded-2xl overflow-hidden border-2 border-blue-600 bg-white shadow-sm">
            <div className="px-6 sm:px-8 py-7" style={{ background: 'linear-gradient(135deg, #1B2B4B 0%, #243a63 100%)' }}>
              <div className="flex items-center gap-2 text-blue-200 text-xs font-semibold uppercase tracking-wider mb-3">
                <Download className="w-4 h-4" />
                {lang === 'es' ? 'Lo más rápido' : 'The fastest way'}
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-white leading-snug">{c.cta.title}</h2>
              <p className="text-blue-100 mt-3 leading-relaxed max-w-2xl">{c.cta.body}</p>
            </div>
            <div className="px-6 sm:px-8 py-6">
              <ol className="grid sm:grid-cols-3 gap-4 mb-6">
                {c.cta.steps.map((t, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <span className="flex-shrink-0 w-7 h-7 rounded-full bg-blue-600 text-white text-sm font-bold flex items-center justify-center">{i + 1}</span>
                    <span className="text-sm text-gray-700 pt-1">{t}</span>
                  </li>
                ))}
              </ol>
              <div className="flex items-center gap-4 flex-wrap">
                <Link
                  href="/agencias"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition"
                >
                  <Globe className="w-5 h-5" />
                  {c.cta.button}
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <button onClick={handleAddListing} className="text-sm text-gray-500 hover:text-gray-800 underline underline-offset-2">
                  {c.cta.manual} {c.createBtn}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* IMPORT: requested, in progress */}
        {importPending && (
          <div className="rounded-2xl border border-blue-200 bg-blue-50 px-6 sm:px-8 py-6">
            <div className="flex items-start gap-3">
              <Download className="w-6 h-6 text-blue-600 flex-shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                <h2 className="text-lg font-bold text-gray-900">{c.progress.title}</h2>
                <p className="text-sm text-gray-700 mt-1 leading-relaxed">{c.progress.body}</p>
                {importWebsite && (
                  <p className="text-sm text-gray-600 mt-3 flex items-center gap-2 flex-wrap">
                    <Globe className="w-4 h-4 text-gray-400" />
                    <span className="font-medium">{c.progress.website}:</span>
                    <span className="break-all">{importWebsite}</span>
                    <Link href="/agencias" className="text-blue-600 hover:underline ml-1">{c.progress.another}</Link>
                  </p>
                )}
                <ol className="grid sm:grid-cols-4 gap-3 mt-5">
                  {c.progress.steps.map((t, i) => {
                    const complete = i === 0; // request received
                    const current = i === 1; // we are importing
                    return (
                      <li key={i} className={`flex items-center gap-2 text-sm ${complete || current ? 'text-gray-900 font-medium' : 'text-gray-400'}`}>
                        <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs flex-shrink-0 ${complete ? 'bg-green-600 text-white' : current ? 'bg-blue-600 text-white' : 'bg-white border border-gray-300'}`}>
                          {complete ? <Check className="w-3.5 h-3.5" /> : i + 1}
                        </span>
                        {t}
                      </li>
                    );
                  })}
                </ol>
              </div>
            </div>
          </div>
        )}

        {/* IMPORT: finished, review the listings */}
        {importDone && (
          <div className="rounded-2xl border border-green-200 bg-green-50 px-6 py-5 flex items-start gap-3">
            <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0 mt-0.5" />
            <div>
              <h2 className="text-lg font-bold text-gray-900">{c.done.title}</h2>
              <p className="text-sm text-gray-700 mt-1 leading-relaxed">{c.done.body}</p>
            </div>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 sm:gap-4">
          {[
            { label: c.stats.live, value: liveCount, Icon: Home },
            { label: c.stats.views, value: sum('views30'), Icon: Eye },
            { label: c.stats.enquiries, value: sum('enquiries30'), Icon: MessageSquare },
          ].map(({ label, value, Icon }) => (
            <div key={label} className="bg-white rounded-xl border border-gray-200 px-4 sm:px-5 py-4">
              <div className="flex items-center gap-2 text-gray-500 text-xs sm:text-sm">
                <Icon className="w-4 h-4 flex-shrink-0" />
                <span>{label}</span>
              </div>
              <p className="text-2xl sm:text-3xl font-bold text-gray-900 mt-1">{fmt(value)}</p>
            </div>
          ))}
        </div>

        {/* Unlimited note */}
        <div className="bg-white rounded-xl border border-gray-200 px-5 py-3 flex items-center gap-3">
          <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
          <p className="text-sm text-gray-600">{c.unlimitedNote}</p>
        </div>

        {/* Listings section */}
        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
            <h2 className="text-base font-semibold text-gray-900">{c.listings}</h2>
            <button
              onClick={handleAddListing}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition"
            >
              <Plus className="w-4 h-4" />
              {c.createBtn}
            </button>
          </div>

          {/* Empty state */}
          {properties.length === 0 && (
            <div className="px-6 py-12 text-center">
              <Home className="w-10 h-10 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 font-medium">{c.noListingsYet}</p>
              <p className="text-gray-400 text-sm mt-1">{c.noListingsDesc}</p>
            </div>
          )}

          {/* Property rows */}
          {properties.map((property, idx) => (
            <div
              key={property.id}
              className={`px-6 py-4 flex items-start justify-between gap-4 flex-wrap ${idx !== properties.length - 1 ? 'border-b border-gray-100' : ''}`}
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 mb-1 flex-wrap">
                  <p className="text-gray-800 font-medium truncate">{property.title}</p>
                  {getStatusBadge(property.approval_status)}
                </div>
                <p className="text-gray-400 text-sm">
                  {property.neighborhood && `${property.neighborhood}, `}{property.state}
                </p>
                {property.approval_status === 'approved' && (
                  <p className="text-sm text-gray-600 mt-1.5 flex items-center gap-4 flex-wrap">
                    <span className="flex items-center gap-1.5" title={`${fmt(stats[property.id]?.viewsTotal ?? 0)} ${c.perListing.total}`}>
                      <Eye className="w-4 h-4 text-gray-400" />
                      <strong>{fmt(stats[property.id]?.views30 ?? 0)}</strong> {c.perListing.views}
                    </span>
                    <span className="flex items-center gap-1.5" title={`${fmt(stats[property.id]?.enquiriesTotal ?? 0)} ${c.perListing.total}`}>
                      <MessageSquare className="w-4 h-4 text-gray-400" />
                      <strong>{fmt(stats[property.id]?.enquiries30 ?? 0)}</strong> {c.perListing.enquiries}
                    </span>
                    <span className="text-xs text-gray-400">{c.perListing.last30}</span>
                  </p>
                )}
                {property.approval_status === 'pending' && (
                  <p className="text-xs text-gray-500 mt-1">{c.statusMsg.pending}</p>
                )}
                {property.approval_status === 'approved' && (
                  <p className="text-xs text-green-600 mt-1">{c.statusMsg.approved}</p>
                )}
                {property.approval_status === 'resubmit' && (
                  <p className="text-xs text-orange-600 mt-1">{c.statusMsg.resubmit}</p>
                )}
                {property.approval_status === 'resubmit' && property.rejection_reason && (
                  <p className="text-xs text-gray-500 mt-0.5">
                    <span className="font-medium">{c.rejection.feedbackLabel}</span> {property.rejection_reason}
                  </p>
                )}
                {property.approval_status === 'rejected' && property.rejection_reason && (
                  <p className="text-xs text-red-600 mt-1">
                    <span className="font-medium">{c.rejection.feedbackLabel}</span> {property.rejection_reason}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2 flex-shrink-0 flex-wrap">
                {property.approval_status === 'approved' && property.status === 'active' && (
                  <select
                    value={effectiveStatus(property)}
                    onChange={(e) => handleStatusChange(property.id, e.target.value as ListingStatus)}
                    aria-label={c.marketStatus}
                    title={c.marketStatus}
                    className="px-3 py-1.5 border border-gray-200 rounded-lg text-sm bg-white hover:bg-gray-50 transition"
                  >
                    {allowedStatuses(property.listing_type).map((s) => (
                      <option key={s} value={s}>{STATUS_LABELS[lang][s]}</option>
                    ))}
                  </select>
                )}
                <button
                  onClick={() => router.push(`/list-property/dashboard/properties/${property.id}`)}
                  className="flex items-center gap-1.5 px-3 py-1.5 border border-gray-200 rounded-lg text-sm hover:bg-gray-50 transition"
                >
                  <Edit className="w-3.5 h-3.5" />
                  {c.editBtn}
                </button>
                {property.approval_status === 'approved' && (
                  <Link
                    href={`/properties/${property.id}`}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm transition"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    {c.viewBtn}
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Recent enquiries */}
        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100">
            <h2 className="text-base font-semibold text-gray-900">{c.recent.title}</h2>
          </div>
          {recent.length === 0 ? (
            <div className="px-6 py-10 text-center">
              <MessageSquare className="w-9 h-9 text-gray-300 mx-auto mb-3" />
              <p className="text-sm text-gray-500 max-w-md mx-auto">{c.recent.empty}</p>
            </div>
          ) : (
            recent.map((e, idx) => (
              <div key={e.id} className={`px-6 py-4 ${idx !== recent.length - 1 ? 'border-b border-gray-100' : ''}`}>
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div className="min-w-0">
                    <p className="font-medium text-gray-900">{e.buyer_name}</p>
                    {e.property_title && (
                      <p className="text-xs text-gray-500 mt-0.5">{c.recent.about}: {e.property_title}</p>
                    )}
                  </div>
                  <span className="text-xs text-gray-400 flex-shrink-0">
                    {new Date(e.created_at).toLocaleDateString(lang === 'es' ? 'es-MX' : 'en-US', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </span>
                </div>
                <p className="text-sm text-gray-600 mt-2 whitespace-pre-wrap line-clamp-3">{e.buyer_message || <span className="text-gray-400">{c.recent.noMsg}</span>}</p>
                <div className="flex items-center gap-2 mt-3 flex-wrap">
                  <a
                    href={`mailto:${e.buyer_email}?subject=${encodeURIComponent(`Re: ${e.property_title ?? ''}`)}`}
                    className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm transition"
                  >
                    {c.recent.reply}
                  </a>
                  {e.buyer_phone && (
                    <a href={`tel:${e.buyer_phone}`} className="px-3 py-1.5 border border-gray-200 rounded-lg text-sm hover:bg-gray-50 transition">
                      {c.recent.call}: {e.buyer_phone}
                    </a>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Stripe upgrade banner — commented out until monetisation is enabled
        <div
          className="relative overflow-hidden rounded-2xl"
          style={{ height: '200px', background: 'linear-gradient(135deg, #1B2B4B 0%, #243a63 60%, #2a4a7a 100%)' }}
        >
        </div>
        */}

      </main>
    </div>
  );
}
