import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Table,
  Button,
  Input,
  InputNumber,
  Select,
  Modal,
  Form,
  DatePicker,
  Drawer,
  Tag,
  Alert,
  Spin,
  Empty,
  message,
} from 'antd';
import {
  Plus,
  Search,
  MapPin,
  MapPinOff,
  LogIn,
  LogOut,
  Navigation,
  Clock,
  CalendarClock,
  XCircle,
  UserCheck,
  Eye,
  Car,
  Crosshair,
  Ruler,
  History,
  FileCheck2,
  RefreshCw,
} from 'lucide-react';
import dayjs from 'dayjs';
import { PageHeader } from '../../components/common/PageHeader';
import { StatusTag } from '../../components/common/StatusTag';
import { SiteVisitSubNav } from '../../components/gps/SiteVisitSubNav';
import { GpsVerificationBadge } from '../../components/gps/GpsVerificationBadge';
import { PropertyGpsPickerModal } from '../../components/gps/PropertyGpsPickerModal';
import { captureBrowserGps } from '../../utils/geolocation';
import { buildPropertyNavigationUrl } from '../../utils/googleMapsLoader';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

const MONITORING_ROLES = [
  'managing_director',
  'owner',
  'md',
  'director',
  'business_manager',
  'zonal_manager',
  'sales_manager',
  'admin',
];

const PROPERTY_GPS_ROLES = [
  'managing_director',
  'owner',
  'md',
  'director',
  'business_manager',
  'zonal_manager',
  'admin',
];

const VISIT_STATUS_OPTIONS = [
  'Scheduled',
  'On The Way',
  'Checked In',
  'Completed',
  'Cancelled',
  'Missed',
];

const OUTCOME_OPTIONS = [
  'Interested',
  'Highly Interested',
  'Negotiation Required',
  'Follow-up Required',
  'Not Interested',
  'Site Visit Completed',
];

const hasPropCoords = (prop) =>
  typeof prop?.location?.coordinates?.latitude === 'number' &&
  typeof prop?.location?.coordinates?.longitude === 'number';

export const SiteVisitsPage = () => {
  const queryClient = useQueryClient();
  const { user, isMD, hasPermission, hasModule } = useAuth();

  const canMonitor = isMD || MONITORING_ROLES.includes(user?.role);
  const canAssign = canMonitor || hasPermission('site_visits.assign');
  const canConfigurePropertyGps =
    isMD || PROPERTY_GPS_ROLES.includes(user?.role) || hasPermission('properties.edit');

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [gpsStatusFilter, setGpsStatusFilter] = useState('');
  const [assigneeFilter, setAssigneeFilter] = useState('');

  const [scheduleModalOpen, setScheduleModalOpen] = useState(false);
  const [outcomeModalVisit, setOutcomeModalVisit] = useState(null);
  const [rescheduleVisit, setRescheduleVisit] = useState(null);
  const [cancelVisit, setCancelVisit] = useState(null);
  const [reassignVisit, setReassignVisit] = useState(null);
  const [detailVisitId, setDetailVisitId] = useState(null);
  const [gpsPickerProperty, setGpsPickerProperty] = useState(null);

  // Explicit GPS / manual location check-in & check-out modal state
  const [gpsActionLoadingId, setGpsActionLoadingId] = useState(null);
  const [gpsErrorState, setGpsErrorState] = useState(null); // { visit, action: 'check-in'|'check-out', code, message }
  const [manualLocationState, setManualLocationState] = useState(null); // { visit, action: 'check-in'|'check-out' }
  const [detectingDeviceGps, setDetectingDeviceGps] = useState(false);

  const [scheduleForm] = Form.useForm();
  const [outcomeForm] = Form.useForm();
  const [rescheduleForm] = Form.useForm();
  const [cancelForm] = Form.useForm();
  const [reassignForm] = Form.useForm();
  const [manualLocationForm] = Form.useForm();

  // Fetch site visits
  const { data, isLoading } = useQuery({
    queryKey: ['site-visits', page, pageSize, search, statusFilter, gpsStatusFilter, assigneeFilter],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(pageSize),
      });
      if (search) params.append('search', search);
      if (statusFilter) params.append('status', statusFilter);
      if (gpsStatusFilter) params.append('gpsStatus', gpsStatusFilter);
      if (assigneeFilter) params.append('assignedTo', assigneeFilter);
      const res = await api.get(`/site-visits?${params.toString()}`);
      return res.data;
    },
  });

  // Fetch assignable employees (scoped on backend)
  const { data: assigneesData } = useQuery({
    queryKey: ['site-visit-assignees'],
    queryFn: async () => {
      const res = await api.get('/site-visits/assignees');
      return res.data.data || [];
    },
  });

  // Fetch properties for scheduling
  const { data: propertiesData } = useQuery({
    queryKey: ['site-visit-properties-dropdown'],
    queryFn: async () => {
      const res = await api.get('/properties?limit=100');
      return res.data.data || [];
    },
  });

  // Fetch leads & customers for scheduling auto-fill (only if module accessible)
  const { data: leadsData } = useQuery({
    queryKey: ['site-visit-leads-dropdown'],
    queryFn: async () => {
      const res = await api.get('/leads?limit=100');
      return res.data.data || [];
    },
    enabled: hasModule('leads') && scheduleModalOpen,
  });

  const { data: customersData } = useQuery({
    queryKey: ['site-visit-customers-dropdown'],
    queryFn: async () => {
      const res = await api.get('/customers?limit=100');
      return res.data.data || [];
    },
    enabled: hasModule('customers') && scheduleModalOpen,
  });

  // Fetch single visit detail + audit logs for Drawer
  const { data: detailData, isLoading: detailLoading } = useQuery({
    queryKey: ['site-visit-detail', detailVisitId],
    queryFn: async () => {
      const res = await api.get(`/site-visits/${detailVisitId}`);
      return res.data.data;
    },
    enabled: Boolean(detailVisitId),
  });

  const invalidateVisitQueries = () => {
    queryClient.invalidateQueries(['site-visits']);
    queryClient.invalidateQueries(['site-visit-detail']);
    queryClient.invalidateQueries(['gps-monitoring']);
    queryClient.invalidateQueries(['gps-overview']);
    queryClient.invalidateQueries(['gps-check-in-history']);
    queryClient.invalidateQueries(['gps-check-out-history']);
    queryClient.invalidateQueries(['gps-map-records']);
    queryClient.invalidateQueries(['dashboard-stats']);
  };

  // Schedule visit mutation
  const scheduleMutation = useMutation({
    mutationFn: (payload) => api.post('/site-visits', payload),
    onSuccess: () => {
      message.success('Site visit scheduled successfully');
      setScheduleModalOpen(false);
      scheduleForm.resetFields();
      invalidateVisitQueries();
    },
    onError: (err) => message.error(err.response?.data?.message || 'Failed to schedule site visit'),
  });

  // Status update (On The Way)
  const statusMutation = useMutation({
    mutationFn: ({ id, status }) => api.patch(`/site-visits/${id}/status`, { status }),
    onSuccess: (res) => {
      message.success(res.data.message || 'Visit status updated');
      invalidateVisitQueries();
    },
    onError: (err) => message.error(err.response?.data?.message || 'Failed to update status'),
  });

  // Reschedule mutation
  const rescheduleMutation = useMutation({
    mutationFn: ({ id, payload }) => api.patch(`/site-visits/${id}/reschedule`, payload),
    onSuccess: () => {
      message.success('Site visit rescheduled');
      setRescheduleVisit(null);
      rescheduleForm.resetFields();
      invalidateVisitQueries();
    },
    onError: (err) => message.error(err.response?.data?.message || 'Failed to reschedule visit'),
  });

  // Cancel mutation
  const cancelMutation = useMutation({
    mutationFn: ({ id, payload }) => api.post(`/site-visits/${id}/cancel`, payload),
    onSuccess: () => {
      message.success('Site visit cancelled');
      setCancelVisit(null);
      cancelForm.resetFields();
      invalidateVisitQueries();
    },
    onError: (err) => message.error(err.response?.data?.message || 'Failed to cancel visit'),
  });

  // Reassign mutation
  const reassignMutation = useMutation({
    mutationFn: ({ id, payload }) => api.patch(`/site-visits/${id}/assign`, payload),
    onSuccess: () => {
      message.success('Assigned employee updated');
      setReassignVisit(null);
      reassignForm.resetFields();
      invalidateVisitQueries();
    },
    onError: (err) => message.error(err.response?.data?.message || 'Failed to reassign visit'),
  });

  // Submit Outcome mutation
  const outcomeMutation = useMutation({
    mutationFn: ({ id, payload }) => api.post(`/site-visits/${id}/outcome`, payload),
    onSuccess: () => {
      message.success('Visit outcome saved to CRM');
      setOutcomeModalVisit(null);
      outcomeForm.resetFields();
      invalidateVisitQueries();
    },
    onError: (err) => message.error(err.response?.data?.message || 'Failed to submit visit outcome'),
  });

  // Open manual Latitude/Longitude modal for Check-In or Check-Out
  const handleOpenManualLocationModal = (visit, actionType) => {
    setGpsErrorState(null);
    setManualLocationState({ visit, action: actionType });
    const prevCheckIn = visit?.checkIn;
    const propCoords = visit?.propertyId?.location?.coordinates;
    manualLocationForm.setFieldsValue({
      latitude:
        actionType === 'check-out' && typeof prevCheckIn?.latitude === 'number'
          ? prevCheckIn.latitude
          : typeof propCoords?.latitude === 'number'
          ? propCoords.latitude
          : undefined,
      longitude:
        actionType === 'check-out' && typeof prevCheckIn?.longitude === 'number'
          ? prevCheckIn.longitude
          : typeof propCoords?.longitude === 'number'
          ? propCoords.longitude
          : undefined,
      accuracy: undefined,
    });
  };

  const handleDetectDeviceGpsForModal = async () => {
    setDetectingDeviceGps(true);
    try {
      const coords = await captureBrowserGps();
      manualLocationForm.setFieldsValue({
        latitude: coords.latitude,
        longitude: coords.longitude,
        accuracy: coords.accuracy ?? undefined,
      });
      message.success(`Device GPS filled (±${coords.accuracy ?? '?'}m)`);
    } catch (err) {
      message.warning(err?.message || 'Device GPS unavailable — enter latitude & longitude manually.');
    } finally {
      setDetectingDeviceGps(false);
    }
  };

  const handleSubmitManualLocation = async (values) => {
    if (!manualLocationState) return;
    const { visit, action } = manualLocationState;
    setGpsActionLoadingId(visit._id);
    try {
      const endpoint =
        action === 'check-in'
          ? `/site-visits/${visit._id}/check-in`
          : `/site-visits/${visit._id}/check-out`;
      const payload = {
        latitude: values.latitude,
        longitude: values.longitude,
        ...(values.accuracy !== undefined && values.accuracy !== null && values.accuracy !== ''
          ? { accuracy: values.accuracy }
          : {}),
      };
      const res = await api.post(endpoint, payload);
      message.success(res.data.message || `Location ${action} recorded`);
      setManualLocationState(null);
      manualLocationForm.resetFields();
      invalidateVisitQueries();
    } catch (err) {
      message.error(err.response?.data?.message || err.message || `Failed to submit ${action}`);
    } finally {
      setGpsActionLoadingId(null);
    }
  };

  const handleSubmitWithoutCoordinates = async () => {
    if (!manualLocationState) return;
    const { visit, action } = manualLocationState;
    setGpsActionLoadingId(visit._id);
    try {
      const endpoint =
        action === 'check-in'
          ? `/site-visits/${visit._id}/check-in`
          : `/site-visits/${visit._id}/check-out`;
      const res = await api.post(endpoint, {
        gpsError: 'UNAVAILABLE',
        errorMessage: 'Submitted manually without coordinates',
      });
      message.warning(res.data.message || 'Recorded without coordinates');
      setManualLocationState(null);
      manualLocationForm.resetFields();
      invalidateVisitQueries();
    } catch (err) {
      message.error(err.response?.data?.message || 'Failed to submit record');
    } finally {
      setGpsActionLoadingId(null);
    }
  };

  // Explicit GPS Check-In handler (kept for retry fallback)
  const handleExplicitGpsAction = async (visit, actionType) => {
    handleOpenManualLocationModal(visit, actionType);
  };

  // Explicit fallback when GPS permission was denied / unavailable (honest status, no fake coords)
  const handleSubmitGpsFallback = async () => {
    if (!gpsErrorState) return;
    const { visit, action, code, message: errMsg } = gpsErrorState;
    setGpsActionLoadingId(visit._id);
    try {
      const endpoint =
        action === 'check-in'
          ? `/site-visits/${visit._id}/check-in`
          : `/site-visits/${visit._id}/check-out`;
      const res = await api.post(endpoint, {
        gpsError: code,
        errorMessage: errMsg,
      });
      message.warning(res.data.message || 'Recorded without GPS coordinates');
      setGpsErrorState(null);
      invalidateVisitQueries();
    } catch (err) {
      message.error(err.response?.data?.message || 'Failed to submit fallback record');
    } finally {
      setGpsActionLoadingId(null);
    }
  };

  const handleOpenOutcome = (visit) => {
    setOutcomeModalVisit(visit);
    outcomeForm.setFieldsValue({
      outcome:
        visit.outcome && OUTCOME_OPTIONS.includes(visit.outcome)
          ? visit.outcome
          : 'Site Visit Completed',
      feedbackNotes: visit.feedbackNotes || '',
      customerRequirements: visit.customerRequirements || '',
      nextFollowUpDate: visit.nextFollowUpDate ? dayjs(visit.nextFollowUpDate) : null,
    });
  };

  const handleLeadSelect = (leadId) => {
    if (!leadId) return;
    const lead = (leadsData || []).find((l) => String(l._id) === String(leadId));
    if (lead) {
      scheduleForm.setFieldsValue({
        customerId: undefined,
        visitorName: lead.name,
        visitorPhone: lead.phone,
      });
    }
  };

  const handleCustomerSelect = (customerId) => {
    if (!customerId) return;
    const cust = (customersData || []).find((c) => String(c._id) === String(customerId));
    if (cust) {
      scheduleForm.setFieldsValue({
        leadId: undefined,
        visitorName: cust.name,
        visitorPhone: cust.phone,
      });
    }
  };

  const currentUserId = user?._id || user?.id;

  const isAssignedEmployee = (visit) =>
    Boolean(
      currentUserId &&
        visit?.assignedTo &&
        String(visit.assignedTo._id || visit.assignedTo) === String(currentUserId)
    );

  const visits = data?.data || [];

  const renderVisitActions = (record, mobileMode = false) => {
    const mine = isAssignedEmployee(record);
    const canCheckIn =
      mine &&
      ['Scheduled', 'On The Way', 'Rescheduled', 'Missed'].includes(record.status) &&
      !record.checkIn?.serverTimestamp;
    const canOnTheWay = mine && record.status === 'Scheduled';
    const canCheckOut =
      mine && record.status === 'Checked In' && !record.checkOut?.serverTimestamp;
    const canSubmitOutcome =
      (mine || canMonitor) &&
      record.status !== 'Checked In' &&
      record.status !== 'Cancelled';
    const navUrl = buildPropertyNavigationUrl(record.propertyId);
    const loadingThis = gpsActionLoadingId === record._id;

    return (
      <div className={`flex flex-wrap gap-1.5 ${mobileMode ? 'pt-2 border-t border-[#F5EBD3]' : ''}`}>
        {canOnTheWay && (
          <Button
            size={mobileMode ? 'middle' : 'small'}
            icon={<Car size={13} />}
            loading={statusMutation.isPending}
            onClick={() => statusMutation.mutate({ id: record._id, status: 'On The Way' })}
            className="text-xs font-semibold border-indigo-300 text-indigo-700"
          >
            On The Way
          </Button>
        )}

        {canCheckIn && (
          <Button
            type="primary"
            size={mobileMode ? 'middle' : 'small'}
            icon={<LogIn size={13} />}
            loading={loadingThis}
            onClick={() => handleExplicitGpsAction(record, 'check-in')}
            className="text-xs font-bold bg-emerald-600 hover:bg-emerald-700 border-emerald-600"
          >
            Check In
          </Button>
        )}

        {canCheckOut && (
          <Button
            type="primary"
            size={mobileMode ? 'middle' : 'small'}
            icon={<LogOut size={13} />}
            loading={loadingThis}
            onClick={() => handleExplicitGpsAction(record, 'check-out')}
            className="text-xs font-bold bg-blue-600 hover:bg-blue-700 border-blue-600"
          >
            Check Out
          </Button>
        )}

        {navUrl && (
          <a
            href={navUrl}
            target="_blank"
            rel="noreferrer"
            className={`inline-flex items-center gap-1 rounded border border-[#E8E2D5] bg-[#FCF8EF] text-[#8C671D] font-semibold text-xs hover:bg-[#F5EBD3] ${
              mobileMode ? 'px-3 py-1.5' : 'px-2 py-0.5'
            }`}
          >
            <Navigation size={12} /> Navigate
          </a>
        )}

        {canSubmitOutcome && (
          <Button
            size={mobileMode ? 'middle' : 'small'}
            icon={<FileCheck2 size={13} />}
            onClick={() => handleOpenOutcome(record)}
            className="text-xs font-semibold border-[#DEC07A] text-[#8C671D]"
          >
            Outcome
          </Button>
        )}

        <Button
          size={mobileMode ? 'middle' : 'small'}
          icon={<Eye size={13} />}
          onClick={() => setDetailVisitId(record._id)}
          className="text-xs font-semibold border-[#E8E2D5]"
        >
          Details
        </Button>
      </div>
    );
  };

  const columns = [
    {
      title: 'Visit & Purpose',
      key: 'visitCode',
      width: 170,
      render: (_, r) => (
        <div>
          <button
            type="button"
            onClick={() => setDetailVisitId(r._id)}
            className="font-bold text-[#8C671D] hover:underline text-left bg-transparent border-0 p-0 cursor-pointer"
          >
            {r.visitCode}
          </button>
          <span className="text-[11px] text-[#667085] block truncate max-w-[155px]">
            {r.purpose || 'Property Inspection'}
          </span>
        </div>
      ),
    },
    {
      title: 'Customer / Lead',
      key: 'visitor',
      width: 165,
      render: (_, r) => (
        <div>
          <span className="font-bold text-xs text-[#262626] block">{r.visitorName}</span>
          <span className="text-[11px] text-[#737373]">{r.visitorPhone}</span>
        </div>
      ),
    },
    {
      title: 'Property & GPS',
      key: 'property',
      width: 210,
      render: (_, r) => (
        <div>
          <span className="text-xs font-semibold text-[#262626] block">
            {r.propertyId?.title || 'Property'} (#{r.propertyId?.unitNumber || '—'})
          </span>
          {hasPropCoords(r.propertyId) ? (
            <span className="text-[10px] font-semibold text-emerald-700 inline-flex items-center gap-1">
              <MapPin size={10} /> Geofence {r.propertyId?.location?.geofenceRadiusMeters || 100}m
            </span>
          ) : (
            <span className="text-[10px] font-semibold text-amber-700 inline-flex items-center gap-1">
              <MapPinOff size={10} /> Property GPS Location Not Configured
            </span>
          )}
        </div>
      ),
    },
    {
      title: 'Scheduled Time',
      dataIndex: 'scheduledTime',
      key: 'scheduledTime',
      width: 145,
      render: (time) => {
        const d = new Date(time);
        return (
          <span className="text-xs font-semibold text-[#182230]">
            {d.toLocaleDateString()}{' '}
            <span className="text-[#8C671D]">
              {d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          </span>
        );
      },
    },
    {
      title: 'Assigned Employee',
      dataIndex: 'assignedTo',
      key: 'assignedTo',
      width: 150,
      render: (agent) => (
        <div>
          <span className="text-xs font-semibold text-[#262626] block">
            {agent?.firstName} {agent?.lastName}
          </span>
          {agent?.zone && <span className="text-[10px] text-[#737373]">{agent.zone}</span>}
        </div>
      ),
    },
    {
      title: 'Status & GPS Verification',
      key: 'status',
      width: 215,
      render: (_, r) => {
        const activeVer = r.checkOut?.serverTimestamp
          ? r.checkOut.verificationStatus
          : r.checkIn?.verificationStatus;
        const overridden = r.checkOut?.isManuallyOverridden || r.checkIn?.isManuallyOverridden;
        return (
          <div className="space-y-1">
            <StatusTag status={r.status} />
            {activeVer && activeVer !== 'Pending' && (
              <div>
                <GpsVerificationBadge
                  status={activeVer}
                  isManuallyOverridden={overridden}
                  compact
                />
              </div>
            )}
          </div>
        );
      },
    },
    {
      title: 'Outcome / Duration',
      key: 'outcome',
      width: 155,
      render: (_, r) => (
        <div>
          <span className="text-xs font-semibold text-[#182230] block">{r.outcome || 'Pending Visit'}</span>
          {typeof r.durationMinutes === 'number' && (
            <span className="text-[10px] text-emerald-700 font-bold">
              Duration: {r.durationMinutes} mins
            </span>
          )}
        </div>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      fixed: 'right',
      width: 290,
      render: (_, r) => renderVisitActions(r, false),
    },
  ];

  return (
    <div className="space-y-4">
      <PageHeader
        title="Site Visit Management"
        subtitle="Schedule visits, assign field employees, capture explicit GPS Check-In/Check-Out, and record CRM outcomes."
        extra={
          hasPermission('site_visits.create') && (
            <Button
              type="primary"
              icon={<Plus size={16} />}
              onClick={() => {
                scheduleForm.resetFields();
                scheduleForm.setFieldsValue({
                  assignedTo: currentUserId,
                  meetingPoint: 'Site Office',
                  purpose: 'Property Inspection',
                });
                setScheduleModalOpen(true);
              }}
              className="font-semibold text-xs h-9"
            >
              Schedule Site Visit
            </Button>
          )
        }
      />

      <SiteVisitSubNav />

      {/* Filter Bar */}
      <div className="bg-white p-3.5 rounded-xl border border-[#E8E2D5] shadow-subtle flex flex-wrap gap-2.5 items-center">
        <Input
          placeholder="Search visit code, customer, phone, purpose..."
          prefix={<Search size={14} className="text-gray-400" />}
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          className="w-full sm:w-64"
          allowClear
        />

        <Select
          placeholder="All Visit Statuses"
          value={statusFilter || undefined}
          onChange={(v) => {
            setStatusFilter(v || '');
            setPage(1);
          }}
          className="w-full sm:w-44"
          allowClear
        >
          {VISIT_STATUS_OPTIONS.map((s) => (
            <Select.Option key={s} value={s}>
              {s}
            </Select.Option>
          ))}
        </Select>

        <Select
          placeholder="GPS Verification"
          value={gpsStatusFilter || undefined}
          onChange={(v) => {
            setGpsStatusFilter(v || '');
            setPage(1);
          }}
          className="w-full sm:w-52"
          allowClear
        >
          {[
            'GPS Verified',
            'Outside Property Location',
            'Poor GPS Accuracy',
            'Property GPS Not Configured',
            'GPS Permission Denied',
            'GPS Unavailable',
            'Manually Overridden',
            'Pending',
          ].map((s) => (
            <Select.Option key={s} value={s}>
              {s}
            </Select.Option>
          ))}
        </Select>

        {canMonitor && (
          <Select
            placeholder="All Employees"
            value={assigneeFilter || undefined}
            onChange={(v) => {
              setAssigneeFilter(v || '');
              setPage(1);
            }}
            className="w-full sm:w-48"
            allowClear
            showSearch
            optionFilterProp="children"
          >
            {(assigneesData || []).map((emp) => (
              <Select.Option key={emp._id} value={emp._id}>
                {emp.firstName} {emp.lastName}
              </Select.Option>
            ))}
          </Select>
        )}
      </div>

      {/* Mobile-First Touch-Friendly Card List (Field Employees on Mobile) */}
      <div className="md:hidden space-y-3">
        {isLoading ? (
          <div className="bg-white rounded-xl p-8 text-center border border-[#E8E2D5]">
            <Spin />
          </div>
        ) : visits.length === 0 ? (
          <div className="bg-white rounded-xl p-8 text-center border border-[#E8E2D5]">
            <Empty description="No site visits found" />
          </div>
        ) : (
          visits.map((v) => {
            const activeCapture = v.checkOut?.serverTimestamp ? v.checkOut : v.checkIn;
            return (
              <div
                key={v._id}
                className="bg-white rounded-xl border border-[#E8E2D5] shadow-card p-4 space-y-2.5 text-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="font-extrabold text-[#8C671D] text-xs">{v.visitCode}</span>
                    <h4 className="font-extrabold text-sm text-[#182230] m-0">{v.visitorName}</h4>
                    <span className="text-[#667085]">{v.visitorPhone}</span>
                  </div>
                  <StatusTag status={v.status} />
                </div>

                <div className="bg-[#FCF8EF] border border-[#F5EBD3] rounded-lg p-2.5 space-y-1">
                  <div className="font-bold text-[#182230]">
                    {v.propertyId?.title} (#{v.propertyId?.unitNumber})
                  </div>
                  <div className="text-[11px] text-[#667085]">
                    {[
                      v.propertyId?.location?.address,
                      v.propertyId?.location?.locality,
                      v.propertyId?.location?.city,
                    ]
                      .filter(Boolean)
                      .join(', ') || 'Property address not set'}
                  </div>
                  <div className="text-[11px] font-semibold text-[#8C671D] flex items-center gap-1">
                    <Clock size={11} />
                    {new Date(v.scheduledTime).toLocaleString([], {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}
                  </div>
                </div>

                {v.instructions && (
                  <p className="m-0 text-[11px] text-[#475569] bg-[#F8F8F6] rounded p-2">
                    <strong>Instructions:</strong> {v.instructions}
                  </p>
                )}

                {activeCapture?.serverTimestamp && (
                  <div className="flex flex-wrap items-center justify-between gap-2 bg-[#F8F8F6] rounded-lg p-2">
                    <GpsVerificationBadge
                      status={activeCapture.verificationStatus}
                      isManuallyOverridden={activeCapture.isManuallyOverridden}
                      compact
                    />
                    <span className="text-[11px] font-semibold text-[#475569]">
                      {activeCapture.accuracy != null ? `±${activeCapture.accuracy}m` : ''}{' '}
                      {activeCapture.distanceFromProperty != null
                        ? `• ${activeCapture.distanceFromProperty}m away`
                        : ''}
                    </span>
                  </div>
                )}

                {renderVisitActions(v, true)}
              </div>
            );
          })
        )}
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block bg-white rounded-xl border border-[#E8E2D5] shadow-card overflow-hidden">
        <Table
          columns={columns}
          dataSource={visits}
          rowKey="_id"
          loading={isLoading}
          scroll={{ x: 1380 }}
          pagination={{
            current: page,
            pageSize,
            total: data?.pagination?.total || 0,
            showSizeChanger: true,
            pageSizeOptions: ['10', '20', '30', '50'],
            onChange: (p, ps) => {
              setPage(p);
              setPageSize(ps);
            },
          }}
          className="enterprise-table"
        />
      </div>

      {/* Schedule Site Visit Modal */}
      <Modal
        title={<span className="font-bold text-base text-[#182230]">Schedule Property Site Visit</span>}
        open={scheduleModalOpen}
        onCancel={() => setScheduleModalOpen(false)}
        footer={null}
        width="95%"
        style={{ maxWidth: 660 }}
        destroyOnClose
      >
        <Form
          form={scheduleForm}
          layout="vertical"
          onFinish={(values) => {
            scheduleMutation.mutate({
              ...values,
              scheduledTime: values.scheduledTime.toISOString(),
            });
          }}
          className="mt-3"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {hasModule('leads') && (
              <Form.Item
                name="leadId"
                label={<span className="font-semibold text-xs">Link Existing Lead (Auto-fills visitor)</span>}
              >
                <Select
                  placeholder="Select lead (optional)"
                  allowClear
                  showSearch
                  optionFilterProp="children"
                  onChange={handleLeadSelect}
                >
                  {(leadsData || []).map((l) => (
                    <Select.Option key={l._id} value={l._id}>
                      {l.name} ({l.phone})
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
            )}

            {hasModule('customers') && (
              <Form.Item
                name="customerId"
                label={<span className="font-semibold text-xs">Or Existing Customer</span>}
              >
                <Select
                  placeholder="Select customer (optional)"
                  allowClear
                  showSearch
                  optionFilterProp="children"
                  onChange={handleCustomerSelect}
                >
                  {(customersData || []).map((c) => (
                    <Select.Option key={c._id} value={c._id}>
                      {c.name} ({c.phone})
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Form.Item
              name="visitorName"
              label={<span className="font-semibold text-xs">Visitor / Customer Name</span>}
              rules={[{ required: true, message: 'Visitor name is required' }]}
            >
              <Input placeholder="Auto-populated from lead or enter manually" />
            </Form.Item>

            <Form.Item
              name="visitorPhone"
              label={<span className="font-semibold text-xs">Visitor Phone</span>}
              rules={[{ required: true, message: 'Visitor phone is required' }]}
            >
              <Input placeholder="+91 98765 43210" />
            </Form.Item>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Form.Item
              name="propertyId"
              label={<span className="font-semibold text-xs">Select Property</span>}
              rules={[{ required: true, message: 'Please select a property' }]}
            >
              <Select placeholder="Choose property" showSearch optionFilterProp="children">
                {(propertiesData || []).map((p) => (
                  <Select.Option key={p._id} value={p._id}>
                    {p.title} (#{p.unitNumber}) {hasPropCoords(p) ? '• GPS Ready' : '• No GPS'}
                  </Select.Option>
                ))}
              </Select>
            </Form.Item>

            <Form.Item
              name="assignedTo"
              label={<span className="font-semibold text-xs">Assign Employee</span>}
              rules={[{ required: true, message: 'Please assign an employee' }]}
            >
              <Select
                placeholder="Select employee"
                disabled={!canAssign}
                showSearch
                optionFilterProp="children"
              >
                {(assigneesData || []).map((emp) => (
                  <Select.Option key={emp._id} value={emp._id}>
                    {emp.firstName} {emp.lastName} ({emp.role})
                  </Select.Option>
                ))}
              </Select>
            </Form.Item>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Form.Item
              name="scheduledTime"
              label={<span className="font-semibold text-xs">Visit Date &amp; Time</span>}
              rules={[{ required: true, message: 'Scheduled date & time is required' }]}
            >
              <DatePicker showTime className="w-full" />
            </Form.Item>

            <Form.Item
              name="purpose"
              label={<span className="font-semibold text-xs">Visit Purpose</span>}
            >
              <Input placeholder="e.g. Plot Boundary Walkthrough, Villa Inspection" />
            </Form.Item>
          </div>

          <Form.Item
            name="instructions"
            label={<span className="font-semibold text-xs">Employee Instructions</span>}
          >
            <Input.TextArea
              rows={2}
              placeholder="Specific instructions for the assigned field employee..."
            />
          </Form.Item>

          <Button
            type="primary"
            htmlType="submit"
            loading={scheduleMutation.isPending}
            className="w-full h-10 font-bold"
          >
            Confirm &amp; Schedule Site Visit
          </Button>
        </Form>
      </Modal>

      {/* Post-Checkout Outcome Modal */}
      <Modal
        title={<span className="font-bold text-base text-[#182230]">Submit Visit Outcome — {outcomeModalVisit?.visitCode}</span>}
        open={Boolean(outcomeModalVisit)}
        onCancel={() => setOutcomeModalVisit(null)}
        footer={null}
        width="95%"
        style={{ maxWidth: 580 }}
        destroyOnClose
      >
        <Form
          form={outcomeForm}
          layout="vertical"
          onFinish={(values) => {
            outcomeMutation.mutate({
              id: outcomeModalVisit._id,
              payload: {
                ...values,
                nextFollowUpDate: values.nextFollowUpDate
                  ? values.nextFollowUpDate.toISOString()
                  : null,
              },
            });
          }}
          className="mt-3"
        >
          <Form.Item
            name="outcome"
            label={<span className="font-semibold text-xs">Visit Outcome</span>}
            rules={[{ required: true, message: 'Please select an outcome' }]}
          >
            <Select>
              {OUTCOME_OPTIONS.map((o) => (
                <Select.Option key={o} value={o}>
                  {o}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="customerRequirements"
            label={<span className="font-semibold text-xs">Customer Requirements</span>}
          >
            <Input placeholder="e.g. Corner plot, east-facing, 2000 sq.ft, loan assistance" />
          </Form.Item>

          <Form.Item
            name="feedbackNotes"
            label={<span className="font-semibold text-xs">Customer Feedback &amp; Visit Notes</span>}
          >
            <Input.TextArea rows={3} placeholder="Capture detailed customer feedback and next steps..." />
          </Form.Item>

          <Form.Item
            name="nextFollowUpDate"
            label={<span className="font-semibold text-xs">Follow-up Date</span>}
          >
            <DatePicker showTime className="w-full" />
          </Form.Item>

          <Button
            type="primary"
            htmlType="submit"
            loading={outcomeMutation.isPending}
            className="w-full h-10 font-bold"
          >
            Save Visit Outcome
          </Button>
        </Form>
      </Modal>

      {/* Reschedule Modal */}
      <Modal
        title={<span className="font-bold text-base">Reschedule Visit — {rescheduleVisit?.visitCode}</span>}
        open={Boolean(rescheduleVisit)}
        onCancel={() => setRescheduleVisit(null)}
        footer={null}
        destroyOnClose
      >
        <Form
          form={rescheduleForm}
          layout="vertical"
          onFinish={(values) =>
            rescheduleMutation.mutate({
              id: rescheduleVisit._id,
              payload: {
                scheduledTime: values.scheduledTime.toISOString(),
                reason: values.reason,
              },
            })
          }
          className="mt-3"
        >
          <Form.Item
            name="scheduledTime"
            label="New Date & Time"
            rules={[{ required: true, message: 'Please select a new date and time' }]}
          >
            <DatePicker showTime className="w-full" />
          </Form.Item>
          <Form.Item name="reason" label="Reschedule Reason">
            <Input.TextArea rows={2} placeholder="Customer requested evening slot..." />
          </Form.Item>
          <Button type="primary" htmlType="submit" loading={rescheduleMutation.isPending} className="w-full h-9 font-bold">
            Confirm Reschedule
          </Button>
        </Form>
      </Modal>

      {/* Cancel Visit Modal */}
      <Modal
        title={<span className="font-bold text-base text-rose-700">Cancel Site Visit — {cancelVisit?.visitCode}</span>}
        open={Boolean(cancelVisit)}
        onCancel={() => setCancelVisit(null)}
        footer={null}
        destroyOnClose
      >
        <Form
          form={cancelForm}
          layout="vertical"
          onFinish={(values) =>
            cancelMutation.mutate({ id: cancelVisit._id, payload: values })
          }
          className="mt-3"
        >
          <Form.Item
            name="reason"
            label="Cancellation Reason"
            rules={[{ required: true, message: 'Please enter cancellation reason' }]}
          >
            <Input.TextArea rows={3} placeholder="Explain why this visit is being cancelled..." />
          </Form.Item>
          <Button danger type="primary" htmlType="submit" loading={cancelMutation.isPending} className="w-full h-9 font-bold">
            Confirm Cancellation
          </Button>
        </Form>
      </Modal>

      {/* Reassign Employee Modal */}
      <Modal
        title={<span className="font-bold text-base">Assign / Reassign Employee — {reassignVisit?.visitCode}</span>}
        open={Boolean(reassignVisit)}
        onCancel={() => setReassignVisit(null)}
        footer={null}
        destroyOnClose
      >
        <Form
          form={reassignForm}
          layout="vertical"
          onFinish={(values) =>
            reassignMutation.mutate({ id: reassignVisit._id, payload: values })
          }
          className="mt-3"
        >
          <Form.Item
            name="assignedTo"
            label="Assigned Employee"
            rules={[{ required: true, message: 'Please select an employee' }]}
          >
            <Select showSearch optionFilterProp="children">
              {(assigneesData || []).map((emp) => (
                <Select.Option key={emp._id} value={emp._id}>
                  {emp.firstName} {emp.lastName} ({emp.role})
                </Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item name="reason" label="Reassignment Note">
            <Input placeholder="Optional note for audit trail" />
          </Form.Item>
          <Button type="primary" htmlType="submit" loading={reassignMutation.isPending} className="w-full h-9 font-bold">
            Update Assignment
          </Button>
        </Form>
      </Modal>

      {/* Manual Latitude & Longitude Check-In / Check-Out Modal */}
      <Modal
        title={
          <div className="flex items-center gap-2">
            <MapPin className="text-[#B88A2E]" size={18} />
            <span className="font-bold text-base">
              {manualLocationState?.action === 'check-out' ? 'Check Out Location' : 'Check In Location'} —{' '}
              {manualLocationState?.visit?.visitCode}
            </span>
          </div>
        }
        open={Boolean(manualLocationState)}
        onCancel={() => {
          setManualLocationState(null);
          manualLocationForm.resetFields();
        }}
        footer={null}
        destroyOnClose
      >
        {manualLocationState && (
          <div className="space-y-3 mt-3">
            <div className="bg-[#FCF8EF] border border-[#F5EBD3] rounded-lg p-3 text-xs space-y-1">
              <div className="font-bold text-[#182230]">
                {manualLocationState.visit.visitorName} • {manualLocationState.visit.propertyId?.title}
              </div>
              {hasPropCoords(manualLocationState.visit.propertyId) ? (
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#475569]">
                  <span>
                    Property Coordinates:{' '}
                    <strong>
                      {manualLocationState.visit.propertyId.location.coordinates.latitude},{' '}
                      {manualLocationState.visit.propertyId.location.coordinates.longitude}
                    </strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const c = manualLocationState.visit.propertyId.location.coordinates;
                      manualLocationForm.setFieldsValue({
                        latitude: c.latitude,
                        longitude: c.longitude,
                      });
                    }}
                    className="text-[#8C671D] font-bold underline"
                  >
                    Use Property Coords
                  </button>
                </div>
              ) : (
                <div className="text-[11px] text-amber-800">
                  Property coordinates are not configured yet. Distance verification will show as Property GPS Not Configured.
                </div>
              )}
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#262626]">Enter Latitude &amp; Longitude</span>
              <Button
                size="small"
                icon={<Crosshair size={13} />}
                loading={detectingDeviceGps}
                onClick={handleDetectDeviceGpsForModal}
                className="text-xs font-semibold border-[#DEC07A] text-[#8C671D]"
              >
                Use Device GPS (Optional)
              </Button>
            </div>

            <Form
              form={manualLocationForm}
              layout="vertical"
              onFinish={handleSubmitManualLocation}
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Form.Item
                  name="latitude"
                  label={<span className="text-xs font-semibold">Latitude</span>}
                  rules={[
                    { required: true, message: 'Latitude is required' },
                    {
                      validator: (_, val) =>
                        val === undefined || val === null || (Number(val) >= -90 && Number(val) <= 90)
                          ? Promise.resolve()
                          : Promise.reject(new Error('Must be between -90 and 90')),
                    },
                  ]}
                >
                  <InputNumber
                    step={0.000001}
                    placeholder="e.g. 13.082680"
                    className="w-full"
                  />
                </Form.Item>

                <Form.Item
                  name="longitude"
                  label={<span className="text-xs font-semibold">Longitude</span>}
                  rules={[
                    { required: true, message: 'Longitude is required' },
                    {
                      validator: (_, val) =>
                        val === undefined || val === null || (Number(val) >= -180 && Number(val) <= 180)
                          ? Promise.resolve()
                          : Promise.reject(new Error('Must be between -180 and 180')),
                    },
                  ]}
                >
                  <InputNumber
                    step={0.000001}
                    placeholder="e.g. 80.270718"
                    className="w-full"
                  />
                </Form.Item>
              </div>

              <Form.Item
                name="accuracy"
                label={<span className="text-xs font-semibold">Accuracy in meters (Optional)</span>}
              >
                <InputNumber min={0} placeholder="Leave blank for manual entry" className="w-full" />
              </Form.Item>

              <div className="flex flex-col sm:flex-row gap-2">
                <Button
                  type="primary"
                  htmlType="submit"
                  loading={gpsActionLoadingId === manualLocationState.visit._id}
                  className="flex-1 h-10 font-bold"
                >
                  {manualLocationState.action === 'check-out' ? 'Confirm Check-Out' : 'Confirm Check-In'}
                </Button>
                <Button
                  onClick={handleSubmitWithoutCoordinates}
                  loading={gpsActionLoadingId === manualLocationState.visit._id}
                  className="h-10 text-xs font-semibold border-[#E8E2D5] text-[#667085]"
                >
                  Skip Coordinates
                </Button>
              </div>
            </Form>
          </div>
        )}
      </Modal>

      {/* GPS Error & Retry Modal (Permission Denied / Unavailable) */}
      <Modal
        title={<span className="font-bold text-base text-rose-700">GPS Capture Notice</span>}
        open={Boolean(gpsErrorState)}
        onCancel={() => setGpsErrorState(null)}
        footer={null}
        destroyOnClose
      >
        {gpsErrorState && (
          <div className="space-y-4 mt-2 text-xs">
            <Alert
              type="error"
              showIcon
              message={
                gpsErrorState.code === 'PERMISSION_DENIED'
                  ? 'GPS Permission Denied'
                  : 'GPS Unavailable'
              }
              description={gpsErrorState.message}
            />
            <div className="flex flex-col sm:flex-row gap-2">
              <Button
                type="primary"
                icon={<RefreshCw size={14} />}
                loading={gpsActionLoadingId === gpsErrorState.visit._id}
                onClick={() => handleExplicitGpsAction(gpsErrorState.visit, gpsErrorState.action)}
                className="flex-1 h-9 font-bold"
              >
                Retry GPS Capture
              </Button>
              <Button
                danger
                loading={gpsActionLoadingId === gpsErrorState.visit._id}
                onClick={handleSubmitGpsFallback}
                className="flex-1 h-9 font-semibold"
              >
                Proceed Without GPS ({gpsErrorState.code === 'PERMISSION_DENIED' ? 'Permission Denied' : 'Unavailable'})
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Site Visit Detail & Audit Drawer */}
      <Drawer
        title={
          <div className="flex items-center gap-2">
            <MapPin size={18} className="text-[#8C671D]" />
            <span className="font-bold text-base text-[#182230]">
              {detailData?.visitCode || 'Site Visit Details'}
            </span>
          </div>
        }
        placement="right"
        width={typeof window !== 'undefined' && window.innerWidth < 768 ? '100%' : 580}
        open={Boolean(detailVisitId)}
        onClose={() => setDetailVisitId(null)}
      >
        {detailLoading || !detailData ? (
          <div className="py-12 text-center">
            <Spin />
          </div>
        ) : (
          <div className="space-y-4 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 bg-[#FCF8EF] border border-[#F5EBD3] rounded-xl p-3">
              <div>
                <span className="text-[10px] uppercase font-bold text-[#8C671D] block">
                  {detailData.purpose || 'Property Inspection'}
                </span>
                <h4 className="font-extrabold text-sm text-[#182230] m-0">
                  {detailData.visitorName} • {detailData.visitorPhone}
                </h4>
              </div>
              <StatusTag status={detailData.status} />
            </div>

            {/* Manager Actions */}
            {canMonitor && !['Completed', 'Cancelled'].includes(detailData.status) && (
              <div className="flex flex-wrap gap-2">
                <Button
                  size="small"
                  icon={<CalendarClock size={13} />}
                  onClick={() => {
                    setRescheduleVisit(detailData);
                    rescheduleForm.setFieldsValue({
                      scheduledTime: dayjs(detailData.scheduledTime),
                      reason: '',
                    });
                  }}
                >
                  Reschedule
                </Button>
                {canAssign && (
                  <Button
                    size="small"
                    icon={<UserCheck size={13} />}
                    onClick={() => {
                      setReassignVisit(detailData);
                      reassignForm.setFieldsValue({
                        assignedTo: detailData.assignedTo?._id,
                        reason: '',
                      });
                    }}
                  >
                    Reassign
                  </Button>
                )}
                <Button
                  size="small"
                  danger
                  icon={<XCircle size={13} />}
                  onClick={() => setCancelVisit(detailData)}
                >
                  Cancel Visit
                </Button>
              </div>
            )}

            {/* Property & GPS Configuration */}
            <div className="bg-[#F8F8F6] border border-[#E8E2D5] rounded-xl p-3 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <strong className="text-[#182230]">
                  {detailData.propertyId?.title} (#{detailData.propertyId?.unitNumber})
                </strong>
                {canConfigurePropertyGps && detailData.propertyId && (
                  <Button
                    size="small"
                    onClick={() => setGpsPickerProperty(detailData.propertyId)}
                    className="text-[11px] font-semibold border-[#DEC07A] text-[#8C671D]"
                  >
                    {hasPropCoords(detailData.propertyId) ? 'Update Property GPS' : 'Configure GPS'}
                  </Button>
                )}
              </div>
              {!hasPropCoords(detailData.propertyId) && (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-800">
                  <MapPinOff size={12} /> Property GPS Location Not Configured
                </span>
              )}
              {detailData.instructions && (
                <p className="m-0 text-[#475569] pt-1 border-t border-[#E8E2D5]">
                  <strong>Instructions:</strong> {detailData.instructions}
                </p>
              )}
            </div>

            {/* Check-In & Check-Out Telemetry */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="border border-[#E8E2D5] rounded-xl p-3 space-y-1.5">
                <span className="text-[10px] font-bold uppercase text-emerald-700 block">
                  GPS Check-In
                </span>
                {detailData.checkIn?.serverTimestamp ? (
                  <>
                    <GpsVerificationBadge
                      status={detailData.checkIn.verificationStatus}
                      isManuallyOverridden={detailData.checkIn.isManuallyOverridden}
                      compact
                    />
                    <div className="text-[11px] text-[#475569]">
                      Time: <strong>{new Date(detailData.checkIn.serverTimestamp).toLocaleString()}</strong>
                    </div>
                    <div className="text-[11px] text-[#475569] flex items-center gap-2">
                      <span className="inline-flex items-center gap-1">
                        <Crosshair size={10} />
                        {detailData.checkIn.accuracy != null ? `±${detailData.checkIn.accuracy}m` : 'N/A'}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Ruler size={10} />
                        {detailData.checkIn.distanceFromProperty != null
                          ? `${detailData.checkIn.distanceFromProperty}m`
                          : 'N/A'}
                      </span>
                    </div>
                  </>
                ) : (
                  <span className="text-[#737373]">Not Checked In</span>
                )}
              </div>

              <div className="border border-[#E8E2D5] rounded-xl p-3 space-y-1.5">
                <span className="text-[10px] font-bold uppercase text-blue-700 block">
                  GPS Check-Out
                </span>
                {detailData.checkOut?.serverTimestamp ? (
                  <>
                    <GpsVerificationBadge
                      status={detailData.checkOut.verificationStatus}
                      isManuallyOverridden={detailData.checkOut.isManuallyOverridden}
                      compact
                    />
                    <div className="text-[11px] text-[#475569]">
                      Time: <strong>{new Date(detailData.checkOut.serverTimestamp).toLocaleString()}</strong>
                    </div>
                    <div className="text-[11px] text-emerald-700 font-bold">
                      Total Duration: {detailData.durationMinutes ?? 0} mins
                    </div>
                  </>
                ) : (
                  <span className="text-[#737373]">Not Checked Out</span>
                )}
              </div>
            </div>

            {/* Outcome Summary */}
            <div className="border border-[#E8E2D5] rounded-xl p-3 space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase text-[#737373]">Visit Outcome</span>
                <Tag color="gold" className="m-0 font-bold text-[10px]">
                  {detailData.outcome || 'Pending Visit'}
                </Tag>
              </div>
              {detailData.customerRequirements && (
                <p className="m-0 text-[11px] text-[#475569]">
                  <strong>Requirements:</strong> {detailData.customerRequirements}
                </p>
              )}
              {detailData.feedbackNotes && (
                <p className="m-0 text-[11px] text-[#475569]">
                  <strong>Notes:</strong> {detailData.feedbackNotes}
                </p>
              )}
              {detailData.nextFollowUpDate && (
                <p className="m-0 text-[11px] text-[#8C671D] font-semibold">
                  Next Follow-Up: {new Date(detailData.nextFollowUpDate).toLocaleString()}
                </p>
              )}
            </div>

            {/* Audit History */}
            <div>
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#8C671D] mb-2 flex items-center gap-1.5">
                <History size={13} /> Activity &amp; Audit History
              </h4>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {(detailData.auditLogs || []).map((log) => (
                  <div
                    key={log._id}
                    className="p-2.5 rounded-lg border border-[#E8E2D5] bg-[#F8F8F6] space-y-0.5"
                  >
                    <div className="flex items-center justify-between">
                      <Tag color="gold" className="m-0 text-[10px] font-bold">
                        {log.eventType}
                      </Tag>
                      <span className="text-[10px] text-gray-500">
                        {new Date(log.serverTimestamp).toLocaleString()}
                      </span>
                    </div>
                    <div className="text-[11px] font-semibold text-[#182230]">
                      Actor: {log.actorName}
                    </div>
                    {log.reason && <div className="text-[11px] text-[#475569]">{log.reason}</div>}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Drawer>

      <PropertyGpsPickerModal
        open={Boolean(gpsPickerProperty)}
        property={gpsPickerProperty}
        onClose={() => setGpsPickerProperty(null)}
        onSuccess={() => invalidateVisitQueries()}
      />
    </div>
  );
};
