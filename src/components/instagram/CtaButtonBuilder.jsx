import React, { useState } from 'react';
import {
  Button,
  Input,
  Select,
  Switch,
  Tooltip,
  Alert,
  Tag,
} from 'antd';
import {
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Edit3,
  Check,
  X,
  ExternalLink,
  AlertTriangle,
  Link2,
} from 'lucide-react';

const MAX_BUTTONS = 4;

const BUTTON_TYPE_OPTIONS = [
  { value: 'web_url', label: 'Website URL (web_url)' },
  { value: 'link', label: 'Direct Link (link)' },
  { value: 'postback', label: 'Postback Action' },
  { value: 'phone', label: 'Phone / Call Link' },
];

const validateHttpsUrl = (raw) => {
  const val = String(raw || '').trim();
  if (!val) return 'Destination URL is required.';
  try {
    const parsed = new URL(val);
    if (parsed.protocol !== 'https:') {
      return 'URL must start with https://';
    }
    if (!parsed.hostname || !parsed.hostname.includes('.')) {
      return 'URL must contain a valid domain name.';
    }
    return null;
  } catch {
    return 'Enter a valid HTTPS URL (e.g. https://levoralead.in/projects).';
  }
};

export const CtaButtonBuilder = ({
  value = [],
  onChange,
  messageFormat = 'button_template',
  mode = 'messaging', // 'messaging' | 'organic_post'
  previewText = 'Here is the link you requested:',
}) => {
  const buttons = Array.isArray(value) ? value : [];
  const [editingIndex, setEditingIndex] = useState(null);
  const [draft, setDraft] = useState({
    label: '',
    url: '',
    type: 'web_url',
    enabled: true,
    selectedForDelivery: true,
  });
  const [formError, setFormError] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  const deliveryLimit =
    messageFormat === 'button_template' || messageFormat === 'generic_template'
      ? 3
      : 0;

  const activeButtons = buttons.filter((b) => b.enabled !== false);
  const exceedsDeliveryLimit =
    mode === 'messaging' && deliveryLimit > 0 && activeButtons.length > deliveryLimit;

  const resetForm = () => {
    setDraft({
      label: '',
      url: '',
      type: 'web_url',
      enabled: true,
      selectedForDelivery: true,
    });
    setFormError('');
    setEditingIndex(null);
    setIsAdding(false);
  };

  const handleSaveButton = () => {
    const label = draft.label.trim();
    const url = draft.url.trim();

    if (!label) {
      setFormError('Button label is required.');
      return;
    }
    if (label.length > 80) {
      setFormError('Button label must be 80 characters or fewer.');
      return;
    }

    const urlErr = validateHttpsUrl(url);
    if (urlErr) {
      setFormError(urlErr);
      return;
    }

    const duplicateLabel = buttons.some(
      (b, idx) =>
        idx !== editingIndex &&
        b.label.trim().toLowerCase() === label.toLowerCase()
    );
    if (duplicateLabel) {
      setFormError('A button with this label already exists.');
      return;
    }

    const duplicateUrl = buttons.some(
      (b, idx) =>
        idx !== editingIndex &&
        b.url.trim().toLowerCase() === url.toLowerCase()
    );
    if (duplicateUrl) {
      setFormError('A button with this destination URL already exists.');
      return;
    }

    const next = [...buttons];
    const item = {
      label,
      url,
      type: draft.type || 'web_url',
      order: editingIndex !== null ? editingIndex : next.length,
      enabled: draft.enabled !== false,
      selectedForDelivery: draft.selectedForDelivery !== false,
    };

    if (editingIndex !== null) {
      next[editingIndex] = item;
    } else {
      if (next.length >= MAX_BUTTONS) {
        setFormError(`Maximum ${MAX_BUTTONS} buttons allowed.`);
        return;
      }
      next.push(item);
    }

    const reordered = next.map((b, idx) => ({ ...b, order: idx }));
    onChange?.(reordered);
    resetForm();
  };

  const handleEdit = (idx) => {
    const target = buttons[idx];
    setEditingIndex(idx);
    setIsAdding(true);
    setDraft({
      label: target.label || '',
      url: target.url || '',
      type: target.type || 'web_url',
      enabled: target.enabled !== false,
      selectedForDelivery: target.selectedForDelivery !== false,
    });
    setFormError('');
  };

  const handleRemove = (idx) => {
    const next = buttons
      .filter((_, i) => i !== idx)
      .map((b, i) => ({ ...b, order: i }));
    onChange?.(next);
    if (editingIndex === idx) resetForm();
  };

  const handleMove = (idx, direction) => {
    const targetIdx = idx + direction;
    if (targetIdx < 0 || targetIdx >= buttons.length) return;
    const next = [...buttons];
    const temp = next[idx];
    next[idx] = next[targetIdx];
    next[targetIdx] = temp;
    onChange?.(next.map((b, i) => ({ ...b, order: i })));
  };

  const handleToggleEnabled = (idx, checked) => {
    const next = buttons.map((b, i) =>
      i === idx ? { ...b, enabled: checked, selectedForDelivery: checked } : b
    );
    onChange?.(next);
  };

  return (
    <div className="rounded-xl border border-[#E8E2D5] bg-[#FCF8EF]/40 p-4 space-y-4">
      {/* Header & Counter */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <Link2 size={15} className="text-[#8C671D]" />
            <h4 className="text-sm font-bold text-[#262626] m-0">
              Custom CTA Buttons
            </h4>
            <Tag
              color={buttons.length >= MAX_BUTTONS ? 'gold' : 'default'}
              className="m-0 font-bold text-xs"
            >
              {buttons.length} / {MAX_BUTTONS} Buttons Added
            </Tag>
          </div>
          <p className="text-xs text-[#737373] m-0 mt-0.5">
            {mode === 'organic_post'
              ? 'Configure reference links for Comment-to-DM automation or caption text. Organic Instagram posts do not render clickable buttons.'
              : 'Configure up to 4 interactive CTA buttons. Meta DM templates deliver up to 3 active buttons per message.'}
          </p>
        </div>

        <Button
          type="primary"
          size="small"
          icon={<Plus size={14} />}
          disabled={buttons.length >= MAX_BUTTONS || isAdding}
          onClick={() => {
            setEditingIndex(null);
            setDraft({
              label: '',
              url: '',
              type: 'web_url',
              enabled: true,
              selectedForDelivery: true,
            });
            setFormError('');
            setIsAdding(true);
          }}
        >
          Add Button
        </Button>
      </div>

      {/* Meta Delivery Warnings */}
      {exceedsDeliveryLimit && (
        <Alert
          type="warning"
          showIcon
          icon={<AlertTriangle size={14} />}
          message="Meta Delivery Limit Notice"
          description={`You have ${activeButtons.length} active buttons configured. Meta's ${messageFormat} delivers the top ${deliveryLimit} active buttons in a single DM; the remaining button stays saved in your configuration.`}
          className="text-xs"
        />
      )}

      {mode === 'messaging' && messageFormat === 'text_with_links' && activeButtons.length > 0 && (
        <Alert
          type="info"
          showIcon
          message="Plain Text with Links Format"
          description="In text_with_links mode, active CTA buttons are appended as clickable HTTPS URLs inside the message text rather than native Meta template buttons."
          className="text-xs"
        />
      )}

      {/* Add / Edit Form */}
      {isAdding && (
        <div className="bg-white rounded-lg border border-[#DEC07A] p-3.5 space-y-3 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#8C671D]">
              {editingIndex !== null ? `Edit Button #${editingIndex + 1}` : 'New CTA Button'}
            </span>
            <button
              type="button"
              onClick={resetForm}
              className="text-[#737373] hover:text-[#262626]"
            >
              <X size={15} />
            </button>
          </div>

          {formError && (
            <Alert type="error" message={formError} showIcon className="text-xs py-1.5" />
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#262626] mb-1">
                Button Label <span className="text-rose-500">*</span>
              </label>
              <Input
                value={draft.label}
                onChange={(e) => setDraft((d) => ({ ...d, label: e.target.value }))}
                placeholder="e.g. View Floor Plan"
                maxLength={80}
                size="small"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#262626] mb-1">
                Button Type
              </label>
              <Select
                value={draft.type}
                onChange={(val) => setDraft((d) => ({ ...d, type: val }))}
                options={BUTTON_TYPE_OPTIONS}
                size="small"
                className="w-full"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#262626] mb-1">
              Destination URL (HTTPS) <span className="text-rose-500">*</span>
            </label>
            <Input
              value={draft.url}
              onChange={(e) => setDraft((d) => ({ ...d, url: e.target.value }))}
              placeholder="https://levoralead.in/properties/skyline-villas"
              size="small"
            />
          </div>

          <div className="flex items-center justify-between pt-1">
            <div className="flex items-center gap-2">
              <Switch
                size="small"
                checked={draft.enabled}
                onChange={(checked) => setDraft((d) => ({ ...d, enabled: checked }))}
              />
              <span className="text-xs text-[#262626] font-medium">Active</span>
            </div>

            <div className="flex items-center gap-2">
              <Button size="small" onClick={resetForm}>
                Cancel
              </Button>
              <Button
                type="primary"
                size="small"
                icon={<Check size={13} />}
                onClick={handleSaveButton}
              >
                {editingIndex !== null ? 'Update Button' : 'Save Button'}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Configured Buttons List */}
      {buttons.length > 0 ? (
        <div className="space-y-2">
          {buttons.map((btn, idx) => (
            <div
              key={`${btn.label}-${idx}`}
              className={`flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2.5 rounded-lg border bg-white ${
                btn.enabled !== false
                  ? 'border-[#E8E2D5]'
                  : 'border-dashed border-gray-300 opacity-65'
              }`}
            >
              <div className="flex items-start sm:items-center gap-2.5 min-w-0">
                <span className="w-5 h-5 rounded-full bg-[#FCF8EF] border border-[#DEC07A] text-[#8C671D] text-[11px] font-bold flex items-center justify-center flex-shrink-0">
                  {idx + 1}
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-xs font-bold text-[#262626] truncate">
                      {btn.label}
                    </span>
                    <Tag className="text-[10px] m-0">{btn.type || 'web_url'}</Tag>
                    {btn.enabled === false && (
                      <Tag color="default" className="text-[10px] m-0">
                        Inactive
                      </Tag>
                    )}
                  </div>
                  <p className="text-[11px] text-[#737373] truncate m-0">
                    {btn.url}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 self-end sm:self-center flex-shrink-0">
                <Switch
                  size="small"
                  checked={btn.enabled !== false}
                  onChange={(checked) => handleToggleEnabled(idx, checked)}
                />
                <Tooltip title="Move Up">
                  <Button
                    type="text"
                    size="small"
                    disabled={idx === 0}
                    icon={<ArrowUp size={13} />}
                    onClick={() => handleMove(idx, -1)}
                  />
                </Tooltip>
                <Tooltip title="Move Down">
                  <Button
                    type="text"
                    size="small"
                    disabled={idx === buttons.length - 1}
                    icon={<ArrowDown size={13} />}
                    onClick={() => handleMove(idx, 1)}
                  />
                </Tooltip>
                <Tooltip title="Edit">
                  <Button
                    type="text"
                    size="small"
                    icon={<Edit3 size={13} />}
                    onClick={() => handleEdit(idx)}
                  />
                </Tooltip>
                <Tooltip title="Remove">
                  <Button
                    type="text"
                    size="small"
                    danger
                    icon={<Trash2 size={13} />}
                    onClick={() => handleRemove(idx)}
                  />
                </Tooltip>
              </div>
            </div>
          ))}
        </div>
      ) : (
        !isAdding && (
          <div className="text-center py-4 bg-white rounded-lg border border-dashed border-[#E8E2D5]">
            <p className="text-xs text-[#737373] m-0">
              No CTA buttons configured yet. Click <strong>Add Button</strong> to attach up to 4 links.
            </p>
          </div>
        )
      )}

      {/* Live Preview */}
      {mode === 'messaging' && activeButtons.length > 0 && (
        <div className="bg-white rounded-lg border border-[#E8E2D5] p-3">
          <p className="text-[10px] font-bold uppercase tracking-wider text-[#737373] mb-2 m-0">
            DM Bubble Live Preview
          </p>
          <div className="max-w-xs rounded-2xl border border-[#E8E2D5] bg-[#F8F8F6] overflow-hidden">
            <div className="p-3 text-xs text-[#262626] whitespace-pre-wrap">
              {previewText || 'Automated reply message...'}
            </div>
            {messageFormat !== 'text_with_links' ? (
              <div className="divide-y divide-[#E8E2D5] border-t border-[#E8E2D5] bg-white">
                {activeButtons.slice(0, deliveryLimit).map((btn, i) => (
                  <div
                    key={i}
                    className="px-3 py-2 text-center text-xs font-semibold text-[#8C671D] flex items-center justify-center gap-1.5"
                  >
                    <span>{btn.label}</span>
                    <ExternalLink size={11} />
                  </div>
                ))}
              </div>
            ) : (
              <div className="px-3 pb-3 space-y-1">
                {activeButtons.map((btn, i) => (
                  <div key={i} className="text-[11px] text-[#8C671D] underline truncate">
                    {btn.label}: {btn.url}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default CtaButtonBuilder;
