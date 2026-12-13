"use client";

import { useMemo, useState } from "react";
import Icon from "../Icon";
import { regions } from "@/lib/data";
import { colors } from "@/lib/theme";
import type { Server } from "@/lib/data";

function dotColor(sv: Server) {
  if (sv.status === "MAINTENANCE" || sv.status === "FULL") return colors.yellow;
  if (sv.status !== "AVAILABLE") return "rgba(255,255,255,0.45)";
  if ((sv.load ?? 0) > 75) return colors.red;
  if ((sv.load ?? 0) > 50) return colors.yellow;
  return colors.green;
}

const STATUS_TEXT: Record<string, string> = {
  OFFLINE: "Temporarily offline",
  MAINTENANCE: "Under maintenance",
  FULL: "Full right now",
  "COMING SOON": "Coming soon",
};

export default function ServersScreen({
  servers,
  serversLoading,
  error,
  favorites,
  onToggleFav,
  isPaid,
  onRequireUpgrade,
}: {
  servers: Server[];
  serversLoading: boolean;
  error: string;
  favorites: Record<string, boolean>;
  onToggleFav: (id: string) => void;
  isPaid: boolean;
  onRequireUpgrade: () => void;
}) {
  const [query, setQuery] = useState("");
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [region, setRegion] = useState("all");

  const regionCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    servers.forEach((sv) => {
      counts[sv.region] = (counts[sv.region] || 0) + 1;
    });
    return counts;
  }, [servers]);

  const bestId = useMemo(() => {
    const up = servers.filter((s) => s.status === "AVAILABLE" && s.load != null && (isPaid || !s.vip));
    return up.length > 1 ? [...up].sort((a, b) => (a.load as number) - (b.load as number))[0].id : null;
  }, [servers, isPaid]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return servers.filter((sv) => {
      if (region !== "all" && sv.region !== region) return false;
      if (favoritesOnly && !favorites[sv.id]) return false;
      return !q || sv.city.toLowerCase().includes(q) || sv.country.toLowerCase().includes(q);
    });
  }, [servers, query, favoritesOnly, favorites, region]);

  return (
    <div className="px-5 pb-6">
      <h1 className="f-extrabold text-[25px] text-white mb-1">Servers</h1>
      <p className="f-regular text-[13px] text-white/50 mb-[18px]">Live status. Connect to them from the Royal-VPN Android app.</p>

      <div className="flex items-center gap-2.5 mb-[18px]">
        <div className="flex-1 flex items-center gap-2.5 bg-white/6 rounded-xl py-2.5 px-3.5">
          <Icon name="magnifying-glass" size={13} color="rgba(255,255,255,0.4)" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search country or city"
            className="flex-1 f-regular text-sm text-white placeholder:text-white/40 bg-transparent outline-none min-w-0"
          />
          {query.length > 0 && (
            <button onClick={() => setQuery("")} aria-label="Clear search" className="p-2 -m-2">
              <Icon name="circle-xmark" size={14} color="rgba(255,255,255,0.4)" />
            </button>
          )}
        </div>
        <button
          onClick={() => setFavoritesOnly((v) => !v)}
          aria-label="Show favourites only"
          aria-pressed={favoritesOnly}
          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${favoritesOnly ? "bg-royal-orange" : "bg-white/6"}`}
        >
          <Icon name="star" variant={favoritesOnly ? "solid" : "regular"} size={14} color={favoritesOnly ? "#000" : "rgba(255,255,255,0.6)"} />
        </button>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1 mb-3.5 -mx-5 px-5 [scrollbar-width:none]">
        {regions
          .filter((r) => r.key === "all" || regionCounts[r.key])
          .map((r) => {
            const isActive = region === r.key;
            return (
              <button
                key={r.key}
                onClick={() => setRegion(r.key)}
                className={`flex items-center gap-1.5 shrink-0 rounded-full py-2 px-3.5 ${isActive ? "bg-royal-orange" : "bg-white/6"}`}
              >
                <Icon name={r.icon} size={12} color={isActive ? "#000" : "rgba(255,255,255,0.7)"} />
                <span className={`f-semibold text-xs whitespace-nowrap ${isActive ? "text-black" : "text-white/70"}`}>
                  {r.label} ({r.key === "all" ? servers.length : regionCounts[r.key]})
                </span>
              </button>
            );
          })}
      </div>

      {error && <p className="f-regular text-[13px] text-royal-red text-center pb-3">{error}</p>}
      {serversLoading && servers.length === 0 && <p className="f-regular text-[13px] text-white/50 text-center py-6">Loading server status…</p>}
      {!serversLoading && !error && filtered.length === 0 && (
        <p className="f-regular text-[13px] text-white/50 text-center py-6">
          {favoritesOnly ? "No favorite servers yet — tap the star on a server to save it." : "No servers match this filter."}
        </p>
      )}

      {filtered.map((sv) => {
        const locked = sv.live && sv.vip && !isPaid && sv.tier !== "dedicated";
        return (
          <div
            key={sv.id}
            className="w-full flex items-center gap-3 py-[13px] px-3 rounded-2xl mb-2 bg-white/4"
            style={{ opacity: sv.status === "AVAILABLE" ? 1 : 0.6 }}
          >
            <span className="w-[9px] h-[9px] rounded-full shrink-0" style={{ backgroundColor: dotColor(sv) }} />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="f-semibold text-[15px] text-white">{sv.city}</span>
                {sv.vip && (
                  <span className="bg-royal-orange px-1.5 py-0.5 rounded-full">
                    <span className="f-bold text-[9px] text-black tracking-wide">{sv.tier === "dedicated" ? "DEDICATED" : "VIP"}</span>
                  </span>
                )}
                {sv.id === bestId && (
                  <span className="bg-white/10 px-1.5 py-0.5 rounded-full">
                    <span className="f-bold text-[9px] text-white tracking-wide">LEAST BUSY</span>
                  </span>
                )}
              </div>
              <p className="f-regular text-xs text-white/50 mt-0.5">
                {sv.country}
                {STATUS_TEXT[sv.status] ? ` · ${STATUS_TEXT[sv.status]}` : sv.load != null ? ` · Load ${Math.round(sv.load)}%` : ""}
              </p>
            </div>
            {locked && (
              <button onClick={onRequireUpgrade} className="shrink-0 f-semibold text-xs text-royal-orange">
                Upgrade
              </button>
            )}
            {sv.live && (
              <button onClick={() => onToggleFav(sv.id)} aria-label={`Favourite ${sv.city}`} aria-pressed={!!favorites[sv.id]} className="p-2 -m-2">
                <Icon name="star" variant={favorites[sv.id] ? "solid" : "regular"} size={15} color={favorites[sv.id] ? colors.orange : "rgba(255,255,255,0.35)"} />
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}
