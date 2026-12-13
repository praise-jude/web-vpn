"use client";

import { useEffect, useState } from "react";
import HelpPanel from "../HelpPanel";
import Icon from "../Icon";
import RmButton from "../RmButton";
import { api, API_ORIGIN, type User } from "@/lib/api";
import { colors } from "@/lib/theme";
import type { IconName } from "@/lib/data";

const SUPPORT_EMAIL = "info@royalmancloud.com";
const PRIVACY_URL = "https://royalmancloud.com/legal/royal-vpn-privacy";

const fmtDate = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
const input = "w-full f-regular text-sm text-white placeholder:text-white/40 bg-white/6 rounded-xl py-2.5 px-3.5 outline-none";

function Row({ icon, label, href, onClick, badge }: { icon: IconName; label: string; href?: string; onClick?: () => void; badge?: number }) {
  const body = (
    <>
      <Icon name={icon} size={16} color={colors.orange} className="w-5 shrink-0" />
      <span className="flex-1 f-medium text-sm text-white">{label}</span>
      {!!badge && (
        <span className="bg-royal-orange min-w-[18px] h-[18px] rounded-full flex items-center justify-center px-1.5 mr-2">
          <span className="f-bold text-[10px] text-black">{badge}</span>
        </span>
      )}
      <Icon name="chevron-right" size={13} color="rgba(255,255,255,0.3)" />
    </>
  );
  const className = "w-full flex items-center gap-3 py-3.5 px-4 text-left border-b border-white/8 last:border-b-0";
  return href ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {body}
    </a>
  ) : (
    <button onClick={onClick} className={className}>
      {body}
    </button>
  );
}

export default function SettingsScreen({
  user,
  planLabel,
  unreadNotifCount,
  onOpenPlans,
  onOpenNotifications,
  onSignOut,
}: {
  user: User;
  planLabel: string;
  unreadNotifCount: number;
  onOpenPlans: () => void;
  onOpenNotifications: () => void;
  onSignOut: () => void;
}) {
  const [panel, setPanel] = useState<"password" | "delete" | "invite" | "help" | null>(null);
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [message, setMessage] = useState("");
  const [invite, setInvite] = useState<{ link: string; days: number; joined: number } | null>(null);

  useEffect(() => {
    if (panel !== "invite") return;
    api<{ link: string; days: number; joined: number }>("/referral")
      .then(setInvite)
      .catch((e) => setMessage(e.message));
  }, [panel]);

  const open = (p: typeof panel) => {
    setPanel((v) => (v === p ? null : p));
    setMessage("");
    setCurrent("");
    setNext("");
  };
  const fail = (e: unknown) => setMessage(e instanceof Error ? e.message : "That did not work.");

  async function changePassword(e: React.FormEvent) {
    e.preventDefault();
    try {
      await api("/auth/change-password", { method: "POST", body: { currentPassword: current, newPassword: next } });
      setCurrent("");
      setNext("");
      setMessage("Password changed.");
    } catch (err) {
      fail(err);
    }
  }

  async function deleteAccount(e: React.FormEvent) {
    e.preventDefault();
    try {
      await api("/auth/delete-account", { method: "POST", body: { password: current } });
      onSignOut();
    } catch (err) {
      fail(err);
    }
  }

  const planDetail = user.lifetime
    ? "Lifetime — no subscription needed"
    : user.planExpiresAt
    ? `${user.trial ? "Free trial" : "Active"} until ${fmtDate(user.planExpiresAt)}`
    : "No expiry";

  return (
    <div className="px-5">
      <h1 className="f-extrabold text-[25px] text-white mb-[18px]">Settings</h1>

      <div className="flex items-center gap-3.5 bg-white/5 rounded-2xl p-4 mb-3.5">
        <div className="w-[50px] h-[50px] rounded-full bg-royal-orange flex items-center justify-center shrink-0">
          <span className="f-bold text-lg text-black">{user.email[0]?.toUpperCase()}</span>
        </div>
        <p className="flex-1 min-w-0 f-bold text-[15px] text-white truncate">{user.email}</p>
      </div>

      <div className="rounded-2xl p-[18px] mb-3.5" style={{ background: `linear-gradient(135deg, ${colors.blue}, ${colors.orange})` }}>
        <div className="flex items-center gap-2 mb-1.5">
          <Icon name="crown" size={14} color="#fff" />
          <span className="f-bold text-[13px] text-white tracking-wide">{planLabel}</span>
        </div>
        <p className="f-regular text-xs text-white/85 mb-3.5">
          {planDetail} · {user.deviceLimit} device{user.deviceLimit === 1 ? "" : "s"}
        </p>
        <RmButton variant="primary" size="sm" shape="pill" onClick={onOpenPlans}>
          Manage Subscription
        </RmButton>
      </div>

      <div className="bg-white/5 rounded-2xl overflow-hidden mb-4">
        <Row icon="download" label="Install Android app" href="/download" />
        <Row icon="bell" label="Notifications" onClick={onOpenNotifications} badge={unreadNotifCount} />
        <Row icon="crown" label="Invite friends" onClick={() => open("invite")} />
        {user.isAdmin && <Row icon="server" label="Server control centre" href={`${API_ORIGIN}/control`} />}
        <Row icon="lock" label="Change password" onClick={() => open("password")} />
        <Row icon="circle-question" label="Help & WhatsApp support" onClick={() => open("help")} />
        <Row icon="headset" label="Email support" href={`mailto:${SUPPORT_EMAIL}?subject=Royal-VPN%20support`} />
        <Row icon="shield-halved" label="Privacy policy" href={PRIVACY_URL} />
        <Row icon="trash" label="Delete account" onClick={() => open("delete")} />
      </div>

      {panel === "help" && <HelpPanel />}
      {panel === "invite" && (
        <div className="bg-white/5 rounded-2xl p-4 mb-4">
          {invite ? (
            <>
              <p className="f-regular text-xs text-white/60 mb-2">
                When a friend pays for the first time you both get {invite.days} free days. Joined so far: {invite.joined}.
              </p>
              <p className="f-semibold text-[13px] text-royal-orange break-all select-all">{invite.link}</p>
            </>
          ) : (
            <p className="f-regular text-xs text-white/60">{message || "Loading…"}</p>
          )}
        </div>
      )}
      {(panel === "password" || panel === "delete") && (
        <form onSubmit={panel === "password" ? changePassword : deleteAccount} className="bg-white/5 rounded-2xl p-4 mb-4 flex flex-col gap-2.5">
          {panel === "delete" && (
            <p className="f-regular text-xs text-white/60">
              This permanently deletes your account, devices and payment history. Any paid time left is lost.
            </p>
          )}
          <input className={input} type="password" required autoComplete="current-password" placeholder="Current password" value={current} onChange={(e) => setCurrent(e.target.value)} />
          {panel === "password" && (
            <input className={input} type="password" required minLength={8} autoComplete="new-password" placeholder="New password (8+ characters)" value={next} onChange={(e) => setNext(e.target.value)} />
          )}
          {message && <p className="f-regular text-xs text-royal-orange">{message}</p>}
          <button className={`rounded-full py-2.5 ${panel === "delete" ? "bg-royal-red" : "bg-royal-orange"}`}>
            <span className={`f-bold text-sm ${panel === "delete" ? "text-white" : "text-black"}`}>{panel === "delete" ? "Delete my account" : "Save password"}</span>
          </button>
        </form>
      )}

      <RmButton variant="secondary" size="md" shape="lg" className="w-full" onClick={onSignOut}>
        Log Out
      </RmButton>

      <p className="text-center f-regular text-[11px] text-white/30 mt-4 pb-6">Royal-VPN web</p>
    </div>
  );
}
