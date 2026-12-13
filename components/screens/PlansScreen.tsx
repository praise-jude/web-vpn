"use client";

import { useEffect, useState } from "react";
import Icon from "../Icon";
import BackHeader from "../BackHeader";
import { api, type Plan, type User } from "@/lib/api";
import { colors } from "@/lib/theme";

export const PENDING_PAYMENT_KEY = "royal-vpn:pending-payment";

const naira = (n: number) => `₦${n.toLocaleString("en-NG")}`;

export default function PlansScreen({ user, onUser, onBack }: { user: User; onUser: (u: User) => void; onBack: () => void }) {
  const [plans, setPlans] = useState<Plan[] | null>(null);
  const [paymentsEnabled, setPaymentsEnabled] = useState(false);
  const [code, setCode] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [pending, setPending] = useState<string | null>(() => window.localStorage.getItem(PENDING_PAYMENT_KEY));

  useEffect(() => {
    api<{ plans: Plan[]; paymentsEnabled: boolean }>("/plans")
      .then((r) => {
        setPlans(r.plans);
        setPaymentsEnabled(r.paymentsEnabled);
      })
      .catch((e) => setMessage(e.message));
  }, []);

  const fail = (e: unknown) => setMessage(e instanceof Error ? e.message : "That did not work.");

  async function pay(planId: string) {
    setMessage("");
    setBusy(true);
    // Opened during the click so it isn't blocked as a pop-up; this tab stays here to confirm the payment.
    const tab = window.open("", "_blank");
    try {
      const r = await api<{ checkoutUrl: string; reference: string }>("/payments/initialize", { method: "POST", body: { planId } });
      window.localStorage.setItem(PENDING_PAYMENT_KEY, r.reference);
      setPending(r.reference);
      if (tab) {
        tab.opener = null;
        tab.location.href = r.checkoutUrl;
      } else window.location.assign(r.checkoutUrl);
    } catch (e) {
      tab?.close();
      fail(e);
    } finally {
      setBusy(false);
    }
  }

  async function confirmPayment() {
    if (!pending) return;
    setMessage("");
    setBusy(true);
    try {
      const r = await api<{ paid: boolean; user: User }>(`/payments/verify/${encodeURIComponent(pending)}`);
      if (r.paid) {
        window.localStorage.removeItem(PENDING_PAYMENT_KEY);
        setPending(null);
        onUser(r.user);
        setMessage(`Payment received. You're on ${r.user.planName}.`);
      } else setMessage("Not confirmed yet. If you were charged, your plan updates within a few minutes.");
    } catch (e) {
      fail(e);
    } finally {
      setBusy(false);
    }
  }

  async function redeem(e: React.FormEvent) {
    e.preventDefault();
    setMessage("");
    setBusy(true);
    try {
      const r = await api<{ user: User; days: number; planName: string }>("/vouchers/redeem", { method: "POST", body: { code } });
      onUser(r.user);
      setCode("");
      setMessage(`Added ${r.days} days of ${r.planName}.`);
    } catch (err) {
      fail(err);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <BackHeader title="Manage Subscription" onBack={onBack} />
      <div className="px-5 pb-6">
        {message && <p className="f-medium text-xs text-royal-orange mb-3">{message}</p>}
        {pending && (
          <button onClick={confirmPayment} disabled={busy} className="w-full bg-white/8 rounded-full py-3 mb-3.5 disabled:opacity-60">
            <span className="f-semibold text-sm text-white">I&apos;ve paid — confirm my payment</span>
          </button>
        )}
        {!plans && !message && <p className="f-regular text-[13px] text-white/50 text-center py-6">Loading plans…</p>}

        {plans?.map((plan) => {
          const current = plan.id === user.planId;
          const paid = plan.id !== "free";
          const features = [
            `${plan.devices} device${plan.devices === 1 ? "" : "s"}`,
            paid ? "All locations, including VIP" : "Free locations",
            ...(paid ? ["Ad & tracker blocking (Android app)"] : []),
          ];
          return (
            <div
              key={plan.id}
              className="rounded-[18px] p-[18px] mb-3.5"
              style={current ? { background: `linear-gradient(135deg, ${colors.blue}, ${colors.orange})` } : { backgroundColor: "rgba(255,255,255,0.05)" }}
            >
              <div className="flex items-center gap-2 mb-1">
                <span className="f-extrabold text-lg text-white">{plan.name}</span>
                {current && (
                  <span className="bg-white/25 px-2 py-[3px] rounded-full">
                    <span className="f-bold text-[9px] text-white tracking-wide">CURRENT</span>
                  </span>
                )}
              </div>
              <p className="f-extrabold text-2xl text-white mb-3.5">
                {naira(plan.amountNaira)}
                {plan.days > 0 && <span className="f-regular text-[13px] text-white/60"> / {plan.days} days</span>}
              </p>
              {features.map((f) => (
                <div key={f} className="flex items-center gap-2 mb-2">
                  <Icon name="check" size={12} color={current ? "#fff" : colors.green} />
                  <span className="f-regular text-[13px] text-white/80">{f}</span>
                </div>
              ))}
              {paid && paymentsEnabled && !user.lifetime && (
                <button onClick={() => pay(plan.id)} disabled={busy} className="mt-2 w-full bg-royal-orange rounded-full py-[11px] disabled:opacity-60">
                  <span className="f-bold text-sm text-black">{current ? "Renew" : "Choose " + plan.name}</span>
                </button>
              )}
            </div>
          );
        })}

        {!user.lifetime && (
          <form onSubmit={redeem} className="flex gap-2.5">
            <input
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Voucher code"
              aria-label="Voucher code"
              className="flex-1 min-w-0 f-regular text-sm text-white placeholder:text-white/40 bg-white/6 rounded-xl py-2.5 px-3.5 outline-none"
            />
            <button disabled={busy || !code.trim()} className="bg-royal-orange rounded-full px-5 disabled:opacity-60">
              <span className="f-bold text-sm text-black">Redeem</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
