'use client';

import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Lock, Eye, EyeOff, AlertCircle, Home } from 'lucide-react';
import { supabase } from '@/lib/supabase';

const content = {
  en: {
    title: 'Welcome to Mexico Home Finder',
    welcome: (n: string) => (n ? `Welcome, ${n}` : 'Welcome'),
    subtitle: 'Choose a password to open your dashboard.',
    password: 'Password',
    confirm: 'Confirm password',
    button: 'Continue to my dashboard',
    min: 'Password must be at least 8 characters',
    mismatch: 'Passwords do not match',
    generic: 'Something went wrong. Please try again.',
    expired: 'This link has expired or has already been used.',
    requestNew: 'Request a new link',
    loading: 'Verifying your link...',
  },
  es: {
    title: 'Bienvenido a Mexico Home Finder',
    welcome: (n: string) => (n ? `Bienvenido, ${n}` : 'Bienvenido'),
    subtitle: 'Elige una contraseña para abrir tu panel.',
    password: 'Contraseña',
    confirm: 'Confirmar contraseña',
    button: 'Ir a mi panel',
    min: 'La contraseña debe tener al menos 8 caracteres',
    mismatch: 'Las contraseñas no coinciden',
    generic: 'Algo salió mal. Inténtalo de nuevo.',
    expired: 'Este enlace ha expirado o ya fue utilizado.',
    requestNew: 'Solicitar un nuevo enlace',
    loading: 'Verificando tu enlace...',
  },
};

function Welcome() {
  const router = useRouter();
  const params = useSearchParams();
  const lang: 'en' | 'es' = params.get('lang') === 'es' ? 'es' : 'en';
  const t = content[lang];

  const [state, setState] = useState<'loading' | 'ready' | 'expired'>('loading');
  const [name, setName] = useState('');
  const [pw, setPw] = useState('');
  const [pw2, setPw2] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const run = async () => {
      const tokenHash = params.get('token_hash');
      let ok = false;
      if (tokenHash) {
        const { data, error: e } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type: 'recovery' });
        ok = !e && !!data.session;
        // Remove the one-time token from the address bar
        window.history.replaceState({}, '', `/list-property/welcome?lang=${lang}`);
      }
      if (!ok) {
        const { data: { session } } = await supabase.auth.getSession();
        ok = !!session;
      }
      if (!ok) return setState('expired');

      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        const { data: agent } = await supabase
          .from('agent_users')
          .select('name, company_name')
          .eq('user_id', session.user.id)
          .maybeSingle();
        setName(agent?.company_name || agent?.name || '');
      }
      setState('ready');
    };
    run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (pw.length < 8) return setError(t.min);
    if (pw !== pw2) return setError(t.mismatch);
    setBusy(true);
    const { error: e2 } = await supabase.auth.updateUser({ password: pw });
    if (e2) {
      setError(e2.message || t.generic);
      setBusy(false);
      return;
    }
    router.push('/list-property/dashboard');
  };

  const field =
    'w-full pl-10 pr-12 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-secondary/20 focus:border-secondary transition-colors';

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ backgroundColor: 'var(--brand-accent)' }}>
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden">
        <div className="px-6 py-5" style={{ backgroundColor: '#1B2B4B' }}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center">
              <Home className="w-5 h-5" style={{ color: 'var(--brand-accent)' }} />
            </div>
            <h1 className="text-lg font-bold text-white">{t.title}</h1>
          </div>
        </div>

        <div className="p-6">
          {state === 'loading' && (
            <div className="py-10 flex flex-col items-center gap-4">
              <div className="w-8 h-8 border-2 border-gray-300 border-t-gray-700 rounded-full animate-spin" />
              <p className="text-gray-500 text-sm">{t.loading}</p>
            </div>
          )}

          {state === 'expired' && (
            <div className="text-center py-4">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <AlertCircle className="w-8 h-8 text-red-600" />
              </div>
              <p className="text-gray-600 mb-6">{t.expired}</p>
              <Link
                href="/list-property/forgot-password"
                className="inline-block px-6 py-2.5 text-white font-semibold rounded-xl"
                style={{ backgroundColor: 'var(--brand-accent)' }}
              >
                {t.requestNew}
              </Link>
            </div>
          )}

          {state === 'ready' && (
            <form onSubmit={submit} className="space-y-4">
              <div>
                <h2 className="text-xl font-bold" style={{ color: '#1B2B4B' }}>{t.welcome(name)}</h2>
                <p className="text-gray-600 text-sm mt-1">{t.subtitle}</p>
              </div>
              {error && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg flex items-center gap-2" role="alert">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  {error}
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.password}</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input type={show ? 'text' : 'password'} value={pw} onChange={(e) => { setPw(e.target.value); setError(''); }} required minLength={8} autoComplete="new-password" className={field} />
                  <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600" aria-label="Show password">
                    {show ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.confirm}</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input type={show ? 'text' : 'password'} value={pw2} onChange={(e) => { setPw2(e.target.value); setError(''); }} required minLength={8} autoComplete="new-password" className={field} />
                </div>
              </div>
              <button
                type="submit"
                disabled={busy}
                className="w-full py-3 text-white font-semibold rounded-xl flex items-center justify-center gap-2 disabled:opacity-50"
                style={{ backgroundColor: 'var(--brand-accent)' }}
              >
                {busy ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : t.button}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default function WelcomePage() {
  return (
    <Suspense fallback={null}>
      <Welcome />
    </Suspense>
  );
}
