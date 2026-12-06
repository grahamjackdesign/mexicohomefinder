import { supabaseServer } from '@/lib/supabase';

export default async function sitemap() {
  const baseUrl = 'https://mexicohomefinder.com';

  // Fetch all active properties
  const { data: properties } = await supabaseServer
    .from('properties')
    .select('id, updated_at')
    .eq('status', 'active');

  // Developments and developers (active only; RLS also enforces this)
  const [{ data: developments }, { data: developers }] = await Promise.all([
    supabaseServer.from('developments').select('slug, updated_at').eq('is_active', true),
    supabaseServer.from('developers').select('slug, updated_at').eq('is_active', true),
  ]);

  // Static pages
  const staticPages = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/properties`,
      lastModified: new Date(),
      changeFrequency: 'hourly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/developments`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/developers`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/blog`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/agencias`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/privacy`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.3,
    },
    {
      url: `${baseUrl}/terms`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.3,
    },
  ];

  // Property pages
  const propertyPages =
    properties?.map((property) => ({
      url: `${baseUrl}/properties/${property.id}`,
      lastModified: property.updated_at ? new Date(property.updated_at) : new Date(),
      changeFrequency: 'weekly',
      priority: 0.6,
    })) || [];

  const developmentPages =
    developments?.map((d) => ({
      url: `${baseUrl}/developments/${d.slug}`,
      lastModified: d.updated_at ? new Date(d.updated_at) : new Date(),
      changeFrequency: 'weekly',
      priority: 0.8,
    })) || [];

  const developerPages =
    developers?.map((d) => ({
      url: `${baseUrl}/developers/${d.slug}`,
      lastModified: d.updated_at ? new Date(d.updated_at) : new Date(),
      changeFrequency: 'weekly',
      priority: 0.7,
    })) || [];

  return [...staticPages, ...developmentPages, ...developerPages, ...propertyPages];
}
