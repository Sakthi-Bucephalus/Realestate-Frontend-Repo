import React, { useState } from 'react';
import { Modal, Input } from 'antd';
import { AlertTriangle } from 'lucide-react';

const { TextArea } = Input;

export const ConfirmModal = ({
  open,
  title,
  content,
  onConfirm,
  onCancel,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  isDanger = false,
  requireReason = false,
  reasonPlaceholder = 'Please enter a mandatory administrative reason...',
  loading = false,
}) => {
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  const handleOk = () => {
    if (requireReason && reason.trim().length < 5) {
      setError('Please provide a detailed reason (at least 5 characters).');
      return;
    }
    setError('');
    onConfirm(reason);
  };

  const handleClose = () => {
    setReason('');
    setError('');
    onCancel();
  };

  return (
    <Modal
      open={open}
      onCancel={handleClose}
      onOk={handleOk}
      confirmLoading={loading}
      okText={confirmText}
      cancelText={cancelText}
      okButtonProps={{
        danger: isDanger,
        className: isDanger
          ? '!bg-rose-600 hover:!bg-rose-700 !border-rose-600 !font-bold'
          : '!bg-[#B88A2E] hover:!bg-[#996515] !border-[#B88A2E] !text-white !font-bold',
      }}
      cancelButtonProps={{
        className: 'hover:!border-slate-400',
      }}
      centered
      title={
        <div className="flex items-center gap-2.5 text-base font-bold text-slate-800">
          {isDanger && <AlertTriangle className="w-5 h-5 text-rose-500" />}
          <span>{title}</span>
        </div>
      }
      styles={{
        content: {
          backgroundColor: '#FFFFFF',
          border: '1px solid #E2E8F0',
          borderRadius: '16px',
          boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
        },
        header: {
          backgroundColor: '#FFFFFF',
          borderBottom: '1px solid #F1F5F9',
          paddingBottom: '12px',
        },
        body: {
          color: '#334155',
          paddingTop: '16px',
        },
        footer: {
          borderTop: '1px solid #F1F5F9',
          paddingTop: '12px',
        },
      }}
    >
      <div className="text-sm text-slate-600 leading-relaxed mb-4">{content}</div>

      {requireReason && (
        <div className="mt-3">
          <label className="block text-xs font-semibold text-slate-700 mb-1.5 uppercase tracking-wider">
            Administrative Audit Reason <span className="text-rose-500">*</span>
          </label>
          <TextArea
            rows={3}
            value={reason}
            onChange={(e) => {
              setReason(e.target.value);
              if (error) setError('');
            }}
            placeholder={reasonPlaceholder}
            className="!bg-slate-50 !border-slate-200 !text-slate-800 placeholder:!text-slate-400 focus:!border-[#B88A2E]"
          />
          {error && <p className="text-xs text-rose-500 mt-1.5 font-medium">{error}</p>}
        </div>
      )}
    </Modal>
  );
};
