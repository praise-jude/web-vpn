"use client";

import { useState } from "react";
import Logo from "../Logo";
import { api, tokenStore, type User } from "@/lib/api";

const input = "w-full f-regular text-sm text-white placeholder:text-white/40 bg-white/6 rounded-xl py-3 px-3.5 mb-2.5 outline-none";

// An invite link (/?ref=CODE) opens sign-up with the code filled in. This screen only renders in the browser.
const refFromUrl = () => new URLSearchParams(window.location.search).get("ref")?.toUpperCase().slice(0, 12) || "";

export default function AuthScreen({ onSignedIn }: { onSignedIn: (user: User) => void }) {
  const [refCode, setRefCode] = useState(refFromUrl);
  const [signUp, setSignUp] = useState(() => Boolean(refFromUrl()));
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setError("");
    setBusy(true);
    try {
      const r = await api<{ token: string; user: User }>(signUp ? "/auth/signup" : "/auth/login", {
        method: "POST",
        body: { email: email.trim(), password, ...(signUp && refCode ? { refCode } : {}) },
      });
      tokenStore.set(r.token);
      onSignedIn(r.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setBusy(false);
    }
  }

  return (
    <div className="h-full overflow-y-auto flex flex-col items-center justify-center px-8">
      <form onSubmit={submit} className="w-full max-w-[360px]">
        <div className="flex flex-col items-center mb-7">
          <Logo size={72} />
          <h1 className="f-extrabold text-xl text-white mt-3">ROYAL-VPN</h1>
          <p className="f-regular text-[13px] text-white/60 mt-1">{signUp ? "Create your account" : "Welcome back. Sign in"}</p>
          <p className="f-regular text-xs text-white/40 mt-3 text-center">
            Fast, private VPN for Android, made in Nigeria.{" "}
            <a href="https://royalmancloud.com/royal-vpn" className="text-royal-orange underline">Get the app</a>
          </p>
        </div>
        <input className={input} type="email" required autoComplete="email" placeholder="you@example.com" aria-label="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input
          className={input}
          type="password"
          required
          minLength={signUp ? 8 : undefined}
          autoComplete={signUp ? "new-password" : "current-password"}
          placeholder={signUp ? "Password (at least 8 characters)" : "Password"}
          aria-label="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {signUp && (
          <input className={input} placeholder="Invite code (optional)" aria-label="Invite code" maxLength={12} value={refCode} onChange={(e) => setRefCode(e.target.value.toUpperCase())} />
        )}
        {error && <p className="f-regular text-xs text-royal-red mb-2.5">{error}</p>}
        <button disabled={busy} className="w-full bg-royal-orange rounded-full py-3 disabled:opacity-60">
          <span className="f-bold text-sm text-black">{busy ? "Please wait…" : signUp ? "Create account" : "Sign in"}</span>
        </button>
        <button type="button" onClick={() => { setSignUp((v) => !v); setError(""); }} className="w-full py-3">
          <span className="f-semibold text-xs text-white/70">{signUp ? "I already have an account" : "Create a new account"}</span>
        </button>
      </form>
    </div>
  );
}
