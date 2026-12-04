// =========================================================
// LeafletMap — OpenStreetMap tiles + coloured circle markers.
// markers = [{ id, lat, lng, kind:'place'|'hotel'|'guide', title, html }]
// Uses divIcon so no marker image files are needed.
// =========================================================
import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { BD_CENTER, BD_ZOOM } from '../../config.js';

const COLORS = { place: 'var(--marker-place)', hotel: 'var(--marker-hotel)', guide: 'var(--marker-guide)', me: '#111' };

function icon(kind) {
  return L.divIcon({
    className: '',
    html: `<span class="dot" style="width:18px;height:18px;background:${COLORS[kind]}"></span>`,
    iconSize: [18, 18],
    iconAnchor: [9, 9],
    popupAnchor: [0, -10],
  });
}

export default function LeafletMap({ markers = [], center = BD_CENTER, zoom = BD_ZOOM, fitToMarkers = false, userLocation, style, label = 'Map' }) {
  const elRef = useRef(null);
  const mapRef = useRef(null);
  const layerRef = useRef(null);
  const meRef = useRef(null);

  // Create the map once.
  useEffect(() => {
    const map = L.map(elRef.current, { scrollWheelZoom: false }).setView(center, zoom);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18,
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',
    }).addTo(map);
    layerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;
    // Recalculate size after layout settles (cards / grids).
    setTimeout(() => map.invalidateSize(), 200);
    return () => map.remove();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Redraw markers when they change.
  useEffect(() => {
    const layer = layerRef.current;
    if (!layer) return;
    layer.clearLayers();
    markers.forEach((m) => {
      L.marker([m.lat, m.lng], { icon: icon(m.kind), title: m.title, alt: m.title })
        .bindPopup(m.html || `<strong>${m.title}</strong>`)
        .addTo(layer);
    });
    if (fitToMarkers && markers.length > 1) {
      mapRef.current.fitBounds(L.latLngBounds(markers.map((m) => [m.lat, m.lng])), { padding: [40, 40], maxZoom: 13 });
    }
  }, [markers, fitToMarkers]);

  // Follow centre prop changes (e.g. search result).
  useEffect(() => {
    if (mapRef.current && !fitToMarkers) mapRef.current.setView(center, zoom);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [center[0], center[1], zoom]);

  // "You are here" marker.
  useEffect(() => {
    if (!mapRef.current || !userLocation) return;
    if (meRef.current) meRef.current.remove();
    meRef.current = L.marker(userLocation, { icon: icon('me'), title: 'Your location' })
      .bindPopup('You are here (approximate)').addTo(mapRef.current);
    mapRef.current.setView(userLocation, 10);
  }, [userLocation]);

  return <div ref={elRef} className="map-box" style={style} role="region" aria-label={label} />;
}
