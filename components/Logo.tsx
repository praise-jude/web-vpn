import Image from "next/image";

// The Royal-VPN crown shield, the same artwork as the Android app icon.
export default function Logo({ size }: { size: number }) {
  return <Image src="/logo.png" alt="" width={size} height={size} unoptimized priority className="rounded-[22%] shrink-0" />;
}
