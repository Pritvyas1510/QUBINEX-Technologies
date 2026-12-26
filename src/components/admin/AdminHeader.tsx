import { useState } from 'react';
import { ASSETS } from '../../data/siteData';
import type { NavigateFn } from '../../types';
import { formatSessionExpiry } from './types';

interface AdminHeaderProps {
  adminEmail: string | null;
  deviceLabel: string | null;
  expiresAt: number | null;
  onRefreshData: () => void;
  onRefreshSession: () => Promise<boolean>;
  onNavigate: NavigateFn;
  onLogout: () => Promise<void>;
}

export function AdminHeader({
  adminEmail,
  deviceLabel,
  expiresAt,
  onRefreshData,
  onRefreshSession,
  onNavigate,
  onLogout,
}: AdminHeaderProps) {
  const [rotating, setRotating] = useState(false);

  const handleRenewToken = async () => {
    setRotating(true);
    try {
      await onRefreshSession();
    } finally {
      setRotating(false);
    }
  };

  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand-navy via-[#0a2360] to-[#0040a1] text-white p-6 lg:p-8 shadow-lg">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 -right-16 h-64 w-64 rounded-full bg-brand-cyan/20 blur-3xl"
      />
      <div className="relative flex flex-col xl:flex-row xl:items-center justify-between gap-6">
        <div className="flex flex-wrap items-center gap-4">
          <div className="rounded-xl bg-white px-3.5 py-2 shadow-sm flex items-center justify-center shrink-0">
            <img
              src={ASSETS.logoWordmark}
              alt="QUBINEX Technologies"
              className="h-8 sm:h-9 w-auto max-w-[180px] object-contain"
            />
          </div>
          <div className="flex flex-col gap-1">
            <span className="font-mono text-label-sm tracking-[0.08em] text-[#b2c5ff]">
              QUBINEX Technologies · Admin Console
            </span>
            <h1 className="font-display text-display-md-mobile md:text-headline-lg text-white leading-tight">
              Workspace Dashboard
            </h1>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-body text-body-sm text-[#dbe6ff]">
              <span>
                Signed in as <span className="font-medium text-white">{adminEmail}</span>
              </span>
              {deviceLabel && (
                <span className="font-mono text-xs text-[#bae6fd]">
                  · {deviceLabel}
                </span>
              )}
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-white/10 border border-white/15 font-mono text-[11px] text-[#e0f2fe]">
                {formatSessionExpiry(expiresAt)}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            disabled={rotating}
            onClick={handleRenewToken}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 text-white font-label text-label-md transition-colors cursor-pointer disabled:opacity-60"
            title="Rotate and extend your active admin session token"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              key
            </span>
            <span>{rotating ? 'Renewing...' : 'Renew Token'}</span>
          </button>
          <button
            type="button"
            onClick={onRefreshData}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 text-white font-label text-label-md transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              refresh
            </span>
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 text-white font-label text-label-md transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              open_in_new
            </span>
            <span>View Site</span>
          </button>
         
        </div>
      </div>
    </div>
  );
}
