import React from 'react';
import { MapPinOff, KeyRound, ShieldCheck, ExternalLink } from 'lucide-react';

export const GoogleMapsConfigNotice = ({ errorMessage = '', compact = false }) => {
  return (
    <div
      className={`flex flex-col items-center justify-center text-center bg-gradient-to-b from-[#FCF8EF] to-white border border-[#E8E2D5] rounded-xl ${
        compact ? 'p-5' : 'p-8 h-full min-h-[340px]'
      }`}
    >
      <div className="w-12 h-12 rounded-2xl bg-[#0F172A] text-[#DEC07A] flex items-center justify-center shadow-md mb-3">
        <MapPinOff size={24} />
      </div>
      <h3 className="text-sm sm:text-base font-extrabold text-[#182230] m-0 mb-1.5">
        Google Maps API Configuration Required
      </h3>
      <p className="text-xs text-[#667085] max-w-md m-0 mb-4 leading-relaxed">
        {errorMessage ||
          'VITE_GOOGLE_MAPS_API_KEY is not configured in the frontend environment. GPS check-in, check-out, distance verification, and history remain fully operational.'}
      </p>

      <div className="w-full max-w-md bg-white border border-[#E8E2D5] rounded-lg p-3.5 text-left space-y-2 shadow-subtle">
        <div className="flex items-center gap-2 text-xs font-bold text-[#8C671D]">
          <KeyRound size={14} /> Setup Checklist
        </div>
        <ol className="text-[11px] text-[#475569] space-y-1.5 pl-4 m-0 list-decimal">
          <li>
            Enable <strong>Maps JavaScript API</strong> &amp; <strong>Places API</strong> in Google Cloud Console with an active billing account.
          </li>
          <li>
            Apply <strong>HTTP referrer restrictions</strong> to your browser API key (e.g., <code>https://levoralead.in/*</code>, <code>http://localhost:5173/*</code>).
          </li>
          <li>
            Set <code className="px-1 py-0.5 bg-[#FCF8EF] border border-[#E8E2D5] rounded text-[#8C671D]">VITE_GOOGLE_MAPS_API_KEY</code> in the frontend <code>.env</code> file and rebuild/restart Vite.
          </li>
        </ol>
        <div className="pt-1 flex items-center justify-between text-[11px] text-[#667085] border-t border-[#F5EBD3]">
          <span className="inline-flex items-center gap-1">
            <ShieldCheck size={12} className="text-emerald-600" /> Backend GPS verification active
          </span>
          <a
            href="https://console.cloud.google.com/google/maps-apis/overview"
            target="_blank"
            rel="noreferrer"
            className="text-[#8C671D] font-semibold hover:underline inline-flex items-center gap-1"
          >
            Google Cloud Console <ExternalLink size={11} />
          </a>
        </div>
      </div>
    </div>
  );
};
