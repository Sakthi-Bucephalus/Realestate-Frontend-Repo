import React, { useEffect, useRef, useState, useMemo } from 'react';
import {
  Map as MapIcon,
  Satellite,
  Layers,
  Maximize2,
  ZoomIn,
  ZoomOut,
  Navigation,
  X,
  Clock,
  Crosshair,
  MapPinOff,
  Ruler,
  User,
  Building2,
  Users2,
  MapPin,
  ExternalLink,
} from 'lucide-react';
import { loadGoogleMaps, isGoogleMapsConfigured, buildPropertyNavigationUrl } from '../../utils/googleMapsLoader';
import { GpsVerificationBadge } from './GpsVerificationBadge';
import { StatusTag } from '../common/StatusTag';

const DEFAULT_CENTER = { lat: 17.385, lng: 78.4867 }; // India central fallback when no markers exist

const buildPinSvgDataUrl = (fillColor, strokeColor = '#FFFFFF', innerSymbol = 'dot') => {
  const inner =
    innerSymbol === 'building'
      ? `<rect x="10" y="9" width="8" height="9" rx="1" fill="${strokeColor}"/><rect x="12" y="11" width="1.5" height="1.5" fill="${fillColor}"/><rect x="14.5" y="11" width="1.5" height="1.5" fill="${fillColor}"/>`
      : innerSymbol === 'warn'
      ? `<path d="M14 8.5L18.5 16.5H9.5L14 8.5Z" fill="${strokeColor}"/>`
      : `<circle cx="14" cy="13" r="4" fill="${strokeColor}"/>`;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="42" viewBox="0 0 28 38">
    <path d="M14 1C6.82 1 1 6.82 1 14c0 9.75 13 23 13 23s13-13.25 13-23C27 6.82 21.18 1 14 1z" fill="${fillColor}" stroke="${strokeColor}" stroke-width="2"/>
    ${inner}
  </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
};

const getVisitMarkerVisual = (visit) => {
  const isCheckedOut = visit.monitoringState === 'CHECKED_OUT' || Boolean(visit.checkOut?.captured);
  const capture = isCheckedOut && visit.checkOut?.captured ? visit.checkOut : visit.checkIn;
  const verStatus = capture?.verificationStatus;

  if (verStatus === 'Outside Property Location') {
    return { color: '#F97316', label: 'Outside Geofence', symbol: 'warn', capture };
  }
  if (verStatus === 'Poor GPS Accuracy') {
    return { color: '#F59E0B', label: 'Poor GPS Accuracy', symbol: 'warn', capture };
  }
  if (isCheckedOut) {
    return { color: '#2563EB', label: 'Check-Out (Last Known)', symbol: 'dot', capture };
  }
  return { color: '#10B981', label: 'Checked In', symbol: 'dot', capture };
};

export const GoogleMapViewport = ({
  visits = [],
  properties = [],
  selectedVisit = null,
  onSelectVisit,
  focusTrigger = 0,
  showAllProperties = true,
  heightClass = 'h-[560px]',
}) => {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const overlaysRef = useRef([]);

  const [mapsReady, setMapsReady] = useState(false);
  const [mapsError, setMapsError] = useState('');
  const [mapType, setMapType] = useState('roadmap');
  const [clusterEnabled, setClusterEnabled] = useState(true);
  const [zoomLevel, setZoomLevel] = useState(12);
  const [floatingCard, setFloatingCard] = useState(null);

  const keyConfigured = isGoogleMapsConfigured();

  // Initialize Google Map once
  useEffect(() => {
    if (!keyConfigured) return undefined;
    let cancelled = false;

    loadGoogleMaps()
      .then((gmaps) => {
        if (cancelled || !mapContainerRef.current) return;
        if (!mapInstanceRef.current) {
          const map = new gmaps.Map(mapContainerRef.current, {
            center: DEFAULT_CENTER,
            zoom: 11,
            mapTypeId: mapType,
            disableDefaultUI: true,
            gestureHandling: 'greedy',
            styles: [
              {
                featureType: 'poi.business',
                stylers: [{ visibility: 'simplified' }],
              },
            ],
          });

          map.addListener('zoom_changed', () => {
            const z = map.getZoom();
            if (typeof z === 'number') setZoomLevel(z);
          });

          mapInstanceRef.current = map;
        }
        setMapsReady(true);
      })
      .catch((err) => {
        if (!cancelled) {
          setMapsError(err.message || 'Failed to initialize Google Maps');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [keyConfigured]);

  // Update mapTypeId dynamically
  useEffect(() => {
    if (mapInstanceRef.current && window.google?.maps) {
      mapInstanceRef.current.setMapTypeId(mapType);
    }
  }, [mapType]);

  // Collect valid property markers (deduplicated)
  const validProperties = useMemo(() => {
    const map = new Map();
    if (showAllProperties) {
      for (const p of properties) {
        const coords = p?.location?.coordinates;
        if (coords && typeof coords.latitude === 'number' && typeof coords.longitude === 'number') {
          map.set(String(p._id), p);
        }
      }
    }
    for (const v of visits) {
      const p = v.propertyId;
      const coords = p?.location?.coordinates;
      if (p?._id && coords && typeof coords.latitude === 'number' && typeof coords.longitude === 'number') {
        map.set(String(p._id), p);
      }
    }
    return Array.from(map.values());
  }, [properties, visits, showAllProperties]);

  // Collect visits with real captured GPS coordinates (NEVER fake markers!)
  const mappableVisits = useMemo(() => {
    return visits.filter((v) => {
      const hasOut = Boolean(v.checkOut?.captured && typeof v.checkOut?.latitude === 'number');
      const hasIn = Boolean(v.checkIn?.captured && typeof v.checkIn?.latitude === 'number');
      return hasOut || hasIn;
    });
  }, [visits]);

  const clearOverlays = () => {
    for (const item of overlaysRef.current) {
      if (item && typeof item.setMap === 'function') {
        item.setMap(null);
      }
    }
    overlaysRef.current = [];
  };

  const fitAllVisibleMarkers = () => {
    const map = mapInstanceRef.current;
    const gmaps = window.google?.maps;
    if (!map || !gmaps) return;

    const bounds = new gmaps.LatLngBounds();
    let count = 0;

    for (const p of validProperties) {
      bounds.extend({
        lat: p.location.coordinates.latitude,
        lng: p.location.coordinates.longitude,
      });
      count += 1;
    }

    for (const v of mappableVisits) {
      const { capture } = getVisitMarkerVisual(v);
      if (capture && typeof capture.latitude === 'number') {
        bounds.extend({ lat: capture.latitude, lng: capture.longitude });
        count += 1;
      }
    }

    if (count > 0) {
      map.fitBounds(bounds, { top: 60, right: 60, bottom: 60, left: 60 });
      if (count === 1) {
        map.setZoom(16);
      }
    }
  };

  // Render markers, geofences, accuracy circles, distance lines, and clusters
  useEffect(() => {
    if (!mapsReady || !mapInstanceRef.current || !window.google?.maps) return;
    const map = mapInstanceRef.current;
    const gmaps = window.google.maps;

    clearOverlays();

    // 1. Property Markers + Geofence Circles
    for (const prop of validProperties) {
      const lat = prop.location.coordinates.latitude;
      const lng = prop.location.coordinates.longitude;
      const radius = prop.location.geofenceRadiusMeters || 100;
      const isFocusedProp =
        selectedVisit?.propertyId && String(selectedVisit.propertyId._id || selectedVisit.propertyId) === String(prop._id);

      const propMarker = new gmaps.Marker({
        position: { lat, lng },
        map,
        title: `${prop.title} (Unit #${prop.unitNumber})`,
        icon: {
          url: buildPinSvgDataUrl('#0F172A', '#DEC07A', 'building'),
          scaledSize: new gmaps.Size(isFocusedProp ? 34 : 28, isFocusedProp ? 44 : 37),
        },
        zIndex: isFocusedProp ? 50 : 20,
      });

      propMarker.addListener('click', () => {
        setFloatingCard({
          kind: 'property',
          property: prop,
        });
      });

      overlaysRef.current.push(propMarker);

      // Geofence Circle
      const geofenceCircle = new gmaps.Circle({
        map,
        center: { lat, lng },
        radius,
        strokeColor: isFocusedProp ? '#B88A2E' : '#64748B',
        strokeOpacity: isFocusedProp ? 0.85 : 0.4,
        strokeWeight: isFocusedProp ? 2 : 1,
        fillColor: isFocusedProp ? '#DEC07A' : '#94A3B8',
        fillOpacity: isFocusedProp ? 0.16 : 0.06,
      });
      overlaysRef.current.push(geofenceCircle);
    }

    // 2. Visit GPS Markers (with optional clustering at low zoom)
    const shouldCluster = clusterEnabled && zoomLevel < 13 && mappableVisits.length > 4;

    if (shouldCluster) {
      const gridSize = 0.04; // ~4km grid cells
      const buckets = new Map();

      for (const v of mappableVisits) {
        const { capture } = getVisitMarkerVisual(v);
        if (!capture) continue;
        const key = `${Math.round(capture.latitude / gridSize)}_${Math.round(capture.longitude / gridSize)}`;
        if (!buckets.has(key)) buckets.set(key, []);
        buckets.get(key).push({ visit: v, capture });
      }

      for (const group of buckets.values()) {
        if (group.length === 1) {
          renderSingleVisitOverlay(group[0].visit, map, gmaps);
        } else {
          const avgLat = group.reduce((s, i) => s + i.capture.latitude, 0) / group.length;
          const avgLng = group.reduce((s, i) => s + i.capture.longitude, 0) / group.length;

          const clusterMarker = new gmaps.Marker({
            position: { lat: avgLat, lng: avgLng },
            map,
            label: {
              text: String(group.length),
              color: '#FFFFFF',
              fontWeight: 'bold',
              fontSize: '12px',
            },
            icon: {
              path: gmaps.SymbolPath.CIRCLE,
              scale: 18,
              fillColor: '#B88A2E',
              fillOpacity: 0.95,
              strokeColor: '#0F172A',
              strokeWeight: 2.5,
            },
            zIndex: 80,
          });

          clusterMarker.addListener('click', () => {
            const bounds = new gmaps.LatLngBounds();
            group.forEach((g) => bounds.extend({ lat: g.capture.latitude, lng: g.capture.longitude }));
            map.fitBounds(bounds, { top: 60, right: 60, bottom: 60, left: 60 });
          });

          overlaysRef.current.push(clusterMarker);
        }
      }
    } else {
      for (const v of mappableVisits) {
        renderSingleVisitOverlay(v, map, gmaps);
      }
    }
  }, [mapsReady, validProperties, mappableVisits, selectedVisit, clusterEnabled, zoomLevel]);

  const renderSingleVisitOverlay = (visit, map, gmaps) => {
    const isSelected = selectedVisit && String(selectedVisit._id) === String(visit._id);
    const { color, symbol, capture } = getVisitMarkerVisual(visit);
    if (!capture || typeof capture.latitude !== 'number') return;

    const pos = { lat: capture.latitude, lng: capture.longitude };

    const marker = new gmaps.Marker({
      position: pos,
      map,
      title: `${visit.assignedTo?.firstName || 'Employee'} • ${visit.visitorName}`,
      icon: {
        url: buildPinSvgDataUrl(color, '#FFFFFF', symbol),
        scaledSize: new gmaps.Size(isSelected ? 38 : 30, isSelected ? 48 : 39),
      },
      zIndex: isSelected ? 100 : 40,
      animation: isSelected ? gmaps.Animation.DROP : null,
    });

    marker.addListener('click', () => {
      if (onSelectVisit) onSelectVisit(visit);
      setFloatingCard({
        kind: 'visit',
        visit,
        capture,
        isCheckOut: visit.monitoringState === 'CHECKED_OUT' || Boolean(visit.checkOut?.captured),
      });
    });

    overlaysRef.current.push(marker);

    // If selected, also draw GPS Accuracy circle & Distance line to property
    if (isSelected) {
      if (typeof capture.accuracy === 'number' && capture.accuracy > 0) {
        const accCircle = new gmaps.Circle({
          map,
          center: pos,
          radius: capture.accuracy,
          strokeColor: color,
          strokeOpacity: 0.65,
          strokeWeight: 1.5,
          fillColor: color,
          fillOpacity: 0.12,
        });
        overlaysRef.current.push(accCircle);
      }

      const propCoords = visit.propertyId?.location?.coordinates;
      if (propCoords && typeof propCoords.latitude === 'number' && typeof propCoords.longitude === 'number') {
        const line = new gmaps.Polyline({
          map,
          path: [
            { lat: propCoords.latitude, lng: propCoords.longitude },
            pos,
          ],
          geodesic: true,
          strokeOpacity: 0,
          icons: [
            {
              icon: {
                path: 'M 0,-1 0,1',
                strokeOpacity: 0.85,
                strokeColor: color,
                scale: 3,
              },
              offset: '0',
              repeat: '12px',
            },
          ],
        });
        overlaysRef.current.push(line);
      }
    }
  };

  // Focus smoothly when selectedVisit or focusTrigger changes
  useEffect(() => {
    if (!mapsReady || !mapInstanceRef.current || !window.google?.maps) return;
    const map = mapInstanceRef.current;

    if (!selectedVisit) {
      fitAllVisibleMarkers();
      return;
    }

    const { capture } = getVisitMarkerVisual(selectedVisit);
    const propCoords = selectedVisit.propertyId?.location?.coordinates;

    if (capture && typeof capture.latitude === 'number') {
      const gmaps = window.google.maps;
      if (propCoords && typeof propCoords.latitude === 'number') {
        const bounds = new gmaps.LatLngBounds();
        bounds.extend({ lat: capture.latitude, lng: capture.longitude });
        bounds.extend({ lat: propCoords.latitude, lng: propCoords.longitude });
        map.fitBounds(bounds, { top: 80, right: 80, bottom: 80, left: 80 });
      } else {
        map.panTo({ lat: capture.latitude, lng: capture.longitude });
        map.setZoom(16);
      }
      setFloatingCard({
        kind: 'visit',
        visit: selectedVisit,
        capture,
        isCheckOut:
          selectedVisit.monitoringState === 'CHECKED_OUT' || Boolean(selectedVisit.checkOut?.captured),
      });
    } else if (propCoords && typeof propCoords.latitude === 'number') {
      map.panTo({ lat: propCoords.latitude, lng: propCoords.longitude });
      map.setZoom(15);
      setFloatingCard(null);
    } else {
      setFloatingCard(null);
    }
  }, [mapsReady, selectedVisit?._id, focusTrigger]);

  if (!keyConfigured || mapsError) {
    const selectedPropCoords = selectedVisit?.propertyId?.location?.coordinates;
    const hasSelectedPropCoords =
      typeof selectedPropCoords?.latitude === 'number' &&
      typeof selectedPropCoords?.longitude === 'number';
    const hasSelectedCheckIn =
      Boolean(selectedVisit?.checkIn?.captured) &&
      typeof selectedVisit?.checkIn?.latitude === 'number';
    const hasSelectedCheckOut =
      Boolean(selectedVisit?.checkOut?.captured) &&
      typeof selectedVisit?.checkOut?.latitude === 'number';

    return (
      <div
        className={`w-full ${heightClass} rounded-xl border border-[#E8E2D5] bg-gradient-to-b from-[#FCF8EF]/70 to-white shadow-card flex flex-col overflow-hidden`}
      >
        <div className="px-4 py-3 border-b border-[#E8E2D5] bg-white flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#0F172A] text-[#DEC07A] flex items-center justify-center flex-shrink-0">
              <MapPin size={16} />
            </div>
            <div>
              <h3 className="text-xs sm:text-sm font-extrabold text-[#182230] m-0">
                Manual Location &amp; Coordinates View
              </h3>
              <p className="text-[11px] text-[#667085] m-0">
                Showing stored latitude &amp; longitude coordinates (no Google Maps API key required)
              </p>
            </div>
          </div>
          <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#FCF8EF] border border-[#DEC07A] text-[#8C671D]">
            {mappableVisits.length} Visit(s) • {validProperties.length} Property Pin(s)
          </span>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {selectedVisit && (
            <div className="bg-white rounded-xl border border-[#DEC07A] p-4 shadow-subtle space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#8C671D] block">
                    Selected Visit • {selectedVisit.visitCode}
                  </span>
                  <h4 className="text-sm font-extrabold text-[#182230] m-0">
                    {selectedVisit.assignedTo?.firstName} {selectedVisit.assignedTo?.lastName} —{' '}
                    {selectedVisit.visitorName}
                  </h4>
                  <span className="text-xs text-[#667085]">
                    {selectedVisit.propertyId?.title} (#{selectedVisit.propertyId?.unitNumber})
                  </span>
                </div>
                <StatusTag status={selectedVisit.status} />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs">
                {/* Check-In Coordinates */}
                <div className="rounded-lg border border-[#E8E2D5] bg-[#F8F8F6] p-2.5 space-y-1">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[10px] font-bold uppercase text-emerald-700">Check-In</span>
                    {selectedVisit.checkIn?.serverTimestamp && (
                      <GpsVerificationBadge
                        status={selectedVisit.checkIn.verificationStatus}
                        isManuallyOverridden={selectedVisit.checkIn.isManuallyOverridden}
                        compact
                      />
                    )}
                  </div>
                  {hasSelectedCheckIn ? (
                    <>
                      <div className="font-mono text-[11px] font-bold text-[#182230]">
                        {selectedVisit.checkIn.latitude.toFixed(6)},{' '}
                        {selectedVisit.checkIn.longitude.toFixed(6)}
                      </div>
                      <div className="text-[10px] text-[#475569]">
                        Dist:{' '}
                        <strong>
                          {selectedVisit.checkIn.distanceFromProperty != null
                            ? `${selectedVisit.checkIn.distanceFromProperty}m`
                            : 'N/A'}
                        </strong>
                      </div>
                      <a
                        href={`https://www.google.com/maps?q=${selectedVisit.checkIn.latitude},${selectedVisit.checkIn.longitude}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-[#8C671D] hover:underline"
                      >
                        Open in Maps <ExternalLink size={11} />
                      </a>
                    </>
                  ) : (
                    <span className="text-[11px] text-[#737373] block">No Check-In Coordinates</span>
                  )}
                </div>

                {/* Check-Out Coordinates */}
                <div className="rounded-lg border border-[#E8E2D5] bg-[#F8F8F6] p-2.5 space-y-1">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[10px] font-bold uppercase text-blue-700">Check-Out</span>
                    {selectedVisit.checkOut?.serverTimestamp && (
                      <GpsVerificationBadge
                        status={selectedVisit.checkOut.verificationStatus}
                        isManuallyOverridden={selectedVisit.checkOut.isManuallyOverridden}
                        compact
                      />
                    )}
                  </div>
                  {hasSelectedCheckOut ? (
                    <>
                      <div className="font-mono text-[11px] font-bold text-[#182230]">
                        {selectedVisit.checkOut.latitude.toFixed(6)},{' '}
                        {selectedVisit.checkOut.longitude.toFixed(6)}
                      </div>
                      <div className="text-[10px] text-[#475569]">
                        Dist:{' '}
                        <strong>
                          {selectedVisit.checkOut.distanceFromProperty != null
                            ? `${selectedVisit.checkOut.distanceFromProperty}m`
                            : 'N/A'}
                        </strong>
                      </div>
                      <a
                        href={`https://www.google.com/maps?q=${selectedVisit.checkOut.latitude},${selectedVisit.checkOut.longitude}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-[#8C671D] hover:underline"
                      >
                        Open in Maps <ExternalLink size={11} />
                      </a>
                    </>
                  ) : (
                    <span className="text-[11px] text-[#737373] block">No Check-Out Coordinates</span>
                  )}
                </div>

                {/* Property Coordinates */}
                <div className="rounded-lg border border-[#E8E2D5] bg-[#FCF8EF] p-2.5 space-y-1">
                  <span className="text-[10px] font-bold uppercase text-[#8C671D] block">
                    Property Geofence
                  </span>
                  {hasSelectedPropCoords ? (
                    <>
                      <div className="font-mono text-[11px] font-bold text-[#182230]">
                        {selectedPropCoords.latitude.toFixed(6)},{' '}
                        {selectedPropCoords.longitude.toFixed(6)}
                      </div>
                      <div className="text-[10px] text-[#475569]">
                        Radius:{' '}
                        <strong>
                          {selectedVisit.propertyId?.location?.geofenceRadiusMeters || 100}m
                        </strong>
                      </div>
                      <a
                        href={`https://www.google.com/maps?q=${selectedPropCoords.latitude},${selectedPropCoords.longitude}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-[#8C671D] hover:underline"
                      >
                        Open in Maps <ExternalLink size={11} />
                      </a>
                    </>
                  ) : (
                    <span className="text-[11px] text-amber-800 block">
                      Property Coordinates Not Set
                    </span>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Recorded Visits List */}
          <div>
            <h4 className="text-[11px] font-extrabold uppercase tracking-wider text-[#667085] mb-2">
              Recorded Visit Coordinates ({mappableVisits.length})
            </h4>
            {mappableVisits.length === 0 ? (
              <div className="rounded-lg border border-dashed border-[#E8E2D5] bg-white p-6 text-center text-xs text-[#737373]">
                No visits have captured coordinates yet. Use <strong>Check In</strong> or{' '}
                <strong>Check Out</strong> on Site Visits to enter Latitude &amp; Longitude.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {mappableVisits.map((v) => {
                  const { label, capture } = getVisitMarkerVisual(v);
                  const isSel = selectedVisit && String(selectedVisit._id) === String(v._id);
                  return (
                    <div
                      key={v._id}
                      onClick={() => onSelectVisit && onSelectVisit(v)}
                      className={`cursor-pointer rounded-lg border p-3 transition-colors ${
                        isSel
                          ? 'bg-[#FCF8EF] border-[#B88A2E]'
                          : 'bg-white border-[#E8E2D5] hover:bg-[#FCF8EF]/50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="text-xs font-bold text-[#182230] truncate">
                          {v.assignedTo?.firstName} {v.assignedTo?.lastName}
                        </span>
                        <span className="text-[10px] font-bold text-[#8C671D]">{v.visitCode}</span>
                      </div>
                      <div className="text-[11px] text-[#475569] truncate mb-1">
                        {v.visitorName} • {v.propertyId?.title}
                      </div>
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="font-mono font-semibold text-[#182230]">
                          {capture.latitude.toFixed(5)}, {capture.longitude.toFixed(5)}
                        </span>
                        <a
                          href={`https://www.google.com/maps?q=${capture.latitude},${capture.longitude}`}
                          target="_blank"
                          rel="noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1 font-bold text-[#8C671D] hover:underline"
                        >
                          Maps <ExternalLink size={10} />
                        </a>
                      </div>
                      <div className="mt-1.5 flex items-center justify-between gap-1">
                        <span className="text-[10px] text-[#667085]">{label}</span>
                        <GpsVerificationBadge
                          status={capture.verificationStatus}
                          isManuallyOverridden={capture.isManuallyOverridden}
                          compact
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Configured Property Geofences */}
          {showAllProperties && validProperties.length > 0 && (
            <div>
              <h4 className="text-[11px] font-extrabold uppercase tracking-wider text-[#667085] mb-2">
                Configured Property Coordinates ({validProperties.length})
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {validProperties.map((p) => {
                  const lat = p.location.coordinates.latitude;
                  const lng = p.location.coordinates.longitude;
                  return (
                    <div
                      key={p._id}
                      className="rounded-lg border border-[#E8E2D5] bg-white p-3 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[#182230] truncate">{p.title}</div>
                        <div className="font-mono text-[11px] text-emerald-700">
                          {lat.toFixed(5)}, {lng.toFixed(5)} ({p.location.geofenceRadiusMeters || 100}m)
                        </div>
                      </div>
                      <a
                        href={`https://www.google.com/maps?q=${lat},${lng}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-[#8C671D] hover:underline flex-shrink-0"
                      >
                        Maps <ExternalLink size={11} />
                      </a>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  const selectedHasNoGps =
    selectedVisit &&
    !selectedVisit.checkIn?.captured &&
    !selectedVisit.checkOut?.captured;

  return (
    <div className={`relative w-full ${heightClass} rounded-xl overflow-hidden border border-[#E8E2D5] bg-[#F1F5F9] shadow-card`}>
      {/* Map Canvas */}
      <div ref={mapContainerRef} className="w-full h-full" />

      {/* Top-Left Map Type & Cluster Controls */}
      <div className="absolute top-3 left-3 z-10 flex flex-wrap items-center gap-1.5">
        <div className="bg-white/95 backdrop-blur-sm border border-[#E8E2D5] rounded-lg p-1 shadow-md flex items-center gap-1">
          {[
            { id: 'roadmap', label: 'Roadmap', icon: MapIcon },
            { id: 'satellite', label: 'Satellite', icon: Satellite },
            { id: 'hybrid', label: 'Hybrid', icon: Layers },
          ].map((mode) => {
            const Icon = mode.icon;
            const active = mapType === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => setMapType(mode.id)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-bold flex items-center gap-1 transition-all ${
                  active
                    ? 'bg-[#0F172A] text-[#DEC07A]'
                    : 'text-[#475569] hover:bg-[#FCF8EF] hover:text-[#8C671D]'
                }`}
              >
                <Icon size={12} />
                <span>{mode.label}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setClusterEnabled((prev) => !prev)}
          className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border shadow-md transition-all ${
            clusterEnabled
              ? 'bg-[#FCF8EF] border-[#DEC07A] text-[#8C671D]'
              : 'bg-white/95 border-[#E8E2D5] text-[#475569]'
          }`}
        >
          Clusters: {clusterEnabled ? 'ON' : 'OFF'}
        </button>
      </div>

      {/* Top-Right Zoom & Fit Controls */}
      <div className="absolute top-3 right-3 z-10 flex flex-col gap-1.5">
        <button
          type="button"
          onClick={fitAllVisibleMarkers}
          title="Fit Visible Markers"
          className="bg-white/95 backdrop-blur-sm hover:bg-[#FCF8EF] text-[#182230] border border-[#E8E2D5] rounded-lg px-2.5 py-1.5 shadow-md text-[11px] font-bold flex items-center gap-1"
        >
          <Maximize2 size={13} className="text-[#B88A2E]" /> Fit All
        </button>
        <div className="bg-white/95 backdrop-blur-sm border border-[#E8E2D5] rounded-lg shadow-md flex flex-col overflow-hidden self-end">
          <button
            type="button"
            onClick={() => mapInstanceRef.current?.setZoom((mapInstanceRef.current.getZoom() || 12) + 1)}
            className="p-1.5 hover:bg-[#FCF8EF] text-[#182230] border-b border-[#E8E2D5]"
            title="Zoom In"
          >
            <ZoomIn size={15} />
          </button>
          <button
            type="button"
            onClick={() => mapInstanceRef.current?.setZoom((mapInstanceRef.current.getZoom() || 12) - 1)}
            className="p-1.5 hover:bg-[#FCF8EF] text-[#182230]"
            title="Zoom Out"
          >
            <ZoomOut size={15} />
          </button>
        </div>
      </div>

      {/* No GPS Record Warning Banner */}
      {selectedHasNoGps && (
        <div className="absolute top-16 left-1/2 -translate-x-1/2 z-10 bg-white/95 backdrop-blur-md border border-amber-300 text-amber-900 px-3.5 py-2 rounded-lg shadow-lg flex items-center gap-2 text-xs font-semibold">
          <MapPinOff size={15} className="text-amber-600 flex-shrink-0" />
          <span>No GPS Record Available for {selectedVisit.visitCode} (Showing property location only if configured)</span>
        </div>
      )}

      {/* Floating Marker Detail Card */}
      {floatingCard && floatingCard.kind === 'visit' && (
        <div className="absolute bottom-12 left-3 z-10 w-80 max-w-[calc(100%-24px)] bg-white/95 backdrop-blur-md rounded-xl border border-[#DEC07A] shadow-xl p-3.5 text-xs">
          <div className="flex items-start justify-between gap-2 mb-2">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#8C671D] block">
                {floatingCard.visit.visitCode} • {floatingCard.isCheckOut ? 'Check-Out Location' : 'Check-In Location'}
              </span>
              <h4 className="font-extrabold text-sm text-[#182230] m-0 flex items-center gap-1.5">
                <User size={13} className="text-[#B88A2E]" />
                {floatingCard.visit.assignedTo?.firstName} {floatingCard.visit.assignedTo?.lastName}
              </h4>
            </div>
            <button
              type="button"
              onClick={() => setFloatingCard(null)}
              className="p-1 rounded hover:bg-gray-100 text-gray-500"
            >
              <X size={14} />
            </button>
          </div>

          <div className="space-y-1.5 text-[11px] text-[#475569] mb-2.5">
            <div className="flex items-center gap-1.5">
              <Users2 size={12} className="text-gray-400" />
              <span>Customer: <strong className="text-[#182230]">{floatingCard.visit.visitorName}</strong></span>
            </div>
            <div className="flex items-center gap-1.5">
              <Building2 size={12} className="text-gray-400" />
              <span className="truncate">
                Property: <strong className="text-[#182230]">{floatingCard.visit.propertyId?.title}</strong>
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 mb-2.5">
            <StatusTag status={floatingCard.visit.status} />
            <GpsVerificationBadge
              status={floatingCard.capture?.verificationStatus}
              isManuallyOverridden={floatingCard.capture?.isManuallyOverridden}
              compact
            />
          </div>

          <div className="grid grid-cols-2 gap-2 bg-[#FCF8EF] border border-[#F5EBD3] rounded-lg p-2 text-[10px]">
            <div>
              <span className="text-[#737373] block">Captured Time</span>
              <span className="font-bold text-[#182230] flex items-center gap-1 mt-0.5">
                <Clock size={10} />
                {floatingCard.capture?.serverTimestamp
                  ? new Date(floatingCard.capture.serverTimestamp).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })
                  : 'N/A'}
              </span>
            </div>
            <div>
              <span className="text-[#737373] block">Accuracy / Distance</span>
              <span className="font-bold text-[#182230] flex items-center gap-1 mt-0.5">
                <Crosshair size={10} />
                {floatingCard.capture?.accuracy != null ? `±${floatingCard.capture.accuracy}m` : 'N/A'}
                {' • '}
                <Ruler size={10} />
                {floatingCard.capture?.distanceFromProperty != null
                  ? `${floatingCard.capture.distanceFromProperty}m`
                  : 'N/A'}
              </span>
            </div>
          </div>

          {buildPropertyNavigationUrl(floatingCard.visit.propertyId) && (
            <a
              href={buildPropertyNavigationUrl(floatingCard.visit.propertyId)}
              target="_blank"
              rel="noreferrer"
              className="mt-2.5 w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0F172A] text-[#DEC07A] font-bold text-[11px] hover:bg-[#1E293B] transition-colors"
            >
              <Navigation size={12} /> Navigate to Property
            </a>
          )}
        </div>
      )}

      {floatingCard && floatingCard.kind === 'property' && (
        <div className="absolute bottom-12 left-3 z-10 w-72 bg-white/95 backdrop-blur-md rounded-xl border border-[#DEC07A] shadow-xl p-3 text-xs">
          <div className="flex items-start justify-between gap-2 mb-1.5">
            <div>
              <span className="text-[10px] font-bold uppercase text-[#8C671D] block">
                {floatingCard.property.propertyCode}
              </span>
              <h4 className="font-extrabold text-sm text-[#182230] m-0">{floatingCard.property.title}</h4>
            </div>
            <button type="button" onClick={() => setFloatingCard(null)} className="p-1 rounded hover:bg-gray-100">
              <X size={14} />
            </button>
          </div>
          <p className="text-[11px] text-[#667085] m-0 mb-2">
            Unit #{floatingCard.property.unitNumber} • Geofence Radius:{' '}
            <strong>{floatingCard.property.location?.geofenceRadiusMeters || 100}m</strong>
          </p>
          {buildPropertyNavigationUrl(floatingCard.property) && (
            <a
              href={buildPropertyNavigationUrl(floatingCard.property)}
              target="_blank"
              rel="noreferrer"
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0F172A] text-[#DEC07A] font-bold text-[11px]"
            >
              <Navigation size={12} /> Navigate to Property
            </a>
          )}
        </div>
      )}

      {/* Bottom Legend Bar */}
      <div className="absolute bottom-2.5 right-3 z-10 bg-white/90 backdrop-blur-sm border border-[#E8E2D5] rounded-lg px-2.5 py-1 shadow-sm hidden sm:flex items-center gap-3 text-[10px] font-semibold text-[#475569]">
        <span className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-full bg-[#0F172A] border border-[#DEC07A]" /> Property
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Check-In
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-full bg-blue-600" /> Check-Out
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-full bg-orange-500" /> Outside Geofence
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Poor Accuracy
        </span>
      </div>
    </div>
  );
};
