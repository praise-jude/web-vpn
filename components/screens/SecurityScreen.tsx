"use client";

import Icon from "../Icon";
import Toggle from "../Toggle";
import { colors } from "@/lib/theme";
import type { IconName } from "@/lib/data";

const ANDROID_FEATURES: { icon: IconName; title: string; subtitle: string }[] = [
  { icon: "power-off", title: "Kill Switch", subtitle: "Blocks traffic if the VPN drops" },
  { icon: "shuffle", title: "Split Tunnelling", subtitle: "Choose which apps use the VPN" },
  { icon: "wifi", title: "Auto-Connect", subtitle: "Connects when the app opens" },
  { icon: "bug-slash", title: "Ad & Tracker Blocking", subtitle: "Filtering DNS, on paid plans" },
];

export default function SecurityScreen({
  protectedState,
  appLockEnabled,
  appLockSupported,
  onToggleAppLock,
  trustedServicesCount,
  onOpenTrustedServices,
}: {
  protectedState: boolean | null;
  appLockEnabled: boolean;
  appLockSupported: boolean;
  onToggleAppLock: () => void;
  trustedServicesCount: number;
  onOpenTrustedServices: () => void;
}) {
  return (
    <div className="px-5 pb-6">
      <h1 className="f-extrabold text-[25px] text-white mb-1">Security Center</h1>
      <p className="f-regular text-[13px] text-white/50 mb-[18px]">What this browser can check</p>

      <div className="flex items-center gap-3 bg-white/6 rounded-2xl p-4 mb-2.5">
        <Icon
          name={protectedState ? "circle-check" : protectedState === false ? "circle-xmark" : "circle-question"}
          size={20}
          color={protectedState ? colors.green : protectedState === false ? colors.red : colors.yellow}
        />
        <div>
          <p className="f-semibold text-sm text-white">
            {protectedState ? "Using a Royal-VPN server" : protectedState === false ? "Not using a Royal-VPN server" : "Not checked"}
          </p>
          <p className="f-regular text-[11px] text-white/45 mt-0.5">Based on your public IP address. It doesn&apos;t test for DNS or IPv6 leaks.</p>
        </div>
      </div>

      <div className="flex items-center justify-between bg-white/5 rounded-2xl py-3.5 px-4 mb-2.5">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <Icon name="fingerprint" size={16} color={colors.orange} className="w-5 shrink-0" />
          <div className="min-w-0">
            <p className="f-semibold text-sm text-white">App Lock</p>
            <p className="f-regular text-[11px] text-white/45 mt-0.5">
              {appLockSupported ? "Require Face ID / fingerprint to open" : "Not available on this device"}
            </p>
          </div>
        </div>
        {appLockSupported && <Toggle value={appLockEnabled} onToggle={onToggleAppLock} />}
      </div>

      <button onClick={onOpenTrustedServices} className="w-full flex items-center justify-between bg-white/5 rounded-2xl py-3.5 px-4 mb-5 text-left">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <Icon name="chart-line" size={16} color={colors.orange} className="w-5 shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="f-semibold text-sm text-white">Trusted Trading</p>
            <p className="f-regular text-[11px] text-white/45 mt-0.5">
              {trustedServicesCount} site{trustedServicesCount === 1 ? "" : "s"} to check
            </p>
          </div>
        </div>
        <Icon name="chevron-right" size={13} color="rgba(255,255,255,0.3)" />
      </button>

      <h2 className="f-bold text-[11px] text-white/50 tracking-wide mb-2">IN THE ANDROID APP</h2>
      {ANDROID_FEATURES.map((f) => (
        <div key={f.title} className="flex items-center gap-3 bg-white/5 rounded-2xl py-3.5 px-4 mb-2.5">
          <Icon name={f.icon} size={16} color={colors.orange} className="w-5 shrink-0" />
          <div>
            <p className="f-semibold text-sm text-white">{f.title}</p>
            <p className="f-regular text-[11px] text-white/45 mt-0.5">{f.subtitle}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
