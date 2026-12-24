import type { Session } from "@supabase/supabase-js";
import { useEffect, useState } from "react";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";

export function AuthGate({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
    });
    const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setLoading(false);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  if (!isSupabaseConfigured && !session && !loading) {
    // Allow demo sign-in screen below when explicitly signed out in local mode.
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#F0E8D0] grid place-items-center font-mono text-sm font-medium uppercase tracking-widest text-[#59554C]">
        LOADING SECURE WORKSPACE…
      </main>
    );
  }

  if (!session) {
    const signIn = async (event: React.FormEvent) => {
      event.preventDefault();
      setSubmitting(true);
      setError("");
      const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
      if (signInError) setError(signInError.message);
      setSubmitting(false);
    };

    return (
      <main className="min-h-screen bg-[#F0E8D0] bg-dot-grid grid place-items-center p-6">
        <form onSubmit={signIn} className="w-full max-w-md bx-card p-6 sm:p-8">
          <img
            src="/branding/brandex-logo-14.png"
            alt="Brandex Law Associates"
            className="mx-auto mb-5 h-36 w-36 object-contain sm:h-44 sm:w-44"
          />
          <h1 className="bx-display text-4xl tracking-wider text-[#0C0C0C]">
            STAFF SIGN IN
          </h1>
          <p className="bx-label text-xs text-[#59554C] mt-1 mb-6">
            Brandex Trademark &amp; IP Registry
          </p>
          <label className="bx-label mb-1.5 block text-xs text-[#0C0C0C]">
            Email
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="bx-input mb-4 h-11 w-full px-3.5 font-sans text-sm"
          />
          <label className="bx-label mb-1.5 block text-xs text-[#0C0C0C]">
            Password
          </label>
          <input
            type="password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="bx-input h-11 w-full px-3.5 font-sans text-sm"
          />
          {error && (
            <div className="bx-alert-error mt-4 px-3 py-2 font-mono text-xs font-medium">
              {error}
            </div>
          )}
          <button
            disabled={submitting}
            className="bx-btn bx-btn-primary mt-6 h-11 w-full text-xs"
          >
            {submitting ? "Signing in…" : "Sign In"}
          </button>
        </form>
      </main>
    );
  }

  return <>{children}</>;
}
