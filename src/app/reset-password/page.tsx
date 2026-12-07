"use client";
import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

// Step 2 of a password reset: opened from the emailed link (?token=...), sets the new password.
function ResetPasswordForm() {
  const router = useRouter();
  const token = useSearchParams().get("token") || "";
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [isDone, setIsDone] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setMessage("The two passwords don't match.");
      return;
    }
    setIsLoading(true);
    setMessage("");
    try {
      const res = await fetch("/api/auth/reset-password/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, newPassword }),
      });
      const data = await res.json().catch(() => ({}));
      setMessage(data.message || "Something went wrong. Please try again.");
      if (res.ok) {
        setIsDone(true);
        setTimeout(() => router.push("/login"), 2000);
      }
    } catch {
      setMessage("Unable to connect to server. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const inputClass =
    "w-full px-4 py-2.5 pr-11 bg-white border border-gray-200 rounded-xl text-[14px] focus:outline-none focus:ring-2 focus:ring-[#9A7B1A]/40 focus:border-[#9A7B1A] transition-all placeholder:text-gray-400";

  return (
    <div className="max-w-[420px] w-full bg-white/70 backdrop-blur-2xl rounded-[24px] shadow-[0_8px_40px_rgba(154,123,26,0.08)] border border-white/50 p-6 sm:p-8 z-10 my-4">
      <div className="flex flex-col items-center mb-6">
        <Link href="/">
          <img src="/favicon.ico" alt="SieLabs Logo" className="w-12 h-12 object-contain rounded-xl shadow-sm mb-4" />
        </Link>
        <h2 className="text-[28px] leading-tight font-['DM_Serif_Display'] text-[#1A1A1A] text-center">Choose a new password</h2>
        <p className="text-[#1A1A1A]/60 text-[13px] mt-1 font-medium text-center">Use at least 8 characters.</p>
      </div>

      {!token ? (
        <p className="text-center text-[13px] font-medium p-2.5 rounded-lg border text-red-600 bg-red-50 border-red-100">
          This reset link is incomplete. <Link href="/forgot-password" className="underline font-semibold">Request a new one</Link>.
        </p>
      ) : !isDone ? (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[12px] font-bold text-[#1A1A1A]/80 uppercase tracking-wide mb-1.5">New Password</label>
            <div className="relative">
              <input type={showPassword ? "text" : "password"} value={newPassword} onChange={(e) => setNewPassword(e.target.value)}
                     required minLength={8} disabled={isLoading} autoComplete="new-password" className={inputClass} placeholder="New password" />
              <button type="button" onClick={() => setShowPassword(!showPassword)} tabIndex={-1}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#1A1A1A] transition-colors p-1 text-[12px] font-semibold">
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>
          <div>
            <label className="block text-[12px] font-bold text-[#1A1A1A]/80 uppercase tracking-wide mb-1.5">Confirm Password</label>
            <input type={showPassword ? "text" : "password"} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)}
                   required minLength={8} disabled={isLoading} autoComplete="new-password" className={inputClass} placeholder="Repeat new password" />
          </div>
          <button type="submit" disabled={isLoading} className="w-full bg-[#9A7B1A] text-white py-2.5 rounded-xl text-[14px] font-semibold hover:bg-[#856a16] shadow-[0_4px_14px_rgba(154,123,26,0.3)] transition-all mt-4 disabled:opacity-70">
            {isLoading ? "Saving..." : "Set new password"}
          </button>
        </form>
      ) : null}

      {message && (
        <p className={`mt-4 text-center text-[13px] font-medium p-2.5 rounded-lg border ${isDone ? "text-green-700 bg-green-50 border-green-200" : "text-red-600 bg-red-50 border-red-100"}`}>
          {message}
          {!isDone && /expired|invalid|used/i.test(message) && (
            <> <Link href="/forgot-password" className="underline font-semibold">Request a new link</Link></>
          )}
        </p>
      )}
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FAFAF8] px-4 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none opacity-40"
           style={{ backgroundImage: 'linear-gradient(rgba(0, 0, 0, 0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 0, 0, 0.04) 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-[#9A7B1A]/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-[#9A7B1A]/10 rounded-full blur-[100px] pointer-events-none" />
      <Suspense fallback={null}>
        <ResetPasswordForm />
      </Suspense>
    </div>
  );
}
