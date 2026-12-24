import { Link } from "wouter";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-[#F0E8D0] text-[#0C0C0C] p-6">
      <div className="w-full max-w-md bx-card p-10 text-center">
        <h1 className="bx-display text-8xl text-[#C94A00] mb-2">404</h1>
        <p className="font-mono text-xs uppercase tracking-widest text-[#59554C] mb-8">
          Page not found
        </p>
        <Link href="/" className="bx-btn bx-btn-primary px-6 py-3 text-xs no-underline">
          Return to Dashboard
        </Link>
      </div>
    </div>
  );
}
