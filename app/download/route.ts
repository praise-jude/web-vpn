// royal-vpn.royalmancloud.com/download: one link to send customers. It always gives the newest Android app.
export const dynamic = "force-dynamic";

const LATEST = "https://royalmancloud.com/api/apps/royal-vpn/latest";
const PAGE = "https://royalmancloud.com/royal-vpn";

export async function GET() {
  try {
    const res = await fetch(LATEST, { cache: "no-store", signal: AbortSignal.timeout(8000) });
    const release = await res.json();
    if (res.ok && typeof release.url === "string" && release.url.startsWith("https://")) return Response.redirect(release.url, 302);
  } catch {
    // Fall through to the download page.
  }
  return Response.redirect(PAGE, 302);
}
