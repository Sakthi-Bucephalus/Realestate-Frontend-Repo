import React, { useEffect, useRef, useState } from 'react';
import { Modal, Form, Input, InputNumber, Button, message, Alert, Divider } from 'antd';
import { MapPin, Crosshair, Search, History, CheckCircle2, ExternalLink } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { loadGoogleMaps, isGoogleMapsConfigured } from '../../utils/googleMapsLoader';
import { captureBrowserGps } from '../../utils/geolocation';
import api from '../../services/api';

export const PropertyGpsPickerModal = ({ open, onClose, property, onSuccess }) => {
  const queryClient = useQueryClient();
  const [form] = Form.useForm();
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markerRef = useRef(null);
  const circleRef = useRef(null);
  const searchInputRef = useRef(null);

  const [mapsReady, setMapsReady] = useState(false);
  const [mapsError, setMapsError] = useState('');
  const [locating, setLocating] = useState(false);

  const keyConfigured = isGoogleMapsConfigured();

  useEffect(() => {
    if (!open || !property) return;
    const coords = property.location?.coordinates;
    form.setFieldsValue({
      latitude: typeof coords?.latitude === 'number' ? coords.latitude : undefined,
      longitude: typeof coords?.longitude === 'number' ? coords.longitude : undefined,
      geofenceRadiusMeters: property.location?.geofenceRadiusMeters || 100,
      address: property.location?.address || '',
      locality: property.location?.locality || '',
      city: property.location?.city || '',
      reason: '',
    });
  }, [open, property, form]);

  const updateMapMarker = (lat, lng, radius = 100) => {
    const map = mapInstanceRef.current;
    const gmaps = window.google?.maps;
    if (!map || !gmaps || typeof lat !== 'number' || typeof lng !== 'number') return;

    const pos = { lat, lng };
    if (!markerRef.current) {
      markerRef.current = new gmaps.Marker({
        position: pos,
        map,
        draggable: true,
        title: property?.title || 'Property Location',
      });
      markerRef.current.addListener('dragend', (e) => {
        const newLat = Number(e.latLng.lat().toFixed(7));
        const newLng = Number(e.latLng.lng().toFixed(7));
        form.setFieldsValue({ latitude: newLat, longitude: newLng });
        if (circleRef.current) circleRef.current.setCenter({ lat: newLat, lng: newLng });
      });
    } else {
      markerRef.current.setPosition(pos);
    }

    if (!circleRef.current) {
      circleRef.current = new gmaps.Circle({
        map,
        center: pos,
        radius,
        strokeColor: '#B88A2E',
        strokeWeight: 2,
        fillColor: '#DEC07A',
        fillOpacity: 0.2,
      });
    } else {
      circleRef.current.setCenter(pos);
      circleRef.current.setRadius(radius);
    }

    map.panTo(pos);
    map.setZoom(16);
  };

  useEffect(() => {
    if (!open || !keyConfigured) return undefined;
    let cancelled = false;

    loadGoogleMaps()
      .then((gmaps) => {
        if (cancelled || !mapRef.current) return;
        const coords = property?.location?.coordinates;
        const hasCoords = typeof coords?.latitude === 'number' && typeof coords?.longitude === 'number';
        const initialCenter = hasCoords
          ? { lat: coords.latitude, lng: coords.longitude }
          : { lat: 17.385, lng: 78.4867 };

        const map = new gmaps.Map(mapRef.current, {
          center: initialCenter,
          zoom: hasCoords ? 16 : 6,
          gestureHandling: 'greedy',
        });

        mapInstanceRef.current = map;
        markerRef.current = null;
        circleRef.current = null;

        if (hasCoords) {
          updateMapMarker(
            coords.latitude,
            coords.longitude,
            property?.location?.geofenceRadiusMeters || 100
          );
        }

        map.addListener('click', (e) => {
          const lat = Number(e.latLng.lat().toFixed(7));
          const lng = Number(e.latLng.lng().toFixed(7));
          const rad = form.getFieldValue('geofenceRadiusMeters') || 100;
          form.setFieldsValue({ latitude: lat, longitude: lng });
          updateMapMarker(lat, lng, rad);
        });

        if (searchInputRef.current && gmaps.places?.Autocomplete) {
          const autocomplete = new gmaps.places.Autocomplete(searchInputRef.current);
          autocomplete.addListener('place_changed', () => {
            const place = autocomplete.getPlace();
            if (place.geometry?.location) {
              const lat = Number(place.geometry.location.lat().toFixed(7));
              const lng = Number(place.geometry.location.lng().toFixed(7));
              const rad = form.getFieldValue('geofenceRadiusMeters') || 100;
              form.setFieldsValue({
                latitude: lat,
                longitude: lng,
                address: place.formatted_address || form.getFieldValue('address'),
              });
              updateMapMarker(lat, lng, rad);
            }
          });
        }

        setMapsReady(true);
      })
      .catch((err) => {
        if (!cancelled) setMapsError(err.message);
      });

    return () => {
      cancelled = true;
    };
  }, [open, keyConfigured, property?._id]);

  const saveMutation = useMutation({
    mutationFn: (payload) => api.patch(`/properties/${property._id}/gps`, payload),
    onSuccess: (res) => {
      message.success('Property GPS coordinates & geofence updated');
      queryClient.invalidateQueries(['properties']);
      queryClient.invalidateQueries(['gps-map-records']);
      queryClient.invalidateQueries(['gps-monitoring']);
      if (onSuccess) onSuccess(res.data.data);
      onClose();
    },
    onError: (err) => {
      message.error(err.response?.data?.message || 'Failed to save property GPS');
    },
  });

  const handleUseCurrentGps = async () => {
    setLocating(true);
    try {
      const coords = await captureBrowserGps();
      const rad = form.getFieldValue('geofenceRadiusMeters') || 100;
      form.setFieldsValue({ latitude: coords.latitude, longitude: coords.longitude });
      if (mapsReady) updateMapMarker(coords.latitude, coords.longitude, rad);
      message.success(`Captured current GPS (±${coords.accuracy ?? '?'}m)`);
    } catch (err) {
      message.error(err.message || 'Unable to capture current GPS');
    } finally {
      setLocating(false);
    }
  };

  const hasExistingGps =
    typeof property?.location?.coordinates?.latitude === 'number' &&
    typeof property?.location?.coordinates?.longitude === 'number';

  return (
    <Modal
      title={
        <div className="flex items-center gap-2">
          <MapPin className="text-[#B88A2E]" size={18} />
          <span className="font-bold text-base text-[#262626]">
            Configure Property GPS Location — {property?.title}
          </span>
        </div>
      }
      open={open}
      onCancel={onClose}
      footer={null}
      width="95%"
      style={{ maxWidth: 760 }}
      destroyOnClose
    >
      <div className="space-y-4 mt-3">
        {!hasExistingGps && (
          <Alert
            type="warning"
            showIcon
            message="Property GPS Location Not Configured"
            description="Select a pin on the map, search the property address, or enter exact coordinates to enable 100m geofence verification."
          />
        )}

        {keyConfigured && !mapsError ? (
          <div className="space-y-2">
            <div className="relative">
              <Search size={15} className="absolute left-3 top-2.5 text-gray-400 z-10" />
              <input
                ref={searchInputRef}
                type="text"
                placeholder="Search property address or landmark on Google Maps..."
                className="w-full h-9 pl-9 pr-3 text-xs rounded-lg border border-[#E8E2D5] focus:outline-none focus:border-[#B88A2E]"
              />
            </div>
            <div
              ref={mapRef}
              className="w-full h-64 rounded-xl border border-[#E8E2D5] bg-slate-100"
            />
            <p className="text-[11px] text-[#737373] m-0">
              Tip: Click anywhere on the map or drag the pin to adjust exact property coordinates.
            </p>
          </div>
        ) : (
          <div className="bg-[#FCF8EF] border border-[#DEC07A]/60 rounded-xl p-3.5 text-xs space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-bold text-[#8C671D]">
                Manual Coordinate Mode (No Map API Key Needed)
              </span>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                  [
                    property?.location?.address,
                    property?.location?.locality,
                    property?.location?.city,
                    property?.title,
                  ]
                    .filter(Boolean)
                    .join(', ') || 'India'
                )}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-bold text-[#8C671D] hover:underline"
              >
                Find Lat/Lng on Google Maps <ExternalLink size={11} />
              </a>
            </div>
            <p className="m-0 text-[11px] text-[#475569] leading-relaxed">
              Enter the property&apos;s <strong>Latitude</strong> and <strong>Longitude</strong> manually below (or click{' '}
              <strong>Use Current Device Location</strong>). Right-click any spot on Google Maps to copy its coordinates.
            </p>
          </div>
        )}

        <Form
          form={form}
          layout="vertical"
          onFinish={(values) => saveMutation.mutate(values)}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-[#262626]">Exact Coordinates & Geofence</span>
            <Button
              size="small"
              icon={<Crosshair size={13} />}
              loading={locating}
              onClick={handleUseCurrentGps}
              className="text-xs font-semibold border-[#DEC07A] text-[#8C671D]"
            >
              Use Current Device Location
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Form.Item
              name="latitude"
              label={<span className="text-xs font-semibold">Latitude</span>}
              rules={[{ required: true, message: 'Latitude is required' }]}
            >
              <InputNumber
                step={0.000001}
                placeholder="e.g. 17.385044"
                className="w-full"
                onChange={(v) => {
                  const lng = form.getFieldValue('longitude');
                  const rad = form.getFieldValue('geofenceRadiusMeters') || 100;
                  if (typeof v === 'number' && typeof lng === 'number' && mapsReady) {
                    updateMapMarker(v, lng, rad);
                  }
                }}
              />
            </Form.Item>

            <Form.Item
              name="longitude"
              label={<span className="text-xs font-semibold">Longitude</span>}
              rules={[{ required: true, message: 'Longitude is required' }]}
            >
              <InputNumber
                step={0.000001}
                placeholder="e.g. 78.486671"
                className="w-full"
                onChange={(v) => {
                  const lat = form.getFieldValue('latitude');
                  const rad = form.getFieldValue('geofenceRadiusMeters') || 100;
                  if (typeof lat === 'number' && typeof v === 'number' && mapsReady) {
                    updateMapMarker(lat, v, rad);
                  }
                }}
              />
            </Form.Item>

            <Form.Item
              name="geofenceRadiusMeters"
              label={<span className="text-xs font-semibold">Geofence Radius (meters)</span>}
              rules={[{ required: true }]}
            >
              <InputNumber
                min={10}
                max={5000}
                className="w-full"
                onChange={(r) => {
                  if (circleRef.current && typeof r === 'number') {
                    circleRef.current.setRadius(r);
                  }
                }}
              />
            </Form.Item>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Form.Item
              name="address"
              label={<span className="text-xs font-semibold">Street / Site Address (Optional)</span>}
            >
              <Input placeholder="Plot address / Google Maps formatted address" />
            </Form.Item>
            <Form.Item
              name="reason"
              label={<span className="text-xs font-semibold">Update Reason (Audit Log)</span>}
            >
              <Input placeholder="e.g. Initial site boundary survey" />
            </Form.Item>
          </div>

          <Button
            type="primary"
            htmlType="submit"
            loading={saveMutation.isPending}
            icon={<CheckCircle2 size={15} />}
            className="w-full h-10 font-bold"
          >
            Save Property GPS Coordinates
          </Button>
        </Form>

        {property?.location?.gpsHistory?.length > 0 && (
          <>
            <Divider className="my-2" />
            <div>
              <h4 className="text-xs font-bold text-[#8C671D] uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <History size={13} /> GPS Configuration Audit History
              </h4>
              <div className="max-h-32 overflow-y-auto space-y-1.5">
                {[...property.location.gpsHistory].reverse().map((h, i) => (
                  <div
                    key={h._id || i}
                    className="text-[11px] bg-[#F8F8F6] border border-[#E8E2D5] rounded-lg px-3 py-1.5 flex items-center justify-between gap-2"
                  >
                    <div>
                      <span className="font-bold text-[#262626]">{h.changedByName || 'Manager'}</span>
                      <span className="text-[#737373]">
                        {' '}• ({h.newCoordinates?.latitude}, {h.newCoordinates?.longitude}) • {h.geofenceRadiusMeters}m
                      </span>
                      {h.reason && <span className="block text-[10px] text-[#667085]">Reason: {h.reason}</span>}
                    </div>
                    <span className="text-[10px] text-gray-500 whitespace-nowrap">
                      {new Date(h.timestamp).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </Modal>
  );
};
