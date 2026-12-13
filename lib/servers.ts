import { api } from "./api";
import { serverRegionMap, countryRegionMap, type Server } from "./data";

interface RawServer {
  id: string;
  city: string;
  country: string;
  flag: string;
  vip: boolean;
  live: boolean;
  status: string;
  pingMs: number | null;
  loadPct: number | null;
  tier?: Server["tier"];
  maintenance?: Server["maintenance"];
}

export async function fetchServers(): Promise<Server[]> {
  // Signed-in requests also list dedicated servers assigned to the account.
  const data = await api<{ servers: RawServer[] }>("/servers");
  return (data.servers || []).map((sv) => ({
    id: sv.id,
    city: sv.city,
    country: sv.country,
    flag: sv.flag,
    vip: sv.vip,
    live: sv.live,
    status: sv.status,
    tier: sv.tier,
    maintenance: sv.maintenance,
    region: serverRegionMap[sv.id] || countryRegionMap[sv.country] || "other",
    ping: sv.pingMs,
    load: sv.loadPct,
    packetLoss: 0,
    jitter: 0,
  }));
}
