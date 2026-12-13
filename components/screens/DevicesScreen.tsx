"use client";

import { useEffect, useState } from "react";
import Icon from "../Icon";
import { api, type Device } from "@/lib/api";
import { colors } from "@/lib/theme";
import { formatRelativeTime } from "@/lib/utils";

export default function DevicesScreen({ limit }: { limit: number }) {
  const [devices, setDevices] = useState<Device[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<{ devices: Device[] }>("/devices")
      .then((r) => setDevices(r.devices))
      .catch((e) => setError(e.message));
  }, []);

  async function signOut(d: Device) {
    if (!window.confirm(`Sign out ${d.name}? It loses VPN access right away.`)) return;
    setError("");
    try {
      await api(`/devices/${d.id}`, { method: "DELETE" });
      setDevices((list) => (list || []).filter((x) => x.id !== d.id));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not sign out that device.");
    }
  }

  return (
    <div className="px-5 pb-6">
      <h1 className="f-extrabold text-[25px] text-white mb-1">My Devices</h1>
      <p className="f-regular text-[13px] text-white/50 mb-[18px]">
        {devices ? `${devices.length} of ${limit} on your plan` : "Devices that use your VPN"}
      </p>
      {error && <p className="f-regular text-xs text-royal-red mb-3">{error}</p>}
      {!devices && !error && <p className="f-regular text-[13px] text-white/50 text-center py-6">Loading…</p>}
      {devices?.length === 0 && (
        <p className="f-regular text-[13px] text-white/50 text-center py-6">No devices yet. A device appears the first time it connects.</p>
      )}
      {devices?.map((d) => (
        <div key={d.id} className="flex items-center gap-3 bg-white/5 rounded-2xl p-3.5 mb-2.5">
          <Icon name="mobile-screen-button" size={17} color={colors.blue} className="w-[22px] shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="f-semibold text-sm text-white">{d.name}</p>
            <p className="f-regular text-xs text-white/50 mt-0.5">
              {d.platform} · last connected {formatRelativeTime(new Date(d.lastSeenAt).getTime())}
            </p>
          </div>
          <button onClick={() => signOut(d)} className="shrink-0">
            <span className="f-semibold text-xs text-royal-red py-1.5 px-2">Sign Out</span>
          </button>
        </div>
      ))}
    </div>
  );
}
