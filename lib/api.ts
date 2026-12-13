// Client for the live Royal-VPN API.
export const API_ORIGIN = process.env.NEXT_PUBLIC_API_ORIGIN || "https://vpn.royalmancloud.com";
// Same origin by default (next.config.ts passes it on). Set NEXT_PUBLIC_API_BASE to
// https://vpn.royalmancloud.com/api to call the API directly, once it allows cross-origin requests.
const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "/api";
const TOKEN_KEY = "royal-vpn:token";

export const tokenStore = {
  get() {
    try {
      return window.localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  },
  set(token: string | null) {
    try {
      if (token) window.localStorage.setItem(TOKEN_KEY, token);
      else window.localStorage.removeItem(TOKEN_KEY);
    } catch {
      // private mode: the session lasts until the tab closes
    }
  },
};

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export async function api<T>(path: string, opts: { method?: string; body?: unknown } = {}): Promise<T> {
  const token = tokenStore.get();
  let res: Response;
  try {
    res = await fetch(API_BASE + path, {
      method: opts.method || "GET",
      headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: opts.body === undefined ? undefined : JSON.stringify(opts.body),
      cache: "no-store",
    });
  } catch {
    throw new ApiError("Could not reach Royal-VPN. Check your internet connection.", 0);
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(data.error || "Something went wrong. Please try again.", res.status);
  return data as T;
}

export interface User {
  email: string;
  planId: string;
  planName: string;
  planExpiresAt: string | null;
  deviceLimit: number;
  lifetime?: boolean;
  trial?: boolean;
  isAdmin?: boolean;
}

export interface Plan {
  id: string;
  name: string;
  amountNaira: number;
  devices: number;
  days: number;
}

export interface Device {
  id: number;
  name: string;
  platform: string;
  lastSeenAt: string;
}

export interface IpCheck {
  ip: string;
  country: string | null;
  protected: boolean;
  server: { id: string; city: string; country: string } | null;
}

// Must go straight from the browser: through a proxy the API would see the proxy's address, not the visitor's.
export async function checkProtection(): Promise<IpCheck> {
  const res = await fetch(`${API_ORIGIN}/api/ip`, { cache: "no-store" });
  if (!res.ok) throw new Error("check failed");
  return res.json();
}

export interface AppRelease {
  version: string;
  url: string;
}

export async function fetchAppRelease(): Promise<AppRelease | null> {
  try {
    const res = await fetch("/app-release", { cache: "no-store" });
    const j = res.ok ? await res.json() : null;
    return j && /^https:\/\//.test(j.url) ? j : null;
  } catch {
    return null;
  }
}
