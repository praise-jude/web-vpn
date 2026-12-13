import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const title = "Royal-VPN: fast, private VPN for Android";
const description =
  "A VPN made in Nigeria. WireGuard encryption, a free plan, servers in the US and Germany, and paid plans in naira. Get the Android app and manage your account online.";

export const metadata: Metadata = {
  metadataBase: new URL("https://royal-vpn.royalmancloud.com"),
  title,
  description,
  alternates: { canonical: "/" },
  openGraph: { type: "website", url: "/", siteName: "Royal-VPN", title, description, images: ["/logo.png"] },
  twitter: { card: "summary", title, description, images: ["/logo.png"] },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${poppins.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-royal-bg">{children}</body>
    </html>
  );
}
