// What a visitor (and Google) reads before signing in. A server component, so the words are in the page itself
// and don't depend on any script running. Keep the facts in step with the plans and servers the API offers.

const WHATSAPP_URL = "https://wa.me/2348036305562";
const EMAIL = "info@royalmancloud.com";

const business = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Royalman Digital Concepts",
  brand: { "@type": "Brand", name: "Royal-VPN" },
  url: "https://royal-vpn.royalmancloud.com",
  logo: "https://royal-vpn.royalmancloud.com/icon-512.png",
  email: EMAIL,
  telephone: "+2348036305562",
  address: { "@type": "PostalAddress", streetAddress: "Angwan Lamu Junction, vi und Ado", addressLocality: "Karu", addressRegion: "Nasarawa State", addressCountry: "NG" },
  contactPoint: { "@type": "ContactPoint", contactType: "customer support", telephone: "+2348036305562", email: EMAIL },
};

const h2 = "f-bold text-base text-white mt-8 mb-2";
const p = "f-regular text-[13px] leading-6 text-white/60 mb-2";
const link = "text-royal-orange underline";

export default function Intro() {
  return (
    <section className="w-full max-w-[640px] mx-auto px-8 pt-10 pb-16 border-t border-white/8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(business).replace(/</g, "\\u003c") }} />

      <h1 className="f-extrabold text-xl text-white mb-3">Royal-VPN: a fast, private VPN for Android, made in Nigeria</h1>
      <p className={p}>
        Royal-VPN encrypts your internet connection with WireGuard, so other people on the same Wi-Fi can&apos;t read what you
        send. Use it at home, at school, in the office or on public networks, and reach websites through a server in another
        country.
      </p>

      <h2 className={h2}>What you get</h2>
      <p className={p}>
        Servers in Dallas in the United States and Nuremberg in Germany. A free plan for one device. Split tunnelling, so a
        banking app can keep using your normal connection while everything else goes through the VPN. An option to connect
        automatically when the app opens. One account that works on your phone and on this website.
      </p>

      <h2 className={h2}>Prices in naira</h2>
      <p className={p}>
        You can start free. Paid plans start at ₦1,500 a week and cover more devices, with monthly plans for one person or a
        family. New users can try the paid features for three days. Payments are handled by Korapay, and you can also redeem a
        voucher code.
      </p>

      <h2 className={h2}>How to start</h2>
      <p className={p}>
        First,{" "}
        <a className={link} href="https://royalmancloud.com/royal-vpn">
          download the Royal-VPN Android app
        </a>
        . Next, create an account with your email address. Then choose a server and tap connect. A web browser can&apos;t run a
        VPN on its own, so this website is for managing your account, your devices and your plan.
      </p>

      <h2 className={h2}>Common questions</h2>
      <p className={p}>
        <strong className="text-white">Do you keep a record of the sites I visit?</strong> No. We don&apos;t log the websites
        you visit or what you do through the VPN. Read the{" "}
        <a className={link} href="https://royalmancloud.com/legal/royal-vpn-privacy">
          privacy policy
        </a>{" "}
        to see what is stored for your account.
      </p>
      <p className={p}>
        <strong className="text-white">Is there an iPhone app?</strong> Not yet. Royal-VPN is currently available for Android.
      </p>

      <h2 className={h2}>Talk to us</h2>
      <p className={p}>
        Royal-VPN is run by Royalman Digital Concepts (CAC BN 8040965). Office: Angwan Lamu Junction, vi und Ado, Karu, Nasarawa State, Nigeria. Message us on{" "}
        <a className={link} href={WHATSAPP_URL}>
          WhatsApp
        </a>{" "}
        or write to{" "}
        <a className={link} href={`mailto:${EMAIL}`}>
          {EMAIL}
        </a>
        .
      </p>
    </section>
  );
}
