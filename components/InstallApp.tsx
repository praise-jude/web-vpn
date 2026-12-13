import Icon from "./Icon";

export default function InstallApp({ className = "" }: { className?: string }) {
  return (
    <div className={className}>
      <a href="/download" className="w-full flex items-center justify-center gap-2.5 bg-royal-orange rounded-full py-3.5 active:opacity-70">
        <Icon name="download" size={15} color="#000" />
        <span className="f-bold text-sm text-black">Install Android app</span>
      </a>
      <p className="f-regular text-[11px] text-white/45 text-center mt-2">
        Open the downloaded file and tap Install. If your phone asks, allow installs from your browser.
      </p>
    </div>
  );
}
