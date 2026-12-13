"use client";

import Icon from "../Icon";
import Logo from "../Logo";
import InstallApp from "../InstallApp";
import { colors } from "@/lib/theme";
import type { AppRelease, IpCheck } from "@/lib/api";
import type { IconName } from "@/lib/data";
import type { NetworkType } from "@/lib/useNetworkState";

const NETWORK_META: Record<NetworkType, { icon: IconName; label: string }> = {
  WIFI: { icon: "wifi", label: "Wi-Fi" },
  CELLULAR: { icon: "signal", label: "Mobile Data" },
  NONE: { icon: "ban", label: "Offline" },
  UNKNOWN: { icon: "globe", label: "Online" },
};

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex-1 min-w-0 bg-white/6 rounded-2xl py-3.5 px-1.5 flex flex-col items-center justify-center">
      <span className="f-regular text-[10px] text-white/50 tracking-wide mb-1">{label}</span>
      <span className="f-bold text-xs text-white text-center break-all">{value}</span>
    </div>
  );
}

export default function HomeScreen({
  check,
  checking,
  serversOnline,
  release,
  networkType,
  notice,
  onRecheck,
  onGoServers,
  onOpenPlans,
}: {
  check: IpCheck | null;
  checking: boolean;
  serversOnline: number;
  release: AppRelease | null;
  networkType: NetworkType;
  notice: string;
  onRecheck: () => void;
  onGoServers: () => void;
  onOpenPlans: () => void;
}) {
  const isProtected = !!check?.protected;
  const downloadUrl = release?.url || "https://royalmancloud.com";
  // Only what the check actually saw: a browser can't start or stop a VPN itself.
  const statusLine =
    checking && !check
      ? "Checking your connection…"
      : !check
      ? "Couldn't check your connection"
      : isProtected
      ? `Your traffic is leaving through Royal-VPN${check.server ? ` in ${check.server.city}` : ""}`
      : "This browser is not using Royal-VPN";
  const dot = !check ? colors.yellow : isProtected ? colors.green : colors.red;
  const net = NETWORK_META[networkType];
  const circle = "w-[196px] h-[196px] rounded-full flex flex-col items-center justify-center gap-2.5 shadow-[0_20px_50px_rgba(0,0,0,0.55)]";

  return (
    <div className="px-5">
      <div className="royal-home-header flex items-center justify-between mb-5">
        <div className="royal-home-brand flex items-center gap-2.5">
          <Logo size={30} />
          <h1 className="f-extrabold text-[19px] tracking-wide text-white">ROYAL-VPN</h1>
        </div>
        <div className="flex items-center gap-1.5 bg-white/6 rounded-full py-1.5 px-2.5">
          <Icon name={net.icon} size={11} color="rgba(255,255,255,0.6)" />
          <span className="f-medium text-[11px] text-white/60">{net.label}</span>
        </div>
      </div>

      {notice && (
        <button onClick={onOpenPlans} className="w-full flex items-center gap-2.5 bg-[rgba(255,147,0,0.12)] border border-[rgba(255,147,0,0.3)] rounded-xl p-3 mb-3.5 text-left">
          <Icon name="crown" size={14} color={colors.orange} />
          <span className="flex-1 f-medium text-xs text-white">{notice}</span>
          <Icon name="chevron-right" size={11} color={colors.orange} />
        </button>
      )}

      <div className="flex flex-col items-center my-2 mb-[30px]">
        {isProtected ? (
          <div className={`${circle} bg-royal-blue`}>
            <Icon name="shield-halved" size={38} color="#fff" />
            <span className="f-bold text-sm text-white tracking-widest mt-2.5">PROTECTED</span>
          </div>
        ) : (
          <a href={downloadUrl} target="_blank" rel="noopener noreferrer" className={`${circle} bg-royal-orange active:opacity-70`}>
            <Icon name="download" size={38} color="#fff" />
            <span className="f-bold text-sm text-white tracking-widest mt-2.5">GET THE APP</span>
          </a>
        )}
        <div className="flex items-center gap-2 mt-[18px]">
          <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: dot }} />
          <span className="f-regular text-[13px] text-white/70 text-center">{statusLine}</span>
        </div>
        {!isProtected && (
          <p className="f-regular text-[11px] text-white/45 text-center mt-2">
            Browsers can&apos;t start a VPN. Connect with the Royal-VPN Android app{release ? ` (version ${release.version})` : ""}.
          </p>
        )}
      </div>

      <InstallApp className="mb-3.5" />

      <button onClick={onGoServers} className="w-full flex items-center gap-3 bg-white/6 rounded-2xl p-4 mb-3.5 text-left">
        <Icon name="globe" size={19} color={colors.orange} className="w-[22px] shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="f-semibold text-[15px] text-white">
            {serversOnline} server{serversOnline === 1 ? "" : "s"} available now
          </p>
          <p className="f-regular text-xs text-white/50 mt-0.5">See locations</p>
        </div>
        <Icon name="chevron-right" size={13} color="rgba(255,255,255,0.35)" />
      </button>

      <div className="flex gap-2.5 mb-3.5">
        <Stat label="YOUR IP" value={check?.ip || "—"} />
        <Stat label="COUNTRY" value={check?.country || "—"} />
        <Stat label="EXIT SERVER" value={check?.server?.city || "None"} />
      </div>

      <button onClick={onRecheck} disabled={checking} className="w-full flex items-center justify-center gap-2 bg-white/6 rounded-xl py-3 mb-6 disabled:opacity-60">
        <Icon name="arrow-rotate-right" size={13} color={colors.orange} />
        <span className="f-semibold text-[13px] text-white">{checking ? "Checking…" : "Check again"}</span>
      </button>
    </div>
  );
}
