"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import TabBar from "./TabBar";
import Sidebar from "./Sidebar";
import Logo from "./Logo";
import AuthScreen from "./screens/AuthScreen";
import HomeScreen from "./screens/HomeScreen";
import ServersScreen from "./screens/ServersScreen";
import SecurityScreen from "./screens/SecurityScreen";
import DevicesScreen from "./screens/DevicesScreen";
import SettingsScreen from "./screens/SettingsScreen";
import AppLockScreen from "./screens/AppLockScreen";
import PlansScreen, { PENDING_PAYMENT_KEY } from "./screens/PlansScreen";
import NotificationsScreen, { type AppNotification } from "./screens/NotificationsScreen";
import TrustedServicesScreen, { type TrustedServiceAuditEntry } from "./screens/TrustedServicesScreen";
import TradingConnectionTestScreen from "./screens/TradingConnectionTestScreen";
import { initialTrustedServices } from "@/lib/data";
import type { TrustedService, Server } from "@/lib/data";
import { api, ApiError, tokenStore, checkProtection, fetchAppRelease, type AppRelease, type IpCheck, type User } from "@/lib/api";
import { colors } from "@/lib/theme";
import { useNetworkState } from "@/lib/useNetworkState";
import { isBiometricSupported, verifyBiometric, hasStoredCredential, registerBiometricCredential } from "@/lib/webauthn";
import { fetchServers } from "@/lib/servers";

const APP_LOCK_STORAGE_KEY = "royal-vpn:app-lock-enabled";
const FAVORITES_KEY = "royal-vpn:favorites";
const TRUSTED_SERVICES_KEY = "royal-vpn:trusted-services";
const TRUSTED_AUDIT_LOG_KEY = "royal-vpn:trusted-audit-log";

type SubScreen = null | "plans" | "notifications" | "trusted-services" | "trading-connection-test";

function readStored<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

// intro: shown under the sign-in form (and in the page before scripts run); never once signed in.
export default function RoyalVpnApp({ intro }: { intro: React.ReactNode }) {
  // undefined while the stored session is being checked, null when signed out.
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const [sessionError, setSessionError] = useState("");
  const [tab, setTab] = useState("home");
  const [subScreen, setSubScreen] = useState<SubScreen>(null);
  const [servers, setServers] = useState<Server[]>([]);
  const [serversLoading, setServersLoading] = useState(true);
  const [serversError, setServersError] = useState("");
  const [check, setCheck] = useState<IpCheck | null>(null);
  const [checking, setChecking] = useState(true);
  const [release, setRelease] = useState<AppRelease | null>(null);
  const [favorites, setFavorites] = useState<Record<string, boolean>>({});
  const [appLockEnabled, setAppLockEnabled] = useState(false);
  const [appLockSupported, setAppLockSupported] = useState(false);
  const [unlocked, setUnlocked] = useState(true);
  const [lockError, setLockError] = useState("");
  const [trustedServices, setTrustedServices] = useState<TrustedService[]>(initialTrustedServices);
  const [auditLog, setAuditLog] = useState<TrustedServiceAuditEntry[]>([]);
  const [readIds, setReadIds] = useState<Record<string, boolean>>({});
  const [loadedAt, setLoadedAt] = useState(0);
  const { type: networkType } = useNetworkState();

  const restore = useCallback(async () => {
    setSessionError("");
    if (!tokenStore.get()) return setUser(null);
    try {
      setUser((await api<{ user: User }>("/auth/me")).user);
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) {
        tokenStore.set(null);
        setUser(null);
      } else setSessionError(e instanceof Error ? e.message : "Could not load your account.");
    }
  }, []);

  const recheck = useCallback(async () => {
    setChecking(true);
    try {
      setCheck(await checkProtection());
    } catch {
      setCheck(null);
    } finally {
      setChecking(false);
    }
  }, []);

  useEffect(() => {
    (async () => {
      await restore();
      setFavorites(readStored(FAVORITES_KEY, {}));
      setTrustedServices(readStored(TRUSTED_SERVICES_KEY, initialTrustedServices));
      setAuditLog(readStored<TrustedServiceAuditEntry[]>(TRUSTED_AUDIT_LOG_KEY, []));
      const supported = await isBiometricSupported();
      setAppLockSupported(supported);
      const enabled = window.localStorage.getItem(APP_LOCK_STORAGE_KEY) === "true" && supported && hasStoredCredential();
      setAppLockEnabled(enabled);
      if (enabled) setUnlocked(false);
      setRelease(await fetchAppRelease());
    })();
  }, [restore]);

  useEffect(() => {
    const first = setTimeout(recheck, 0);
    const id = setInterval(recheck, 30000);
    window.addEventListener("online", recheck);
    return () => {
      clearTimeout(first);
      clearInterval(id);
      window.removeEventListener("online", recheck);
    };
  }, [recheck]);

  const signedIn = !!user;
  useEffect(() => {
    if (!signedIn) return;
    let cancelled = false;
    async function load() {
      try {
        const list = await fetchServers();
        if (cancelled) return;
        setServers(list);
        setServersError("");
        setLoadedAt(Date.now());
      } catch (e) {
        if (!cancelled) setServersError(e instanceof Error ? e.message : "Could not load servers.");
      } finally {
        if (!cancelled) setServersLoading(false);
      }
    }
    load();
    const interval = setInterval(load, 30000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [signedIn]);

  // Back from Korapay with ?reference=, when this app is where Korapay returns to.
  useEffect(() => {
    if (!signedIn) return;
    const reference = new URLSearchParams(window.location.search).get("reference");
    if (window.location.pathname !== "/payment-complete" || !reference) return;
    api<{ paid: boolean; user: User }>(`/payments/verify/${encodeURIComponent(reference)}`)
      .then((r) => {
        if (!r.paid) return;
        window.localStorage.removeItem(PENDING_PAYMENT_KEY);
        window.history.replaceState(null, "", "/");
        setUser(r.user);
      })
      .catch(() => {});
  }, [signedIn]);

  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden && appLockEnabled) setUnlocked(false);
      else if (!document.hidden) recheck();
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [appLockEnabled, recheck]);

  const toggleAppLock = useCallback(async () => {
    try {
      if (!appLockEnabled && !hasStoredCredential()) await registerBiometricCredential();
      setAppLockEnabled(!appLockEnabled);
      window.localStorage.setItem(APP_LOCK_STORAGE_KEY, String(!appLockEnabled));
    } catch {
      // cancelled, or no platform authenticator: leave it as it was
    }
  }, [appLockEnabled]);

  const unlock = useCallback(async () => {
    setLockError("");
    try {
      if (await verifyBiometric()) setUnlocked(true);
    } catch {
      setLockError("Authentication failed. Try again.");
    }
  }, []);

  const toggleFavorite = (id: string) => {
    const next = { ...favorites, [id]: !favorites[id] };
    setFavorites(next);
    window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
  };

  const saveTrusted = (next: TrustedService[], label: string) => {
    setTrustedServices(next);
    window.localStorage.setItem(TRUSTED_SERVICES_KEY, JSON.stringify(next));
    const now = Date.now();
    const log = [{ id: `audit-${now}`, label, time: now }, ...auditLog].slice(0, 50);
    setAuditLog(log);
    window.localStorage.setItem(TRUSTED_AUDIT_LOG_KEY, JSON.stringify(log));
  };

  const signOut = () => {
    tokenStore.set(null);
    window.localStorage.removeItem(PENDING_PAYMENT_KEY);
    setUser(null);
    setServers([]);
    setServersLoading(true);
    setSubScreen(null);
    setTab("home");
  };

  const planDaysLeft =
    user?.planExpiresAt && loadedAt ? Math.max(0, Math.ceil((new Date(user.planExpiresAt).getTime() - loadedAt) / 86400000)) : null;
  const planNotice =
    !user || user.lifetime
      ? ""
      : user.trial && planDaysLeft !== null
      ? `Free trial: ${planDaysLeft} day${planDaysLeft === 1 ? "" : "s"} left`
      : user.planId === "free"
      ? "Free plan. See paid plans for VIP locations and more devices."
      : planDaysLeft !== null && planDaysLeft <= 3
      ? `Your ${user.planName} plan ends ${planDaysLeft <= 1 ? "within a day" : `in ${planDaysLeft} days`}. Renew`
      : "";

  // Only real events: maintenance announced by the service, and the account's own plan.
  const notifications = useMemo<AppNotification[]>(() => {
    const list: AppNotification[] = servers
      .filter((s) => s.maintenance)
      .map((s) => ({
        id: `maintenance-${s.id}-${s.maintenance!.from}`,
        icon: "triangle-exclamation",
        color: colors.yellow,
        title: `${s.city} maintenance`,
        subtitle: `From ${new Date(s.maintenance!.from).toLocaleString("en-GB")}${s.maintenance!.note ? ` · ${s.maintenance!.note}` : ""}`,
        time: loadedAt,
        read: false,
      }));
    if (planNotice && user && user.planId !== "free") {
      list.push({ id: `plan-${user.planExpiresAt}`, icon: "clock", color: colors.orange, title: planNotice, subtitle: null, time: loadedAt, read: false });
    }
    return list.map((n) => ({ ...n, read: !!readIds[n.id] }));
  }, [servers, planNotice, user, loadedAt, readIds]);

  if (appLockEnabled && appLockSupported && !unlocked) return <AppLockScreen onUnlock={unlock} error={lockError} />;

  const signedOutPage = (top: React.ReactNode) => (
    <div className="h-full overflow-y-auto">
      {top}
      {intro}
    </div>
  );

  if (user === undefined) {
    return signedOutPage(
      <div className="min-h-full flex flex-col items-center justify-center gap-4 px-8">
        <Logo size={56} />
        <p className="f-regular text-[13px] text-white/60 text-center">{sessionError || "Loading…"}</p>
        {sessionError && (
          <button onClick={restore} className="bg-royal-orange rounded-full py-2.5 px-6">
            <span className="f-bold text-sm text-black">Try again</span>
          </button>
        )}
      </div>
    );
  }
  if (user === null) return signedOutPage(<AuthScreen onSignedIn={setUser} />);

  const planLabel = `${user.planName.toUpperCase()} ${user.lifetime ? "LIFETIME" : user.trial ? "TRIAL" : "PLAN"}`;
  const protectedState = check ? check.protected : null;
  const changeTab = (t: string) => {
    setSubScreen(null);
    setTab(t);
  };

  return (
    <div className="royal-app-row relative h-full overflow-hidden">
      <Sidebar activeTab={tab} onChange={changeTab} userEmail={user.email} planLabel={planLabel} connected={!!protectedState} />
      <div className="relative flex-1 h-full min-w-0 overflow-hidden">
        <div className="royal-scroll-area h-full overflow-y-auto">
          <div className="royal-content-col mx-auto">
            {subScreen === "trusted-services" ? (
              <TrustedServicesScreen
                services={trustedServices}
                auditLog={auditLog}
                onBack={() => setSubScreen(null)}
                onToggleService={(id) => {
                  const target = trustedServices.find((s) => s.id === id);
                  if (target) saveTrusted(trustedServices.map((s) => (s.id === id ? { ...s, enabled: !s.enabled } : s)), `${target.name} ${target.enabled ? "disabled" : "enabled"}`);
                }}
                onRemoveService={(id) => {
                  const target = trustedServices.find((s) => s.id === id);
                  if (target) saveTrusted(trustedServices.filter((s) => s.id !== id), `${target.name} removed`);
                }}
                onAddService={(name, domain, includeSubdomains) =>
                  saveTrusted([...trustedServices, { id: `custom-${domain}`, name, domain, includeSubdomains, enabled: true, builtIn: false }], `${name} added`)
                }
                onOpenTest={() => setSubScreen("trading-connection-test")}
              />
            ) : subScreen === "trading-connection-test" ? (
              <TradingConnectionTestScreen
                services={trustedServices}
                routeLabel={check?.protected ? `Royal-VPN${check.server ? `, ${check.server.city}` : ""}` : "your normal connection (no VPN)"}
                onBack={() => setSubScreen("trusted-services")}
              />
            ) : subScreen === "plans" ? (
              <PlansScreen user={user} onUser={setUser} onBack={() => setSubScreen(null)} />
            ) : subScreen === "notifications" ? (
              <NotificationsScreen
                notifications={notifications}
                onMarkRead={(id) => setReadIds((r) => ({ ...r, [id]: true }))}
                onMarkAllRead={() => setReadIds(Object.fromEntries(notifications.map((n) => [n.id, true])))}
                onBack={() => setSubScreen(null)}
              />
            ) : (
              <>
                {tab === "home" && (
                  <HomeScreen
                    check={check}
                    checking={checking}
                    serversOnline={servers.filter((s) => s.status === "AVAILABLE").length}
                    release={release}
                    networkType={networkType}
                    notice={planNotice}
                    onRecheck={recheck}
                    onGoServers={() => setTab("servers")}
                    onOpenPlans={() => setSubScreen("plans")}
                  />
                )}
                {tab === "servers" && (
                  <ServersScreen
                    servers={servers}
                    serversLoading={serversLoading}
                    error={serversError}
                    favorites={favorites}
                    onToggleFav={toggleFavorite}
                    isPaid={user.planId !== "free"}
                    onRequireUpgrade={() => setSubScreen("plans")}
                  />
                )}
                {tab === "security" && (
                  <SecurityScreen
                    protectedState={protectedState}
                    appLockEnabled={appLockEnabled}
                    appLockSupported={appLockSupported}
                    onToggleAppLock={toggleAppLock}
                    trustedServicesCount={trustedServices.filter((s) => s.enabled).length}
                    onOpenTrustedServices={() => setSubScreen("trusted-services")}
                  />
                )}
                {tab === "devices" && <DevicesScreen limit={user.deviceLimit} />}
                {tab === "settings" && (
                  <SettingsScreen
                    user={user}
                    planLabel={planLabel}
                    unreadNotifCount={notifications.filter((n) => !n.read).length}
                    onOpenPlans={() => setSubScreen("plans")}
                    onOpenNotifications={() => setSubScreen("notifications")}
                    onSignOut={signOut}
                  />
                )}
              </>
            )}
          </div>
        </div>
      </div>
      <div className="royal-tabbar">
        <TabBar activeTab={tab} onChange={changeTab} />
      </div>
    </div>
  );
}
