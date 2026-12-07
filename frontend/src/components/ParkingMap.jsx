import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { Navigation, Layers, ExternalLink } from 'lucide-react';
import { RealMapPinIcon } from './RealIcons';

const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || 'AIzaSyD-default-map-key';

// Official Google Maps Tile Layers
const GOOGLE_MAP_MODES = {
  midnight: {
    id: 'midnight',
    label: 'Dark',
    icon: '🌙',
    url: 'https://mt{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}',
    subdomains: ['0', '1', '2', '3'],
    className: 'google-map-midnight'
  },
  roadmap: {
    id: 'roadmap',
    label: 'Roadmap',
    icon: '🗺️',
    url: 'https://mt{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}',
    subdomains: ['0', '1', '2', '3'],
    className: 'google-map-normal'
  },
  satellite: {
    id: 'satellite',
    label: 'Satellite',
    icon: '🛰️',
    url: 'https://mt{s}.google.com/vt/lyrs=y&x={x}&y={y}&z={z}',
    subdomains: ['0', '1', '2', '3'],
    className: 'google-map-satellite'
  }
};

export default function ParkingMap({ spaces = [], selectedSpace, onSelectSpace }) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const tileLayerRef = useRef(null);
  const markersRef = useRef([]);
  const [activeMode, setActiveMode] = useState('roadmap');

  // Load Google Maps JavaScript API asynchronously
  useEffect(() => {
    if (typeof window !== 'undefined' && !window.google?.maps) {
      const existing = document.querySelector('script[src*="maps.googleapis.com"]');
      if (!existing) {
        const script = document.createElement('script');
        script.src = `https://maps.googleapis.com/maps/api/js?key=${GOOGLE_MAPS_API_KEY}&libraries=places,geometry&callback=Function.prototype`;
        script.async = true;
        script.defer = true;
        document.head.appendChild(script);
      }
    }
  }, []);

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      // Default center: Bengaluru / Mumbai commercial centers
      const defaultCenter = [12.9716, 77.5946];
      const map = L.map(mapContainerRef.current, {
        center: defaultCenter,
        zoom: 12,
        zoomControl: false
      });

      // Add Zoom Control to bottom-right
      L.control.zoom({ position: 'bottomright' }).addTo(map);

      mapInstanceRef.current = map;
    }

    const map = mapInstanceRef.current;
    const modeConfig = GOOGLE_MAP_MODES[activeMode] || GOOGLE_MAP_MODES.midnight;

    // Switch or create Google Maps Tile Layer
    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }

    const newTileLayer = L.tileLayer(modeConfig.url, {
      subdomains: modeConfig.subdomains,
      attribution: '&copy; <a href="https://www.google.com/maps" target="_blank" rel="noopener noreferrer">Google Maps</a>',
      maxZoom: 20
    });

    newTileLayer.addTo(map);
    tileLayerRef.current = newTileLayer;
  }, [activeMode]);

  // Update Markers & Fit Bounds
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    // Clear previous markers
    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    // Add custom markers for each parking space
    if (spaces && spaces.length > 0) {
      const bounds = [];

      spaces.forEach((space) => {
        const lat = parseFloat(space.latitude) || 12.9716;
        const lng = parseFloat(space.longitude) || 77.5946;
        bounds.push([lat, lng]);

        const isSelected = selectedSpace?.id === space.id;

        // Custom Google Maps Automotive badge marker
        const customIcon = L.divIcon({
          className: 'custom-map-pin',
          html: `
            <div style="
              background: ${isSelected ? '#080808' : '#FFFFFF'};
              color: ${isSelected ? '#FFFFFF' : '#080808'};
              border: 2px solid ${isSelected ? '#FF5915' : '#5550E9'};
              border-radius: 9999px;
              padding: 4px 10px;
              font-family: 'Space Grotesk', sans-serif;
              font-size: 11px;
              font-weight: 700;
              box-shadow: ${isSelected ? '0 0 16px rgba(255, 89, 21, 0.5), 0 4px 12px rgba(8,8,8,0.2)' : '0 4px 12px rgba(8,8,8,0.1)'};
              white-space: nowrap;
              cursor: pointer;
              transform: translate(-50%, -100%) ${isSelected ? 'scale(1.15)' : 'scale(1)'};
              transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
              display: flex;
              align-items: center;
              gap: 4px;
            ">
              <span style="display: inline-block; width: 6px; height: 6px; border-radius: 50%; background: ${isSelected ? '#FF5915' : '#5550E9'};"></span>
              <span>₹${space.hourly_rate}/h</span>
            </div>
          `,
          iconSize: [60, 32],
          iconAnchor: [30, 32]
        });

        const marker = L.marker([lat, lng], { icon: customIcon }).addTo(map);

        marker.on('click', () => {
          if (onSelectSpace) onSelectSpace(space);
        });

        markersRef.current.push(marker);
      });

      if (bounds.length > 0 && !selectedSpace) {
        map.fitBounds(bounds, { padding: [40, 40], maxZoom: 14 });
      }
    }

    if (selectedSpace) {
      const lat = parseFloat(selectedSpace.latitude);
      const lng = parseFloat(selectedSpace.longitude);
      if (lat && lng) {
        map.flyTo([lat, lng], 15, { duration: 1.2 });
      }
    }
  }, [spaces, selectedSpace, onSelectSpace]);

  // Handle external Google Maps directions link
  const openGoogleMapsDirections = () => {
    if (!selectedSpace) return;
    const lat = parseFloat(selectedSpace.latitude);
    const lng = parseFloat(selectedSpace.longitude);
    const url = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className={`relative w-full h-full min-h-[400px] rounded-2xl overflow-hidden border border-amber-300 shadow-xl bg-amber-50 group ${GOOGLE_MAP_MODES[activeMode]?.className}`}>
      {/* Map Canvas */}
      <div ref={mapContainerRef} className="w-full h-full min-h-[400px]" />

      {/* Top Floating Controls Strip */}
      <div className="absolute top-3 left-3 right-3 z-[1000] flex items-center justify-between pointer-events-none">
        {/* Google Maps Brand Badge */}
        <div className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-white/95 backdrop-blur-md border border-amber-300 shadow-lg pointer-events-auto">
          <RealMapPinIcon className="w-4 h-4" />
          <span className="font-heading text-xs font-bold text-black tracking-wide">
            Google Maps
          </span>
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse ml-1" />
        </div>

        {/* Layer Mode Switcher */}
        <div className="flex items-center p-1 rounded-xl bg-white/95 backdrop-blur-md border border-amber-300 shadow-lg space-x-1 pointer-events-auto">
          {Object.values(GOOGLE_MAP_MODES).map((mode) => (
            <button
              key={mode.id}
              onClick={() => setActiveMode(mode.id)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-heading font-medium transition-all ${activeMode === mode.id
                ? 'bg-black text-white shadow-sm font-bold'
                : 'text-stone-700 hover:text-black hover:bg-amber-100'
                }`}
              title={`Switch to Google Maps ${mode.label}`}
            >
              <span className="mr-1">{mode.icon}</span>
              <span>{mode.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Selected Space Directions Overlay in bottom-left */}
      {selectedSpace && (
        <div className="absolute bottom-3 left-3 z-[1000] pointer-events-auto">
          <button
            onClick={openGoogleMapsDirections}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-[#38bdf8] hover:bg-white text-midnight font-heading font-bold text-xs shadow-lg transition-all hover:scale-105"
            title="Navigate in Google Maps app / web"
          >
            <Navigation className="w-3.5 h-3.5" />
            <span>Open in Google Maps</span>
            <ExternalLink className="w-3 h-3 ml-0.5 opacity-70" />
          </button>
        </div>
      )}
    </div>
  );
}
