import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Table, Input, Select, DatePicker, Button, Modal } from 'antd';
import { Search, MapPin, Navigation, Crosshair, Ruler, Clock, RotateCcw } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { StatusTag } from '../../components/common/StatusTag';
import { SiteVisitSubNav } from '../../components/gps/SiteVisitSubNav';
import { GpsVerificationBadge } from '../../components/gps/GpsVerificationBadge';
import { GoogleMapViewport } from '../../components/gps/GoogleMapViewport';
import { buildPropertyNavigationUrl } from '../../utils/googleMapsLoader';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

const GPS_STATUS_OPTIONS = [
  'GPS Verified',
  'Outside Property Location',
  'Poor GPS Accuracy',
  'Property GPS Not Configured',
  'GPS Permission Denied',
  'GPS Unavailable',
  'Manually Overridden',
];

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

export const GpsCheckOutHistoryPage = () => {
  const { user, isMD } = useAuth();
  const canFilterByEmployee = isMD || MONITORING_ROLES.includes(user?.role);

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [search, setSearch] = useState('');
  const [selectedDate, setSelectedDate] = useState(null);
  const [assignedTo, setAssignedTo] = useState('');
  const [propertyId, setPropertyId] = useState('');
  const [businessUnit, setBusinessUnit] = useState('');
  const [zone, setZone] = useState('');
  const [gpsStatus, setGpsStatus] = useState('');
  const [sortBy, setSortBy] = useState('checkOut.serverTimestamp');
  const [sortOrder, setSortOrder] = useState('desc');
  const [previewVisit, setPreviewVisit] = useState(null);

  const { data, isLoading } = useQuery({
    queryKey: [
      'gps-check-out-history',
      page,
      pageSize,
      search,
      selectedDate ? selectedDate.format('YYYY-MM-DD') : '',
      assignedTo,
      propertyId,
      businessUnit,
      zone,
      gpsStatus,
      sortBy,
      sortOrder,
    ],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(pageSize),
        sortBy,
        sortOrder,
      });
      if (search) params.append('search', search);
      if (selectedDate) params.append('date', selectedDate.format('YYYY-MM-DD'));
      if (assignedTo) params.append('assignedTo', assignedTo);
      if (propertyId) params.append('propertyId', propertyId);
      if (businessUnit) params.append('businessUnit', businessUnit);
      if (zone) params.append('zone', zone);
      if (gpsStatus) params.append('gpsStatus', gpsStatus);
      const res = await api.get(`/site-visits/gps/check-outs?${params.toString()}`);
      return res.data;
    },
  });

  const records = data?.data || [];
  const filterOptions = data?.filterOptions || {
    zones: [],
    businessUnits: [],
    employees: [],
    properties: [],
  };

  const resetFilters = () => {
    setSearch('');
    setSelectedDate(null);
    setAssignedTo('');
    setPropertyId('');
    setBusinessUnit('');
    setZone('');
    setGpsStatus('');
    setPage(1);
  };

  const columns = [
    {
      title: 'Employee',
      key: 'employee',
      width: 170,
      render: (_, r) => (
        <div>
          <span className="font-bold text-xs text-[#182230] block">
            {r.assignedTo?.firstName} {r.assignedTo?.lastName}
          </span>
          <span className="text-[10px] text-[#667085]">
            {r.visitCode} {r.zone ? `• ${r.zone}` : ''}
          </span>
        </div>
      ),
    },
    {
      title: 'Customer',
      key: 'customer',
      width: 150,
      render: (_, r) => (
        <div>
          <span className="font-semibold text-xs text-[#182230] block">{r.visitorName}</span>
          <span className="text-[10px] text-[#667085]">{r.visitorPhone}</span>
        </div>
      ),
    },
    {
      title: 'Property',
      key: 'property',
      width: 180,
      render: (_, r) => (
        <div>
          <span className="font-semibold text-xs text-[#182230] block">
            {r.propertyId?.title || 'Property'}
          </span>
          <span className="text-[10px] text-[#667085]">Unit #{r.propertyId?.unitNumber || '—'}</span>
        </div>
      ),
    },
    {
      title: 'Checkout Date',
      dataIndex: ['checkOut', 'serverTimestamp'],
      key: 'date',
      sorter: true,
      width: 120,
      render: (ts) => (
        <span className="text-xs font-medium text-[#182230]">
          {ts ? new Date(ts).toLocaleDateString() : '—'}
        </span>
      ),
    },
    {
      title: 'Checkout Time',
      dataIndex: ['checkOut', 'serverTimestamp'],
      key: 'checkOut.serverTimestamp',
      sorter: true,
      width: 120,
      render: (ts) => (
        <span className="text-xs font-bold text-blue-700">
          {ts ? new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'}
        </span>
      ),
    },
    {
      title: 'Latitude',
      dataIndex: ['checkOut', 'latitude'],
      key: 'lat',
      width: 105,
      render: (val) => (
        <span className="font-mono text-[11px] text-[#475569]">
          {typeof val === 'number' ? val.toFixed(6) : '—'}
        </span>
      ),
    },
    {
      title: 'Longitude',
      dataIndex: ['checkOut', 'longitude'],
      key: 'lng',
      width: 105,
      render: (val) => (
        <span className="font-mono text-[11px] text-[#475569]">
          {typeof val === 'number' ? val.toFixed(6) : '—'}
        </span>
      ),
    },
    {
      title: 'GPS Accuracy',
      dataIndex: ['checkOut', 'accuracy'],
      key: 'checkOut.accuracy',
      sorter: true,
      width: 115,
      render: (acc) => (
        <span className="text-xs font-semibold text-[#182230]">
          {typeof acc === 'number' ? `±${acc}m` : 'N/A'}
        </span>
      ),
    },
    {
      title: 'Distance',
      dataIndex: ['checkOut', 'distanceFromProperty'],
      key: 'checkOut.distanceFromProperty',
      sorter: true,
      width: 110,
      render: (dist) => (
        <span className="text-xs font-bold text-[#182230]">
          {typeof dist === 'number' ? `${dist}m` : 'N/A'}
        </span>
      ),
    },
    {
      title: 'Visit Duration',
      dataIndex: 'durationMinutes',
      key: 'durationMinutes',
      sorter: true,
      width: 120,
      render: (mins) => (
        <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
          <Clock size={12} /> {typeof mins === 'number' ? `${mins} mins` : '—'}
        </span>
      ),
    },
    {
      title: 'Checkout Status',
      key: 'checkoutStatus',
      width: 210,
      render: (_, r) => (
        <div className="flex flex-wrap items-center gap-1">
          <StatusTag status={r.status} />
          <GpsVerificationBadge
            status={r.checkOut?.verificationStatus}
            isManuallyOverridden={r.checkOut?.isManuallyOverridden}
            compact
          />
        </div>
      ),
    },
    {
      title: 'View on Map',
      key: 'map',
      fixed: 'right',
      width: 115,
      render: (_, r) => (
        <Button
          size="small"
          icon={<MapPin size={13} />}
          onClick={() => setPreviewVisit({ ...r, monitoringState: 'CHECKED_OUT' })}
          className="text-xs font-semibold border-[#DEC07A] text-[#8C671D] hover:bg-[#FCF8EF]"
        >
          View Map
        </Button>
      ),
    },
  ];

  const handleTableChange = (_pagination, _filters, sorter) => {
    if (sorter?.field || sorter?.columnKey) {
      const nextSort =
        sorter.columnKey === 'date' ? 'checkOut.serverTimestamp' : sorter.columnKey;
      if (nextSort) {
        setSortBy(nextSort);
        setSortOrder(sorter.order === 'ascend' ? 'asc' : 'desc');
      }
    }
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="GPS Check-out History"
        subtitle="Completed site visit check-out coordinates, total visit durations, and post-visit GPS verification logs."
      />

      <SiteVisitSubNav />

      <div className="bg-white p-4 rounded-xl border border-[#E8E2D5] shadow-subtle space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          <Input
            placeholder="Search employee, visitor, property, code..."
            prefix={<Search size={14} className="text-gray-400" />}
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            allowClear
          />

          <DatePicker
            placeholder="Filter by Visit Date"
            value={selectedDate}
            onChange={(d) => {
              setSelectedDate(d);
              setPage(1);
            }}
            className="w-full"
          />

          {canFilterByEmployee && (
            <Select
              placeholder="All Employees"
              value={assignedTo || undefined}
              onChange={(v) => {
                setAssignedTo(v || '');
                setPage(1);
              }}
              allowClear
              showSearch
              optionFilterProp="children"
            >
              {filterOptions.employees.map((e) => (
                <Select.Option key={e._id} value={e._id}>
                  {e.name}
                </Select.Option>
              ))}
            </Select>
          )}

          <Select
            placeholder="All Properties"
            value={propertyId || undefined}
            onChange={(v) => {
              setPropertyId(v || '');
              setPage(1);
            }}
            allowClear
            showSearch
            optionFilterProp="children"
          >
            {filterOptions.properties.map((p) => (
              <Select.Option key={p._id} value={p._id}>
                {p.title}
              </Select.Option>
            ))}
          </Select>

          <Select
            placeholder="All Business Units"
            value={businessUnit || undefined}
            onChange={(v) => {
              setBusinessUnit(v || '');
              setPage(1);
            }}
            allowClear
          >
            {filterOptions.businessUnits.map((b) => (
              <Select.Option key={b} value={b}>
                {b}
              </Select.Option>
            ))}
          </Select>

          <Select
            placeholder="All Zones"
            value={zone || undefined}
            onChange={(v) => {
              setZone(v || '');
              setPage(1);
            }}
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
            onChange={(v) => {
              setGpsStatus(v || '');
              setPage(1);
            }}
            allowClear
          >
            {GPS_STATUS_OPTIONS.map((s) => (
              <Select.Option key={s} value={s}>
                {s}
              </Select.Option>
            ))}
          </Select>

          <Button
            icon={<RotateCcw size={14} />}
            onClick={resetFilters}
            className="font-semibold text-xs border-[#E8E2D5]"
          >
            Reset Filters
          </Button>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-[#E8E2D5] shadow-card overflow-hidden">
        <Table
          columns={columns}
          dataSource={records}
          rowKey="_id"
          loading={isLoading}
          onChange={handleTableChange}
          scroll={{ x: 1480 }}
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

      <Modal
        title={
          <div className="flex items-center gap-2">
            <MapPin className="text-blue-600" size={18} />
            <span className="font-bold text-base text-[#182230]">
              Check-Out Last Known Location — {previewVisit?.visitCode}
            </span>
          </div>
        }
        open={Boolean(previewVisit)}
        onCancel={() => setPreviewVisit(null)}
        footer={null}
        width="95%"
        style={{ maxWidth: 820 }}
        destroyOnClose
      >
        {previewVisit && (
          <div className="space-y-3 mt-3">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-[#FCF8EF] border border-[#F5EBD3] rounded-xl p-3 text-xs">
              <div>
                <span className="text-[10px] text-[#737373] block">Employee</span>
                <strong className="text-[#182230]">
                  {previewVisit.assignedTo?.firstName} {previewVisit.assignedTo?.lastName}
                </strong>
              </div>
              <div>
                <span className="text-[10px] text-[#737373] block">Duration</span>
                <strong className="text-emerald-700">
                  {previewVisit.durationMinutes != null
                    ? `${previewVisit.durationMinutes} mins`
                    : '—'}
                </strong>
              </div>
              <div>
                <span className="text-[10px] text-[#737373] block">Accuracy / Distance</span>
                <strong className="text-[#182230] inline-flex items-center gap-1">
                  <Crosshair size={11} />
                  {previewVisit.checkOut?.accuracy != null
                    ? `±${previewVisit.checkOut.accuracy}m`
                    : 'N/A'}
                  {' • '}
                  <Ruler size={11} />
                  {previewVisit.checkOut?.distanceFromProperty != null
                    ? `${previewVisit.checkOut.distanceFromProperty}m`
                    : 'N/A'}
                </strong>
              </div>
              <div>
                <span className="text-[10px] text-[#737373] block mb-0.5">Verification</span>
                <GpsVerificationBadge
                  status={previewVisit.checkOut?.verificationStatus}
                  isManuallyOverridden={previewVisit.checkOut?.isManuallyOverridden}
                  compact
                />
              </div>
            </div>

            <GoogleMapViewport
              visits={[{ ...previewVisit, monitoringState: 'CHECKED_OUT' }]}
              selectedVisit={{ ...previewVisit, monitoringState: 'CHECKED_OUT' }}
              showAllProperties={false}
              heightClass="h-[420px]"
            />

            {buildPropertyNavigationUrl(previewVisit.propertyId) && (
              <div className="flex justify-end">
                <a
                  href={buildPropertyNavigationUrl(previewVisit.propertyId)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0F172A] text-[#DEC07A] font-bold text-xs"
                >
                  <Navigation size={13} /> Navigate to Property
                </a>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};
