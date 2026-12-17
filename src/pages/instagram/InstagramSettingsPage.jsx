import React, { useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import {
  Alert,
  Button,
  Form,
  Input,
  InputNumber,
  Popconfirm,
  Select,
  Skeleton,
  Switch,
  message,
} from 'antd';
import { Settings, Save, Trash2, Link2 } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { InstagramSubNav } from '../../components/instagram/InstagramSubNav';
import instagramApi from '../../services/instagramApi';

const { TextArea } = Input;

export const InstagramSettingsPage = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [form] = Form.useForm();

  const { data: settingsRes, isLoading, isError, error } = useQuery({
    queryKey: ['instagram-settings'],
    queryFn: () => instagramApi.getSettings(),
  });

  const { data: employeesRes } = useQuery({
    queryKey: ['employees-list-ig'],
    queryFn: () => instagramApi.getEmployees(),
  });

  const settings = settingsRes?.data?.settings || {};
  const employees = employeesRes?.data || [];

  useEffect(() => {
    if (settings?._id) {
      form.setFieldsValue({
        defaultAutomationStatus:
          settings.automationSettings?.defaultAutomationStatus || 'ACTIVE',
        defaultReplyText: settings.automationSettings?.defaultReplyText || '',
        humanTakeoverAutoPause:
          settings.automationSettings?.humanTakeoverAutoPause !== false,
        preventDuplicateEvents:
          settings.automationSettings?.preventDuplicateEvents !== false,
        duplicateWindowMinutes:
          settings.automationSettings?.duplicateWindowMinutes ?? 60,
        respect24HourWindow:
          settings.automationSettings?.respect24HourWindow !== false,
        assignmentMode: settings.teamSettings?.assignmentMode || 'ROUND_ROBIN',
        defaultAssigneeId: settings.teamSettings?.defaultAssigneeId || undefined,
        allowEmployeesManageAutomations: Boolean(
          settings.teamSettings?.allowEmployeesManageAutomations
        ),
        allowEmployeesManageInbox:
          settings.teamSettings?.allowEmployeesManageInbox !== false,
        allowEmployeesPublishContent: Boolean(
          settings.teamSettings?.allowEmployeesPublishContent
        ),
        notifyOnNewLead:
          settings.notificationSettings?.notifyOnNewLead !== false,
        notifyOnTokenExpiry:
          settings.notificationSettings?.notifyOnTokenExpiry !== false,
        notifyOnFailures:
          settings.notificationSettings?.notifyOnFailures !== false,
        dataRetentionDays: settings.privacySettings?.dataRetentionDays ?? 365,
        deleteDataOnDisconnect: Boolean(
          settings.privacySettings?.deleteDataOnDisconnect
        ),
        requireLeadConsent: Boolean(settings.privacySettings?.requireLeadConsent),
      });
    }
  }, [settings, form]);

  const saveMutation = useMutation({
    mutationFn: (payload) => instagramApi.updateSettings(payload),
    onSuccess: (res) => {
      message.success(res?.message || 'Instagram settings saved.');
      queryClient.invalidateQueries({ queryKey: ['instagram-settings'] });
    },
    onError: (err) => {
      message.error(
        err?.response?.data?.message || 'Failed to update Instagram settings.'
      );
    },
  });

  const purgeMutation = useMutation({
    mutationFn: (payload) => instagramApi.triggerDataDeletion(payload),
    onSuccess: (res) => {
      message.success(res?.message || 'Data deletion completed.');
      queryClient.invalidateQueries({ queryKey: ['instagram-conversations'] });
      queryClient.invalidateQueries({ queryKey: ['instagram-history'] });
    },
    onError: (err) => {
      message.error(
        err?.response?.data?.message || 'Failed to run data deletion.'
      );
    },
  });

  const handleSave = async () => {
    try {
      const v = await form.validateFields();
      saveMutation.mutate({
        automationSettings: {
          defaultAutomationStatus: v.defaultAutomationStatus,
          defaultReplyText: v.defaultReplyText,
          humanTakeoverAutoPause: v.humanTakeoverAutoPause,
          preventDuplicateEvents: v.preventDuplicateEvents,
          duplicateWindowMinutes: v.duplicateWindowMinutes,
          respect24HourWindow: v.respect24HourWindow,
        },
        teamSettings: {
          assignmentMode: v.assignmentMode,
          defaultAssigneeId: v.defaultAssigneeId || null,
          allowEmployeesManageAutomations: v.allowEmployeesManageAutomations,
          allowEmployeesManageInbox: v.allowEmployeesManageInbox,
          allowEmployeesPublishContent: v.allowEmployeesPublishContent,
        },
        notificationSettings: {
          notifyOnNewLead: v.notifyOnNewLead,
          notifyOnTokenExpiry: v.notifyOnTokenExpiry,
          notifyOnFailures: v.notifyOnFailures,
        },
        privacySettings: {
          dataRetentionDays: v.dataRetentionDays,
          deleteDataOnDisconnect: v.deleteDataOnDisconnect,
          requireLeadConsent: v.requireLeadConsent,
        },
      });
    } catch {
      // handled by AntD
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Instagram Settings"
        subtitle="Configure automation defaults, human takeover, team permissions, notifications, and data privacy."
        icon={Settings}
        extra={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              icon={<Link2 size={14} />}
              onClick={() => navigate('/instagram/connect')}
            >
              Account Connections
            </Button>
            <Button
              type="primary"
              icon={<Save size={14} />}
              loading={saveMutation.isPending}
              onClick={handleSave}
            >
              Save Settings
            </Button>
          </div>
        }
      />

      {/* <InstagramSubNav /> */}

      {isError && (
        <Alert
          type="error"
          showIcon
          message="Failed to load settings"
          description={error?.response?.data?.message || error?.message}
        />
      )}

      {isLoading ? (
        <div className="bg-white rounded-xl border border-[#E8E2D5] p-6">
          <Skeleton active paragraph={{ rows: 8 }} />
        </div>
      ) : (
        <Form form={form} layout="vertical" className="space-y-6">
          {/* Automation Defaults */}
          <div className="bg-white rounded-xl border border-[#E8E2D5] p-6 shadow-subtle space-y-4">
            <h3 className="text-sm font-bold text-[#262626] m-0 border-b border-[#F5EBD3] pb-2">
              Automation Defaults & Human Takeover
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Form.Item name="defaultAutomationStatus" label="Default Automation Status">
                <Select
                  options={[
                    { value: 'ACTIVE', label: 'Active' },
                    { value: 'PAUSED', label: 'Paused' },
                    { value: 'DRAFT', label: 'Draft' },
                  ]}
                />
              </Form.Item>
              <Form.Item name="duplicateWindowMinutes" label="Duplicate Event Window (Minutes)">
                <InputNumber min={1} max={1440} className="w-full" />
              </Form.Item>
            </div>
            <Form.Item name="defaultReplyText" label="Default Fallback Reply">
              <TextArea rows={2} placeholder="Thanks for messaging us! Our team will respond shortly." />
            </Form.Item>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Form.Item name="humanTakeoverAutoPause" label="Auto-Pause on Human Takeover" valuePropName="checked">
                <Switch />
              </Form.Item>
              <Form.Item name="preventDuplicateEvents" label="Prevent Duplicate Triggers" valuePropName="checked">
                <Switch />
              </Form.Item>
              <Form.Item name="respect24HourWindow" label="Enforce 24h Meta Window" valuePropName="checked">
                <Switch />
              </Form.Item>
            </div>
          </div>

          {/* Team & Assignment Permissions */}
          <div className="bg-white rounded-xl border border-[#E8E2D5] p-6 shadow-subtle space-y-4">
            <h3 className="text-sm font-bold text-[#262626] m-0 border-b border-[#F5EBD3] pb-2">
              Employee Access & Lead Assignment
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Form.Item name="assignmentMode" label="Lead Assignment Mode">
                <Select
                  options={[
                    { value: 'ROUND_ROBIN', label: 'Round Robin' },
                    { value: 'DEFAULT_OWNER', label: 'Default Organization Owner' },
                    { value: 'SPECIFIC_USER', label: 'Specific Employee' },
                  ]}
                />
              </Form.Item>
              <Form.Item name="defaultAssigneeId" label="Specific Default Assignee">
                <Select
                  allowClear
                  placeholder="Select employee..."
                  options={employees.map((e) => ({
                    value: e._id,
                    label: e.fullName || `${e.firstName} ${e.lastName}`,
                  }))}
                />
              </Form.Item>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Form.Item name="allowEmployeesManageAutomations" label="Employees Manage Automations" valuePropName="checked">
                <Switch />
              </Form.Item>
              <Form.Item name="allowEmployeesManageInbox" label="Employees Manage Unified Inbox" valuePropName="checked">
                <Switch />
              </Form.Item>
              <Form.Item name="allowEmployeesPublishContent" label="Employees Publish Posts & Reels" valuePropName="checked">
                <Switch />
              </Form.Item>
            </div>
          </div>

          {/* Notification Preferences */}
          <div className="bg-white rounded-xl border border-[#E8E2D5] p-6 shadow-subtle space-y-4">
            <h3 className="text-sm font-bold text-[#262626] m-0 border-b border-[#F5EBD3] pb-2">
              Notification Preferences
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Form.Item name="notifyOnNewLead" label="Notify on New Instagram Lead" valuePropName="checked">
                <Switch />
              </Form.Item>
              <Form.Item name="notifyOnTokenExpiry" label="Notify on Token Expiry" valuePropName="checked">
                <Switch />
              </Form.Item>
              <Form.Item name="notifyOnFailures" label="Notify on Automation Failures" valuePropName="checked">
                <Switch />
              </Form.Item>
            </div>
          </div>

          {/* Data Retention & Privacy */}
          <div className="bg-white rounded-xl border border-[#E8E2D5] p-6 shadow-subtle space-y-4">
            <h3 className="text-sm font-bold text-[#262626] m-0 border-b border-[#F5EBD3] pb-2">
              Data Retention & Privacy Controls
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
              <Form.Item name="dataRetentionDays" label="Data Retention (Days)">
                <InputNumber min={30} max={3650} className="w-full" />
              </Form.Item>
              <Form.Item name="deleteDataOnDisconnect" label="Delete Data on Disconnect" valuePropName="checked">
                <Switch />
              </Form.Item>
              <Form.Item name="requireLeadConsent" label="Require Lead Consent" valuePropName="checked">
                <Switch />
              </Form.Item>
            </div>

            <div className="pt-2 border-t border-[#F5EBD3] flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-rose-700 m-0">
                  Purge Expired Instagram Data
                </p>
                <p className="text-[11px] text-[#737373] m-0">
                  Removes old Instagram messages, conversations, and execution logs beyond your retention window.
                </p>
              </div>
              <Popconfirm
                title="Purge old Instagram data?"
                description="This action permanently deletes records older than your configured retention period."
                onConfirm={() =>
                  purgeMutation.mutate({
                    purgeOlderThanDays: form.getFieldValue('dataRetentionDays') || 365,
                  })
                }
                okButtonProps={{ danger: true }}
              >
                <Button
                  danger
                  icon={<Trash2 size={14} />}
                  loading={purgeMutation.isPending}
                >
                  Run Retention Purge
                </Button>
              </Popconfirm>
            </div>
          </div>
        </Form>
      )}
    </div>
  );
};

export default InstagramSettingsPage;
