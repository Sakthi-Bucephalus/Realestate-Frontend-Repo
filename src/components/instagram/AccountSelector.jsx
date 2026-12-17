import React from 'react';
import { Select, Avatar, Spin } from 'antd';
import { useQuery } from '@tanstack/react-query';
import { Link2 } from 'lucide-react';
import { InstagramBrandIcon } from '../common/BrandIcons';
import { useNavigate } from 'react-router-dom';
import instagramApi from '../../services/instagramApi';

export const AccountSelector = ({
  value,
  onChange,
  allowAll = true,
  allLabel = 'All Connected Accounts',
  placeholder = 'Select Instagram Account',
  includeDisconnected = false,
  className = 'w-full sm:w-64',
  size = 'middle',
}) => {
  const navigate = useNavigate();

  const { data, isLoading } = useQuery({
    queryKey: ['instagram-accounts', includeDisconnected],
    queryFn: () => instagramApi.getAccounts(includeDisconnected),
    staleTime: 30000,
  });

  const accounts = data?.data || [];

  if (isLoading) {
    return (
      <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[#E8E2D5] bg-white ${className}`}>
        <Spin size="small" />
        <span className="text-xs text-[#737373]">Loading accounts...</span>
      </div>
    );
  }

  if (accounts.length === 0) {
    return (
      <button
        type="button"
        onClick={() => navigate('/instagram/connect')}
        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[#DEC07A] bg-[#FCF8EF] text-[#8C671D] text-xs font-semibold hover:bg-[#F5EBD3] transition-colors"
      >
        <Link2 size={14} />
        <span>Connect Instagram Account</span>
      </button>
    );
  }

  const options = [
    ...(allowAll
      ? [
          {
            value: '',
            label: (
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 rounded-full flex items-center justify-center">
                  <InstagramBrandIcon size={18} />
                </div>
                <span className="text-xs font-semibold text-[#262626]">{allLabel}</span>
              </div>
            ),
          },
        ]
      : []),
    ...accounts.map((acc) => {
      const isConnected = acc.status === 'CONNECTED';
      return {
        value: acc._id,
        label: (
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Avatar
                size={20}
                src={acc.profilePictureUrl}
                className="bg-[#0F172A] text-[#DEC07A] text-[10px] font-bold flex-shrink-0"
              >
                {acc.username?.charAt(0)?.toUpperCase() || 'I'}
              </Avatar>
              <span className="text-xs font-semibold text-[#262626] truncate">
                @{acc.username}
              </span>
            </div>
            <span
              className={`w-2 h-2 rounded-full flex-shrink-0 ${
                isConnected ? 'bg-emerald-500' : 'bg-rose-500'
              }`}
              title={acc.status}
            />
          </div>
        ),
      };
    }),
  ];

  return (
    <Select
      value={value ?? (allowAll ? '' : accounts[0]?._id)}
      onChange={onChange}
      options={options}
      placeholder={placeholder}
      size={size}
      className={className}
      popupMatchSelectWidth={false}
    />
  );
};

export default AccountSelector;
