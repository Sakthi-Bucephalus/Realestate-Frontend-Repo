import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Input, Select, DatePicker, Button, Empty, Spin } from 'antd';
import {
  Search,
  MapPin,
  MapPinOff,
  Building2,
  Clock,
  RefreshCw,
  Settings2,
} from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { StatusTag } from '../../components/common/StatusTag';
import { SiteVisitSubNav } from '../../components/gps/SiteVisitSubNav';
import { GoogleMapViewport } from '../../components/gps/GoogleMapViewport';
import { GpsVerificationBadge } from '../../components/gps/GpsVerificationBadge';
import { PropertyGpsPickerModal } from '../../components/gps/PropertyGpsPickerModal';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

const PROPERTY_GPS_ROLES = [
  'managing_director',
  'owner',
  'md',
  'director',
  'business_manager',
  'zonal_manager',
  'admin',
];

export const GpsLocationMapPage = () => {
  const { user, isMD, hasPermission } = useAuth();
  const canConfigurePropertyGps =
    isMD || PROPERTY_GPS_ROLES.includes(user?.role) || hasPermission('properties.edit');

  const [search, setSearch] = useState('');
  const [zone, setZone] = useState('');
  const [gpsStatus, setGpsStatus] = useState('');
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedVisitId, setSelectedVisitId] = useState('');
  const [focusTrigger, setFocusTrigger] = useState(0);
  const [activeTab, setActiveTab] = useState('visits'); // visits | properties
  const [gpsPickerProperty, setGpsPickerProperty] = useState(null);

  const { data, isLoading, isFetching, refetch } = useQuery({
    queryKey: [
      'gps-map-records',
      search,
      zone,
      gpsStatus,
      selectedDate ? selectedDate.format('YYYY-MM-DD') : '',
    ],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (zone) params.append('zone', zone);
      if (gpsStatus) params.append('gpsStatus', gpsStatus);
      if (selectedDate) params.append('date', selectedDate.format('YYYY-MM-DD'));
      const res = await api.get(`/site-visits/gps/map-records?${params.toString()}`);
      return res.data.data;
    },
  });

  const visits = data?.visits || [];
  const properties = data?.properties || [];
  const filterOptions = data?.filterOptions || { zones: [] };

  const selectedVisit = useMemo(
    () => visits.find((v) => String(v._id) === String(selectedVisitId)) || null,
    [visits, selectedVisitId]
  );

  const unconfiguredProperties = useMemo(
    () => properties.filter((p) => !p.gpsConfigured),
    [properties]
  );

  return (
    <div className="space-y-4">
      <PageHeader
        title="GPS Location Map & Property Geofences"
        subtitle="Explore configured property geofences alongside explicit check-in and check-out visit coordinates."
        extra={
          <Button
            icon={<RefreshCw size={14} className={isFetching ? 'animate-spin' : ''} />}
            onClick={() => refetch()}
            className="font-semibold text-xs h-9 border-[#DEC07A] text-[#8C671D]"
          >
            Refresh Map Data
          </Button>
        }
      />

      <SiteVisitSubNav />

      <div className="bg-white p-3.5 rounded-xl border border-[#E8E2D5] shadow-subtle flex flex-wrap gap-2.5 items-center">
        <Input
          placeholder="Search visit code, visitor, employee, property..."
          prefix={<Search size={14} className="text-gray-400" />}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full sm:w-64"
          allowClear
        />
        <Select
          placeholder="All Zones"
          value={zone || undefined}
          onChange={(v) => setZone(v || '')}
          className="w-full sm:w-40"
          allowClear
        >
          {filterOptions.zones.map((z) => (
            <Select.Option key={z} value={z}>
              {z}
            </Select.Option>
          ))}
        </Select>
        <Select
          placeholder="All GPS Statuses"
          value={gpsStatus || undefined}
          onChange={(v) => setGpsStatus(v || '')}
          className="w-full sm:w-52"
          allowClear
        >
          {[
            'GPS Verified',
            'Outside Property Location',
            'Poor GPS Accuracy',
            'Property GPS Not Configured',
            'Manually Overridden',
            'No GPS',
          ].map((s) => (
            <Select.Option key={s} value={s}>
              {s}
            </Select.Option>
          ))}
        </Select>
        <DatePicker
          placeholder="Visit Date"
          value={selectedDate}
          onChange={setSelectedDate}
          className="w-full sm:w-40"
        />
        <div className="ml-auto flex items-center gap-3 text-xs font-semibold text-[#475569]">
          <span>Properties Configured: {properties.length - unconfiguredProperties.length}/{properties.length}</span>
          <span>Visits: {visits.length}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left List */}
        <div className="lg:col-span-4 bg-white rounded-xl border border-[#E8E2D5] shadow-card flex flex-col overflow-hidden h-[620px]">
          <div className="p-2 border-b border-[#E8E2D5] bg-[#FCF8EF]/60 flex gap-1">
            <button
              type="button"
              onClick={() => setActiveTab('visits')}
              className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                activeTab === 'visits' ? 'bg-[#0F172A] text-[#DEC07A]' : 'text-[#667085]'
              }`}
            >
              Visits ({visits.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('properties')}
              className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                activeTab === 'properties' ? 'bg-[#0F172A] text-[#DEC07A]' : 'text-[#667085]'
              }`}
            >
              Properties ({properties.length})
            </button>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-[#F5EBD3]">
            {isLoading ? (
              <div className="h-full flex items-center justify-center">
                <Spin />
              </div>
            ) : activeTab === 'visits' ? (
              visits.length === 0 ? (
                <div className="p-8 text-center">
                  <Empty description="No matching visits" image={Empty.PRESENTED_IMAGE_SIMPLE} />
                </div>
              ) : (
                visits.map((v) => {
                  const isSel = selectedVisit && String(selectedVisit._id) === String(v._id);
                  return (
                    <button
                      key={v._id}
                      type="button"
                      onClick={() => {
                        setSelectedVisitId(v._id);
                        setFocusTrigger((p) => p + 1);
                      }}
                      className={`w-full text-left p-3 transition-colors hover:bg-[#FCF8EF]/70 ${
                        isSel ? 'bg-[#FCF8EF] border-l-4 border-[#B88A2E]' : 'bg-white'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1 mb-0.5">
                        <span className="font-bold text-xs text-[#182230] truncate">
                          {v.assignedTo?.firstName} {v.assignedTo?.lastName}
                        </span>
                        <span className="text-[10px] font-bold text-[#8C671D]">{v.visitCode}</span>
                      </div>
                      <p className="text-[11px] text-[#475569] m-0 truncate">
                        {v.visitorName} • {v.propertyId?.title}
                      </p>
                      <div className="flex flex-wrap items-center gap-1 mt-1.5">
                        <StatusTag status={v.status} />
                        <GpsVerificationBadge
                          status={
                            v.checkOut?.serverTimestamp
                              ? v.checkOut.verificationStatus
                              : v.checkIn?.verificationStatus || 'Pending'
                          }
                          isManuallyOverridden={
                            v.checkOut?.isManuallyOverridden || v.checkIn?.isManuallyOverridden
                          }
                          compact
                        />
                      </div>
                      <span className="text-[10px] text-[#737373] mt-1 flex items-center gap-1">
                        <Clock size={10} />
                        {new Date(v.scheduledTime).toLocaleString([], {
                          dateStyle: 'short',
                          timeStyle: 'short',
                        })}
                      </span>
                    </button>
                  );
                })
              )
            ) : properties.length === 0 ? (
              <div className="p-8 text-center">
                <Empty description="No properties found" image={Empty.PRESENTED_IMAGE_SIMPLE} />
              </div>
            ) : (
              properties.map((p) => (
                <div key={p._id} className="p-3 flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <Building2 size={13} className="text-[#B88A2E] flex-shrink-0" />
                      <span className="font-bold text-xs text-[#182230] truncate">{p.title}</span>
                    </div>
                    <span className="text-[11px] text-[#667085] block">
                      Unit #{p.unitNumber} • {p.location?.city || 'Location unset'}
                    </span>
                    {p.gpsConfigured ? (
                      <span className="text-[10px] font-semibold text-emerald-700 inline-flex items-center gap-1 mt-1">
                        <MapPin size={10} />
                        {p.location.coordinates.latitude.toFixed(5)},{' '}
                        {p.location.coordinates.longitude.toFixed(5)} ({p.location.geofenceRadiusMeters || 100}m)
                      </span>
                    ) : (
                      <span className="text-[10px] font-semibold text-amber-700 inline-flex items-center gap-1 mt-1">
                        <MapPinOff size={10} /> Property GPS Location Not Configured
                      </span>
                    )}
                  </div>
                  {canConfigurePropertyGps && (
                    <Button
                      size="small"
                      icon={<Settings2 size={12} />}
                      onClick={() => setGpsPickerProperty(p)}
                      className="text-[11px] font-semibold border-[#DEC07A] text-[#8C671D] flex-shrink-0"
                    >
                      {p.gpsConfigured ? 'Edit' : 'Set GPS'}
                    </Button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Map Canvas */}
        <div className="lg:col-span-8">
          <GoogleMapViewport
            visits={visits}
            properties={properties}
            selectedVisit={selectedVisit}
            onSelectVisit={(v) => {
              setSelectedVisitId(v._id);
              setFocusTrigger((p) => p + 1);
            }}
            focusTrigger={focusTrigger}
            showAllProperties
            heightClass="h-[620px]"
          />
        </div>
      </div>

      <PropertyGpsPickerModal
        open={Boolean(gpsPickerProperty)}
        property={gpsPickerProperty}
        onClose={() => setGpsPickerProperty(null)}
        onSuccess={() => refetch()}
      />
    </div>
  );
};
