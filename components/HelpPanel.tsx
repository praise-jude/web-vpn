const WHATSAPP_URL = "https://wa.me/2348036305562?text=" + encodeURIComponent("Hello, I need help with Royal-VPN.");

const ANSWERS = [
  {
    q: "How do I turn the VPN on?",
    a: "Use the Royal-VPN Android app. A website can't start a VPN; here you manage your account and plan.",
  },
  {
    q: "My banking app won't open while the VPN is on",
    a: "In the Android app, open Security, then Split tunnelling, and choose your banking app. It will use your normal connection.",
  },
  {
    q: "I paid but my plan hasn't changed",
    a: "Open Manage Subscription and tap the button to confirm your payment. If it still doesn't change, message us with your account email and payment reference.",
  },
  {
    q: "Can I use one plan on my phone and on this website?",
    a: "Yes. Sign in with the same email on both.",
  },
];

export default function HelpPanel() {
  return (
    <div className="bg-white/5 rounded-2xl p-4 mb-4">
      {ANSWERS.map(({ q, a }) => (
        <details key={q} className="border-b border-white/8 py-2.5">
          <summary className="f-semibold text-[13px] text-white cursor-pointer">{q}</summary>
          <p className="f-regular text-xs text-white/60 mt-2">{a}</p>
        </details>
      ))}
      <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="block text-center rounded-full bg-royal-orange py-2.5 mt-3.5">
        <span className="f-bold text-sm text-black">Chat with us on WhatsApp</span>
      </a>
    </div>
  );
}
