import { useEffect, useRef } from 'react';
import type { Property } from '@shared/schema';

interface MapComponentProps {
  properties: Property[];
  center?: { lat: number; lng: number };
  zoom?: number;
  height?: string;
}

declare global {
  interface Window {
    L: any;
  }
}

export default function MapComponent({ 
  properties, 
  center = { lat: 43.6532, lng: -79.3832 }, // Toronto center
  zoom = 11,
  height = "400px"
}: MapComponentProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<any>(null);

  useEffect(() => {
    // Load Leaflet CSS and JS if not already loaded
    if (!window.L) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      document.head.appendChild(link);

      const script = document.createElement('script');
      script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
      script.onload = initializeMap;
      document.body.appendChild(script);
    } else {
      initializeMap();
    }

    return () => {
      if (map.current) {
        map.current.remove();
        map.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (map.current && properties.length > 0) {
      updateMarkers();
    }
  }, [properties]);

  const initializeMap = () => {
    if (!mapContainer.current || map.current) return;

    map.current = window.L.map(mapContainer.current).setView([center.lat, center.lng], zoom);

    window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map.current);

    updateMarkers();
  };

  const updateMarkers = () => {
    if (!map.current || !window.L) return;

    // Clear existing markers
    map.current.eachLayer((layer: any) => {
      if (layer.options && layer.options.pane === 'markerPane') {
        map.current.removeLayer(layer);
      }
    });

    // Add markers for properties
    properties.forEach((property) => {
      if (property.lat && property.lng) {
        const markerColor = property.listingType === 'sale' ? '#10b981' : '#3b82f6'; // emerald for sale, blue for rent
        
        const marker = window.L.circleMarker([property.lat, property.lng], {
          radius: 8,
          fillColor: markerColor,
          color: '#ffffff',
          weight: 2,
          opacity: 1,
          fillOpacity: 0.8,
        }).addTo(map.current);

        const formatPrice = (price: number, listingType: string) => {
          const formatter = new Intl.NumberFormat('en-CA', {
            style: 'currency',
            currency: 'CAD',
            maximumFractionDigits: 0,
          });
          
          if (listingType === 'rent') {
            return `${formatter.format(price)}/month`;
          }
          return formatter.format(price);
        };

        const popupContent = `
          <div class="property-popup">
            <h3 class="font-semibold text-sm mb-1">${property.title}</h3>
            <p class="text-lg font-bold text-primary-600 mb-2">${formatPrice(property.price, property.listingType)}</p>
            <p class="text-xs text-slate-600 mb-2">${property.address}</p>
            <div class="flex text-xs text-slate-500 space-x-3">
              <span>${property.bedrooms} beds</span>
              <span>${property.bathrooms} baths</span>
              <span>${property.squareFootage} sq ft</span>
            </div>
            <div class="mt-2">
              <a href="/property/${property.id}" class="text-xs bg-primary-600 text-white px-2 py-1 rounded hover:bg-primary-700">
                View Details
              </a>
            </div>
          </div>
        `;

        marker.bindPopup(popupContent);
      }
    });

    // Fit map to show all markers if we have properties with coordinates
    const propertiesWithCoords = properties.filter(p => p.lat && p.lng);
    if (propertiesWithCoords.length > 0) {
      const group = new window.L.featureGroup(
        propertiesWithCoords.map(p => window.L.marker([p.lat!, p.lng!]))
      );
      map.current.fitBounds(group.getBounds().pad(0.1));
    }
  };

  return (
    <div className="map-container bg-slate-200 rounded-xl overflow-hidden" style={{ height }}>
      <div 
        ref={mapContainer} 
        className="w-full h-full"
        data-testid="map-container"
      />
      {!window.L && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-200">
          <div className="text-center text-slate-500">
            <div className="w-8 h-8 border-2 border-slate-300 border-t-primary-600 rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-lg">Loading Map...</p>
            <p className="text-sm">OpenStreetMap integration</p>
          </div>
        </div>
      )}
    </div>
  );
}
