import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { Navigation, ExternalLink, Moon, Map as MapIcon, Satellite } from 'lucide-react';
import { RealMapPinIcon } from './RealIcons';
import { useTheme } from '../context/ThemeContext';

// Google Maps Tile Layers for Leaflet
const GOOGLE_MAP_MODES = {
  midnight: {
    id: 'midnight',
    label: 'Dark',
    icon: Moon,
    url: 'https://mt{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}',
    subdomains: ['0', '1', '2', '3'],
    className: 'google-map-midnight'
  },
  roadmap: {
    id: 'roadmap',
    label: 'Roadmap',
    icon: MapIcon,
    url: 'https://mt{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}',
    subdomains: ['0', '1', '2', '3'],
    className: 'google-map-normal'
  },
  satellite: {
    id: 'satellite',
    label: 'Satellite',
    icon: Satellite,
    url: 'https://mt{s}.google.com/vt/lyrs=y&x={x}&y={y}&z={z}',
    subdomains: ['0', '1', '2', '3'],
    className: 'google-map-satellite'
  }
};

export default function ParkingMap({ spaces = [], selectedSpace, hoveredSpaceId = null, onSelectSpace }) {
  const { isDark } = useTheme();
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const tileLayerRef = useRef(null);
  const markersRef = useRef([]);
  const lastFlyIdRef = useRef(null);
  const [activeMode, setActiveMode] = useState(() => (isDark ? 'midnight' : 'roadmap'));

  useEffect(() => {
    setActiveMode(isDark ? 'midnight' : 'roadmap');
  }, [isDark]);

  // Clean up map instance on unmount
  useEffect(() => {
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
      tileLayerRef.current = null;
      markersRef.current = [];
    };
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
        const isHovered = hoveredSpaceId === space.id;
        const isHighlighted = isSelected || isHovered;

        // Custom Obsidian & Gold badge marker with hover pulse sync
        const customIcon = L.divIcon({
          className: 'custom-map-pin',
          html: `
            <div class="${isHovered && !isSelected ? 'map-pin-pulse' : ''}" style="
              background: ${isSelected ? '#111113' : isHovered ? '#F59E0B' : '#FFFFFF'};
              color: ${isSelected ? '#FACC15' : '#111113'};
              border: 2px solid ${isSelected ? '#FACC15' : isHovered ? '#111113' : '#F59E0B'};
              border-radius: 9999px;
              padding: 4px 10px;
              font-family: 'JetBrains Mono', monospace;
              font-size: 11px;
              font-weight: 700;
              box-shadow: ${isSelected ? '0 0 18px rgba(245, 158, 11, 0.55), 0 6px 14px rgba(17,17,19,0.22)' : '0 4px 12px rgba(17,17,19,0.12)'};
              white-space: nowrap;
              cursor: pointer;
              transform: translate(-50%, -100%) ${isSelected ? 'scale(1.16)' : isHovered ? 'scale(1.14)' : 'scale(1)'};
              transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
              display: flex;
              align-items: center;
              gap: 4px;
            ">
              <span style="display: inline-block; width: 6px; height: 6px; border-radius: 50%; background: ${isSelected ? '#FACC15' : isHovered ? '#111113' : '#F59E0B'};"></span>
              <span>₹${space.hourly_rate}/h</span>
            </div>
          `,
          iconSize: [60, 32],
          iconAnchor: [30, 32]
        });

        const marker = L.marker([lat, lng], {
          icon: customIcon,
          zIndexOffset: isSelected ? 1000 : isHovered ? 800 : 0
        }).addTo(map);

        marker.on('click', () => {
          if (onSelectSpace) onSelectSpace(space);
        });

        markersRef.current.push(marker);
      });

      if (bounds.length > 0 && !selectedSpace) {
        map.fitBounds(bounds, { padding: [40, 40], maxZoom: 14 });
      }
    }

    if (selectedSpace && lastFlyIdRef.current !== selectedSpace.id) {
      const lat = parseFloat(selectedSpace.latitude);
      const lng = parseFloat(selectedSpace.longitude);
      if (lat && lng) {
        lastFlyIdRef.current = selectedSpace.id;
        map.flyTo([lat, lng], 15, { duration: 1.0 });
      }
    }
  }, [spaces, selectedSpace, hoveredSpaceId, onSelectSpace]);

  // Handle external Google Maps directions link
  const openGoogleMapsDirections = () => {
    if (!selectedSpace) return;
    const lat = parseFloat(selectedSpace.latitude);
    const lng = parseFloat(selectedSpace.longitude);
    const url = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className={`relative w-full h-full min-h-[400px] rounded-2xl overflow-hidden border border-[#E7E5E0] dark:border-white/[0.10] shadow-xl bg-[#F3EFE6] dark:bg-[#121216] group ${GOOGLE_MAP_MODES[activeMode]?.className}`}>
      {/* Map Canvas */}
      <div ref={mapContainerRef} className="w-full h-full min-h-[400px]" />

      {/* Top Floating Controls Strip */}
      <div className="absolute top-3 left-3 right-3 z-[1000] flex items-center justify-between pointer-events-none">
        {/* Map Brand Badge */}
        <div className="flex items-center space-x-1.5 px-3 py-1.5 rounded-full bg-white/95 dark:bg-[#121216]/95 backdrop-blur-md border border-[#E7E5E0] dark:border-white/15 shadow-md pointer-events-auto">
          <RealMapPinIcon className="w-4 h-4" />
          <span className="font-heading text-xs font-bold text-[#111113] dark:text-white tracking-wide">
            Parkora Map
          </span>
          <span className="w-1.5 h-1.5 rounded-full bg-[#F59E0B] dark:bg-[#FACC15] animate-pulse ml-1" />
        </div>

        {/* Layer Mode Switcher */}
        <div className="flex items-center p-1 rounded-full bg-white/95 dark:bg-[#121216]/95 backdrop-blur-md border border-[#E7E5E0] dark:border-white/15 shadow-md space-x-1 pointer-events-auto">
          {Object.values(GOOGLE_MAP_MODES).map((mode) => {
            const ModeIcon = mode.icon;
            return (
              <button
                type="button"
                key={mode.id}
                onClick={() => setActiveMode(mode.id)}
                className={`px-3 py-1 rounded-full text-[11px] font-btn font-medium transition-all inline-flex items-center gap-1 ${activeMode === mode.id
                  ? 'bg-[#111113] dark:bg-[#FACC15] text-[#FACC15] dark:text-[#111113] shadow-sm font-semibold'
                  : 'text-[#57534E] dark:text-zinc-300 hover:text-[#111113] dark:hover:text-white hover:bg-[#FFFBEB] dark:hover:bg-white/10'
                  }`}
                title={`Switch to ${mode.label} view`}
              >
                <ModeIcon className="w-3 h-3" />
                <span>{mode.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Space Directions Overlay in bottom-left */}
      {selectedSpace && (
        <div className="absolute bottom-3 left-3 z-[1000] pointer-events-auto">
          <button
            type="button"
            onClick={openGoogleMapsDirections}
            className="btn-sweep flex items-center space-x-1.5 px-3.5 py-2 rounded-full bg-[#111113] hover:bg-[#27272A] text-[#FACC15] font-btn font-semibold text-xs shadow-lg transition-all hover:scale-[1.03]"
            title="Navigate in Google Maps app / web"
          >
            <Navigation className="w-3.5 h-3.5 text-[#FACC15]" />
            <span>Open in Google Maps</span>
            <ExternalLink className="w-3 h-3 ml-0.5 opacity-80" />
          </button>
        </div>
      )}
    </div>
  );
}
