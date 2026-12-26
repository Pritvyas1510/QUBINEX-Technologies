import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export interface AuthState {
  authenticated: boolean;
  email: string | null;
  deviceLabel: string | null;
  expiresAt: number | null;
  sessionExpiredNotice: boolean;
  sessionExpiredReason: string | null;
}

// JWT lives strictly inside server-issued HttpOnly cookie (never localStorage or sessionStorage).
// Redux tracks authenticated session metadata in memory and restores cleanly from /api/auth/me on reload.
const initialState: AuthState = {
  authenticated: false,
  email: null,
  deviceLabel: null,
  expiresAt: null,
  sessionExpiredNotice: false,
  sessionExpiredReason: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setSession(
      state,
      action: PayloadAction<{ email: string; deviceLabel?: string | null; expiresAt: number | null }>
    ) {
      state.authenticated = true;
      state.email = action.payload.email;
      state.deviceLabel = action.payload.deviceLabel ?? null;
      state.expiresAt = action.payload.expiresAt;
      state.sessionExpiredNotice = false;
      state.sessionExpiredReason = null;
    },
    clearSession(state, action: PayloadAction<{ expired?: boolean; reason?: string } | undefined>) {
      state.authenticated = false;
      state.email = null;
      state.deviceLabel = null;
      state.expiresAt = null;
      state.sessionExpiredNotice = Boolean(action.payload?.expired);
      state.sessionExpiredReason = action.payload?.reason ?? null;
    },
    dismissSessionNotice(state) {
      state.sessionExpiredNotice = false;
      state.sessionExpiredReason = null;
    },
  },
});

export const { setSession, clearSession, dismissSessionNotice } = authSlice.actions;
export default authSlice.reducer;
