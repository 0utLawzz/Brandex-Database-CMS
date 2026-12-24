import { Link } from "wouter";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-[#F5F7FA] text-[#293A50] p-6">
      <div className="w-full max-w-md rounded-xl border border-[#C7D2DF] bg-white p-10 text-center shadow-[0_6px_20px_rgba(41,58,80,0.08)]">
        <h1 className="text-7xl font-sans font-extrabold text-[#C63D33] mb-3 tabular-nums">404</h1>
        <p className="text-base font-sans font-medium text-[#53657A] mb-8">
          The page you are looking for does not exist.
        </p>
        <Link
          href="/"
          className="inline-flex items-center justify-center rounded-lg bg-[#293A50] hover:bg-[#344C68] text-white px-6 py-2.5 font-sans text-sm font-semibold transition-colors no-underline"
        >
          Return to Dashboard
        </Link>
      </div>
    </div>
  );
}
