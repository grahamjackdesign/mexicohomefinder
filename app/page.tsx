// MexicoHomeFinder Homepage - US Buyer Focused Design
// New Color Scheme: Cream background, Terracotta & Blue accents, Dark blue text

import { excludeClosed } from '@/lib/listing-status';
import Link from 'next/link';
import Image from 'next/image';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import WhatsAppButton from '@/components/WhatsAppButton';
import HeroSlideshow from '@/components/HeroSlideshow';
import PropertyCard from '@/components/PropertyCard';
import ContactForm from '@/components/ContactForm';
import { supabaseServer } from '@/lib/supabase';
import { client, urlFor } from '@/lib/sanity';
import { MapPin, Shield, Users, TrendingUp, Star, Home, ArrowRight, Clock } from 'lucide-react';

export const revalidate = 60;

// Color Palette
// Cream: var(--brand-bg)
// Terracotta: var(--brand-accent)
// Blue: var(--brand-ink)
// Light Blue: var(--brand-wash)

const FEATURED_LOCATIONS = [
  {
    name: 'San Miguel de Allende',
    state: 'Guanajuato',
    image: '/images/locations/san-miguel-cover.jpg',
    description: 'Colonial charm & art scene',
  },
  {
    name: 'Puerto Vallarta',
    state: 'Jalisco',
    image: '/images/locations/puerto-vallarta-cover.jpg',
    description: 'Pacific coast paradise',
  },
  {
    name: 'Playa del Carmen',
    state: 'Quintana Roo',
    image: '/images/locations/playa-del-carmen-cover.jpg',
    description: 'Caribbean beaches & lifestyle',
  },
  {
    name: 'Mérida',
    state: 'Yucatán',
    image: '/images/locations/merida-cover.jpg',
    description: 'Affordable & safe',
  },
];

const WHY_CHOOSE_US = [
  {
    icon: Shield,
    title: 'Verified Agents',
    description: 'Every agent is personally vetted and licensed',
  },
  {
    icon: Users,
    title: 'US Buyer Expertise',
    description: 'Agents who understand American clients',
  },
  {
    icon: TrendingUp,
    title: 'Market Insights',
    description: 'Real-time data and investment analysis',
  },
  {
    icon: Star,
    title: 'Concierge Service',
    description: 'End-to-end support from search to closing',
  },
];

// Sanity query for latest 4 blog posts
const latestPostsQuery = `*[_type == "post"] | order(publishedAt desc)[0...4] {
  _id,
  title,
  slug,
  excerpt,
  mainImage,
  publishedAt,
  categories[]->{
    title
  }
}`;

export default async function HomePage() {
  // Fetch featured properties (only approved for MHF)
  const { data: featuredProperties } = await excludeClosed(
    supabaseServer
      .from('properties')
      .select('*')
      .eq('status', 'active')
      .eq('featured', true)
      .eq('show_on_mhf', true)
  ).limit(6);

  // Live listing count for the stats bar: same filters the public listing pages apply
  const { count: liveCount } = await excludeClosed(
    supabaseServer
      .from('properties')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'active')
      .eq('show_on_mhf', true)
  );
  const liveListings = liveCount ? liveCount.toLocaleString('en-US') : '300+';

  // Use English translations where available
  const featuredPropertiesEn = (featuredProperties || []).map((p: any) => ({
    ...p,
    title: p.title_en || p.title,
    description: p.description_en || p.description,
  }));

  // Fetch latest 4 blog posts from Sanity
  const latestPosts = await client.fetch(latestPostsQuery);

  return (
    <>
      <Header />

      {/* Hero Section - Slideshow with Ken Burns Effect */}
      <HeroSlideshow />

      {/* Featured Properties */}
      {featuredPropertiesEn && featuredPropertiesEn.length > 0 && (
        <section className="py-20 px-4 sm:px-6 lg:px-8 bg-[var(--brand-surface)] mx-3 sm:mx-4 mt-3 sm:mt-4 rounded-[var(--radius-panel)]">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl sm:text-5xl font-light mb-4" style={{ color: 'var(--brand-ink)' }}>
                Featured Properties
              </h2>
              <p className="text-lg" style={{ color: 'var(--brand-ink)', opacity: 0.7 }}>
                Handpicked homes from our most trusted agents
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredPropertiesEn.map((property) => (
                <PropertyCard key={property.id} property={property} />
              ))}
            </div>

            <div className="text-center mt-10">
              <Link
                href="/properties"
                className="inline-flex items-center gap-2 px-8 py-4 rounded-full font-normal text-white transition-all hover:shadow-lg"
                style={{ backgroundColor: 'var(--brand-accent)' }}
              >
                View All Properties
                <ArrowRight className="w-5 h-5" />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Popular Locations */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-[var(--brand-wash)] mx-3 sm:mx-4 mt-3 sm:mt-4 rounded-[var(--radius-panel)]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-5xl font-light mb-4" style={{ color: 'var(--brand-ink)' }}>
              Explore Mexico's Top Destinations
            </h2>
            <p className="text-lg max-w-2xl mx-auto" style={{ color: 'var(--brand-ink)', opacity: 0.7 }}>
              From charming colonial towns to pristine beaches—discover where Americans are making Mexico home
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {FEATURED_LOCATIONS.map((location, index) => (
              <Link
                key={location.name}
                href={`/properties?state=${encodeURIComponent(location.state)}&municipality=${encodeURIComponent(location.name)}`}
                className="group relative rounded-[var(--radius-card)] overflow-hidden aspect-[3/4] transition-all"
              >
                <Image
                  src={location.image}
                  alt={location.name}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-6">
                  <h3 className="text-2xl font-light text-white mb-2">
                    {location.name}
                  </h3>
                  <p className="text-sm text-gray-200 mb-4">
                    {location.description}
                  </p>
                  <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-normal text-white"
                       style={{ backgroundColor: 'var(--brand-accent)' }}>
                    Explore <ArrowRight className="w-4 h-4" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Buying Guide / Blog Section */}
      <section id="buying-guide" className="py-20 px-4 sm:px-6 lg:px-8 bg-[var(--brand-surface)] mx-3 sm:mx-4 mt-3 sm:mt-4 rounded-[var(--radius-panel)]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-5xl font-light mb-4" style={{ color: 'var(--brand-ink)' }}>
              Buying Guide
            </h2>
            <p className="text-lg max-w-2xl mx-auto" style={{ color: 'var(--brand-ink)', opacity: 0.7 }}>
              Expert advice and insights to help you navigate buying property in Mexico
            </p>
          </div>

          {latestPosts && latestPosts.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {latestPosts.map((post: any) => (
                <Link
                  key={post._id}
                  href={`/blog/${post.slug.current}`}
                  className="group bg-[var(--brand-bg)] rounded-[var(--radius-card)] overflow-hidden transition-all hover:-translate-y-1"
                >
                  {post.mainImage && (
                    <div className="relative aspect-[16/10]">
                      <Image
                        src={urlFor(post.mainImage).width(600).height(375).url()}
                        alt={post.mainImage.alt || post.title}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                  )}
                  <div className="p-5">
                    <div className="flex items-center gap-3 mb-3">
                      {post.categories && post.categories[0] && (
                        <span className="px-3 py-1 text-xs font-normal uppercase tracking-[0.15em] rounded-full"
                              style={{ backgroundColor: 'var(--brand-wash)', color: 'var(--brand-ink)' }}>
                          {post.categories[0].title}
                        </span>
                      )}
                      <span className="text-xs flex items-center gap-1" style={{ color: 'var(--brand-ink)', opacity: 0.5 }}>
                        <Clock className="w-3 h-3" />
                        {new Date(post.publishedAt).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                        })}
                      </span>
                    </div>
                    <h3 className="text-lg font-normal mb-2 line-clamp-2 group-hover:transition-colors"
                        style={{ color: 'var(--brand-ink)' }}>
                      {post.title}
                    </h3>
                    {post.excerpt && (
                      <p className="text-sm line-clamp-2 mb-3" style={{ color: 'var(--brand-ink)', opacity: 0.6 }}>
                        {post.excerpt}
                      </p>
                    )}
                    <span className="text-sm font-semibold flex items-center gap-1" style={{ color: 'var(--brand-accent)' }}>
                      Read More
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-center py-8" style={{ color: 'var(--brand-ink)', opacity: 0.5 }}>
              Blog posts coming soon!
            </p>
          )}

          <div className="text-center mt-10">
            <Link
              href="/blog"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-full font-normal transition-all hover:shadow-lg"
              style={{ backgroundColor: 'var(--brand-wash)', color: 'var(--brand-ink)' }}
            >
              View All Articles
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-[var(--brand-wash)] mx-3 sm:mx-4 mt-3 sm:mt-4 rounded-[var(--radius-panel)]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-5xl font-light mb-4" style={{ color: 'var(--brand-ink)' }}>
              Why Clients Trust Us
            </h2>
            <p className="text-lg max-w-2xl mx-auto" style={{ color: 'var(--brand-ink)', opacity: 0.7 }}>
              We understand the unique challenges of buying property in Mexico as a foreigner
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {WHY_CHOOSE_US.map((item, index) => (
              <div key={index} className="text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full mb-4"
                     style={{ backgroundColor: 'var(--brand-wash)' }}>
                  <item.icon className="w-8 h-8" style={{ color: 'var(--brand-accent)' }} />
                </div>
                <h3 className="text-lg font-normal mb-2" style={{ color: 'var(--brand-ink)' }}>
                  {item.title}
                </h3>
                <p className="text-sm" style={{ color: 'var(--brand-ink)', opacity: 0.7 }}>
                  {item.description}
                </p>
              </div>
            ))}
          </div>

          {/* Stats Bar */}
          <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-8 p-8 rounded-[var(--radius-card)]"
               style={{ backgroundColor: '#fff' }}>
            <div className="text-center">
              <div className="text-4xl sm:text-5xl font-light mb-2" style={{ color: 'var(--brand-accent)' }}>
                {liveListings}
              </div>
              <div className="text-sm font-semibold" style={{ color: 'var(--brand-ink)', opacity: 0.7 }}>
                Curated Listings
              </div>
            </div>
            <div className="text-center">
              <div className="text-4xl sm:text-5xl font-light mb-2" style={{ color: 'var(--brand-accent)' }}>
                100+
              </div>
              <div className="text-sm font-semibold" style={{ color: 'var(--brand-ink)', opacity: 0.7 }}>
                Verified Agents
              </div>
            </div>
            <div className="text-center">
              <div className="text-4xl sm:text-5xl font-light mb-2" style={{ color: 'var(--brand-accent)' }}>
                12+
              </div>
              <div className="text-sm font-semibold" style={{ color: 'var(--brand-ink)', opacity: 0.7 }}>
                Prime Regions
              </div>
            </div>
            <div className="text-center">
              <div className="text-4xl sm:text-5xl font-light mb-2" style={{ color: 'var(--brand-accent)' }}>
                95%
              </div>
              <div className="text-sm font-semibold" style={{ color: 'var(--brand-ink)', opacity: 0.7 }}>
                Client Satisfaction
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 px-4 sm:px-6 lg:px-8" style={{ backgroundColor: 'var(--brand-ink)' }}>
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
              Your Journey to Mexican Property Ownership
            </h2>
            <p className="text-lg text-white/80 max-w-2xl mx-auto">
              We guide you through every step of the process
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                step: '01',
                title: 'Search & Connect',
                description: 'Browse curated listings and connect with verified agents who understand American clients'
              },
              {
                step: '02',
                title: 'Visit & Verify',
                description: 'Tour properties with local experts and get transparent insights on neighborhoods and pricing'
              },
              {
                step: '03',
                title: 'Close with Confidence',
                description: 'Navigate legal requirements, financing, and closing with dedicated support every step'
              }
            ].map((item, index) => (
              <div key={index} className="relative">
                {/* Connector Line */}
                {index < 2 && (
                  <div className="hidden md:block absolute top-12 left-full w-full h-0.5 bg-white/20"
                       style={{ transform: 'translateX(-50%)' }} />
                )}
                
                <div className="relative bg-white/10 backdrop-blur-sm rounded-2xl p-8 border border-white/20">
                  <div className="text-5xl font-bold mb-4" style={{ color: 'var(--brand-accent)', opacity: 0.5 }}>
                    {item.step}
                  </div>
                  <h3 className="text-xl font-bold text-white mb-3">
                    {item.title}
                  </h3>
                  <p className="text-white/70">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Form */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-[var(--brand-surface)] mx-3 sm:mx-4 mt-3 sm:mt-4 mb-3 sm:mb-4 rounded-[var(--radius-panel)]" id="contact-form">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-5xl font-light mb-4" style={{ color: 'var(--brand-ink)' }}>
              Ready to Get Started?
            </h2>
            <p className="text-lg" style={{ color: 'var(--brand-ink)', opacity: 0.7 }}>
              Our team is here to answer your questions and guide you through the process
            </p>
          </div>
          <ContactForm />
        </div>
      </section>

      {/* Agent CTA */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-[var(--brand-wash)] mx-3 sm:mx-4 mt-3 sm:mt-4 rounded-[var(--radius-panel)]">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-6"
               style={{ backgroundColor: 'var(--brand-wash)' }}>
            <Users className="w-8 h-8" style={{ color: 'var(--brand-accent)' }} />
          </div>
          <h2 className="text-3xl sm:text-5xl font-light mb-4" style={{ color: 'var(--brand-ink)' }}>
            Are You a Real Estate Agent?
          </h2>
          <p className="text-lg mb-8 max-w-2xl mx-auto" style={{ color: 'var(--brand-ink)', opacity: 0.7 }}>
            Join MexicoHomeFinder and connect with serious American & Canadian Homeseekers. 
            Get your listings in front of qualified international clients with real budgets.
          </p>
          <Link
            href="/agencias"
            className="inline-flex items-center gap-2 px-8 py-4 rounded-full font-normal text-white transition-all hover:shadow-lg"
            style={{ backgroundColor: 'var(--brand-ink)' }}
          >
            List Your Properties Free
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      <Footer />
      <WhatsAppButton />
    </>
  );
}
