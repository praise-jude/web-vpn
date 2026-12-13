import Intro from "@/components/Intro";
import RoyalVpnApp from "@/components/RoyalVpnApp";

export default function Home() {
  return (
    <div className="app-shell">
      <div className="phone-frame">
        <RoyalVpnApp intro={<Intro />} />
      </div>
    </div>
  );
}
