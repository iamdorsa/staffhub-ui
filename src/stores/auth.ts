import { create } from "zustand";

interface JwtPayload {
  sub: number;
  org_id: number;
  roles: string[];
  type: string;
  exp: number;
}

function decodePayload(token: string): JwtPayload | null {
  try {
    const base64 = token.split(".")[1];
    return JSON.parse(atob(base64));
  } catch {
    return null;
  }
}

const ROLE_PERMISSIONS: Record<string, string[]> = {
  SUPER_ADMIN: [],
  ORG_ADMIN: [
    "reservation.create",
    "reservation.view_own",
    "reservation.view_all",
    "reservation.approve",
  ],
  EMPLOYEE: [
    "reservation.create",
    "reservation.view_own",
  ],
};

interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  userId: number | null;
  orgId: number | null;
  roles: string[];
  isAuthenticated: boolean;
  isSuperAdmin: boolean;
  setTokens: (access: string, refresh: string) => void;
  logout: () => void;
  hasPermission: (permission: string) => boolean;
  isAdmin: () => boolean;
}

export const useAuthStore = create<AuthState>((set, get) => {
  const stored = localStorage.getItem("auth");
  const initial = stored ? JSON.parse(stored) : {};
  const payload = initial.accessToken ? decodePayload(initial.accessToken) : null;

  return {
    accessToken: initial.accessToken || null,
    refreshToken: initial.refreshToken || null,
    userId: payload?.sub || null,
    orgId: payload?.org_id || null,
    roles: payload?.roles || [],
    isAuthenticated: !!payload,
    isSuperAdmin: payload?.roles?.includes("SUPER_ADMIN") || false,

    setTokens(access, refresh) {
      const payload = decodePayload(access);
      const state = {
        accessToken: access,
        refreshToken: refresh,
        userId: payload?.sub || null,
        orgId: payload?.org_id || null,
        roles: payload?.roles || [],
        isAuthenticated: true,
        isSuperAdmin: payload?.roles?.includes("SUPER_ADMIN") || false,
      };
      localStorage.setItem("auth", JSON.stringify({ accessToken: access, refreshToken: refresh }));
      set(state);
    },

    logout() {
      localStorage.removeItem("auth");
      set({
        accessToken: null,
        refreshToken: null,
        userId: null,
        orgId: null,
        roles: [],
        isAuthenticated: false,
        isSuperAdmin: false,
      });
      window.location.href = "/login";
    },

    hasPermission(permission: string) {
      const { isSuperAdmin, roles } = get();
      if (isSuperAdmin) return true;
      return roles.some((role) => ROLE_PERMISSIONS[role]?.includes(permission));
    },

    isAdmin() {
      const { isSuperAdmin, roles } = get();
      return isSuperAdmin || roles.includes("ORG_ADMIN");
    },
  };
});
