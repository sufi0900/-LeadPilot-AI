"use client";

import { FormEvent, useState } from "react";
import { ArrowRight, LockKeyhole } from "lucide-react";
import { useRouter } from "next/navigation";

export function LoginForm() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const router = useRouter();

  async function submit(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    setError(null);
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ password }),
    });
    const data = (await response.json()) as { error?: string };
    setPending(false);
    if (!response.ok) {
      setError(data.error || "Could not sign in.");
      return;
    }
    router.replace("/crm");
    router.refresh();
  }

  return (
    <form className="login-card" onSubmit={submit}>
      <span className="login-icon"><LockKeyhole size={22} /></span>
      <span className="section-kicker">Protected workspace</span>
      <h1>CRM access</h1>
      <p>Enter the admin password configured in your environment.</p>
      <label htmlFor="admin-password">Admin password</label>
      <input
        id="admin-password"
        type="password"
        autoComplete="current-password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        required
      />
      {error && <div className="inline-error" role="alert">{error}</div>}
      <button className="button button-primary button-wide" disabled={pending}>
        {pending ? "Signing in…" : "Open CRM"} <ArrowRight size={16} />
      </button>
    </form>
  );
}
