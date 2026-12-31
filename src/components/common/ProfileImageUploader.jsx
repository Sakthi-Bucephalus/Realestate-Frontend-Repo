import React, { useState, useRef } from 'react';
import { Upload, Trash2, Check, X, Camera } from 'lucide-react';
import { message } from 'antd';
import { ProfileAvatar } from './ProfileAvatar';

const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const MAX_BYTES = 5 * 1024 * 1024;

export const ProfileImageUploader = ({
  currentAvatar = '',
  name = 'User',
  subtitle = '',
  onUpload,
  onRemove,
}) => {
  const [previewUrl, setPreviewUrl] = useState('');
  const [mimeType, setMimeType] = useState('');
  const [fileName, setFileName] = useState('');
  const [uploading, setUploading] = useState(false);
  const [removing, setRemoving] = useState(false);
  const inputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      message.error('Unsupported format. Please choose JPG, JPEG, PNG, or WEBP.');
      e.target.value = '';
      return;
    }

    if (file.size > MAX_BYTES) {
      message.error('Image size must be 5 MB or smaller.');
      e.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setPreviewUrl(String(reader.result || ''));
      setMimeType(file.type);
      setFileName(file.name);
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    if (!previewUrl || !onUpload) return;
    try {
      setUploading(true);
      await onUpload({ imageBase64: previewUrl, mimeType });
      setPreviewUrl('');
      setFileName('');
      setMimeType('');
      if (inputRef.current) inputRef.current.value = '';
    } catch (err) {
      message.error(err?.response?.data?.message || err?.message || 'Failed to upload profile image');
    } finally {
      setUploading(false);
    }
  };

  const handleRemove = async () => {
    if (!onRemove) return;
    try {
      setRemoving(true);
      await onRemove();
      setPreviewUrl('');
      setFileName('');
      if (inputRef.current) inputRef.current.value = '';
    } catch (err) {
      message.error(err?.response?.data?.message || err?.message || 'Failed to remove profile image');
    } finally {
      setRemoving(false);
    }
  };

  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 rounded-xl border border-[#E8E2D5] bg-[#FCF8EF]/60">
      <div className="relative self-start sm:self-center">
        <ProfileAvatar
          src={previewUrl || currentAvatar}
          name={name}
          size="xl"
          rounded="rounded-2xl"
        />
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="absolute -bottom-1.5 -right-1.5 w-7 h-7 rounded-full bg-[#0F172A] text-[#DEC07A] border border-[#DEC07A] flex items-center justify-center shadow-sm hover:scale-105 transition-transform"
          title="Choose profile image"
        >
          <Camera size={13} />
        </button>
      </div>

      <div className="flex-1 min-w-0 space-y-2">
        <div>
          <p className="text-sm font-bold text-[#182230] m-0 truncate">{name}</p>
          {subtitle && <p className="text-xs text-[#667085] m-0 truncate">{subtitle}</p>}
          <p className="text-[11px] text-[#737373] m-0 mt-0.5">
            Supports JPG, JPEG, PNG, WEBP up to 5 MB (stored via Cloudinary).
          </p>
        </div>

        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleFileChange}
          className="hidden"
        />

        <div className="flex flex-wrap items-center gap-2">
          {!previewUrl ? (
            <>
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                disabled={uploading || removing}
                className="px-3 py-1.5 rounded-lg bg-[#0F172A] text-[#DEC07A] hover:bg-[#1E293B] text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
              >
                <Upload size={13} /> {currentAvatar ? 'Replace Image' : 'Upload Image'}
              </button>
              {currentAvatar && onRemove && (
                <button
                  type="button"
                  onClick={handleRemove}
                  disabled={removing}
                  className="px-3 py-1.5 rounded-lg bg-white border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
                >
                  <Trash2 size={13} /> {removing ? 'Removing...' : 'Remove'}
                </button>
              )}
            </>
          ) : (
            <>
              <span className="text-[11px] font-semibold text-[#8C671D] truncate max-w-[180px]">
                Preview: {fileName}
              </span>
              <button
                type="button"
                onClick={handleSave}
                disabled={uploading}
                className="px-3 py-1.5 rounded-lg bg-[#B88A2E] hover:bg-[#8C671D] text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
              >
                <Check size={13} /> {uploading ? 'Uploading...' : 'Save Photo'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setPreviewUrl('');
                  setFileName('');
                  if (inputRef.current) inputRef.current.value = '';
                }}
                disabled={uploading}
                className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-bold inline-flex items-center gap-1.5"
              >
                <X size={13} /> Cancel
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
