"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setError("");
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setError("Login failed. Check your email and password (this is the admin user you created in Supabase).");
      else window.location.assign("/admin");
    } catch {
      setError("The shop database is not connected yet. Add the Supabase keys first — see the README, Step 2.");
    }
    setBusy(false);
  }

  return (
    <div className="max-w-md mx-auto bg-white border border-black/5 p-6">
      <h1 className="serif text-3xl">Owner Login</h1>
      <p className="text-sm opacity-80 mt-2">Only the shop owner should log in here. Customers never need an account to shop.</p>
      <form onSubmit={submit} className="mt-5 space-y-4">
        <div><label className="label">Email</label><input type="email" required className="input" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
        <div><label className="label">Password</label><input type="password" required className="input" value={password} onChange={(e) => setPassword(e.target.value)} /></div>
        {error && <p className="text-sm text-red-700 bg-red-50 border border-red-200 p-3">{error}</p>}
        <button className="btn btn-dark w-full" disabled={busy}>{busy ? "Signing in…" : "Sign In"}</button>
      </form>
    </div>
  );
}
