import React, { useEffect, useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import {
  Input,
  Select,
  DatePicker,
  Button,
  Modal,
  Form,
  Switch,
  Tag,
  Empty,
  Spin,
  message,
} from 'antd';
import {
  Search,
  RefreshCw,
  Navigation,
  Crosshair,
  Clock,
  MapPin,
  MapPinOff,
  ShieldAlert,
  History,
  User,
  Phone,
  Building2,
  Users2,
  Ruler,
  FileText,
  Radio,
} from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { StatusTag } from '../../components/common/StatusTag';
import { SiteVisitSubNav } from '../../components/gps/SiteVisitSubNav';
import { GoogleMapViewport } from '../../components/gps/GoogleMapViewport';
import { GpsVerificationBadge } from '../../components/gps/GpsVerificationBadge';
import { PropertyGpsPickerModal } from '../../components/gps/PropertyGpsPickerModal';
import { buildPropertyNavigationUrl } from '../../utils/googleMapsLoader';
import api from '../../services/api';

const GPS_STATUS_OPTIONS = [
  'GPS Verified',
  'Outside Property Location',
  'Poor GPS Accuracy',
  'Property GPS Not Configured',
  'GPS Permission Denied',
  'GPS Unavailable',
  'Manually Overridden',
  'No GPS',
];

const VISIT_STATUS_OPTIONS = [
  'Scheduled',
  'On The Way',
  'Checked In',
  'Completed',
  'Cancelled',
  'Missed',
];

export const LiveGpsMonitoringPage = () => {
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();
  const initialVisitId = searchParams.get('visitId') || '';

  // Filters
  const [employeeSearch, setEmployeeSearch] = useState('');
  const [customerSearch, setCustomerSearch] = useState('');
  const [propertySearch, setPropertySearch] = useState('');
  const [businessUnit, setBusinessUnit] = useState('');
  const [zone, setZone] = useState('');
  const [team, setTeam] = useState('');
  const [visitStatus, setVisitStatus] = useState('');
  const [gpsStatus, setGpsStatus] = useState('');
  const [selectedDate, setSelectedDate] = useState(null);

  // UI & Selection state
  const [selectedVisitId, setSelectedVisitId] = useState(initialVisitId);
  const [focusTrigger, setFocusTrigger] = useState(0);
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [mobilePanel, setMobilePanel] = useState('map'); // 'list' | 'map' | 'details'
  const [overrideModalOpen, setOverrideModalOpen] = useState(false);
  const [auditModalOpen, setAuditModalOpen] = useState(false);
  const [gpsPickerProperty, setGpsPickerProperty] = useState(null);
  const [overrideForm] = Form.useForm();

  // Fetch authorized monitoring feed (backend polling of stored GPS records ONLY)
  const {
    data: monitoringRes,
    isLoading,
    isFetching,
    refetch,
  } = useQuery({
    queryKey: [
      'gps-monitoring',
      employeeSearch,
      customerSearch,
      propertySearch,
      businessUnit,
      zone,
      team,
      visitStatus,
      gpsStatus,
      selectedDate ? selectedDate.format('YYYY-MM-DD') : '',
    ],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (employeeSearch) params.append('employeeSearch', employeeSearch);
      if (customerSearch) params.append('customerSearch', customerSearch);
      if (propertySearch) params.append('propertySearch', propertySearch);
      if (businessUnit) params.append('businessUnit', businessUnit);
      if (zone) params.append('zone', zone);
      if (team) params.append('team', team);
      if (visitStatus) params.append('visitStatus', visitStatus);
      if (gpsStatus) params.append('gpsStatus', gpsStatus);
      if (selectedDate) params.append('date', selectedDate.format('YYYY-MM-DD'));
      const res = await api.get(`/site-visits/gps/monitoring?${params.toString()}`);
      return res.data;
    },
    refetchInterval: autoRefresh ? 15000 : false,
  });

  const visits = monitoringRes?.data || [];
  const summary = monitoringRes?.summary || {};
  const filterOptions = monitoringRes?.filterOptions || { zones: [], teams: [], businessUnits: [] };

  const selectedVisit = useMemo(() => {
    if (!visits.length) return null;
    const found = visits.find((v) => String(v._id) === String(selectedVisitId));
    return found || visits[0];
  }, [visits, selectedVisitId]);

  useEffect(() => {
    if (selectedVisit && !selectedVisitId) {
      setSelectedVisitId(selectedVisit._id);
    }
  }, [selectedVisit, selectedVisitId]);

  // Subscribe to backend SSE stream to refresh stored GPS records when Check-In/Out occurs
  useEffect(() => {
    if (!autoRefresh) return undefined;
    const token = localStorage.getItem('estateflow_token');
    if (!token || typeof EventSource === 'undefined') return undefined;

    const baseUrl = api.defaults.baseURL || '/api';
    const streamUrl = `${baseUrl.replace(/\/$/, '')}/site-visits/gps/stream?token=${encodeURIComponent(token)}`;
    const es = new EventSource(streamUrl);

    const handleGpsEvent = () => {
      queryClient.invalidateQueries(['gps-monitoring']);
      queryClient.invalidateQueries(['gps-overview']);
    };

    es.addEventListener('site_visit_gps_update', handleGpsEvent);
    es.onerror = () => {
      // Fallback polling via refetchInterval remains active
    };

    return () => {
      es.removeEventListener('site_visit_gps_update', handleGpsEvent);
      es.close();
    };
  }, [autoRefresh, queryClient]);

  // Fetch detailed audit logs for selected visit when modal opens
  const { data: visitDetailData, isLoading: detailLoading } = useQuery({
    queryKey: ['gps-visit-detail', selectedVisit?._id],
    queryFn: async () => {
      const res = await api.get(`/site-visits/gps/visits/${selectedVisit._id}`);
      return res.data.data;
    },
    enabled: Boolean(selectedVisit?._id) && auditModalOpen,
  });

  // Manual GPS Override mutation
  const overrideMutation = useMutation({
    mutationFn: ({ id, payload }) => api.post(`/site-visits/${id}/gps-override`, payload),
    onSuccess: () => {
      message.success('GPS verification manually overridden and logged');
      setOverrideModalOpen(false);
      overrideForm.resetFields();
      queryClient.invalidateQueries(['gps-monitoring']);
      queryClient.invalidateQueries(['gps-visit-detail']);
      queryClient.invalidateQueries(['gps-overview']);
    },
    onError: (err) => {
      message.error(err.response?.data?.message || 'Failed to override GPS verification');
    },
  });

  const handleSelectVisit = (visit) => {
    setSelectedVisitId(visit._id);
    setFocusTrigger((prev) => prev + 1);
    setMobilePanel('map');
  };

  const getLatestCapture = (visit) => {
    if (!visit) return null;
    if (visit.monitoringState === 'CHECKED_OUT' && visit.checkOut?.serverTimestamp) {
      return { ...visit.checkOut, mode: 'CHECKED_OUT' };
    }
    if (visit.checkIn?.serverTimestamp) {
      return { ...visit.checkIn, mode: 'CHECKED_IN' };
    }
    return null;
  };

  const activeCapture = getLatestCapture(selectedVisit);
  const navUrl = selectedVisit ? buildPropertyNavigationUrl(selectedVisit.propertyId) : null;

  return (
    <div className="space-y-4">
      <PageHeader
        title="Live GPS Monitoring"
        subtitle="Authorized field visit location intelligence based on explicit employee Check-In and Check-Out captures."
        extra={
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-2 bg-white border border-[#E8E2D5] rounded-lg px-2.5 py-1.5 text-xs">
              <Radio size={13} className={autoRefresh ? 'text-emerald-500 animate-pulse' : 'text-gray-400'} />
              <span className="font-semibold text-[#262626]">Auto-Refresh (15s)</span>
              <Switch size="small" checked={autoRefresh} onChange={setAutoRefresh} />
            </div>
            <Button
              icon={<RefreshCw size={14} className={isFetching ? 'animate-spin' : ''} />}
              onClick={() => refetch()}
              className="font-semibold text-xs h-9 border-[#DEC07A] text-[#8C671D]"
            >
              Refresh Records
            </Button>
          </div>
        }
      />

      <SiteVisitSubNav />

      {/* Compact Live Summary Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        {[
          { label: 'Total Scoped Visits', val: summary.total ?? 0, cls: 'bg-white border-[#E8E2D5] text-[#182230]' },
          { label: 'Active Checked In', val: summary.checkedIn ?? 0, cls: 'bg-emerald-50 border-emerald-200 text-emerald-800' },
          { label: 'Checked Out (Last)', val: summary.checkedOut ?? 0, cls: 'bg-blue-50 border-blue-200 text-blue-800' },
          { label: 'GPS Verified', val: summary.gpsVerified ?? 0, cls: 'bg-[#FCF8EF] border-[#DEC07A] text-[#8C671D]' },
          { label: 'Outside Geofence', val: summary.outsideGeofence ?? 0, cls: 'bg-orange-50 border-orange-200 text-orange-800' },
          { label: 'No GPS Record', val: summary.noGps ?? 0, cls: 'bg-slate-50 border-slate-200 text-slate-700' },
        ].map((item) => (
          <div key={item.label} className={`rounded-xl border px-3 py-2 shadow-subtle ${item.cls}`}>
            <span className="text-[10px] font-bold uppercase tracking-wider opacity-80 block">
              {item.label}
            </span>
            <span className="text-lg font-extrabold block mt-0.5">{item.val}</span>
          </div>
        ))}
      </div>

      {/* Mobile / Tablet Panel Switcher */}
      <div className="flex xl:hidden bg-white rounded-xl border border-[#E8E2D5] p-1 gap-1">
        {[
          { id: 'list', label: `Visit List (${visits.length})` },
          { id: 'map', label: 'Google Map' },
          { id: 'details', label: 'Visit Details' },
        ].map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setMobilePanel(p.id)}
            className={`flex-1 py-2 rounded-lg text-xs font-bold transition-colors ${
              mobilePanel === p.id ? 'bg-[#0F172A] text-[#DEC07A]' : 'text-[#667085]'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* THREE-PANEL MONITORING WORKSPACE */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
        {/* LEFT PANEL: EMPLOYEE / SITE VISIT LIST */}
        <div
          className={`xl:col-span-3 bg-white rounded-xl border border-[#E8E2D5] shadow-card flex flex-col overflow-hidden h-[660px] ${
            mobilePanel === 'list' ? 'flex' : 'hidden xl:flex'
          }`}
        >
          <div className="p-3 border-b border-[#E8E2D5] bg-[#FCF8EF]/60 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#8C671D]">
                Field Visits ({visits.length})
              </span>
              {(employeeSearch ||
                customerSearch ||
                propertySearch ||
                businessUnit ||
                zone ||
                team ||
                visitStatus ||
                gpsStatus ||
                selectedDate) && (
                <button
                  type="button"
                  onClick={() => {
                    setEmployeeSearch('');
                    setCustomerSearch('');
                    setPropertySearch('');
                    setBusinessUnit('');
                    setZone('');
                    setTeam('');
                    setVisitStatus('');
                    setGpsStatus('');
                    setSelectedDate(null);
                  }}
                  className="text-[11px] font-bold text-[#B88A2E] hover:underline"
                >
                  Reset
                </button>
              )}
            </div>

            <Input
              size="small"
              placeholder="Search employee..."
              prefix={<Search size={12} className="text-gray-400" />}
              value={employeeSearch}
              onChange={(e) => setEmployeeSearch(e.target.value)}
              allowClear
            />
            <div className="grid grid-cols-2 gap-1.5">
              <Input
                size="small"
                placeholder="Customer..."
                value={customerSearch}
                onChange={(e) => setCustomerSearch(e.target.value)}
                allowClear
              />
              <Input
                size="small"
                placeholder="Property..."
                value={propertySearch}
                onChange={(e) => setPropertySearch(e.target.value)}
                allowClear
              />
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              <Select
                size="small"
                placeholder="Business"
                value={businessUnit || undefined}
                onChange={(v) => setBusinessUnit(v || '')}
                allowClear
              >
                {filterOptions.businessUnits.map((b) => (
                  <Select.Option key={b} value={b}>
                    {b}
                  </Select.Option>
                ))}
              </Select>
              <Select
                size="small"
                placeholder="Zone"
                value={zone || undefined}
                onChange={(v) => setZone(v || '')}
                allowClear
              >
                {filterOptions.zones.map((z) => (
                  <Select.Option key={z} value={z}>
                    {z}
                  </Select.Option>
                ))}
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              <Select
                size="small"
                placeholder="Team"
                value={team || undefined}
                onChange={(v) => setTeam(v || '')}
                allowClear
              >
                {filterOptions.teams.map((t) => (
                  <Select.Option key={t} value={t}>
                    {t}
                  </Select.Option>
                ))}
              </Select>
              <DatePicker
                size="small"
                placeholder="Date"
                value={selectedDate}
                onChange={setSelectedDate}
                className="w-full"
              />
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              <Select
                size="small"
                placeholder="Visit Status"
                value={visitStatus || undefined}
                onChange={(v) => setVisitStatus(v || '')}
                allowClear
              >
                {VISIT_STATUS_OPTIONS.map((s) => (
                  <Select.Option key={s} value={s}>
                    {s}
                  </Select.Option>
                ))}
              </Select>
              <Select
                size="small"
                placeholder="GPS Status"
                value={gpsStatus || undefined}
                onChange={(v) => setGpsStatus(v || '')}
                allowClear
              >
                {GPS_STATUS_OPTIONS.map((s) => (
                  <Select.Option key={s} value={s}>
                    {s}
                  </Select.Option>
                ))}
              </Select>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-[#F5EBD3]">
            {isLoading ? (
              <div className="h-full flex items-center justify-center">
                <Spin />
              </div>
            ) : visits.length === 0 ? (
              <div className="p-8 text-center">
                <Empty description="No matching site visits" image={Empty.PRESENTED_IMAGE_SIMPLE} />
              </div>
            ) : (
              visits.map((v) => {
                const isSelected = selectedVisit && String(selectedVisit._id) === String(v._id);
                const initials = `${v.assignedTo?.firstName?.charAt(0) || ''}${
                  v.assignedTo?.lastName?.charAt(0) || ''
                }`.toUpperCase();
                return (
                  <button
                    key={v._id}
                    type="button"
                    onClick={() => handleSelectVisit(v)}
                    className={`w-full text-left p-3 transition-colors hover:bg-[#FCF8EF]/70 ${
                      isSelected ? 'bg-[#FCF8EF] border-l-4 border-[#B88A2E]' : 'bg-white'
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-[#0F172A] text-[#DEC07A] flex items-center justify-center font-bold text-xs flex-shrink-0">
                        {v.assignedTo?.avatar ? (
                          <img
                            src={v.assignedTo.avatar}
                            alt={initials}
                            className="w-full h-full rounded-full object-cover"
                          />
                        ) : (
                          initials || 'U'
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-bold text-xs text-[#182230] truncate">
                            {v.assignedTo?.firstName} {v.assignedTo?.lastName}
                          </span>
                          <span className="text-[10px] font-bold text-[#8C671D] flex-shrink-0">
                            {v.visitCode}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#475569] m-0 truncate">
                          Client: <strong className="text-[#182230]">{v.visitorName}</strong>
                        </p>
                        <p className="text-[11px] text-[#667085] m-0 truncate mb-1.5">
                          {v.propertyId?.title} (#{v.propertyId?.unitNumber})
                        </p>
                        <div className="flex flex-wrap items-center gap-1">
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
                        <div className="text-[10px] text-[#737373] mt-1 flex items-center gap-1">
                          <Clock size={10} />
                          {v.checkIn?.serverTimestamp
                            ? `Checked In: ${new Date(v.checkIn.serverTimestamp).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}`
                            : `Scheduled: ${new Date(v.scheduledTime).toLocaleDateString()} ${new Date(
                                v.scheduledTime
                              ).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`}
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* CENTER PANEL: GOOGLE MAPS */}
        <div
          className={`xl:col-span-6 h-[660px] ${
            mobilePanel === 'map' ? 'block' : 'hidden xl:block'
          }`}
        >
          <GoogleMapViewport
            visits={visits}
            selectedVisit={selectedVisit}
            onSelectVisit={(v) => {
              setSelectedVisitId(v._id);
              setFocusTrigger((p) => p + 1);
            }}
            focusTrigger={focusTrigger}
            showAllProperties={false}
            heightClass="h-[660px]"
          />
        </div>

        {/* RIGHT PANEL: VISIT DETAILS */}
        <div
          className={`xl:col-span-3 bg-white rounded-xl border border-[#E8E2D5] shadow-card flex flex-col overflow-hidden h-[660px] ${
            mobilePanel === 'details' ? 'flex' : 'hidden xl:flex'
          }`}
        >
          <div className="px-4 py-3 border-b border-[#E8E2D5] bg-[#FCF8EF]/60 flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#8C671D]">
              Visit &amp; GPS Telemetry
            </span>
            {selectedVisit && <StatusTag status={selectedVisit.status} />}
          </div>

          {!selectedVisit ? (
            <div className="flex-1 flex items-center justify-center p-6">
              <Empty description="Select a visit to inspect details" />
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
              {/* Location Semantics Notice */}
              <div className="rounded-lg p-2.5 border bg-[#F8F8F6] border-[#E8E2D5]">
                {selectedVisit.monitoringState === 'CHECKED_IN' && (
                  <p className="m-0 text-[11px] font-semibold text-emerald-800">
                    Showing captured Check-In coordinates (recorded on explicit Check-In, not continuous tracking).
                  </p>
                )}
                {selectedVisit.monitoringState === 'CHECKED_OUT' && (
                  <p className="m-0 text-[11px] font-semibold text-blue-800">
                    Employee Checked Out — displaying last known Check-Out coordinates. GPS collection stopped.
                  </p>
                )}
                {selectedVisit.monitoringState === 'NO_GPS' && (
                  <p className="m-0 text-[11px] font-semibold text-amber-800">
                    No GPS Record Available — GPS coordinates are only captured on explicit Check-In / Check-Out.
                  </p>
                )}
              </div>

              {/* Employee & Customer */}
              <div className="space-y-2">
                <div className="flex items-start gap-2">
                  <User size={14} className="text-[#B88A2E] mt-0.5 flex-shrink-0" />
                  <div>
                    <span className="text-[10px] uppercase font-bold text-[#737373] block">Assigned Employee</span>
                    <span className="font-bold text-[#182230]">
                      {selectedVisit.assignedTo?.firstName} {selectedVisit.assignedTo?.lastName}
                    </span>
                    <span className="block text-[11px] text-[#667085]">
                      {selectedVisit.zone || 'All Zones'} • {selectedVisit.team || 'General Team'}
                    </span>
                    {selectedVisit.assignedTo?.phone && (
                      <span className="inline-flex items-center gap-1 text-[11px] text-[#475569]">
                        <Phone size={10} /> {selectedVisit.assignedTo.phone}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-start gap-2">
                  <Users2 size={14} className="text-[#B88A2E] mt-0.5 flex-shrink-0" />
                  <div>
                    <span className="text-[10px] uppercase font-bold text-[#737373] block">Customer / Lead</span>
                    <span className="font-bold text-[#182230]">{selectedVisit.visitorName}</span>
                    <span className="block text-[11px] text-[#667085]">{selectedVisit.visitorPhone}</span>
                  </div>
                </div>

                <div className="flex items-start gap-2">
                  <Building2 size={14} className="text-[#B88A2E] mt-0.5 flex-shrink-0" />
                  <div className="min-w-0 flex-1">
                    <span className="text-[10px] uppercase font-bold text-[#737373] block">Property</span>
                    <span className="font-bold text-[#182230] block">{selectedVisit.propertyId?.title}</span>
                    <span className="block text-[11px] text-[#667085]">
                      Unit #{selectedVisit.propertyId?.unitNumber} •{' '}
                      {[
                        selectedVisit.propertyId?.location?.address,
                        selectedVisit.propertyId?.location?.locality,
                        selectedVisit.propertyId?.location?.city,
                      ]
                        .filter(Boolean)
                        .join(', ') || 'Address not set'}
                    </span>
                    {!selectedVisit.propertyGpsConfigured && (
                      <div className="mt-1.5 flex items-center justify-between gap-2 bg-amber-50 border border-amber-200 rounded px-2 py-1">
                        <span className="text-[10px] font-bold text-amber-800 flex items-center gap-1">
                          <MapPinOff size={11} /> Property GPS Location Not Configured
                        </span>
                        <button
                          type="button"
                          onClick={() => setGpsPickerProperty(selectedVisit.propertyId)}
                          className="text-[10px] font-bold text-[#8C671D] underline"
                        >
                          Configure
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Timestamps & Telemetry */}
              <div className="border-t border-[#F5EBD3] pt-3 space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-[#F8F8F6] rounded-lg p-2">
                    <span className="text-[10px] text-[#737373] block">Scheduled</span>
                    <span className="font-bold text-[11px] text-[#182230]">
                      {new Date(selectedVisit.scheduledTime).toLocaleString([], {
                        dateStyle: 'short',
                        timeStyle: 'short',
                      })}
                    </span>
                  </div>
                  <div className="bg-[#F8F8F6] rounded-lg p-2">
                    <span className="text-[10px] text-[#737373] block">Duration</span>
                    <span className="font-bold text-[11px] text-[#182230]">
                      {selectedVisit.durationMinutes != null ? `${selectedVisit.durationMinutes} mins` : '—'}
                    </span>
                  </div>
                  <div className="bg-[#F8F8F6] rounded-lg p-2">
                    <span className="text-[10px] text-[#737373] block">Check-In Time</span>
                    <span className="font-bold text-[11px] text-[#182230]">
                      {selectedVisit.checkIn?.serverTimestamp
                        ? new Date(selectedVisit.checkIn.serverTimestamp).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })
                        : 'Not Checked In'}
                    </span>
                  </div>
                  <div className="bg-[#F8F8F6] rounded-lg p-2">
                    <span className="text-[10px] text-[#737373] block">Check-Out Time</span>
                    <span className="font-bold text-[11px] text-[#182230]">
                      {selectedVisit.checkOut?.serverTimestamp
                        ? new Date(selectedVisit.checkOut.serverTimestamp).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })
                        : 'Not Checked Out'}
                    </span>
                  </div>
                </div>

                {activeCapture && (
                  <div className="bg-[#FCF8EF] border border-[#DEC07A]/60 rounded-lg p-2.5 space-y-1.5">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[10px] font-bold uppercase text-[#8C671D]">
                        {activeCapture.mode === 'CHECKED_OUT' ? 'Last Known (Check-Out)' : 'Latest (Check-In)'}
                      </span>
                      <GpsVerificationBadge
                        status={activeCapture.verificationStatus}
                        isManuallyOverridden={activeCapture.isManuallyOverridden}
                        compact
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                      <span className="flex items-center gap-1 text-[#475569]">
                        <Crosshair size={11} />
                        Acc: <strong>{activeCapture.accuracy != null ? `±${activeCapture.accuracy}m` : 'Manual'}</strong>
                      </span>
                      <span className="flex items-center gap-1 text-[#475569]">
                        <Ruler size={11} />
                        Dist:{' '}
                        <strong>
                          {activeCapture.distanceFromProperty != null
                            ? `${activeCapture.distanceFromProperty}m`
                            : 'N/A'}
                        </strong>
                      </span>
                    </div>
                    {typeof activeCapture.latitude === 'number' && typeof activeCapture.longitude === 'number' && (
                      <div className="text-[11px] font-mono text-[#182230] bg-white/80 border border-[#E8E2D5] rounded px-2 py-1">
                        Lat: <strong>{activeCapture.latitude.toFixed(6)}</strong> • Lng:{' '}
                        <strong>{activeCapture.longitude.toFixed(6)}</strong>
                      </div>
                    )}
                    {activeCapture.isManuallyOverridden && activeCapture.overrideDetails && (
                      <div className="text-[10px] bg-purple-50 border border-purple-200 rounded p-1.5 text-purple-900">
                        <strong>Manually Overridden</strong> to{' '}
                        <em>{activeCapture.overrideDetails.updatedStatus}</em> (Original:{' '}
                        {activeCapture.originalVerificationStatus}) • By{' '}
                        {activeCapture.overrideDetails.overriddenByName}
                        <span className="block text-purple-700">
                          Reason: {activeCapture.overrideDetails.reason}
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Outcome & Notes */}
              <div className="border-t border-[#F5EBD3] pt-3 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase font-bold text-[#737373] flex items-center gap-1">
                    <FileText size={11} /> Outcome &amp; Notes
                  </span>
                  <Tag color="gold" className="m-0 text-[10px] font-bold">
                    {selectedVisit.outcome || 'Pending Visit'}
                  </Tag>
                </div>
                <p className="text-[11px] text-[#475569] m-0 bg-[#F8F8F6] rounded p-2">
                  {selectedVisit.feedbackNotes || selectedVisit.instructions || 'No notes recorded yet.'}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="border-t border-[#F5EBD3] pt-3 space-y-2">
                <Button
                  block
                  type="primary"
                  icon={<MapPin size={14} />}
                  onClick={() => {
                    setFocusTrigger((p) => p + 1);
                    setMobilePanel('map');
                  }}
                  className="font-bold text-xs h-9"
                >
                  View Captured Location
                </Button>

                {navUrl && (
                  <a
                    href={navUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full h-9 inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#0F172A] text-[#DEC07A] font-bold text-xs hover:bg-[#1E293B]"
                  >
                    <Navigation size={14} /> Navigate to Property
                  </a>
                )}

                <div className="grid grid-cols-2 gap-2">
                  {(selectedVisit.checkIn?.serverTimestamp || selectedVisit.checkOut?.serverTimestamp) && (
                    <Button
                      size="small"
                      icon={<ShieldAlert size={13} />}
                      onClick={() => {
                        overrideForm.setFieldsValue({
                          target: selectedVisit.checkOut?.serverTimestamp ? 'checkOut' : 'checkIn',
                          updatedStatus: 'GPS Verified',
                          reason: '',
                        });
                        setOverrideModalOpen(true);
                      }}
                      className="text-[11px] font-semibold border-purple-300 text-purple-800"
                    >
                      GPS Override
                    </Button>
                  )}
                  <Button
                    size="small"
                    icon={<History size={13} />}
                    onClick={() => setAuditModalOpen(true)}
                    className="text-[11px] font-semibold border-[#E8E2D5]"
                  >
                    Audit History
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Manual GPS Override Modal */}
      <Modal
        title={<span className="font-bold text-base">Manual GPS Verification Override</span>}
        open={overrideModalOpen}
        onCancel={() => setOverrideModalOpen(false)}
        footer={null}
        destroyOnClose
      >
        <Form
          form={overrideForm}
          layout="vertical"
          onFinish={(values) =>
            overrideMutation.mutate({ id: selectedVisit._id, payload: values })
          }
          className="mt-3"
        >
          <p className="text-xs text-[#667085] mb-3">
            The original GPS verification result will be preserved in audit history, and the visit will display{' '}
            <strong>Manually Overridden</strong>.
          </p>
          <Form.Item name="target" label="Target Event" rules={[{ required: true }]}>
            <Select>
              {selectedVisit?.checkIn?.serverTimestamp && (
                <Select.Option value="checkIn">
                  Check-In ({selectedVisit.checkIn.verificationStatus})
                </Select.Option>
              )}
              {selectedVisit?.checkOut?.serverTimestamp && (
                <Select.Option value="checkOut">
                  Check-Out ({selectedVisit.checkOut.verificationStatus})
                </Select.Option>
              )}
            </Select>
          </Form.Item>
          <Form.Item name="updatedStatus" label="Updated Verification Result" rules={[{ required: true }]}>
            <Select>
              <Select.Option value="GPS Verified">GPS Verified</Select.Option>
              <Select.Option value="Outside Property Location">Outside Property Location</Select.Option>
              <Select.Option value="Poor GPS Accuracy">Poor GPS Accuracy</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item
            name="reason"
            label="Mandatory Reason"
            rules={[{ required: true, min: 3, message: 'Please enter a valid reason' }]}
          >
            <Input.TextArea rows={3} placeholder="Explain why this GPS verification is being overridden..." />
          </Form.Item>
          <Button
            type="primary"
            htmlType="submit"
            loading={overrideMutation.isPending}
            className="w-full h-10 font-bold"
          >
            Confirm Manual Override
          </Button>
        </Form>
      </Modal>

      {/* Audit History Modal */}
      <Modal
        title={<span className="font-bold text-base">Site Visit Audit History — {selectedVisit?.visitCode}</span>}
        open={auditModalOpen}
        onCancel={() => setAuditModalOpen(false)}
        footer={null}
        width={640}
      >
        {detailLoading ? (
          <div className="py-8 text-center">
            <Spin />
          </div>
        ) : (
          <div className="max-h-96 overflow-y-auto space-y-2 mt-3">
            {(visitDetailData?.auditLogs || []).length === 0 ? (
              <Empty description="No audit events recorded" />
            ) : (
              (visitDetailData?.auditLogs || []).map((log) => (
                <div
                  key={log._id}
                  className="p-3 rounded-lg border border-[#E8E2D5] bg-[#F8F8F6] text-xs space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <Tag color="gold" className="m-0 font-bold text-[10px]">
                      {log.eventType}
                    </Tag>
                    <span className="text-[11px] text-gray-500">
                      {new Date(log.serverTimestamp).toLocaleString()}
                    </span>
                  </div>
                  <p className="m-0 font-semibold text-[#182230]">Actor: {log.actorName}</p>
                  {log.reason && <p className="m-0 text-[#475569]">Reason: {log.reason}</p>}
                </div>
              ))
            )}
          </div>
        )}
      </Modal>

      {/* Property GPS Config Modal */}
      <PropertyGpsPickerModal
        open={Boolean(gpsPickerProperty)}
        property={gpsPickerProperty}
        onClose={() => setGpsPickerProperty(null)}
        onSuccess={() => refetch()}
      />
    </div>
  );
};
