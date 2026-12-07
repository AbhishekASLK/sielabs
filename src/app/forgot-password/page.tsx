"use client";
import { useState } from "react";
import Link from "next/link";

// Step 1 of a password reset: ask for the account email. The server emails a one-time link
// (see /reset-password) instead of letting anyone set a password directly.
export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [isSent, setIsSent] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage("");
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json().catch(() => ({}));
      setMessage(data.message || "Something went wrong. Please try again.");
      setIsSent(res.ok);
    } catch {
      setMessage("Unable to connect to server. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FAFAF8] px-4 relative overflow-hidden">
      {/* Background grid and glowing blobs */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none opacity-40" 
           style={{ backgroundImage: 'linear-gradient(rgba(0, 0, 0, 0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 0, 0, 0.04) 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-[#9A7B1A]/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-[#9A7B1A]/10 rounded-full blur-[100px] pointer-events-none" />
      
      {/* Back button */}
      <div className="absolute top-8 left-8 z-10 hidden sm:block">
        <Link href="/login" className="flex items-center gap-2 text-[#1A1A1A]/70 font-semibold hover:text-[#1A1A1A] transition-colors">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
          Back to Login
        </Link>
      </div>

      <div className="max-w-[420px] w-full bg-white/70 backdrop-blur-2xl rounded-[24px] shadow-[0_8px_40px_rgba(154,123,26,0.08)] border border-white/50 p-6 sm:p-8 z-10 my-4">
        <div className="flex flex-col items-center mb-6">
          <Link href="/">
            <img src="/favicon.ico" alt="SieLabs Logo" className="w-12 h-12 object-contain rounded-xl shadow-sm mb-4 transition-transform hover:scale-105" />
          </Link>
          <h2 className="text-[28px] leading-tight font-['DM_Serif_Display'] text-[#1A1A1A] text-center">Reset Password</h2>
          <p className="text-[#1A1A1A]/60 text-[13px] mt-1 font-medium text-center">Enter the email you signed up with and we&rsquo;ll send you a link to choose a new password.</p>
        </div>

        {!isSent && (
        <form onSubmit={handleReset} className="space-y-4">
          <div>
            <label className="block text-[12px] font-bold text-[#1A1A1A]/80 uppercase tracking-wide mb-1.5">Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" disabled={isLoading}
                   className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-[14px] focus:outline-none focus:ring-2 focus:ring-[#9A7B1A]/40 focus:border-[#9A7B1A] transition-all placeholder:text-gray-400"
                   placeholder="you@example.com" />
          </div>

          <button type="submit" disabled={isLoading} className="w-full bg-[#9A7B1A] text-white py-2.5 rounded-xl text-[14px] font-semibold hover:bg-[#856a16] shadow-[0_4px_14px_rgba(154,123,26,0.3)] hover:shadow-[0_6px_20px_rgba(154,123,26,0.4)] transition-all transform active:scale-[0.98] mt-4 disabled:opacity-70 disabled:active:scale-100">
            {isLoading ? 'Sending...' : 'Send reset link'}
          </button>
        </form>
        )}
        
        {message && <p className={`mt-4 text-center text-[13px] font-medium p-2.5 rounded-lg border ${isSent ? 'text-green-700 bg-green-50 border-green-200' : 'text-red-600 bg-red-50 border-red-100'}`}>{message}</p>}
        {isSent && <p className="mt-4 text-center text-[13px]"><Link href="/login" className="font-semibold text-[#9A7B1A] hover:underline">Back to sign in</Link></p>}
      </div>
    </div>
  );
}
