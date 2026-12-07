'use client';

import Price from '@/components/Price';
import { useCurrencyConversion } from '@/hooks/useCurrencyConversion';
import { useCallback, useState, useMemo, useEffect, useRef } from 'react';
import { GoogleMap, useJsApiLoader, MarkerF, InfoWindowF } from '@react-google-maps/api';
import { Property } from '@/lib/supabase';
import Link from 'next/link';
import { Bed, Bath, Square } from 'lucide-react';

type Props = {
  properties: Property[];
  hoveredProperty: Property | null;
};

const mapContainerStyle = {
  width: '100%',
  height: '100%',
};

// Default center (Mexico)
const defaultCenter = {
  lat: 21.1619,
  lng: -100.9314, // San Miguel de Allende area
};

const mapOptions: google.maps.MapOptions = {
  disableDefaultUI: false,
  zoomControl: true,
  mapTypeControl: true,
  streetViewControl: false,
  fullscreenControl: true,
  styles: [
    {
      featureType: 'poi',
      elementType: 'labels',
      stylers: [{ visibility: 'off' }],
    },
  ],
};

// Clustering: nearby properties are grouped into a circle showing how many there are.
const CELL_PX = 64;        // size of the grouping grid, in screen pixels
const SPLIT_ZOOM = 16;     // from this zoom, every property gets its own pin

type Cluster = { key: string; lat: number; lng: number; items: Property[] };

function clusterIcon(count: number, active: boolean): google.maps.Icon {
  const size = (count < 10 ? 40 : count < 100 ? 48 : 56) + (active ? 8 : 0);
  const r = size / 2;
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">` +
    `<circle cx="${r}" cy="${r}" r="${r - 1}" fill="#3a3835" fill-opacity="0.22"/>` +
    `<circle cx="${r}" cy="${r}" r="${r - 6}" fill="#3a3835" stroke="#ffffff" stroke-width="2.5"/></svg>`;
  return {
    url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg),
    scaledSize: new google.maps.Size(size, size),
    anchor: new google.maps.Point(r, r),
    labelOrigin: new google.maps.Point(r, r),
  };
}

// Short price label for the map pin: pesos by default, dollars if the toggle is on. Converted at the same live rate as the cards.
function short(n: number): string {
  if (n >= 1000000) {
    const m = (n / 1000000).toFixed(n >= 10000000 ? 0 : 2);
    return `${m.includes('.') ? m.replace(/\.?0+$/, '') : m}M`;
  }
  if (n >= 1000) return `${Math.round(n / 1000)}k`;
  return `${Math.round(n)}`;
}
function pinLabel(p: Property, wanted: 'MXN' | 'USD', ready: boolean, conv: (price: number, from: string, to: string) => number): string {
  const own = p.currency === 'MXN' ? 'MXN' : 'USD';
  // Until the live rate has loaded, show the price in the currency it was entered in rather than a wrong conversion
  const cur = ready ? wanted : own;
  const sym = cur === 'MXN' ? 'MX$' : 'US$';
  const v: number | null = p.price ? conv(p.price, p.currency || 'USD', cur) : null;
  if (!v) return `${sym}—`;
  if (p.listing_type === 'rent') return `${sym}${short(v)}/mo`;
  return `${sym}${short(v)}`;
}

function priceIcon(label: string, on: boolean): google.maps.Icon {
  const w = Math.round(label.length * 8 + 26);
  const h = 28;
  const tail = 7;
  const fill = on ? '#2b2a28' : '#ffffff';
  const text = on ? '#ffffff' : '#2b2a28';
  const stroke = on ? '#ffffff' : '#3a3835';
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h + tail + 2}" viewBox="0 0 ${w} ${h + tail + 2}">` +
    `<path d="M${w / 2 - 6} ${h - 0.5} L${w / 2} ${h + tail} L${w / 2 + 6} ${h - 0.5} Z" fill="${fill}" stroke="${stroke}" stroke-width="1.5" stroke-linejoin="round"/>` +
    `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="${(h - 2) / 2}" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>` +
    `<rect x="${w / 2 - 5}" y="${h - 3}" width="10" height="3" fill="${fill}"/>` +
    `<text x="${w / 2}" y="${h / 2 + 4.5}" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="13" font-weight="700" fill="${text}">${label.replace(/&/g, '&amp;')}</text></svg>`;
  return {
    url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg),
    scaledSize: new google.maps.Size(w, h + tail + 2),
    anchor: new google.maps.Point(w / 2, h + tail),
  };
}

export default function PropertyMap({ properties, hoveredProperty }: Props) {
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const mapRef = useRef<google.maps.Map | null>(null);
  const [zoom, setZoom] = useState(0);
  const { convertPrice, ready } = useCurrencyConversion();
  const [pinCurrency, setPinCurrency] = useState<'MXN' | 'USD'>('MXN');

  const { isLoaded, loadError } = useJsApiLoader({
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || '',
  });

  // Calculate map center based on properties
  const center = useMemo(() => {
    if (properties.length === 0) return defaultCenter;

    const avgLat =
      properties.reduce((sum, p) => sum + (p.latitude || 0), 0) /
      properties.length;
    const avgLng =
      properties.reduce((sum, p) => sum + (p.longitude || 0), 0) /
      properties.length;

    return { lat: avgLat, lng: avgLng };
  }, [properties]);

  const onLoad = useCallback(
    (map: google.maps.Map) => {
      mapRef.current = map;
      setMap(map);

      // Fit bounds to show all markers
      if (properties.length > 0) {
        const bounds = new google.maps.LatLngBounds();
        properties.forEach((property) => {
          if (property.latitude && property.longitude) {
            bounds.extend({
              lat: property.latitude,
              lng: property.longitude,
            });
          }
        });
        map.fitBounds(bounds, {
          top: 50,
          right: 50,
          bottom: 50,
          left: 50,
        });
      }
    },
    [properties]
  );

  // Re-fit bounds when filtered properties change
  useEffect(() => {
    if (!map) return;

    if (properties.length > 0) {
      const bounds = new google.maps.LatLngBounds();
      properties.forEach((property) => {
        if (property.latitude && property.longitude) {
          bounds.extend({
            lat: property.latitude,
            lng: property.longitude,
          });
        }
      });
      map.fitBounds(bounds, {
        top: 50,
        right: 50,
        bottom: 50,
        left: 50,
      });
    } else {
      // No properties — reset to default Mexico view
      map.setCenter(defaultCenter);
      map.setZoom(5);
    }
  }, [map, properties]);

  // Group properties by screen position at the current zoom
  const { clusters, singles } = useMemo(() => {
    const withCoords = properties.filter((p) => p.latitude && p.longitude);
    const proj = map?.getProjection();
    if (!map || !proj || !zoom || zoom >= SPLIT_ZOOM) {
      return { clusters: [] as Cluster[], singles: withCoords };
    }
    const scale = Math.pow(2, zoom);
    const cells = new Map<string, Property[]>();
    for (const p of withCoords) {
      const pt = proj.fromLatLngToPoint(new google.maps.LatLng(p.latitude!, p.longitude!));
      if (!pt) continue;
      const key = `${Math.floor((pt.x * scale) / CELL_PX)}:${Math.floor((pt.y * scale) / CELL_PX)}`;
      const list = cells.get(key);
      if (list) list.push(p);
      else cells.set(key, [p]);
    }
    const cl: Cluster[] = [];
    const sg: Property[] = [];
    cells.forEach((items, key) => {
      if (items.length === 1) return void sg.push(items[0]);
      const lat = items.reduce((a, p) => a + p.latitude!, 0) / items.length;
      const lng = items.reduce((a, p) => a + p.longitude!, 0) / items.length;
      cl.push({ key, lat, lng, items });
    });
    return { clusters: cl, singles: sg };
  }, [properties, map, zoom]);

  // Properties that share exactly the same spot get a tiny offset so their pins can be told apart
  const jitter = useCallback(
    (p: Property) => {
      const lat = p.latitude!;
      const lng = p.longitude!;
      const same = properties.filter((q) => q.latitude === lat && q.longitude === lng);
      if (same.length < 2) return { lat, lng };
      const i = same.findIndex((q) => q.id === p.id);
      const angle = (i / same.length) * Math.PI * 2;
      const d = 0.00012; // roughly 13 m
      return { lat: lat + Math.sin(angle) * d, lng: lng + Math.cos(angle) * d };
    },
    [properties]
  );

  // Close the pop-up if its property gets grouped into a cluster after zooming out
  useEffect(() => {
    if (selectedProperty && !singles.some((p) => p.id === selectedProperty.id)) setSelectedProperty(null);
  }, [singles, selectedProperty]);

  const zoomToCluster = (c: Cluster) => {
    const m = mapRef.current;
    if (!m) return;
    const bounds = new google.maps.LatLngBounds();
    c.items.forEach((p) => bounds.extend({ lat: p.latitude!, lng: p.longitude! }));
    const ne = bounds.getNorthEast();
    const sw = bounds.getSouthWest();
    const tiny = Math.abs(ne.lat() - sw.lat()) < 0.0003 && Math.abs(ne.lng() - sw.lng()) < 0.0003;
    if (tiny) {
      m.panTo({ lat: c.lat, lng: c.lng });
      m.setZoom(SPLIT_ZOOM + 1);
    } else {
      m.fitBounds(bounds, 90);
    }
  };

  if (loadError) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-gray-100">
        <div className="text-center">
          <p className="text-gray-500">Error loading map</p>
        </div>
      </div>
    );
  }

  if (!isLoaded) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-gray-100">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-secondary"></div>
      </div>
    );
  }

  return (
    <>
    <div className="absolute left-3 top-[calc(0.75rem+44px)] z-10 inline-flex rounded-full bg-white p-0.5 text-xs shadow-md" role="group" aria-label="Map price currency">
      {(['MXN', 'USD'] as const).map((c) => (
        <button
          key={c}
          type="button"
          onClick={() => setPinCurrency(c)}
          aria-pressed={pinCurrency === c}
          className={`rounded-full px-3 py-1 transition-colors ${pinCurrency === c ? 'bg-[var(--brand-accent)] text-white' : 'text-[var(--brand-ink)]'}`}
        >
          {c}
        </button>
      ))}
    </div>
    <GoogleMap
      mapContainerStyle={mapContainerStyle}
      center={center}
      zoom={12}
      onLoad={onLoad}
      onIdle={() => {
        const m = mapRef.current;
        if (m) setZoom(m.getZoom() || 0);
      }}
      options={mapOptions}
    >
      {clusters.map((c) => {
        const active = !!hoveredProperty && c.items.some((p) => p.id === hoveredProperty.id);
        return (
          <MarkerF
            key={`cluster-${c.key}-${c.items.length}`}
            position={{ lat: c.lat, lng: c.lng }}
            onClick={() => zoomToCluster(c)}
            icon={clusterIcon(c.items.length, active)}
            label={{ text: String(c.items.length), color: '#ffffff', fontSize: '14px', fontWeight: '600' }}
            title={`${c.items.length} properties: click to zoom in`}
            zIndex={500}
          />
        );
      })}

      {singles.map((property) => {
        if (!property.latitude || !property.longitude) return null;
        const pos = jitter(property);

        const isHovered = hoveredProperty?.id === property.id;
        const isSelected = selectedProperty?.id === property.id;

        return (
          <MarkerF
            key={property.id}
            position={pos}
            onClick={() => setSelectedProperty(property)}
            icon={priceIcon(pinLabel(property, pinCurrency, ready, convertPrice), isHovered || isSelected)}
            title={property.title}
            zIndex={isHovered || isSelected ? 1000 : 1}
          />
        );
      })}

      {/* Info Window */}
      {selectedProperty &&
        selectedProperty.latitude &&
        selectedProperty.longitude && (
          <InfoWindowF
            position={jitter(selectedProperty)}
            onCloseClick={() => setSelectedProperty(null)}
            options={{
              pixelOffset: new google.maps.Size(0, -38),
            }}
          >
            <Link
              href={`/properties/${selectedProperty.id}`}
              className="block w-72 overflow-hidden"
            >
              {/* Image */}
              {selectedProperty.images?.[0] && (
                <div className="relative h-36 -mx-2 -mt-2 mb-3">
                  <img
                    src={selectedProperty.images[0]}
                    alt={selectedProperty.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-2 left-2">
                    <span
                      className={`px-2 py-0.5 text-xs font-bold rounded text-white ${
                        selectedProperty.listing_type === 'sale'
                          ? 'bg-green-600'
                          : 'bg-blue-600'
                      }`}
                    >
                      {selectedProperty.listing_type === 'sale'
                        ? 'For Sale'
                        : 'For Rent'}
                    </span>
                  </div>
                </div>
              )}

              {/* Content */}
              <div className="px-1">
                <div className="mb-1">
                  <Price
                    price={selectedProperty.price}
                    currency={selectedProperty.currency}
                    listingType={selectedProperty.listing_type}
                    mxnClass="text-lg font-bold text-primary"
                    usdClass="text-xs text-gray-500"
                  />
                </div>
                <h3 className="font-medium text-gray-900 text-sm mb-2 line-clamp-1">
                  {selectedProperty.title}
                </h3>
                {selectedProperty.neighborhood && (
                  <p className="text-xs text-gray-500 mb-2">
                    {selectedProperty.neighborhood}
                  </p>
                )}
                <div className="flex items-center gap-3 text-xs text-gray-600">
                  {selectedProperty.bedrooms !== undefined &&
                    selectedProperty.bedrooms !== null && (
                      <span className="flex items-center gap-1">
                        <Bed className="w-3 h-3" />
                        {selectedProperty.bedrooms}
                      </span>
                    )}
                  {selectedProperty.bathrooms !== undefined &&
                    selectedProperty.bathrooms !== null && (
                      <span className="flex items-center gap-1">
                        <Bath className="w-3 h-3" />
                        {selectedProperty.bathrooms}
                      </span>
                    )}
                  {Number(selectedProperty.sqft) > 0 && (
                    <span className="flex items-center gap-1">
                      <Square className="w-3 h-3" />
                      {Number(selectedProperty.sqft).toLocaleString()} m²
                    </span>
                  )}
                </div>
                <div className="mt-3 text-center">
                  <span className="text-secondary font-medium text-sm">
                    View Details →
                  </span>
                </div>
              </div>
            </Link>
          </InfoWindowF>
        )}
    </GoogleMap>
    </>
  );
}
