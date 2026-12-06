import { createBrowserClient } from '@supabase/ssr';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

// Browser client for client components
export const supabase = createBrowserClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    flowType: 'pkce',
    storage: {
      getItem: (key) => {
        if (typeof document === 'undefined') return null;
        const cookies = document.cookie.split('; ');
        const cookie = cookies.find((c) => c.startsWith(`${key}=`));
        return cookie ? decodeURIComponent(cookie.split('=')[1]) : null;
      },
      setItem: (key, value) => {
        if (typeof document === 'undefined') return;
        document.cookie = `${key}=${encodeURIComponent(value)}; path=/; max-age=3600; SameSite=Lax`;
      },
      removeItem: (key) => {
        if (typeof document === 'undefined') return;
        document.cookie = `${key}=; path=/; max-age=0`;
      },
    },
  },
});

// Server client for API routes and server components
export const supabaseServer = createClient(supabaseUrl, supabaseAnonKey);

// Admin client for mutations (server-side only)
export const supabaseAdmin = supabaseServiceKey
  ? createClient(supabaseUrl, supabaseServiceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    })
  : null;

// Types matching BrokerLink schema
export type Property = {
  id: string;
  client_id: string;
  property_ref?: string;
  mhf_ref?: string;
  development_id?: string | null;
  construction_stage?: 'pre_sale' | 'under_construction' | 'ready' | null;
  delivery_date?: string | null;
  title: string;
  title_en?: string | null;
  description?: string;
  price: number;
  listing_type: 'sale' | 'rent';
  property_category: string;
  bedrooms?: number;
  bathrooms?: number;
  sqft?: number;
  lot_size?: number;
  address?: string;
  neighborhood?: string;
  latitude?: number;
  longitude?: number;
  status: string;
  listing_status?: string | null;
  featured: boolean;
  images: string[];
  parking?: string;
  security?: string;
  has_pool?: boolean;
  has_ac?: boolean;
  country?: string;
  state?: string;
  municipality?: string;
  total_rooms?: number;
  pets_allowed?: boolean;
  currency?: string;
  year_construction?: number;
  google_maps_link?: string;
  video_url?: string;
  // Listing agent / broker contact
  contact_name?: string;
  contact_phone?: string;
  contact_email?: string;
  contact_whatsapp?: boolean;
  // Amenities
  has_spa?: boolean;
  has_padel_court?: boolean;
  has_jacuzzi?: boolean;
  has_reception?: boolean;
  has_24_7_security?: boolean;
  has_gym?: boolean;
  has_sauna?: boolean;
  has_event_room?: boolean;
  has_restaurant?: boolean;
  has_pet_area?: boolean;
  has_playground?: boolean;
  has_soccer_field?: boolean;
  has_covered_parking?: boolean;
  has_bbq_area?: boolean;
  has_laundry?: boolean;
  has_storage?: boolean;
  has_elevator?: boolean;
  created_at: string;
  updated_at: string;
};

export type Lead = {
  id?: string;
  property_id: string;
  name: string;
  email: string;
  phone?: string;
  message?: string;
  status: 'new' | 'contacted' | 'purchased';
  source: 'mexicohomefinder';
  created_at?: string;
};
