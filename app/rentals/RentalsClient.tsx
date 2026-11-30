'use client';

import { useState, useCallback, useMemo } from 'react';
import PriceDisclaimer from '@/components/PriceDisclaimer';
import Link from 'next/link';
import { Property } from '@/lib/supabase';
import PropertyCard from '@/components/PropertyCard';
import PropertyMap from '@/components/PropertyMap';
import {
  SlidersHorizontal,
  MapIcon,
  List,
  ChevronLeft,
  ChevronRight,
  Waves,
  Wind,
  PawPrint,
  Car,
  Sofa,
  Zap,
} from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';

type SearchParams = {
  state?: string;
  municipality?: string;
  type?: string;
  minPrice?: string;
  maxPrice?: string;
  beds?: string;
  baths?: string;
  featured?: string;
  page?: string;
  displayCurrency?: string;
  pool?: string;
  parking?: string;
  ac?: string;
  pets?: string;
  furnished?: string;
  servicesIncluded?: string;
  contractLength?: string;
  sort?: string;
};

type Props = {
  initialProperties: Property[];
  total: number;
  searchParams: SearchParams;
  availableStates: string[];
  availableMunicipalities: { state: string; municipality: string }[];
  allMapProperties?: Property[];
};

const PROPERTY_TYPES = [
  { value: '', label: 'All Types' },
  { value: 'house', label: 'House' },
  { value: 'condo', label: 'Condo' },
  { value: 'apartment', label: 'Apartment' },
  { value: 'townhouse', label: 'Townhouse' },
  { value: 'villa', label: 'Villa' },
];

const CONTRACT_LENGTHS = [
  { value: '', label: 'Any Contract' },
  { value: '1 year', label: '1 Year' },
  { value: '6 months', label: '6 Months' },
  { value: 'flexible', label: 'Flexible' },
];

// Price ranges for USD - Rent
const PRICE_RANGES_USD = [
  { value: '', label: 'Any Price' },
  { value: '0-1000', label: 'Under $1,000/mo' },
  { value: '1000-2000', label: '$1,000 – $2,000' },
  { value: '2000-3000', label: '$2,000 – $3,000' },
  { value: '3000-5000', label: '$3,000 – $5,000' },
  { value: '5000-', label: '$5,000+' },
];

// Price ranges for MXN - Rent
const PRICE_RANGES_MXN = [
  { value: '', label: 'Any Price' },
  { value: '0-10000', label: 'Under $10,000/mo' },
  { value: '10000-20000', label: '$10,000 – $20,000' },
  { value: '20000-35000', label: '$20,000 – $35,000' },
  { value: '35000-60000', label: '$35,000 – $60,000' },
  { value: '60000-', label: '$60,000+' },
];

const BEDS_OPTIONS = [
  { value: '', label: 'Beds' },
  { value: '1', label: '1+ Beds' },
  { value: '2', label: '2+ Beds' },
  { value: '3', label: '3+ Beds' },
  { value: '4', label: '4+ Beds' },
  { value: '5', label: '5+ Beds' },
];

const BATHS_OPTIONS = [
  { value: '', label: 'Baths' },
  { value: '1', label: '1+ Baths' },
  { value: '2', label: '2+ Baths' },
  { value: '3', label: '3+ Baths' },
  { value: '4', label: '4+ Baths' },
];

export default function RentalsClient({
  initialProperties,
  total,
  searchParams,
  availableStates,
  availableMunicipalities,
  allMapProperties,
}: Props) {
  const router = useRouter();
  const urlSearchParams = useSearchParams();

  const properties = initialProperties;
  const [hoveredProperty, setHoveredProperty] = useState<Property | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState<'split' | 'list' | 'map'>('split');

  // Currency display preference (default USD)
  const [displayCurrency, setDisplayCurrency] = useState<'USD' | 'MXN'>(
    (searchParams.displayCurrency as 'USD' | 'MXN') || 'USD'
  );

  // Filter state
  const [selectedState, setSelectedState] = useState(searchParams.state || '');
  const [selectedMunicipality, setSelectedMunicipality] = useState(searchParams.municipality || '');
  const [propertyType, setPropertyType] = useState(searchParams.type || '');
  const [priceRange, setPriceRange] = useState(() => {
    if (searchParams.minPrice && searchParams.maxPrice) {
      return `${searchParams.minPrice}-${searchParams.maxPrice}`;
    }
    if (searchParams.minPrice) {
      return `${searchParams.minPrice}-`;
    }
    return '';
  });
  const [beds, setBeds] = useState(searchParams.beds || '');
  const [baths, setBaths] = useState(searchParams.baths || '');

  // Amenity filters
  const [hasPool, setHasPool] = useState(searchParams.pool === 'true');
  const [hasParking, setHasParking] = useState(searchParams.parking === 'true');
  const [hasAC, setHasAC] = useState(searchParams.ac === 'true');
  const [petsAllowed, setPetsAllowed] = useState(searchParams.pets === 'true');

  // Rental-specific filters
  const [isFurnished, setIsFurnished] = useState(searchParams.furnished === 'true');
  const [servicesIncluded, setServicesIncluded] = useState(searchParams.servicesIncluded === 'true');
  const [contractLength, setContractLength] = useState(searchParams.contractLength || '');

  // Sort state
  const [sortBy, setSortBy] = useState(searchParams.sort || 'featured');

  const currentPage = parseInt(searchParams.page || '1');
  const totalPages = Math.ceil(total / 20);

  // Price ranges based on currency
  const priceRanges = displayCurrency === 'MXN' ? PRICE_RANGES_MXN : PRICE_RANGES_USD;

  // Properties with coordinates for map
  const propertiesWithCoords = useMemo(() => {
    let mapProps = allMapProperties || properties;

    // Always filter to rentals only
    mapProps = mapProps.filter((p: any) => p.listing_type === 'rent');

    if (searchParams.type) {
      mapProps = mapProps.filter((p: any) => p.property_category === searchParams.type);
    }
    if (searchParams.state) {
      mapProps = mapProps.filter((p: any) => p.state === searchParams.state);
    }
    if (searchParams.municipality) {
      mapProps = mapProps.filter((p: any) => p.municipality === searchParams.municipality);
    }
    if (searchParams.beds) {
      const minBeds = parseInt(searchParams.beds);
      mapProps = mapProps.filter((p: any) => p.bedrooms >= minBeds);
    }
    if (searchParams.baths) {
      const minBaths = parseInt(searchParams.baths);
      mapProps = mapProps.filter((p: any) => p.bathrooms >= minBaths);
    }
    if (searchParams.minPrice || searchParams.maxPrice) {
      const priceField = searchParams.displayCurrency === 'MXN' ? 'price_mxn' : 'price_usd';
      if (searchParams.minPrice) {
        const min = parseInt(searchParams.minPrice);
        mapProps = mapProps.filter((p: any) => (p[priceField] || 0) >= min);
      }
      if (searchParams.maxPrice) {
        const max = parseInt(searchParams.maxPrice);
        mapProps = mapProps.filter((p: any) => (p[priceField] || 0) <= max);
      }
    }
    if (searchParams.pool === 'true') {
      mapProps = mapProps.filter((p: any) => p.has_pool === true);
    }
    if (searchParams.parking === 'true') {
      mapProps = mapProps.filter((p: any) => p.parking != null && String(p.parking).trim() !== '' && String(p.parking) !== '0');
    }
    if (searchParams.ac === 'true') {
      mapProps = mapProps.filter((p: any) => p.has_ac === true);
    }
    if (searchParams.pets === 'true') {
      mapProps = mapProps.filter((p: any) => p.pets_allowed === true);
    }
    if (searchParams.furnished === 'true') {
      mapProps = mapProps.filter((p: any) => p.is_furnished === true);
    }
    if (searchParams.servicesIncluded === 'true') {
      mapProps = mapProps.filter((p: any) => p.services_included === true);
    }
    if (searchParams.contractLength) {
      mapProps = mapProps.filter((p: any) => p.length_of_contract === searchParams.contractLength);
    }
    if (searchParams.featured === 'true') {
      mapProps = mapProps.filter((p: any) => p.featured === true);
    }

    return mapProps.filter((p) => p.latitude && p.longitude);
  }, [allMapProperties, properties, searchParams]);

  // Sort properties
  const sortedProperties = useMemo(() => {
    const sorted = [...properties];
    switch (sortBy) {
      case 'newest':
        return sorted.sort(
          (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
      case 'price-asc':
        return sorted.sort((a, b) => (a.price || 0) - (b.price || 0));
      case 'price-desc':
        return sorted.sort((a, b) => (b.price || 0) - (a.price || 0));
      case 'featured':
      default:
        return sorted.sort((a, b) => {
          if (a.featured === b.featured) {
            return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
          }
          return a.featured ? -1 : 1;
        });
    }
  }, [properties, sortBy]);

  // Get municipalities filtered by selected state
  const filteredMunicipalities = useMemo(() => {
    if (!selectedState) return availableMunicipalities;
    return availableMunicipalities.filter((m) => m.state === selectedState);
  }, [selectedState, availableMunicipalities]);

  // Build URL params helper
  const buildParams = useCallback(() => {
    const params = new URLSearchParams();
    if (selectedState) params.set('state', selectedState);
    if (selectedMunicipality) params.set('municipality', selectedMunicipality);
    if (propertyType) params.set('type', propertyType);
    params.set('displayCurrency', displayCurrency);
    if (beds) params.set('beds', beds);
    if (baths) params.set('baths', baths);
    if (hasPool) params.set('pool', 'true');
    if (hasParking) params.set('parking', 'true');
    if (hasAC) params.set('ac', 'true');
    if (petsAllowed) params.set('pets', 'true');
    if (isFurnished) params.set('furnished', 'true');
    if (servicesIncluded) params.set('servicesIncluded', 'true');
    if (contractLength) params.set('contractLength', contractLength);
    if (sortBy && sortBy !== 'featured') params.set('sort', sortBy);
    if (priceRange) {
      const [min, max] = priceRange.split('-');
      if (min) params.set('minPrice', min);
      if (max) params.set('maxPrice', max);
    }
    return params;
  }, [
    selectedState,
    selectedMunicipality,
    propertyType,
    displayCurrency,
    beds,
    baths,
    hasPool,
    hasParking,
    hasAC,
    petsAllowed,
    isFurnished,
    servicesIncluded,
    contractLength,
    sortBy,
    priceRange,
  ]);

  // Helper to build params with overrides
  const buildParamsWithOverrides = useCallback(
    (overrides: Record<string, string | null>) => {
      const params = new URLSearchParams();

      const state = overrides.state !== undefined ? overrides.state : selectedState;
      const municipality =
        overrides.municipality !== undefined ? overrides.municipality : selectedMunicipality;
      const propType = overrides.type !== undefined ? overrides.type : propertyType;
      const currency =
        overrides.displayCurrency !== undefined ? overrides.displayCurrency : displayCurrency;
      const bedsVal = overrides.beds !== undefined ? overrides.beds : beds;
      const bathsVal = overrides.baths !== undefined ? overrides.baths : baths;
      const minPrice =
        overrides.minPrice !== undefined
          ? overrides.minPrice
          : priceRange
          ? priceRange.split('-')[0]
          : null;
      const maxPrice =
        overrides.maxPrice !== undefined
          ? overrides.maxPrice
          : priceRange
          ? priceRange.split('-')[1]
          : null;
      const contractVal =
        overrides.contractLength !== undefined ? overrides.contractLength : contractLength;

      if (state) params.set('state', state);
      if (municipality) params.set('municipality', municipality);
      if (propType) params.set('type', propType);
      if (currency) params.set('displayCurrency', currency);
      if (bedsVal) params.set('beds', bedsVal);
      if (bathsVal) params.set('baths', bathsVal);
      if (minPrice) params.set('minPrice', minPrice);
      if (maxPrice) params.set('maxPrice', maxPrice);
      if (hasPool) params.set('pool', 'true');
      if (hasParking) params.set('parking', 'true');
      if (hasAC) params.set('ac', 'true');
      if (petsAllowed) params.set('pets', 'true');
      if (isFurnished) params.set('furnished', 'true');
      if (servicesIncluded) params.set('servicesIncluded', 'true');
      if (contractVal) params.set('contractLength', contractVal);

      return params;
    },
    [
      selectedState,
      selectedMunicipality,
      propertyType,
      displayCurrency,
      beds,
      baths,
      priceRange,
      hasPool,
      hasParking,
      hasAC,
      petsAllowed,
      isFurnished,
      servicesIncluded,
      contractLength,
    ]
  );

  const navigateWithRefresh = useCallback((params: URLSearchParams) => {
    window.location.href = `/rentals?${params.toString()}`;
  }, []);

  const applyFilters = useCallback(() => {
    const params = buildParams();
    navigateWithRefresh(params);
    setShowFilters(false);
  }, [buildParams, navigateWithRefresh]);

  const handleStateChange = useCallback(
    (newState: string) => {
      setSelectedState(newState);
      setSelectedMunicipality('');
      const params = buildParamsWithOverrides({ state: newState || null, municipality: null });
      navigateWithRefresh(params);
    },
    [buildParamsWithOverrides, navigateWithRefresh]
  );

  const handleMunicipalityChange = useCallback(
    (newMunicipality: string) => {
      setSelectedMunicipality(newMunicipality);
      const params = buildParamsWithOverrides({ municipality: newMunicipality || null });
      navigateWithRefresh(params);
    },
    [buildParamsWithOverrides, navigateWithRefresh]
  );

  const handlePriceChange = useCallback(
    (newPriceRange: string) => {
      setPriceRange(newPriceRange);
      let minPrice: string | null = null;
      let maxPrice: string | null = null;
      if (newPriceRange) {
        const [min, max] = newPriceRange.split('-');
        minPrice = min || null;
        maxPrice = max || null;
      }
      const params = buildParamsWithOverrides({ minPrice, maxPrice });
      navigateWithRefresh(params);
    },
    [buildParamsWithOverrides, navigateWithRefresh]
  );

  const handleCurrencyChange = useCallback((newCurrency: 'USD' | 'MXN') => {
    setDisplayCurrency(newCurrency);
    setPriceRange('');
  }, []);

  const handleBedsChange = useCallback(
    (newBeds: string) => {
      setBeds(newBeds);
      const params = buildParamsWithOverrides({ beds: newBeds || null });
      navigateWithRefresh(params);
    },
    [buildParamsWithOverrides, navigateWithRefresh]
  );

  const handleBathsChange = useCallback(
    (newBaths: string) => {
      setBaths(newBaths);
      const params = buildParamsWithOverrides({ baths: newBaths || null });
      navigateWithRefresh(params);
    },
    [buildParamsWithOverrides, navigateWithRefresh]
  );

  const handlePropertyTypeChange = useCallback(
    (newType: string) => {
      setPropertyType(newType);
      const params = buildParamsWithOverrides({ type: newType || null });
      navigateWithRefresh(params);
    },
    [buildParamsWithOverrides, navigateWithRefresh]
  );

  const handleContractLengthChange = useCallback(
    (newContract: string) => {
      setContractLength(newContract);
      const params = buildParamsWithOverrides({ contractLength: newContract || null });
      navigateWithRefresh(params);
    },
    [buildParamsWithOverrides, navigateWithRefresh]
  );

  const clearFilters = useCallback(() => {
    setSelectedState('');
    setSelectedMunicipality('');
    setPropertyType('');
    setPriceRange('');
    setBeds('');
    setBaths('');
    setHasPool(false);
    setHasParking(false);
    setHasAC(false);
    setPetsAllowed(false);
    setIsFurnished(false);
    setServicesIncluded(false);
    setContractLength('');
    window.location.href = `/rentals?displayCurrency=${displayCurrency}`;
  }, [displayCurrency]);

  const activeFilterCount = [
    selectedState,
    selectedMunicipality,
    propertyType,
    priceRange,
    beds,
    baths,
    hasPool,
    hasParking,
    hasAC,
    petsAllowed,
    isFurnished,
    servicesIncluded,
    contractLength,
  ].filter(Boolean).length;

  const hasActiveFilters = activeFilterCount > 0;

  const goToPage = (page: number) => {
    const params = new URLSearchParams(urlSearchParams.toString());
    params.set('page', page.toString());
    window.location.href = `/rentals?${params.toString()}`;
  };

  const selectCls =
    'h-11 w-full rounded-full border border-[var(--brand-line)] bg-[var(--brand-bg)] px-4 text-sm text-[var(--brand-ink)] outline-none focus:border-[var(--brand-ink)] disabled:opacity-50';
  const isRent = true;
  const verb = isRent ? 'for Rent' : 'for Sale';
  const title = selectedMunicipality
    ? `Homes ${verb} in ${selectedMunicipality}`
    : selectedState
    ? `Homes ${verb} in ${selectedState}`
    : `Homes ${verb} in Mexico`;
  const segBase = 'px-5 h-9 inline-flex items-center rounded-full text-sm transition-colors';
  const segOn = 'bg-[var(--brand-ink)] text-white';
  const segOff = 'text-[var(--brand-muted)] hover:text-[var(--brand-ink)]';
  const chip = (on: boolean) =>
    `inline-flex items-center gap-2 h-10 px-4 rounded-full border text-sm transition-colors ${
      on
        ? 'border-[var(--brand-ink)] bg-[var(--brand-ink)] text-white'
        : 'border-[var(--brand-line)] bg-[var(--brand-bg)] text-[var(--brand-ink)] hover:border-[var(--brand-ink)]'
    }`;

  return (
    <div className="flex flex-col gap-3 sm:gap-4 mx-3 sm:mx-4 mt-3 sm:mt-4">
      {/* Filters panel */}
      <section className="rounded-[var(--radius-panel)] bg-[var(--brand-surface)] p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Sale / Rent switch: makes it obvious which page you are on */}
          <div className="inline-flex rounded-full bg-[var(--brand-wash)] p-1" role="tablist" aria-label="Listing type">
            <Link
              href={`/properties?displayCurrency=${displayCurrency}`}
              role="tab"
              aria-selected={!isRent}
              className={`${segBase} ${!isRent ? segOn : segOff}`}
            >
              For Sale
            </Link>
            <Link
              href="/rentals"
              role="tab"
              aria-selected={isRent}
              className={`${segBase} ${isRent ? segOn : segOff}`}
            >
              For Rent
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              className="inline-flex rounded-full bg-[var(--brand-wash)] p-1"
              title="Currency conversions are updated daily"
            >
              {(['USD', 'MXN'] as const).map((cur) => (
                <button
                  key={cur}
                  onClick={() => handleCurrencyChange(cur)}
                  className={`px-4 h-9 rounded-full text-sm transition-colors ${
                    displayCurrency === cur ? segOn : segOff
                  }`}
                >
                  {cur}
                </button>
              ))}
            </div>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`inline-flex items-center gap-2 h-11 px-5 rounded-full border text-sm transition-colors ${
                showFilters || activeFilterCount > 0
                  ? 'border-[var(--brand-ink)] bg-[var(--brand-wash)]'
                  : 'border-[var(--brand-line)] hover:border-[var(--brand-ink)]'
              }`}
              aria-expanded={showFilters}
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>More</span>
              {activeFilterCount > 0 && (
                <span className="bg-[var(--brand-ink)] text-white text-xs px-2 py-0.5 rounded-full">
                  {activeFilterCount}
                </span>
              )}
            </button>
            {hasActiveFilters && (
              <button onClick={clearFilters} className="text-sm text-[var(--brand-muted)] underline px-2">
                Clear
              </button>
            )}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          <select aria-label="State" value={selectedState} onChange={(e) => handleStateChange(e.target.value)} className={selectCls}>
            <option value="">All States</option>
            {availableStates.map((state) => (
              <option key={state} value={state}>{state}</option>
            ))}
          </select>
          <select
            aria-label="Municipality"
            value={selectedMunicipality}
            onChange={(e) => handleMunicipalityChange(e.target.value)}
            className={selectCls}
            disabled={filteredMunicipalities.length === 0}
          >
            <option value="">All Municipalities</option>
            {filteredMunicipalities.map((m) => (
              <option key={`${m.state}-${m.municipality}`} value={m.municipality}>{m.municipality}</option>
            ))}
          </select>
          <select aria-label="Price" value={priceRange} onChange={(e) => handlePriceChange(e.target.value)} className={selectCls}>
            {priceRanges.map((range) => (
              <option key={range.value} value={range.value}>{range.label}</option>
            ))}
          </select>
          <select aria-label="Bedrooms" value={beds} onChange={(e) => handleBedsChange(e.target.value)} className={selectCls}>
            {BEDS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
          <select aria-label="Bathrooms" value={baths} onChange={(e) => handleBathsChange(e.target.value)} className={selectCls}>
            {BATHS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
          <select aria-label="Property type" value={propertyType} onChange={(e) => handlePropertyTypeChange(e.target.value)} className={selectCls}>
            {PROPERTY_TYPES.map((type) => (
              <option key={type.value} value={type.value}>{type.label}</option>
            ))}
          </select>
        </div>

        {showFilters && (
          <div className="mt-4 pt-4 border-t border-[var(--brand-line)] flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              <button type="button" aria-pressed={hasPool} onClick={() => setHasPool(!hasPool)} className={chip(hasPool)}>
                <Waves className="w-4 h-4" /> Pool
              </button>
              <button type="button" aria-pressed={hasParking} onClick={() => setHasParking(!hasParking)} className={chip(hasParking)}>
                <Car className="w-4 h-4" /> Parking
              </button>
              <button type="button" aria-pressed={hasAC} onClick={() => setHasAC(!hasAC)} className={chip(hasAC)}>
                <Wind className="w-4 h-4" /> A/C
              </button>
              <button type="button" aria-pressed={petsAllowed} onClick={() => setPetsAllowed(!petsAllowed)} className={chip(petsAllowed)}>
                <PawPrint className="w-4 h-4" /> Pets OK
              </button>
              <button type="button" aria-pressed={isFurnished} onClick={() => setIsFurnished(!isFurnished)} className={chip(isFurnished)}>
                <Sofa className="w-4 h-4" /> Furnished
              </button>
              <button type="button" aria-pressed={servicesIncluded} onClick={() => setServicesIncluded(!servicesIncluded)} className={chip(servicesIncluded)}>
                <Zap className="w-4 h-4" /> Services included
              </button>
              <select
                aria-label="Contract length"
                value={contractLength}
                onChange={(e) => setContractLength(e.target.value)}
                className="h-10 rounded-full border border-[var(--brand-line)] bg-[var(--brand-bg)] px-4 text-sm text-[var(--brand-ink)] outline-none focus:border-[var(--brand-ink)]"
              >
                {CONTRACT_LENGTHS.map((c) => (
                  <option key={c.value} value={c.value}>{c.label}</option>
                ))}
              </select>
            </div>
            <button
              onClick={applyFilters}
              className="h-11 px-8 rounded-full bg-[var(--brand-accent)] text-white text-xs uppercase tracking-[0.18em] hover:bg-[var(--brand-accent-hover)] transition-colors"
            >
              Apply filters
            </button>
          </div>
        )}
      </section>

      {/* Results panel */}
      <section
        id="search-results"
        className="rounded-[var(--radius-panel)] bg-[var(--brand-surface)] overflow-hidden flex flex-col mb-3 sm:mb-4 scroll-mt-20"
        style={{ height: 'max(36rem, calc(100svh - 7rem))' }}
      >
        <div className="flex flex-wrap items-end justify-between gap-3 px-5 sm:px-8 pt-6 pb-4 border-b border-[var(--brand-line)]">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[var(--brand-muted)] mb-1">
              {isRent ? 'Browse Rentals' : 'Browse Sales'}
            </p>
            <h1 className="text-2xl sm:text-3xl font-light">{title}</h1>
            <p className="text-sm text-[var(--brand-muted)] mt-1">{total.toLocaleString()} properties available</p>
            <PriceDisclaimer className="mt-1 max-w-xl" />
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden md:inline-flex rounded-full bg-[var(--brand-wash)] p-1" role="group" aria-label="View">
              {([
                ['split', 'Split view', <div key="s" className="w-4 h-4 flex gap-0.5"><div className="w-1.5 h-full bg-current rounded-sm" /><div className="flex-1 bg-current rounded-sm" /></div>],
                ['list', 'List view', <List key="l" className="w-4 h-4" />],
                ['map', 'Map view', <MapIcon key="m" className="w-4 h-4" />],
              ] as const).map(([mode, label, icon]) => (
                <button
                  key={mode}
                  onClick={() => setViewMode(mode)}
                  title={label}
                  aria-label={label}
                  aria-pressed={viewMode === mode}
                  className={`w-9 h-9 inline-flex items-center justify-center rounded-full transition-colors ${
                    viewMode === mode ? segOn : segOff
                  }`}
                >
                  {icon}
                </button>
              ))}
            </div>
            <label className="flex items-center gap-2 text-sm text-[var(--brand-muted)]">
              <span className="hidden sm:inline">Sort:</span>
              <select
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value);
                  const params = buildParams();
                  if (e.target.value && e.target.value !== 'featured') {
                    params.set('sort', e.target.value);
                  }
                  router.push(`/rentals?${params.toString()}`);
                }}
                className="h-10 rounded-full border border-[var(--brand-line)] bg-[var(--brand-bg)] px-4 text-sm text-[var(--brand-ink)] outline-none focus:border-[var(--brand-ink)] cursor-pointer"
              >
                <option value="featured">Featured</option>
                <option value="newest">Newest</option>
                <option value="price-asc">Price ↑</option>
                <option value="price-desc">Price ↓</option>
              </select>
            </label>
          </div>
        </div>

        <div className="flex-1 flex overflow-hidden min-h-0">
          {/* Property list */}
          <div
            className={`${
              viewMode === 'map'
                ? 'hidden'
                : viewMode === 'list'
                ? 'w-full'
                : 'w-full lg:w-1/2 xl:w-[45%]'
            } overflow-y-auto`}
          >
            <div className="p-4 sm:p-6">
            {sortedProperties.length === 0 ? (
              <div className="text-center py-16">
                                <h2 className="text-2xl font-light mb-2">
                  Sorry, no properties met your search criteria.
                </h2>
                <p className="text-[var(--brand-muted)] mb-6">
                  Try broadening your search.
                </p>
                <button
                  onClick={clearFilters}
                  className="px-8 h-11 rounded-full bg-[var(--brand-accent)] text-white text-xs uppercase tracking-[0.18em] hover:bg-[var(--brand-accent-hover)] transition-colors"
                >
                  Clear filters
                </button>
              </div>
            ) : (
              <>
                <div
                  className={`grid gap-4 ${
                    viewMode === 'list'
                      ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
                      : 'grid-cols-1'
                  }`}
                >
                  {sortedProperties.map((property) => (
                    <PropertyCard
                      key={property.id}
                      property={property}
                      onHover={setHoveredProperty}
                      displayCurrency={displayCurrency}
                    />
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="mt-8 flex items-center justify-center gap-2">
                    <button
                      onClick={() => goToPage(currentPage - 1)}
                      disabled={currentPage === 1}
                      className="w-10 h-10 inline-flex items-center justify-center rounded-full border border-[var(--brand-line)] disabled:opacity-40 disabled:cursor-not-allowed hover:border-[var(--brand-ink)]"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>

                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                      let page: number;
                      if (totalPages <= 5) {
                        page = i + 1;
                      } else if (currentPage <= 3) {
                        page = i + 1;
                      } else if (currentPage >= totalPages - 2) {
                        page = totalPages - 4 + i;
                      } else {
                        page = currentPage - 2 + i;
                      }

                      return (
                        <button
                          key={page}
                          onClick={() => goToPage(page)}
                          className={`w-10 h-10 rounded-full text-sm ${
                            currentPage === page
                              ? 'bg-[var(--brand-ink)] text-white'
                              : 'border border-[var(--brand-line)] hover:border-[var(--brand-ink)]'
                          }`}
                        >
                          {page}
                        </button>
                      );
                    })}

                    <button
                      onClick={() => goToPage(currentPage + 1)}
                      disabled={currentPage === totalPages}
                      className="w-10 h-10 inline-flex items-center justify-center rounded-full border border-[var(--brand-line)] disabled:opacity-40 disabled:cursor-not-allowed hover:border-[var(--brand-ink)]"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

          {/* Map */}
          {viewMode !== 'list' && (
            <div
              className={`${
                viewMode === 'map' ? 'w-full' : 'hidden lg:block lg:w-1/2 xl:w-[55%]'
              } relative p-3 sm:p-4 sm:pl-0`}
            >
              <div className="relative h-full rounded-[var(--radius-card)] overflow-hidden bg-[var(--brand-wash)]">
                <PropertyMap
                  properties={propertiesWithCoords}
                  hoveredProperty={hoveredProperty}
                />
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
