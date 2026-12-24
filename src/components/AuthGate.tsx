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
      <main className="min-h-screen bg-[#F5F7FA] grid place-items-center font-mono text-sm font-bold text-[#53657A]">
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
      <main className="min-h-screen bg-[#F5F7FA] bg-dot-grid grid place-items-center p-6">
        <form
          onSubmit={signIn}
          className="w-full max-w-md rounded-xl border border-[#C7D2DF] bg-white p-6 sm:p-8 shadow-[0_8px_28px_rgba(41,58,80,0.10)]"
        >
          <img
            src="/branding/brandex-logo-14.png"
            alt="Brandex Law Associates"
            className="mx-auto mb-5 h-32 w-32 object-contain sm:h-40 sm:w-40"
          />
          <h1 className="font-sans text-2xl font-bold tracking-tight text-[#293A50]">
            Staff Sign In
          </h1>
          <p className="font-mono text-xs text-[#53657A] mt-1 mb-6">
            Brandex Trademark Registry
          </p>
          <label className="mb-1.5 block font-sans text-xs font-semibold text-[#293A50]">
            Email
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="mb-4 h-11 w-full rounded-lg border border-[#C7D2DF] bg-white px-3.5 font-sans text-sm text-[#293A50] focus:border-[#C63D33] focus:outline-none focus:ring-2 focus:ring-[#C63D33]/20"
          />
          <label className="mb-1.5 block font-sans text-xs font-semibold text-[#293A50]">
            Password
          </label>
          <input
            type="password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="h-11 w-full rounded-lg border border-[#C7D2DF] bg-white px-3.5 font-sans text-sm text-[#293A50] focus:border-[#C63D33] focus:outline-none focus:ring-2 focus:ring-[#C63D33]/20"
          />
          {error && (
            <p className="mt-3 font-sans text-xs font-semibold text-[#C63D33]">
              {error}
            </p>
          )}
          <button
            disabled={submitting}
            className="mt-6 h-11 w-full rounded-lg bg-[#C63D33] hover:bg-[#A82F28] font-sans text-sm font-semibold text-white shadow-[0_2px_8px_rgba(198,61,51,0.22)] transition-colors disabled:opacity-50 cursor-pointer"
          >
            {submitting ? "Signing in…" : "Sign In"}
          </button>
        </form>
      </main>
    );
  }

  return <>{children}</>;
}
