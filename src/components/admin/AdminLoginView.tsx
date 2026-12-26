import { useState, type FormEvent } from 'react';
import { ASSETS } from '../../data/siteData';

export interface ActiveSessionConflict {
  deviceLabel: string;
  activeSince?: number;
}

interface AdminLoginViewProps {
  isSetup: boolean;
  sessionExpiredNotice: boolean;
  sessionExpiredReason?: string | null;
  activeSessionConflict: ActiveSessionConflict | null;
  submitting: boolean;
  error: string;
  onSubmit: (email: string, password: string, forceTakeover?: boolean) => Promise<boolean>;
}

export function AdminLoginView({
  isSetup,
  sessionExpiredNotice,
  sessionExpiredReason,
  activeSessionConflict,
  submitting,
  error,
  onSubmit,
}: AdminLoginViewProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const ok = await onSubmit(email.trim(), password, false);
    if (ok) {
      setPassword('');
    }
  };

  const handleForceTakeover = async () => {
    const ok = await onSubmit(email.trim(), password, true);
    if (ok) {
      setPassword('');
    }
  };

  return (
    <section className="py-16 lg:py-24 bg-light-surface">
      <div className="max-w-md mx-auto px-6">
        <div className="relative overflow-hidden rounded-2xl bg-light-surface-container-lowest border border-light-outline-variant shadow-md p-8 flex flex-col gap-6 animate-scale-in">
          <div className="h-1.5 w-full bg-gradient-to-r from-brand-navy via-light-primary to-brand-cyan absolute top-0 left-0" />

          <div className="flex flex-col gap-3 pt-1">
            <div className="flex items-center">
              <img
                src={ASSETS.logoWordmark}
                alt="QUBINEX Technologies"
                className="h-10 sm:h-11 w-auto max-w-[230px] object-contain mix-blend-multiply"
              />
            </div>
            <span className="font-mono text-mono-md text-light-primary">
              {isSetup ? 'First-Run Setup' : 'Protected Admin Console'}
            </span>
            <h1 className="font-headline text-headline-lg text-light-on-surface">
              {isSetup ? 'Claim Admin Account' : 'Admin Sign In'}
            </h1>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              {isSetup
                ? 'Set the initial administrator email and password to manage QUBINEX Technologies content and submissions.'
                : 'Sign in with a secure cookie session—stays signed in across page refreshes on one active device at a time.'}
            </p>
          </div>

          {sessionExpiredNotice && !error && !activeSessionConflict && (
            <div
              role="status"
              className="px-3.5 py-2.5 rounded-lg bg-light-primary/8 border border-light-primary/25 font-body text-body-sm text-light-on-surface flex items-start gap-2"
            >
              <span className="material-symbols-outlined text-title-md text-light-primary shrink-0 mt-0.5" aria-hidden="true">
                schedule
              </span>
              <span>
                {sessionExpiredReason || 'Your previous session ended. Please sign in again.'}
              </span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">Admin Email</span>
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="qubinextechnologies@gmail.com"
                className="rounded-lg bg-light-surface-container-lowest text-light-on-surface font-body text-body-md"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">Password</span>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete={isSetup ? 'new-password' : 'current-password'}
                  minLength={isSetup ? 8 : 1}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={isSetup ? 'Minimum 8 characters' : 'Enter password'}
                  className="w-full rounded-lg bg-light-surface-container-lowest text-light-on-surface font-body text-body-md pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-light-on-surface-variant hover:text-light-primary cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                    {showPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </label>

            {activeSessionConflict && (
              <div
                role="alert"
                className="p-4 rounded-xl bg-amber-50 border border-amber-300 flex flex-col gap-3"
              >
                <div className="flex items-start gap-2.5">
                  <span
                    className="material-symbols-outlined text-title-lg text-amber-700 shrink-0"
                    aria-hidden="true"
                  >
                    devices
                  </span>
                  <div className="flex flex-col gap-1">
                    <span className="font-label text-label-md text-amber-950">
                      Active Session on Another Device
                    </span>
                    <p className="font-body text-body-sm text-amber-900">
                      This admin account is already signed in on{' '}
                      <strong>{activeSessionConflict.deviceLabel}</strong>. Only one device login is allowed at a time.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={submitting || !email.trim() || !password}
                  onClick={() => {
                    void handleForceTakeover();
                  }}
                  className="w-full py-2.5 px-4 rounded-lg bg-brand-navy text-white font-label text-label-md hover:bg-light-primary disabled:opacity-60 cursor-pointer transition-colors"
                >
                  {submitting
                    ? 'Switching Device...'
                    : 'Sign Out Other Device & Log In Here'}
                </button>
              </div>
            )}

            {error && !activeSessionConflict && (
              <p
                role="alert"
                className="font-body text-body-sm text-light-error bg-light-error-container/50 px-3 py-2 rounded-lg"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 px-6 rounded-lg bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container disabled:opacity-60 cursor-pointer transition-colors"
            >
              {submitting
                ? 'Authenticating...'
                : isSetup
                ? 'Create Admin & Enter'
                : 'Sign In'}
            </button>
          </form>

          <div className="pt-4 border-t border-light-outline-variant/70 flex items-center justify-center gap-2 text-light-on-surface-variant font-body text-body-sm text-center">
            <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">
              verified_user
            </span>
          <span>Powered by QUBINEX Technologies</span>
          </div>
        </div>
      </div>
    </section>
  );
}
