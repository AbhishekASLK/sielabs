"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getUserAvatarUrl, DICEBEAR_STYLES, DiceBearStyle, getRandomAvatarSeed } from "@/lib/avatar";
import { formatIssueMonth, linkedInAddUrl } from "@/lib/certificateLinks";
import { redirectToLogin, signOut } from "@/lib/clientAuth";

interface UserProfileData {
  name: string;
  email: string;
  mobile: string;
  enrolledPrograms: string[];
}

interface CountryCode {
  code: string;
  label: string;
  flagKey: string;
  name: string;
}

function FlagIN({ width = 21, height = 14 }: { width?: number; height?: number }) {
  return (
    <svg width={width} height={height} viewBox="0 0 24 16" style={{ borderRadius: "2px", overflow: "hidden", display: "block", boxShadow: "0 0 0 1px rgba(0, 0, 0, 0.15)", flexShrink: 0 }}>
      <rect width="24" height="5.33" fill="#FF9933" />
      <rect y="5.33" width="24" height="5.33" fill="#FFFFFF" />
      <rect y="10.67" width="24" height="5.33" fill="#138808" />
      <circle cx="12" cy="8" r="2.1" stroke="#000080" strokeWidth="0.5" fill="none" />
      <circle cx="12" cy="8" r="0.6" fill="#000080" />
      <g stroke="#000080" strokeWidth="0.3">
        <line x1="12" y1="5.9" x2="12" y2="10.1" />
        <line x1="9.9" y1="8" x2="14.1" y2="8" />
        <line x1="10.5" y1="6.5" x2="13.5" y2="9.5" />
        <line x1="10.5" y1="9.5" x2="13.5" y2="6.5" />
        <line x1="11.2" y1="5.9" x2="12.8" y2="10.1" />
        <line x1="12.8" y1="5.9" x2="11.2" y2="10.1" />
      </g>
    </svg>
  );
}

function FlagUS({ width = 21, height = 14 }: { width?: number; height?: number }) {
  return (
    <svg width={width} height={height} viewBox="0 0 24 16" style={{ borderRadius: "2px", overflow: "hidden", display: "block", boxShadow: "0 0 0 1px rgba(0, 0, 0, 0.15)", flexShrink: 0 }}>
      <rect width="24" height="16" fill="#B22234" />
      <rect y="2" width="24" height="2" fill="#FFFFFF" />
      <rect y="6" width="24" height="2" fill="#FFFFFF" />
      <rect y="10" width="24" height="2" fill="#FFFFFF" />
      <rect y="14" width="24" height="2" fill="#FFFFFF" />
      <rect width="10" height="9" fill="#3C3B6E" />
      <circle cx="3" cy="2.5" r="0.6" fill="#FFFFFF" />
      <circle cx="7" cy="2.5" r="0.6" fill="#FFFFFF" />
      <circle cx="5" cy="4.5" r="0.6" fill="#FFFFFF" />
      <circle cx="3" cy="6.5" r="0.6" fill="#FFFFFF" />
      <circle cx="7" cy="6.5" r="0.6" fill="#FFFFFF" />
    </svg>
  );
}

function FlagGB({ width = 21, height = 14 }: { width?: number; height?: number }) {
  return (
    <svg width={width} height={height} viewBox="0 0 24 16" style={{ borderRadius: "2px", overflow: "hidden", display: "block", boxShadow: "0 0 0 1px rgba(0, 0, 0, 0.15)", flexShrink: 0 }}>
      <rect width="24" height="16" fill="#012169" />
      <path d="M0 0 L24 16 M24 0 L0 16" stroke="#FFFFFF" strokeWidth="3" />
      <path d="M0 0 L24 16 M24 0 L0 16" stroke="#C8102E" strokeWidth="1.5" />
      <path d="M12 0 V16 M0 8 H24" stroke="#FFFFFF" strokeWidth="5" />
      <path d="M12 0 V16 M0 8 H24" stroke="#C8102E" strokeWidth="3" />
    </svg>
  );
}

function FlagAE({ width = 21, height = 14 }: { width?: number; height?: number }) {
  return (
    <svg width={width} height={height} viewBox="0 0 24 16" style={{ borderRadius: "2px", overflow: "hidden", display: "block", boxShadow: "0 0 0 1px rgba(0, 0, 0, 0.15)", flexShrink: 0 }}>
      <rect width="24" height="5.33" fill="#00732F" />
      <rect y="5.33" width="24" height="5.33" fill="#FFFFFF" />
      <rect y="10.67" width="24" height="5.33" fill="#000000" />
      <rect width="6" height="16" fill="#FF0000" />
    </svg>
  );
}

function FlagSG({ width = 21, height = 14 }: { width?: number; height?: number }) {
  return (
    <svg width={width} height={height} viewBox="0 0 24 16" style={{ borderRadius: "2px", overflow: "hidden", display: "block", boxShadow: "0 0 0 1px rgba(0, 0, 0, 0.15)", flexShrink: 0 }}>
      <rect width="24" height="8" fill="#ED2939" />
      <rect y="8" width="24" height="8" fill="#FFFFFF" />
      <circle cx="5" cy="4" r="2.4" fill="#FFFFFF" />
      <circle cx="5.8" cy="4" r="2.1" fill="#ED2939" />
    </svg>
  );
}

function FlagDE({ width = 21, height = 14 }: { width?: number; height?: number }) {
  return (
    <svg width={width} height={height} viewBox="0 0 24 16" style={{ borderRadius: "2px", overflow: "hidden", display: "block", boxShadow: "0 0 0 1px rgba(0, 0, 0, 0.15)", flexShrink: 0 }}>
      <rect width="24" height="5.33" fill="#000000" />
      <rect y="5.33" width="24" height="5.33" fill="#DD0000" />
      <rect y="10.67" width="24" height="5.33" fill="#FFCE00" />
    </svg>
  );
}

function FlagAU({ width = 21, height = 14 }: { width?: number; height?: number }) {
  return (
    <svg width={width} height={height} viewBox="0 0 24 16" style={{ borderRadius: "2px", overflow: "hidden", display: "block", boxShadow: "0 0 0 1px rgba(0, 0, 0, 0.15)", flexShrink: 0 }}>
      <rect width="24" height="16" fill="#00008B" />
      <rect width="10" height="7" fill="#012169" />
      <path d="M0 0 L10 7 M10 0 L0 7" stroke="#FFFFFF" strokeWidth="1.5" />
      <path d="M5 0 V7 M0 3.5 H10" stroke="#FFFFFF" strokeWidth="2.5" />
      <path d="M5 0 V7 M0 3.5 H10" stroke="#C8102E" strokeWidth="1.2" />
      <circle cx="17" cy="4" r="0.8" fill="#FFFFFF" />
      <circle cx="20" cy="7" r="0.8" fill="#FFFFFF" />
      <circle cx="15" cy="9" r="0.8" fill="#FFFFFF" />
      <circle cx="19" cy="12" r="0.8" fill="#FFFFFF" />
      <circle cx="5" cy="12" r="1.2" fill="#FFFFFF" />
    </svg>
  );
}

function FlagCA({ width = 21, height = 14 }: { width?: number; height?: number }) {
  return (
    <svg width={width} height={height} viewBox="0 0 24 16" style={{ borderRadius: "2px", overflow: "hidden", display: "block", boxShadow: "0 0 0 1px rgba(0, 0, 0, 0.15)", flexShrink: 0 }}>
      <rect width="6" height="16" fill="#FF0000" />
      <rect x="6" width="12" height="16" fill="#FFFFFF" />
      <rect x="18" width="6" height="16" fill="#FF0000" />
      <path d="M12 4 L13 7 L15 6 L14 8 L16 9 L13.5 10 L14 12 L12 11 L10 12 L10.5 10 L8 9 L10 8 L9 6 L11 7 Z" fill="#FF0000" />
    </svg>
  );
}

function CountryFlag({ code, width = 21, height = 14 }: { code: string; width?: number; height?: number }) {
  switch (code) {
    case "IN":
      return <FlagIN width={width} height={height} />;
    case "US":
      return <FlagUS width={width} height={height} />;
    case "GB":
      return <FlagGB width={width} height={height} />;
    case "AE":
      return <FlagAE width={width} height={height} />;
    case "SG":
      return <FlagSG width={width} height={height} />;
    case "DE":
      return <FlagDE width={width} height={height} />;
    case "AU":
      return <FlagAU width={width} height={height} />;
    case "CA":
      return <FlagCA width={width} height={height} />;
    default:
      return <FlagIN width={width} height={height} />;
  }
}

const isValidEmail = (v: unknown): v is string => typeof v === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

const COUNTRIES: CountryCode[] = [
  { code: "+91", label: "IND", flagKey: "IN", name: "India" },
  { code: "+1", label: "USA", flagKey: "US", name: "United States" },
  { code: "+44", label: "GBR", flagKey: "GB", name: "United Kingdom" },
  { code: "+971", label: "UAE", flagKey: "AE", name: "United Arab Emirates" },
  { code: "+65", label: "SGP", flagKey: "SG", name: "Singapore" },
  { code: "+49", label: "DEU", flagKey: "DE", name: "Germany" },
  { code: "+61", label: "AUS", flagKey: "AU", name: "Australia" },
  { code: "+1", label: "CAN", flagKey: "CA", name: "Canada" },
];

const parseMobileNumber = (mobileStr: string) => {
  if (!mobileStr) return { country: COUNTRIES[0], raw: "" };
  const trimmed = mobileStr.trim();
  const matched = COUNTRIES.find((c) => trimmed.startsWith(c.code));
  if (matched) {
    return {
      country: matched,
      raw: trimmed.slice(matched.code.length).trim(),
    };
  }
  return { country: COUNTRIES[0], raw: trimmed };
};

export default function ProfilePage() {
  const router = useRouter();
  const [userName, setUserName] = useState<string | null>(null);
  // Older accounts were created with a username in the email field: they can't receive reset emails
  const [needsEmail, setNeedsEmail] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [isNavOpen, setIsNavOpen] = useState(false);
  const navRef = useRef<HTMLDivElement>(null);

  // Country code & mobile state (Default: IND +91)
  const [selectedCountry, setSelectedCountry] = useState<CountryCode>(COUNTRIES[0]);
  const [rawMobile, setRawMobile] = useState("");

  // Enrolled programs dynamic progress state
  const [enrolledProgramsProgress, setEnrolledProgramsProgress] = useState<any[]>([]);
  const [loadingProgress, setLoadingProgress] = useState(false);
  const [userRole, setUserRole] = useState<string>("student");

  // Expanded state for curriculum modules (subtopics collapsed initially)
  const [expandedModules, setExpandedModules] = useState<Record<string, boolean>>({});

  const toggleModuleSubtopics = (moduleKey: string) => {
    setExpandedModules(prev => ({
      ...prev,
      [moduleKey]: !prev[moduleKey]
    }));
  };

  const toggleAllModulesForProgram = (programModules: { id: string }[], programId: string) => {
    const allExpanded = programModules.every(m => Boolean(expandedModules[`${programId}_${m.id}`]));
    setExpandedModules(prev => {
      const next = { ...prev };
      programModules.forEach(m => {
        next[`${programId}_${m.id}`] = !allExpanded;
      });
      return next;
    });
  };

  const fetchProgramProgress = async (userOverride?: string) => {
    const targetUser = userOverride || userName || (typeof window !== "undefined" ? localStorage.getItem("user") : null) || "";
    if (!targetUser) {
      setLoadingProgress(false);
      return;
    }

    // Only show full-page loading spinner if we have no programs currently displayed
    setEnrolledProgramsProgress((current) => {
      if (current.length === 0) {
        setLoadingProgress(true);
      }
      return current;
    });

    const controller = new AbortController();
    const timeoutId = setTimeout(() => {
      controller.abort();
    }, 8000);

    try {
      const email = typeof window !== "undefined" ? (localStorage.getItem("user_email") || "") : "";
      const query = new URLSearchParams();
      query.set("user", targetUser);
      if (email) query.set("email", email);

      const res = await fetch(`/api/user/progress?${query.toString()}`, {
        signal: controller.signal,
      });
      if (res.status === 401) {
        redirectToLogin();
        return;
      }

      if (res.ok) {
        const data = await res.json();
        if (data?.programs && Array.isArray(data.programs) && data.programs.length > 0) {
          setEnrolledProgramsProgress(data.programs);
          try {
            localStorage.setItem("sie_programs_progress", JSON.stringify(data.programs));
          } catch {}
        }
        if (data?.role) {
          setUserRole(data.role);
          localStorage.setItem("user_role", data.role);
        }
      }
    } catch (err) {
      console.warn("Could not fetch latest program progress:", err);
    } finally {
      clearTimeout(timeoutId);
      setLoadingProgress(false);
    }
  };

  // Profile Form State
  const [profile, setProfile] = useState<UserProfileData>({
    name: "",
    email: "",
    mobile: "",
    enrolledPrograms: ["Python with Machine Learning", "Open Source Mindset"],
  });

  const [activeTab, setActiveTab] = useState<"details" | "programs">("programs");
  const [copiedCredential, setCopiedCredential] = useState<string | null>(null);

  const copyCredentialId = async (id: string) => {
    try {
      await navigator.clipboard.writeText(id);
      setCopiedCredential(id);
      setTimeout(() => setCopiedCredential((cur) => (cur === id ? null : cur)), 2000);
    } catch {
      // Clipboard blocked: the ID stays visible to copy by hand.
    }
  };
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [justSaved, setJustSaved] = useState(false);

  // Avatar customization states (DiceBear)
  const [avatarStyle, setAvatarStyle] = useState<DiceBearStyle>("fun-emoji");
  const [avatarSeed, setAvatarSeed] = useState<string>("");
  const [isAvatarModalOpen, setIsAvatarModalOpen] = useState(false);
  const [tempAvatarStyle, setTempAvatarStyle] = useState<DiceBearStyle>("fun-emoji");
  const [tempAvatarSeed, setTempAvatarSeed] = useState<string>("");

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setIsNavOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsDropdownOpen(false);
        setIsNavOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  useEffect(() => {
    const user = localStorage.getItem("user");
    setUserName(user);
    setMounted(true);

    if (user) {
      // Load saved profile or initialize from localStorage
      let savedMobile = localStorage.getItem("user_mobile") || localStorage.getItem("user_phone") || "";
      if (savedMobile === "+91 98765 43210") {
        savedMobile = "";
        localStorage.removeItem("user_mobile");
      }
      localStorage.removeItem("user_phone"); // Remove legacy key
      const parsed = parseMobileNumber(savedMobile);
      setSelectedCountry(parsed.country);
      setRawMobile(parsed.raw);

      const savedEmail = localStorage.getItem("user_email") || "";

      setProfile({
        name: user,
        email: isValidEmail(savedEmail) ? savedEmail : "",
        mobile: savedMobile,
        enrolledPrograms: ["Python with Machine Learning", "Open Source Mindset"],
      });

      const savedRole = localStorage.getItem("user_role") || "student";
      setUserRole(savedRole);

      // Fetch user profile from API
      fetch("/api/user/profile")
        .then((res) => {
          if (res.status === 401) {
            redirectToLogin();
            return null;
          }
          return res.json();
        })
        .then((data) => {
          if (data?.user) {
            const apiMobile = data.user.mobile || data.user.phone || "";
            setNeedsEmail(!isValidEmail(data.user.email));
            setProfile((prev) => ({
              ...prev,
              name: data.user.name || prev.name,
              email: isValidEmail(data.user.email) ? data.user.email : "",
              mobile: apiMobile || prev.mobile,
            }));
            if (data.user.role) {
              setUserRole(data.user.role);
              localStorage.setItem("user_role", data.user.role);
            }
            if (apiMobile) {
              const parsedApiMobile = parseMobileNumber(apiMobile);
              setSelectedCountry(parsedApiMobile.country);
              setRawMobile(parsedApiMobile.raw);
            }
          }
        })
        .catch(() => {});

      // Load cached program progress immediately for instant display
      try {
        const cachedProg = localStorage.getItem("sie_programs_progress");
        if (cachedProg) {
          const parsed = JSON.parse(cachedProg);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setEnrolledProgramsProgress(parsed);
          }
        }
      } catch {}

      // Fetch dynamic program progress
      fetchProgramProgress(user);

      // Load avatar preferences
      const savedStyle = (localStorage.getItem("user_avatar_style") as DiceBearStyle) || "fun-emoji";
      const savedSeed = localStorage.getItem("user_avatar_seed") || "";
      setAvatarStyle(savedStyle);
      setAvatarSeed(savedSeed);
      setTempAvatarStyle(savedStyle);
      setTempAvatarSeed(savedSeed);
    }

    const handleSyncAvatar = () => {
      const s = (localStorage.getItem("user_avatar_style") as DiceBearStyle) || "fun-emoji";
      const seed = localStorage.getItem("user_avatar_seed") || "";
      setAvatarStyle(s);
      setAvatarSeed(seed);
    };

    window.addEventListener("storage", handleSyncAvatar);
    window.addEventListener("sie_avatar_updated", handleSyncAvatar);

    return () => {
      window.removeEventListener("storage", handleSyncAvatar);
      window.removeEventListener("sie_avatar_updated", handleSyncAvatar);
    };
  }, []);

  const handleCountryChange = (countryCode: string) => {
    const found = COUNTRIES.find((c) => c.code === countryCode) || COUNTRIES[0];
    setSelectedCountry(found);
    const updatedFullMobile = rawMobile.trim() ? `${found.code} ${rawMobile.trim()}` : "";
    setProfile((prev) => ({ ...prev, mobile: updatedFullMobile }));
  };

  const handleRawMobileChange = (val: string) => {
    const clean = val.replace(/[^0-9\s-]/g, "");
    setRawMobile(clean);
    const updatedFullMobile = clean.trim() ? `${selectedCountry.code} ${clean.trim()}` : "";
    setProfile((prev) => ({ ...prev, mobile: updatedFullMobile }));
  };

  const handleLogout = () => {
    void signOut();
    setUserName(null);
    setIsDropdownOpen(false);
    router.push("/login");
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSaveMessage(null);

    const fullMobile = rawMobile.trim() ? `${selectedCountry.code} ${rawMobile.trim()}` : "";
    const updatedProfile = { ...profile, mobile: fullMobile };

    try {
      // Save on the server first
      const res = await fetch("/api/user/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedProfile),
      });
      if (res.status === 401) {
        redirectToLogin();
        return;
      }
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setSaveMessage({ type: "error", text: data.message || "Could not save your profile. Please try again." });
        return;
      }

      // Saved on the server: update localStorage so all tabs & navbar update instantly
      if (updatedProfile.name.trim()) {
        localStorage.setItem("user", updatedProfile.name.trim());
        setUserName(updatedProfile.name.trim());
      }
      localStorage.setItem("user_email", updatedProfile.email.trim().toLowerCase());
      setNeedsEmail(false);
      localStorage.setItem("user_mobile", fullMobile);
      localStorage.removeItem("user_phone");

      setProfile(updatedProfile);
      setJustSaved(true);
      setSaveMessage({ type: "success", text: "Profile details updated successfully!" });
      setTimeout(() => setJustSaved(false), 3000);
      setTimeout(() => setSaveMessage(null), 4500);
    } catch {
      setSaveMessage({ type: "error", text: "Network error: your changes were not saved. Please try again." });
    } finally {
      setIsSaving(false);
    }
  };

  const handleOpenAvatarModal = () => {
    setTempAvatarStyle(avatarStyle);
    setTempAvatarSeed(avatarSeed || userName || "SieLabs");
    setIsAvatarModalOpen(true);
  };

  const handleSaveAvatar = () => {
    setAvatarStyle(tempAvatarStyle);
    setAvatarSeed(tempAvatarSeed);
    localStorage.setItem("user_avatar_style", tempAvatarStyle);
    localStorage.setItem("user_avatar_seed", tempAvatarSeed);
    window.dispatchEvent(new Event("storage"));
    window.dispatchEvent(new CustomEvent("sie_avatar_updated"));
    setIsAvatarModalOpen(false);
  };

  const handleRandomizeAvatar = () => {
    setTempAvatarSeed(getRandomAvatarSeed());
  };

  const currentAvatarUrl = getUserAvatarUrl(userName || "SieLabs", avatarStyle, avatarSeed);
  const tempAvatarUrl = getUserAvatarUrl(userName || "SieLabs", tempAvatarStyle, tempAvatarSeed);

  const initial = (userName?.trim().charAt(0) || "U").toUpperCase();

  const learningStats = {
    programs: enrolledProgramsProgress.length,
    modulesDone: enrolledProgramsProgress.reduce((s: number, p: { completedCount?: number }) => s + (p.completedCount || 0), 0),
    certificates: enrolledProgramsProgress.filter((p: { percentage?: number }) => p.percentage === 100).length,
  };
  const continueProg = enrolledProgramsProgress.find((p: { percentage?: number }) => (p.percentage || 0) < 100);
  const continueModuleIdx = continueProg ? (continueProg.modules || []).findIndex((m: { isCompleted: boolean }) => !m.isCompleted) : -1;
  const continueModule = continueProg && continueModuleIdx >= 0 ? continueProg.modules[continueModuleIdx] : null;

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#FAFAF8", color: "#1A1A1A", overflowX: "hidden" }}>
      {/* ── PROFILE ANIMATION KEYFRAMES ── */}
      <style>{`
        @keyframes profileSuccessPop {
          0% {
            opacity: 0;
            transform: translateY(-12px) scale(0.97);
          }
          60% {
            transform: translateY(2px) scale(1.01);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        @keyframes profileCheckBounce {
          0% {
            transform: scale(0.3) rotate(-15deg);
            opacity: 0;
          }
          50% {
            transform: scale(1.25) rotate(5deg);
          }
          75% {
            transform: scale(0.95);
          }
          100% {
            transform: scale(1) rotate(0);
            opacity: 1;
          }
        }
        @keyframes profilePulseGlow {
          0% {
            box-shadow: 0 4px 20px rgba(0, 0, 0, 0.03);
            border-color: rgba(0, 0, 0, 0.08);
          }
          25% {
            box-shadow: 0 0 0 5px rgba(16, 185, 129, 0.22), 0 10px 30px rgba(16, 185, 129, 0.15);
            border-color: rgba(16, 185, 129, 0.45);
          }
          100% {
            box-shadow: 0 4px 20px rgba(0, 0, 0, 0.03);
            border-color: rgba(0, 0, 0, 0.08);
          }
        }
        @keyframes profileShrinkTimer {
          from { width: 100%; }
          to { width: 0%; }
        }
        @keyframes profileConfetti {
          0% {
            opacity: 1;
            transform: translate(0, 0) scale(1);
          }
          100% {
            opacity: 0;
            transform: translate(var(--dx), var(--dy)) scale(0.2);
          }
        }
        @keyframes profileButtonSuccess {
          0% {
            transform: scale(0.95);
          }
          50% {
            transform: scale(1.04);
          }
          100% {
            transform: scale(1);
          }
        }

        /* ── Profile page ── */
        .profile-main {
          max-width: 1120px;
          margin: 0 auto;
          padding: 36px 28px 80px;
          box-sizing: border-box;
          color: #141413;
        }

        .sr-only {
          position: absolute;
          width: 1px;
          height: 1px;
          padding: 0;
          margin: -1px;
          overflow: hidden;
          clip: rect(0, 0, 0, 0);
          white-space: nowrap;
          border: 0;
        }

        /* Summary card */
        .profile-summary-card {
          background: #FFFFFF;
          border: 1px solid #E8E5DD;
          border-radius: 18px;
          padding: 28px 32px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 24px;
          margin-bottom: 28px;
          box-shadow: 0 1px 2px rgba(20, 20, 19, 0.04);
        }

        .profile-summary-main {
          display: flex;
          align-items: center;
          gap: 22px;
          flex: 1;
          min-width: 0;
        }

        .profile-avatar-wrap { position: relative; flex-shrink: 0; }

        .profile-avatar {
          position: relative;
          width: 84px;
          height: 84px;
          padding: 0;
          border: 0;
          border-radius: 16px;
          background: #F3EFE4;
          cursor: pointer;
          overflow: visible;
          box-shadow: 0 0 0 1px #E8E5DD;
          transition: box-shadow 0.2s;
        }

        .profile-avatar:hover,
        .profile-avatar:focus-visible {
          box-shadow: 0 0 0 2px #9A7B1A;
          outline: none;
        }

        .profile-avatar img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
          border-radius: 16px;
        }

        .profile-avatar-fallback {
          display: none;
          width: 100%;
          height: 100%;
          align-items: center;
          justify-content: center;
          font-family: var(--font-serif);
          font-size: 34px;
          color: #9A7B1A;
        }

        .profile-avatar-edit {
          position: absolute;
          right: -6px;
          bottom: -6px;
          width: 26px;
          height: 26px;
          border-radius: 8px;
          background: #141413;
          color: #FFFFFF;
          border: 2px solid #FFFFFF;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .profile-bio { min-width: 0; flex: 1; }

        .profile-name {
          font-family: var(--font-serif);
          font-size: 30px;
          font-weight: 400;
          line-height: 1.15;
          letter-spacing: -0.015em;
          margin: 0 0 8px;
          color: #141413;
          word-break: break-word;
        }

        .profile-meta {
          display: flex;
          flex-wrap: wrap;
          gap: 6px 18px;
          margin-bottom: 10px;
        }

        .profile-meta-item {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-size: 14px;
          font-weight: 500;
          color: #6E6D68;
          word-break: break-all;
        }

        .profile-meta-item svg { color: #9C9A92; flex-shrink: 0; }

        .profile-link-btn {
          padding: 0;
          border: 0;
          background: none;
          font: inherit;
          font-size: 13px;
          font-weight: 600;
          color: #9A7B1A;
          cursor: pointer;
          text-decoration: underline;
          text-decoration-color: rgba(154, 123, 26, 0.35);
          text-underline-offset: 4px;
        }

        .profile-link-btn span { margin-left: 4px; font-weight: 500; color: #9C9A92; text-decoration: none; }
        .profile-link-btn:hover { text-decoration-color: currentColor; }

        .profile-actions-col {
          display: flex;
          align-items: center;
          flex-shrink: 0;
          align-self: flex-start;
        }

        .profile-logout-btn {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 8px 14px;
          border: 1px solid #E2DFD7;
          border-radius: 8px;
          background: #FFFFFF;
          color: #6E6D68;
          font: inherit;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          white-space: nowrap;
          transition: color 0.15s, border-color 0.15s, background 0.15s;
        }

        .profile-logout-btn:hover {
          color: #B42318;
          border-color: rgba(180, 35, 24, 0.3);
          background: #FEF3F2;
        }

        .profile-admin-banner {
          background: #FFFFFF;
          border: 1px solid rgba(154, 123, 26, 0.35);
          border-radius: 14px;
          padding: 16px 22px;
          margin-bottom: 28px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 16px;
        }

        /* Tabs */
        .profile-tabs-bar {
          display: flex;
          gap: 4px;
          border-bottom: 1px solid #E8E5DD;
          margin-bottom: 28px;
          overflow-x: auto;
          scrollbar-width: none;
        }

        .profile-tabs-bar::-webkit-scrollbar { display: none; }

        .profile-tab-btn {
          position: relative;
          padding: 12px 16px;
          border: 0;
          background: none;
          font: inherit;
          font-size: 14px;
          font-weight: 500;
          color: #6E6D68;
          cursor: pointer;
          white-space: nowrap;
          transition: color 0.15s;
        }

        .profile-tab-btn:hover { color: #141413; }

        .profile-tab-btn.is-active {
          color: #141413;
          font-weight: 600;
        }

        .profile-tab-btn.is-active::after {
          content: '';
          position: absolute;
          left: 12px;
          right: 12px;
          bottom: -1px;
          height: 2px;
          border-radius: 2px;
          background: #9A7B1A;
        }

        .profile-tab-btn:focus-visible {
          outline: 2px solid #9A7B1A;
          outline-offset: -2px;
          border-radius: 8px;
        }

        /* Details tab */
        /* ── Two-column layout: identity sidebar + content ── */
        .profile-layout {
          display: grid;
          grid-template-columns: 280px minmax(0, 1fr);
          gap: 32px;
          align-items: start;
        }

        .profile-sidebar {
          position: sticky;
          top: 24px;
          display: flex;
          flex-direction: column;
          gap: 14px;
        }

        .profile-id-card {
          background: #FFFFFF;
          border: 1px solid #E8E5DD;
          border-radius: 16px;
          padding: 24px;
          box-shadow: 0 1px 2px rgba(20, 20, 19, 0.04);
        }

        .profile-id-card .profile-avatar,
        .profile-id-card .profile-avatar img { width: 96px; height: 96px; border-radius: 18px; }

        .profile-id-text { margin: 16px 0 14px; }
        .profile-id-text .profile-name { font-size: 26px; margin: 0 0 2px; }

        .profile-handle {
          margin: 0;
          font-size: 14px;
          font-weight: 500;
          color: #9C9A92;
          word-break: break-all;
        }

        .profile-id-meta {
          list-style: none;
          margin: 0 0 18px;
          padding: 0;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .profile-id-meta li {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 13.5px;
          font-weight: 500;
          color: #4A4945;
        }

        .profile-id-meta svg { color: #9C9A92; flex-shrink: 0; }

        .profile-secondary-btn.is-block { width: 100%; box-sizing: border-box; }

        .profile-stats {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          margin: 20px 0 0;
          padding-top: 18px;
          border-top: 1px solid #F0EDE6;
        }

        .profile-stats > div {
          display: flex;
          flex-direction: column-reverse;
          align-items: center;
          text-align: center;
          gap: 2px;
        }

        .profile-stats > div + div { border-left: 1px solid #F0EDE6; }

        .profile-stats dd {
          margin: 0;
          font-family: var(--font-serif);
          font-size: 24px;
          line-height: 1;
          color: #141413;
        }

        .profile-stats dt {
          font-size: 11.5px;
          font-weight: 500;
          color: #9C9A92;
          line-height: 1.3;
        }

        .profile-side-card.is-compact { padding: 18px 20px; }
        .profile-side-card.is-compact p { margin-bottom: 10px; font-size: 13.5px; }

        .profile-sidebar .profile-logout-btn {
          justify-content: center;
          border-color: transparent;
          background: transparent;
        }

        .profile-sidebar .profile-logout-btn:hover {
          border-color: rgba(180, 35, 24, 0.2);
          background: #FEF3F2;
        }

        .profile-content { min-width: 0; }
        .profile-content .profile-tabs-bar { margin-top: -6px; }

        /* Account settings: stacked sections */
        .profile-settings {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .profile-settings-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          flex-wrap: wrap;
        }

        .profile-settings-row .profile-side-head { margin: 0; align-items: flex-start; }
        .profile-settings-row .profile-side-head p { margin: 2px 0 0; }

        /* Continue learning banner */
        .profile-continue {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 24px;
          padding: 20px 24px;
          border-radius: 16px;
          background: #141413;
          color: #FFFFFF;
          text-decoration: none;
          transition: transform 0.2s, box-shadow 0.2s;
        }

        .profile-continue:hover {
          transform: translateY(-1px);
          box-shadow: 0 14px 30px -16px rgba(20, 20, 19, 0.5);
        }

        .profile-continue-main { min-width: 0; display: flex; flex-direction: column; gap: 4px; }

        .profile-continue-eyebrow {
          font-size: 11.5px;
          font-weight: 600;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: #D9B95B;
        }

        .profile-continue-title {
          display: flex;
          align-items: center;
          gap: 10px;
          font-family: var(--font-serif);
          font-size: 22px;
          line-height: 1.2;
        }

        .profile-continue-title .pm-icon { width: 20px; height: 20px; background: transparent; }
        .profile-continue-title .pm-icon circle { fill: transparent; stroke: #D9B95B; }
        .profile-continue-title .pm-icon path { fill: #D9B95B; }

        .profile-continue-sub { font-size: 13px; color: rgba(255, 255, 255, 0.6); }

        .profile-continue-progress {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 8px;
          flex-shrink: 0;
          width: 160px;
        }

        .profile-continue-pct { font-size: 13px; font-weight: 600; color: rgba(255, 255, 255, 0.85); }

        .profile-continue-bar {
          width: 100%;
          height: 6px;
          border-radius: 9999px;
          background: rgba(255, 255, 255, 0.15);
          overflow: hidden;
        }

        .profile-continue-bar span {
          display: block;
          height: 100%;
          min-width: 6px;
          border-radius: inherit;
          background: #D9B95B;
        }

        .profile-program-card { scroll-margin-top: 24px; }

        @media (max-width: 960px) {
          .profile-layout { grid-template-columns: minmax(0, 1fr); gap: 24px; }
          .profile-sidebar { position: static; }
          .profile-id-card {
            display: grid;
            grid-template-columns: auto 1fr;
            column-gap: 18px;
            align-items: center;
          }
          .profile-id-card .profile-avatar,
          .profile-id-card .profile-avatar img { width: 72px; height: 72px; border-radius: 14px; }
          .profile-id-text { margin: 0; }
          .profile-id-meta { grid-column: 1 / -1; flex-direction: row; flex-wrap: wrap; gap: 6px 16px; margin: 16px 0; }
          .profile-id-card .profile-secondary-btn.is-block,
          .profile-stats { grid-column: 1 / -1; }
          .profile-sidebar .profile-side-card.is-compact { display: none; }
        }

        @media (max-width: 640px) {
          .profile-continue { flex-direction: column; align-items: stretch; gap: 14px; padding: 18px; }
          .profile-continue-progress { width: 100%; align-items: stretch; }
          .profile-continue-title { font-size: 19px; }
        }

        .profile-details-grid {
          display: grid;
          grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr);
          gap: 24px;
          align-items: start;
        }

        .profile-form-card,
        .profile-side-card {
          background: #FFFFFF;
          border: 1px solid #E8E5DD;
          border-radius: 16px;
          box-shadow: 0 1px 2px rgba(20, 20, 19, 0.04);
          box-sizing: border-box;
        }

        .profile-form-card {
          padding: 28px;
          transition: box-shadow 0.3s ease;
        }

        .profile-card-title {
          font-family: var(--font-serif);
          font-size: 22px;
          font-weight: 400;
          margin: 0 0 4px;
          color: #141413;
        }

        .profile-card-sub {
          font-size: 14px;
          color: #6E6D68;
          margin: 0 0 24px;
          line-height: 1.5;
        }

        .profile-form-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 18px 16px;
        }

        .profile-form-grid .is-full { grid-column: 1 / -1; }

        .profile-label {
          display: block;
          font-size: 13px;
          font-weight: 600;
          color: #3D3C38;
          margin-bottom: 6px;
        }

        .profile-input,
        .profile-phone {
          width: 100%;
          height: 42px;
          box-sizing: border-box;
          border: 1px solid #DEDAD0;
          border-radius: 8px;
          background: #FFFFFF;
          transition: border-color 0.15s, box-shadow 0.15s;
        }

        .profile-input {
          padding: 0 12px;
          font: inherit;
          font-size: 14px;
          font-weight: 500;
          color: #141413;
          outline: none;
        }

        .profile-input:focus,
        .profile-phone:focus-within {
          border-color: #9A7B1A;
          box-shadow: 0 0 0 3px rgba(154, 123, 26, 0.14);
        }

        .profile-phone {
          display: flex;
          align-items: stretch;
          overflow: hidden;
        }

        .profile-phone-code {
          position: relative;
          display: flex;
          align-items: center;
          gap: 5px;
          padding: 0 10px;
          background: #F7F5F0;
          border-right: 1px solid #E8E5DD;
          flex-shrink: 0;
          cursor: pointer;
        }

        .profile-phone input {
          flex: 1;
          min-width: 0;
          padding: 0 12px;
          border: 0;
          background: transparent;
          font: inherit;
          font-size: 14px;
          font-weight: 500;
          color: #141413;
          outline: none;
        }

        .profile-save-btn-wrap {
          display: flex;
          margin-top: 24px;
          position: relative;
        }

        .profile-save-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          font-family: inherit;
        }

        .profile-side-col {
          display: flex;
          flex-direction: column;
          gap: 16px;
          min-width: 0;
        }

        .profile-side-card { padding: 22px 24px; }

        .profile-side-head {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 8px;
        }

        .profile-side-head h3 {
          font-family: var(--font-sans);
          margin: 0;
          font-size: 15px;
          font-weight: 600;
          color: #141413;
        }

        .profile-side-icon {
          width: 32px;
          height: 32px;
          border-radius: 8px;
          background: rgba(154, 123, 26, 0.1);
          color: #9A7B1A;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .profile-side-icon.is-whatsapp {
          background: rgba(37, 211, 102, 0.12);
          color: #1E9E50;
        }

        .profile-side-card p {
          margin: 0 0 14px;
          font-size: 14px;
          line-height: 1.55;
          color: #6E6D68;
        }

        .profile-text-link {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-size: 13.5px;
          font-weight: 600;
          color: #9A7B1A;
          text-decoration: none;
          white-space: nowrap;
        }

        .profile-text-link svg { transition: transform 0.15s; }
        .profile-text-link:hover svg { transform: translateX(2px); }

        .profile-secondary-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          padding: 9px 16px;
          border: 1px solid #E2DFD7;
          border-radius: 8px;
          background: #FFFFFF;
          color: #141413;
          font: inherit;
          font-size: 13.5px;
          font-weight: 600;
          text-decoration: none;
          cursor: pointer;
          transition: background 0.15s, border-color 0.15s;
        }

        .profile-secondary-btn:hover { background: #F7F5F0; border-color: #D5D1C7; }
        .profile-secondary-btn.is-small { padding: 7px 12px; font-size: 13px; }

        /* Enrolled program card */
        .profile-program-card {
          background: #FFFFFF;
          border: 1px solid #E8E5DD;
          border-radius: 18px;
          padding: 28px;
          display: flex;
          flex-direction: column;
          gap: 22px;
          box-shadow: 0 1px 2px rgba(20, 20, 19, 0.04);
        }

        .profile-program-card.is-complete { border-color: rgba(47, 143, 78, 0.35); }

        .pp-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          flex-wrap: wrap;
        }

        .pp-head-main { min-width: 240px; flex: 1; }

        .pp-status {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 3px 10px;
          border-radius: 9999px;
          background: rgba(154, 123, 26, 0.1);
          color: #7A6015;
          font-size: 12px;
          font-weight: 600;
          margin-bottom: 10px;
        }

        .pp-status-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #9A7B1A;
        }

        .pp-status.is-complete { background: rgba(47, 143, 78, 0.12); color: #1F6B3A; }
        .pp-status.is-complete .pp-status-dot { background: #2F8F4E; }

        .pp-title {
          font-family: var(--font-serif);
          font-size: 28px;
          font-weight: 400;
          line-height: 1.15;
          letter-spacing: -0.015em;
          margin: 0 0 10px;
          color: #141413;
        }

        .pp-meta {
          display: flex;
          flex-wrap: wrap;
          gap: 6px 20px;
          font-size: 14px;
          font-weight: 500;
          color: #6E6D68;
        }

        .pp-meta span { display: inline-flex; align-items: center; gap: 6px; }
        .pp-meta svg { color: #9C9A92; }

        .pp-progress {
          display: flex;
          align-items: center;
          gap: 14px;
          flex-shrink: 0;
        }

        .pp-ring {
          position: relative;
          width: 60px;
          height: 60px;
        }

        .pp-ring span {
          position: absolute;
          inset: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 13px;
          font-weight: 700;
          color: #141413;
        }

        .pp-progress-text b {
          display: block;
          font-size: 15px;
          font-weight: 600;
          color: #141413;
        }

        .pp-progress-text small {
          font-size: 13px;
          color: #9C9A92;
        }

        .pp-cert {
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 14px 18px;
          border-radius: 12px;
          background: #F7F5F0;
        }

        .pp-cert.is-ready { background: rgba(47, 143, 78, 0.08); }

        .pp-cert-icon {
          width: 36px;
          height: 36px;
          border-radius: 10px;
          background: #FFFFFF;
          color: #9A7B1A;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          box-shadow: 0 0 0 1px #E8E5DD;
        }

        .pp-cert.is-ready .pp-cert-icon { color: #2F8F4E; }

        .pp-cert-text { flex: 1; min-width: 0; }
        .pp-cert-text b { display: block; font-size: 14px; font-weight: 600; color: #141413; }
        .pp-cert-text small { display: block; font-size: 13px; color: #6E6D68; }
        .pp-cert-id { display: flex; align-items: center; gap: 4px; flex-wrap: nowrap; margin-top: 2px; font-size: 13px; color: #6E6D68; }
        .pp-cert-id > span { min-width: 0; }
        .pp-cert-id code { font-family: ui-monospace, Consolas, Menlo, monospace; font-size: 12.5px; color: #141413; overflow-wrap: anywhere; }
        .pp-copy-btn { display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; width: 26px; height: 26px; border: 0; background: transparent; padding: 0; border-radius: 6px; font: inherit; font-size: 12.5px; font-weight: 600; color: #9A7B1A; cursor: pointer; }
        .pp-copy-btn:hover { background: rgba(154, 123, 26, 0.1); }
        .pp-cert-actions { display: flex; gap: 8px; flex-wrap: wrap; flex-shrink: 0; }
        .profile-secondary-btn.is-accent { background: #9A7B1A; border-color: #9A7B1A; color: #FFFFFF; }
        .profile-secondary-btn.is-accent:hover { background: #876B14; border-color: #876B14; color: #FFFFFF; }

        .pp-curr-head {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 12px;
          flex-wrap: wrap;
          margin-bottom: 14px;
        }

        .pp-curr-head h4 {
          font-family: var(--font-sans);
          margin: 0 0 6px;
          font-size: 16px;
          font-weight: 600;
          color: #141413;
        }

        .pp-legend {
          display: flex;
          flex-wrap: wrap;
          gap: 4px 16px;
          font-size: 12.5px;
          color: #6E6D68;
        }

        .pp-legend > span { display: inline-flex; align-items: center; gap: 6px; }
        .pp-legend .pm-icon { width: 14px; height: 14px; }

        /* Status icons */
        .pm-icon {
          position: relative;
          z-index: 1;
          width: 22px;
          height: 22px;
          flex-shrink: 0;
          display: inline-flex;
          background: #FFFFFF;
          border-radius: 50%;
        }

        .pm-icon svg { width: 100%; height: 100%; display: block; }
        .pm-icon.is-done circle { fill: #2F8F4E; }
        .pm-icon.is-done path { fill: none; stroke: #FFFFFF; stroke-width: 2.4; stroke-linecap: round; stroke-linejoin: round; }
        .pm-icon.is-current circle { fill: #FFFFFF; stroke: #9A7B1A; stroke-width: 2; }
        .pm-icon.is-current path { fill: #9A7B1A; }
        .pm-icon.is-upcoming circle { fill: #FFFFFF; stroke: #CFCAC0; stroke-width: 1.6; stroke-dasharray: 3 2.6; }

        /* Module timeline */
        .pm-list {
          list-style: none;
          margin: 0;
          padding: 0;
          border: 1px solid #E8E5DD;
          border-radius: 14px;
          overflow: hidden;
        }

        .pm-row {
          position: relative;
        }

        .pm-row + .pm-row { border-top: 1px solid #F0EDE6; }

        /* connector line through the icons */
        .pm-row::before {
          content: '';
          position: absolute;
          left: 30px;
          top: 0;
          bottom: 0;
          width: 2px;
          background: #EEEAE1;
        }

        .pm-row.is-done::before { background: rgba(47, 143, 78, 0.35); }
        .pm-row:first-child::before { top: 27px; }
        .pm-row:last-child::before { bottom: calc(100% - 27px); }
        .pm-row:only-child::before { display: none; }

        .pm-head {
          width: 100%;
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 16px 20px;
          border: 0;
          background: none;
          font: inherit;
          text-align: left;
          color: inherit;
        }

        button.pm-head { cursor: pointer; transition: background 0.15s; }
        button.pm-head:hover { background: #FAF8F4; }
        button.pm-head:focus-visible { outline: 2px solid #9A7B1A; outline-offset: -2px; }

        .pm-num {
          min-width: 74px;
          font-size: 12px;
          font-weight: 600;
          letter-spacing: 0.04em;
          text-transform: uppercase;
          color: #9C9A92;
          flex-shrink: 0;
        }

        .pm-title {
          flex: 1;
          min-width: 0;
          font-size: 15px;
          font-weight: 600;
          color: #141413;
          line-height: 1.4;
        }

        .pm-row.is-upcoming .pm-title { color: #6E6D68; font-weight: 500; }

        .pm-now {
          padding: 2px 8px;
          border-radius: 9999px;
          background: rgba(154, 123, 26, 0.12);
          color: #7A6015;
          font-size: 11.5px;
          font-weight: 600;
          flex-shrink: 0;
        }

        .pm-chev {
          color: #9C9A92;
          flex-shrink: 0;
          transition: transform 0.2s;
        }

        .pm-row.is-open .pm-chev { transform: rotate(180deg); }
        .pm-row.is-open .pm-head { background: #FAF8F4; }

        .pm-subs {
          list-style: none;
          margin: 0;
          padding: 4px 20px 16px 58px;
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
          gap: 6px 20px;
          background: #FAF8F4;
        }

        .pm-subs li {
          position: relative;
          padding-left: 14px;
          font-size: 13.5px;
          line-height: 1.5;
          color: #4A4945;
        }

        .pm-subs li::before {
          content: '';
          position: absolute;
          left: 0;
          top: 8px;
          width: 5px;
          height: 5px;
          border-radius: 50%;
          background: #C9C4B8;
        }

        .pm-row.is-done .pm-subs li::before { background: #2F8F4E; }

        @media (max-width: 900px) {
          .profile-details-grid { grid-template-columns: minmax(0, 1fr); }
        }

        @media (max-width: 768px) {
          .profile-main { padding: 20px 16px 60px; }
        }

        @media (max-width: 640px) {
          .profile-summary-card {
            flex-direction: column;
            align-items: stretch;
            padding: 20px;
            gap: 16px;
          }

          .profile-summary-main { align-items: flex-start; gap: 16px; }
          .profile-avatar, .profile-avatar img { width: 64px; height: 64px; border-radius: 14px; }
          .profile-name { font-size: 24px; }
          .profile-actions-col { align-self: stretch; padding-top: 14px; border-top: 1px solid #F0EDE6; }
          .profile-admin-banner { flex-direction: column; align-items: stretch; }
          .profile-admin-banner-btn { justify-content: center; }
          .profile-form-card { padding: 20px; }
          .profile-form-grid { grid-template-columns: 1fr; }
          .profile-side-card { padding: 20px; }
          .profile-program-card { padding: 20px; gap: 18px; }
          .pp-title { font-size: 24px; }
          .pp-cert { flex-wrap: wrap; }
          .pm-head { padding: 14px 16px; gap: 12px; }
          .pm-row::before { left: 26px; }
          .pm-num { display: none; }
          .pm-subs { padding: 4px 16px 14px 50px; }
        }
      `}</style>

      {/* ── HEADER NAVBAR ── */}
      <header style={{ borderBottom: '1px solid rgba(20, 20, 19, 0.08)', backgroundColor: 'var(--bg, #FAF9F5)', position: 'relative', zIndex: 100 }}>
        <div className="header-container">
          <nav aria-label="Main navigation" style={{ padding: '16px 0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '32px' }}>
              <Link href="/" className="nav-brand" style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none' }}>
                <img
                  src="/favicon.ico"
                  alt="SieLabs Logo"
                  className="nav-logo"
                  style={{ width: '30px', height: '30px', objectFit: 'contain', borderRadius: '4px', display: 'block' }}
                />
                <span style={{ fontFamily: 'var(--font-serif)', fontSize: '20px', fontWeight: 500, letterSpacing: '-0.01em', color: 'var(--text)' }}>
                  SieLabs
                </span>
              </Link>

              <div ref={navRef} className={`nav-links ${isNavOpen ? 'show' : ''}`} id="navLinks">
                <a href="/programs/index.html" onClick={() => setIsNavOpen(false)}>Programs</a>
                <a href="/products/index.html" onClick={() => setIsNavOpen(false)}>Products</a>
                <a href="/careers/index.html" onClick={() => setIsNavOpen(false)}>Careers</a>
                <a
                  href="https://chat.whatsapp.com/FhMDzQ9D6oVJ7E9WT21Xw6?s=cl&p=a&ilr=1"
                  target="_blank"
                  rel="noreferrer"
                  className="nav-cta nav-cta-community mobile-cta"
                  style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
                  onClick={() => setIsNavOpen(false)}
                >
                  Join Community
                </a>
                <a
                  href="https://www.instagram.com/sielabs/"
                  target="_blank"
                  rel="noreferrer"
                  className="nav-cta mobile-cta nav-instagram-mobile"
                  onClick={() => setIsNavOpen(false)}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5.5" ry="5.5" /><circle cx="12" cy="12" r="4.2" /><circle cx="17.6" cy="6.4" r="1.1" fill="currentColor" stroke="none" /></svg>
                  Follow @sielabs
                </a>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div className="claude-search-box desktop-cta" style={{ width: '300px', minWidth: '260px' }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ opacity: 0.6, flexShrink: 0 }}>
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
                <input
                  type="text"
                  placeholder="Search..."
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      const val = (e.currentTarget.value || '').trim();
                      if (val) window.location.href = `/programs/index.html?search=${encodeURIComponent(val)}`;
                    }
                  }}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    outline: 'none',
                    color: 'var(--text)',
                    fontSize: '13.5px',
                    flex: 1,
                    minWidth: 0,
                  }}
                />
                <span className="claude-kbd-shortcut" style={{ whiteSpace: 'nowrap', flexShrink: 0 }}>Ctrl&nbsp;K</span>
              </div>

              <a
                href="https://chat.whatsapp.com/FhMDzQ9D6oVJ7E9WT21Xw6?s=cl&p=a&ilr=1"
                target="_blank"
                rel="noreferrer"
                className="btn-secondary desktop-cta"
                style={{ padding: '7px 18px', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px' }}
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" style={{ color: 'var(--gold)' }}>
                  <path d="M17.472 14.382c-.301-.15-1.777-.878-2.053-.978-.276-.1-.477-.15-.677.15-.2.3-.776.978-.952 1.178-.175.2-.351.225-.651.075-.3-.15-1.265-.466-2.41-1.487-.893-.796-1.496-1.78-1.671-2.08-.175-.3-.019-.462.13-.611.135-.134.301-.35.451-.525.15-.176.201-.301.301-.5.1-.2.05-.376-.025-.526-.075-.15-.677-1.632-.927-2.232-.244-.583-.493-.504-.677-.514-.175-.01-.376-.01-.576-.01-.2 0-.525.075-.8.375-.276.3-1.053 1.029-1.053 2.509 0 1.48 1.077 2.908 1.227 3.109.15.2 2.119 3.235 5.134 4.536.717.31 1.277.495 1.713.633.72.228 1.376.195 1.895.118.578-.086 1.777-.726 2.027-1.428.25-.7.25-1.3.175-1.428-.075-.128-.276-.228-.576-.378z" />
                  <path d="M12 2C6.477 2 2 6.477 2 12c0 1.89.525 3.66 1.438 5.168L2 22l4.986-1.308A9.948 9.948 0 0012 22c5.523 0 10-4.477 10-10S17.523 2 12 2zm0 18c-1.734 0-3.344-.462-4.737-1.268l-.34-.196-2.955.775.789-2.883-.217-.345A7.954 7.954 0 014 12c0-4.418 3.582-8 8-8s8 3.582 8 8-3.582 8-8 8z" />
                </svg>
                Community
              </a>

              {/* Instagram */}
              <a
                href="https://www.instagram.com/sielabs/"
                target="_blank"
                rel="noreferrer"
                className="btn-secondary desktop-cta nav-instagram-btn"
                aria-label="SieLabs on Instagram (@sielabs)"
                title="@sielabs on Instagram"
              >
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5.5" ry="5.5" /><circle cx="12" cy="12" r="4.2" /><circle cx="17.6" cy="6.4" r="1.1" fill="currentColor" stroke="none" /></svg>
              </a>

              <div id="navAuthSection" style={{ display: "flex", alignItems: "center" }} suppressHydrationWarning>
                {mounted && userName ? (
                  <div ref={dropdownRef} style={{ position: "relative" }}>
                    <button
                      type="button"
                      onClick={() => setIsDropdownOpen((prev) => !prev)}
                      aria-label="User profile menu"
                      aria-expanded={isDropdownOpen}
                      aria-haspopup="true"
                      style={{
                        width: "38px",
                        height: "38px",
                        borderRadius: "9px",
                        backgroundColor: "rgba(154, 123, 26, 0.12)",
                        border: isDropdownOpen ? "2px solid #9A7B1A" : "1.5px solid rgba(154, 123, 26, 0.35)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        cursor: "pointer",
                        color: "#9A7B1A",
                        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.04)",
                        transition: "all 0.2s ease",
                        outline: "none",
                        fontWeight: 700,
                        fontSize: "15px",
                        overflow: "hidden",
                        padding: 0,
                      }}
                    >
                      <img
                        src={currentAvatarUrl}
                        alt={userName || "User Avatar"}
                        style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                        onError={(e) => {
                          (e.currentTarget as HTMLElement).style.display = "none";
                          const fallback = (e.currentTarget.parentElement?.querySelector(".nav-avatar-fallback") as HTMLElement);
                          if (fallback) fallback.style.display = "flex";
                        }}
                      />
                      <span className="nav-avatar-fallback" style={{ display: "none" }}>{initial}</span>
                    </button>

                    {isDropdownOpen && (
                      <div
                        style={{
                          position: "absolute",
                          right: 0,
                          top: "calc(100% + 8px)",
                          width: "204px",
                          backgroundColor: "#FFFFFF",
                          borderRadius: "14px",
                          boxShadow: "0 14px 40px rgba(0, 0, 0, 0.1), 0 2px 6px rgba(0, 0, 0, 0.04)",
                          border: "1px solid #E5E3DC",
                          padding: "5px",
                          zIndex: 9999,
                        }}
                        role="menu"
                      >
                        {/* Anthropic-style User Info Header with Avatar Alignment */}
                        <div style={{ display: "flex", alignItems: "center", gap: "10px", padding: "7px 10px 6px" }}>
                          <div style={{ width: "32px", height: "32px", borderRadius: "50%", background: "rgba(154, 123, 26, 0.12)", border: "1px solid rgba(154, 123, 26, 0.3)", overflow: "hidden", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
                            <img
                              src={currentAvatarUrl}
                              alt={userName || "Profile"}
                              style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                              onError={(e) => {
                                (e.currentTarget as HTMLElement).style.display = "none";
                              }}
                            />
                          </div>
                          <div style={{ minWidth: 0, flex: 1 }}>
                            <p style={{ margin: 0, fontSize: "13px", fontWeight: 600, color: "#141413", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", lineHeight: 1.25 }}>
                              {profile?.email || userName}
                            </p>
                            <p style={{ margin: "1px 0 0", fontSize: "11px", color: "#8E8D88", fontWeight: 400, lineHeight: 1.2 }}>
                              {userRole === "admin" ? "Administrator" : "Personal"}
                            </p>
                          </div>
                        </div>

                        <div style={{ height: "1px", backgroundColor: "rgba(20, 20, 19, 0.08)", margin: "4px 6px 5px" }} />

                        {userRole === "admin" && (
                          <a
                            href="/admin"
                            onClick={() => setIsDropdownOpen(false)}
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "10px",
                              padding: "8px 10px",
                              borderRadius: "8px",
                              fontSize: "13.5px",
                              fontWeight: 500,
                              color: "#141413",
                              textDecoration: "none",
                              transition: "background 0.15s",
                            }}
                            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#F3F1EC")}
                            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
                          >
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ color: "#6E6D68", flexShrink: 0 }}>
                              <rect width="18" height="18" x="3" y="3" rx="2" />
                              <path d="M9 3v18" />
                              <path d="m14 9 3 3-3 3" />
                            </svg>
                            <span>Admin Panel</span>
                          </a>
                        )}

                        {/* My Profile */}
                        <Link
                          href="/profile"
                          onClick={() => setIsDropdownOpen(false)}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "10px",
                            padding: "8px 10px",
                            borderRadius: "8px",
                            fontSize: "13.5px",
                            fontWeight: 500,
                            color: "#141413",
                            textDecoration: "none",
                            transition: "background 0.15s",
                          }}
                          onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#F3F1EC")}
                          onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
                        >
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ color: "#6E6D68", flexShrink: 0 }}>
                            <circle cx="12" cy="8" r="4" />
                            <path d="M6 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2" />
                          </svg>
                          <span>My Profile</span>
                        </Link>

                        {/* My Courses */}
                        <a
                          href="/programs/index.html"
                          onClick={() => setIsDropdownOpen(false)}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "10px",
                            padding: "8px 10px",
                            borderRadius: "8px",
                            fontSize: "13.5px",
                            fontWeight: 500,
                            color: "#141413",
                            textDecoration: "none",
                            transition: "background 0.15s",
                          }}
                          onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#F3F1EC")}
                          onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
                        >
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ color: "#6E6D68", flexShrink: 0 }}>
                            <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                            <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                          </svg>
                          <span>My Courses</span>
                        </a>

                        {/* Certificates */}
                        <Link
                          href="/certificate"
                          onClick={() => setIsDropdownOpen(false)}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "10px",
                            padding: "8px 10px",
                            borderRadius: "8px",
                            fontSize: "13.5px",
                            fontWeight: 500,
                            color: "#141413",
                            textDecoration: "none",
                            transition: "background 0.15s",
                          }}
                          onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#F3F1EC")}
                          onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
                        >
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ color: "#6E6D68", flexShrink: 0 }}>
                            <circle cx="12" cy="8" r="6" />
                            <path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11" />
                          </svg>
                          <span>Certificates</span>
                        </Link>

                        {/* Change Avatar */}
                        <button
                          type="button"
                          onClick={() => {
                            setIsDropdownOpen(false);
                            handleOpenAvatarModal();
                          }}
                          style={{
                            width: "100%",
                            display: "flex",
                            alignItems: "center",
                            gap: "10px",
                            padding: "8px 10px",
                            borderRadius: "8px",
                            fontSize: "13.5px",
                            fontWeight: 500,
                            color: "#141413",
                            backgroundColor: "transparent",
                            border: "none",
                            cursor: "pointer",
                            textAlign: "left",
                            transition: "background 0.15s",
                          }}
                          onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#F3F1EC")}
                          onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
                        >
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ color: "#6E6D68", flexShrink: 0 }}>
                            <circle cx="12" cy="12" r="3" />
                            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
                          </svg>
                          <span>Change Avatar</span>
                        </button>

                        <div style={{ height: "1px", backgroundColor: "rgba(20, 20, 19, 0.08)", margin: "6px 6px" }} />

                        {/* Logout */}
                        <button
                          type="button"
                          onClick={handleLogout}
                          style={{
                            width: "100%",
                            display: "flex",
                            alignItems: "center",
                            gap: "10px",
                            padding: "8px 10px",
                            borderRadius: "8px",
                            fontSize: "13.5px",
                            fontWeight: 500,
                            color: "#141413",
                            backgroundColor: "transparent",
                            border: "none",
                            cursor: "pointer",
                            textAlign: "left",
                            transition: "background 0.15s, color 0.15s",
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = "#F3F1EC";
                            e.currentTarget.style.color = "#DC2626";
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = "transparent";
                            e.currentTarget.style.color = "#141413";
                          }}
                        >
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ color: "inherit", flexShrink: 0 }}>
                            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                            <polyline points="16 17 21 12 16 7" />
                            <line x1="21" y1="12" x2="9" y2="12" />
                          </svg>
                          <span>Log out</span>
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <Link href="/login" className="nav-auth-btn nav-auth-btn--primary">Log in</Link>
                  </div>
                )}
              </div>
            </div>

            <button
              type="button"
              className={`hamburger-btn ${isNavOpen ? 'is-active' : ''}`}
              onClick={() => setIsNavOpen(prev => !prev)}
              aria-label={isNavOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={isNavOpen}
            >
              {isNavOpen ? (
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              ) : (
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M3 12h18M3 6h18M3 18h18" />
                </svg>
              )}
            </button>
          </nav>
        </div>
      </header>

      {/* ── MAIN PROFILE CONTENT ── */}
      <main className="profile-main">
        {/* Breadcrumb Navigation */}
        <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "13px", color: "rgba(26, 26, 26, 0.5)", marginBottom: "28px" }}>
          <Link href="/" style={{ color: "rgba(26, 26, 26, 0.6)", textDecoration: "none", fontWeight: 500 }}>
            Home
          </Link>
          <span>/</span>
          <span style={{ color: "#9A7B1A", fontWeight: 600 }}>User Profile</span>
        </div>

        {!userName && mounted ? (
          /* Not Logged In Notice */
          <div
            style={{
              backgroundColor: "#FFFFFF",
              borderRadius: "20px",
              padding: "48px 32px",
              textAlign: "center",
              border: "1px solid rgba(0, 0, 0, 0.08)",
              boxShadow: "0 8px 30px rgba(0, 0, 0, 0.04)",
              maxWidth: "500px",
              margin: "40px auto",
            }}
          >
            <div
              style={{
                width: "64px",
                height: "64px",
                borderRadius: "50%",
                backgroundColor: "rgba(154, 123, 26, 0.1)",
                color: "#9A7B1A",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 20px",
              }}
            >
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            </div>
            <h2 style={{ fontSize: "22px", fontWeight: 700, marginBottom: "8px" }}>Sign in to View Profile</h2>
            <p style={{ fontSize: "14px", color: "rgba(26, 26, 26, 0.6)", marginBottom: "28px", lineHeight: 1.6 }}>
              Please log in to your account to view enrolled programs, update personal details, and check your contribution credentials.
            </p>
            <div style={{ display: "flex", justifyContent: "center", gap: "12px" }}>
              <Link
                href="/login"
                style={{
                  backgroundColor: "#9A7B1A",
                  color: "#FFFFFF",
                  padding: "10px 24px",
                  borderRadius: "10px",
                  textDecoration: "none",
                  fontWeight: 600,
                  fontSize: "14px",
                  boxShadow: "0 4px 14px rgba(154, 123, 26, 0.25)",
                }}
              >
                Log In
              </Link>
            </div>
          </div>
        ) : (
          /* Logged In Profile Dashboard */
          <>
            <div className="profile-layout">
              {/* ── LEFT: identity sidebar ── */}
              <aside className="profile-sidebar">
                <div className="profile-id-card">
                  <div className="profile-avatar-wrap">
                    <button
                      type="button"
                      className="profile-avatar"
                      onClick={handleOpenAvatarModal}
                      title="Change illustration"
                      aria-label="Change profile illustration"
                    >
                      <img
                        src={currentAvatarUrl}
                        alt=""
                        onError={(e) => {
                          (e.currentTarget as HTMLElement).style.display = "none";
                          const fallback = (e.currentTarget.parentElement?.querySelector(".profile-avatar-fallback") as HTMLElement);
                          if (fallback) fallback.style.display = "flex";
                        }}
                      />
                      <span className="profile-avatar-fallback">{initial}</span>
                      <span className="profile-avatar-edit" aria-hidden="true">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M12 20h9" />
                          <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                        </svg>
                      </span>
                    </button>
                  </div>

                  <div className="profile-id-text">
                    <h1 className="profile-name">{profile.name || "User"}</h1>
                    {profile.email && <p className="profile-handle">{profile.email}</p>}
                  </div>

                  <ul className="profile-id-meta">
                    {profile.mobile && (
                      <li>
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="6" y="2.5" width="12" height="19" rx="2.5" /><path d="M11 18h2" /></svg>
                        {profile.mobile}
                      </li>
                    )}
                    <li>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="4.5" width="18" height="16" rx="2" /><path d="M16 2.5v4M8 2.5v4M3 10h18" /></svg>
                      Joined Oct 2026
                    </li>
                    <li>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z" /><circle cx="12" cy="9.5" r="2.5" /></svg>
                      SieLabs, Pune
                    </li>
                  </ul>

                  <button type="button" className="profile-secondary-btn is-block" onClick={() => setActiveTab("details")}>
                    Edit profile
                  </button>

                  <dl className="profile-stats">
                    <div>
                      <dd>{learningStats.programs}</dd>
                      <dt>{learningStats.programs === 1 ? "Program" : "Programs"}</dt>
                    </div>
                    <div>
                      <dd>{learningStats.modulesDone}</dd>
                      <dt>Modules done</dt>
                    </div>
                    <div>
                      <dd>{learningStats.certificates}</dd>
                      <dt>{learningStats.certificates === 1 ? "Certificate" : "Certificates"}</dt>
                    </div>
                  </dl>
                </div>

                <div className="profile-side-card is-compact">
                  <div className="profile-side-head">
                    <span className="profile-side-icon is-whatsapp">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                        <path d="M17.472 14.382c-.301-.15-1.777-.878-2.053-.978-.276-.1-.477-.15-.677.15-.2.3-.776.978-.952 1.178-.175.2-.351.225-.651.075-.3-.15-1.265-.466-2.41-1.487-.893-.796-1.496-1.78-1.671-2.08-.175-.3-.019-.462.13-.611.135-.134.301-.35.451-.525.15-.176.201-.301.301-.5.1-.2.05-.376-.025-.526-.075-.15-.677-1.632-.927-2.232-.244-.583-.493-.504-.677-.514-.175-.01-.376-.01-.576-.01-.2 0-.525.075-.8.375-.276.3-1.053 1.029-1.053 2.509 0 1.48 1.077 2.908 1.227 3.109.15.2 2.119 3.235 5.134 4.536.717.31 1.277.495 1.713.633.72.228 1.376.195 1.895.118.578-.086 1.777-.726 2.027-1.428.25-.7.25-1.3.175-1.428-.075-.128-.276-.228-.576-.378z" />
                        <path d="M12 2C6.477 2 2 6.477 2 12c0 1.89.525 3.66 1.438 5.168L2 22l4.986-1.308A9.948 9.948 0 0012 22c5.523 0 10-4.477 10-10S17.523 2 12 2zm0 18c-1.734 0-3.344-.462-4.737-1.268l-.34-.196-2.955.775.789-2.883-.217-.345A7.954 7.954 0 014 12c0-4.418 3.582-8 8-8s8 3.582 8 8-3.582 8-8 8z" />
                      </svg>
                    </span>
                    <h3>Community</h3>
                  </div>
                  <p>Announcements, doubt-solving and code reviews.</p>
                  <a
                    href="https://chat.whatsapp.com/FhMDzQ9D6oVJ7E9WT21Xw6?s=cl&p=a&ilr=1"
                    target="_blank"
                    rel="noreferrer"
                    className="profile-text-link"
                  >
                    Open WhatsApp group
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                  </a>
                </div>

                <button type="button" onClick={handleLogout} className="profile-logout-btn">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                    <polyline points="16 17 21 12 16 7" />
                    <line x1="21" y1="12" x2="9" y2="12" />
                  </svg>
                  <span>Sign out</span>
                </button>
              </aside>

              {/* ── RIGHT: content ── */}
              <section className="profile-content">

            {/* Admin Banner if user has admin role */}
            {userRole === "admin" && (
              <div className="profile-admin-banner">
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <div
                    style={{
                      width: "42px",
                      height: "42px",
                      borderRadius: "10px",
                      backgroundColor: "rgba(154, 123, 26, 0.12)",
                      color: "#9A7B1A",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                    </svg>
                  </div>
                  <div>
                    <h3 style={{ margin: 0, fontSize: "15px", fontWeight: 700, color: "#1A1A1A" }}>
                      Administrator Privileges Active
                    </h3>
                    <p style={{ margin: "2px 0 0", fontSize: "13px", color: "rgba(26, 26, 26, 0.65)" }}>
                      You can enroll users and click on modules to mark them completed in the Admin Panel.
                    </p>
                  </div>
                </div>

                <Link
                  href="/admin"
                  className="profile-admin-banner-btn"
                  style={{
                    backgroundColor: "#9A7B1A",
                    color: "#FFFFFF",
                    padding: "10px 20px",
                    borderRadius: "10px",
                    fontSize: "13px",
                    fontWeight: 700,
                    textDecoration: "none",
                    boxShadow: "0 2px 10px rgba(154, 123, 26, 0.25)",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px",
                  }}
                >
                  <span>Open Admin Panel</span>
                  <span>→</span>
                </Link>
              </div>
            )}

            {/* Navigation Tabs */}
            <div className="profile-tabs-bar" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "programs"}
                onClick={() => {
                  setActiveTab("programs");
                  fetchProgramProgress();
                }}
                className={`profile-tab-btn${activeTab === "programs" ? " is-active" : ""}`}
              >
                My learning
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "details"}
                onClick={() => setActiveTab("details")}
                className={`profile-tab-btn${activeTab === "details" ? " is-active" : ""}`}
              >
                Account settings
              </button>
            </div>

            {/* ── TAB 1: PROFILE DETAILS FORM ── */}
            {activeTab === "details" && (
              <div className="profile-settings">
                {/* Editable Profile Information */}
                <div
                  className="profile-form-card"
                  style={{
                    animation: justSaved ? "profilePulseGlow 1.4s ease-out" : "none",
                  }}
                >
                  <h2 className="profile-card-title">Personal details</h2>
                  <p className="profile-card-sub">Your name and contact details for SieLabs cohorts.</p>

                  {saveMessage && (
                    <div
                      style={{
                        position: "relative",
                        overflow: "hidden",
                        padding: "14px 18px",
                        borderRadius: "14px",
                        marginBottom: "22px",
                        backgroundColor: saveMessage.type === "success" ? "#ECFDF5" : "#FEF2F2",
                        border: `1.5px solid ${saveMessage.type === "success" ? "#A7F3D0" : "#FECACA"}`,
                        boxShadow: saveMessage.type === "success" ? "0 4px 16px rgba(16, 185, 129, 0.12)" : "0 4px 16px rgba(239, 68, 68, 0.1)",
                        animation: "profileSuccessPop 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: "14px",
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                        <div
                          style={{
                            width: "34px",
                            height: "34px",
                            borderRadius: "50%",
                            backgroundColor: saveMessage.type === "success" ? "#10B981" : "#EF4444",
                            color: "#FFFFFF",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            flexShrink: 0,
                            boxShadow: saveMessage.type === "success" ? "0 2px 8px rgba(16, 185, 129, 0.35)" : "0 2px 8px rgba(239, 68, 68, 0.35)",
                            animation: saveMessage.type === "success" ? "profileCheckBounce 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards" : "none",
                          }}
                        >
                          {saveMessage.type === "success" ? (
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                              <polyline points="20 6 9 17 4 12" />
                            </svg>
                          ) : (
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                              <circle cx="12" cy="12" r="10" />
                              <line x1="12" y1="8" x2="12" y2="12" />
                              <line x1="12" y1="16" x2="12.01" y2="16" />
                            </svg>
                          )}
                        </div>

                        <div>
                          <p style={{ margin: 0, fontSize: "14px", fontWeight: 700, color: saveMessage.type === "success" ? "#065F46" : "#991B1B" }}>
                            {saveMessage.text}
                          </p>
                          {saveMessage.type === "success" && (
                            <p style={{ margin: "2px 0 0", fontSize: "12px", color: "#047857", fontWeight: 500 }}>
                              Your account details have been synchronized.
                            </p>
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setSaveMessage(null)}
                        style={{
                          background: "transparent",
                          border: "none",
                          color: saveMessage.type === "success" ? "#059669" : "#DC2626",
                          cursor: "pointer",
                          padding: "4px",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          borderRadius: "6px",
                          opacity: 0.75,
                          transition: "opacity 0.15s ease",
                        }}
                        title="Dismiss"
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                          <line x1="18" y1="6" x2="6" y2="18" />
                          <line x1="6" y1="6" x2="18" y2="18" />
                        </svg>
                      </button>

                      {/* Shrinking progress timer bar */}
                      {saveMessage.type === "success" && (
                        <div
                          style={{
                            position: "absolute",
                            bottom: 0,
                            left: 0,
                            height: "3px",
                            backgroundColor: "#10B981",
                            opacity: 0.45,
                            animation: "profileShrinkTimer 4.5s linear forwards",
                          }}
                        />
                      )}
                    </div>
                  )}

                  {needsEmail && (
                    <div role="note" style={{ margin: "0 0 18px", padding: "12px 14px", borderRadius: "12px", background: "#FFF8E6", border: "1px solid #F0DCA8", color: "#5C4A12", fontSize: "13.5px", lineHeight: 1.5 }}>
                      <strong>Add your email address.</strong> Your account doesn&apos;t have one yet, so we can&apos;t send you a
                      password reset link if you forget your password. After saving, sign in with this email instead of your username.
                    </div>
                  )}

                  <form onSubmit={handleSaveProfile}>
                    <div className="profile-form-grid">
                      <div className="is-full">
                        <label className="profile-label" htmlFor="profileName">Full name</label>
                        <input
                          id="profileName"
                          type="text"
                          className="profile-input"
                          value={profile.name}
                          onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                          required
                        />
                      </div>

                      <div>
                        <label className="profile-label" htmlFor="profileEmail">Email</label>
                        <input
                          id="profileEmail"
                          type="email"
                          autoComplete="email"
                          className="profile-input"
                          value={profile.email}
                          onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                          placeholder="you@example.com"
                          required
                        />
                      </div>

                      <div>
                        <label className="profile-label" htmlFor="profileMobile">Mobile / WhatsApp</label>
                        <div className="profile-phone">
                          <div className="profile-phone-code" title="Country code">
                            <CountryFlag code={selectedCountry.flagKey} width={20} height={13} />
                            <span style={{ fontSize: "13px", fontWeight: 600, color: "#141413" }}>{selectedCountry.code}</span>
                            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ color: "#9C9A92" }} aria-hidden="true">
                              <path d="m6 9 6 6 6-6" />
                            </svg>
                            <select
                              value={selectedCountry.code}
                              onChange={(e) => handleCountryChange(e.target.value)}
                              style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: 0, cursor: "pointer" }}
                              aria-label="Country code"
                            >
                              {COUNTRIES.map((c) => (
                                <option key={c.label + c.code} value={c.code}>
                                  {c.label} ({c.code}) - {c.name}
                                </option>
                              ))}
                            </select>
                          </div>
                          <input
                            id="profileMobile"
                            type="tel"
                            value={rawMobile}
                            onChange={(e) => handleRawMobileChange(e.target.value)}
                            placeholder="10-digit number"
                            maxLength={10}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="profile-save-btn-wrap">
                      {/* Confetti celebration burst */}
                      {justSaved && (
                        <div style={{ position: "absolute", top: "50%", left: "150px", pointerEvents: "none", zIndex: 10 }}>
                          {[
                            { x: -45, y: -45, color: "#10B981", size: 7, delay: "0ms" },
                            { x: 35, y: -48, color: "#9A7B1A", size: 6, delay: "40ms" },
                            { x: -55, y: -15, color: "#F59E0B", size: 8, delay: "20ms" },
                            { x: 50, y: -25, color: "#10B981", size: 7, delay: "60ms" },
                            { x: -35, y: 35, color: "#6366F1", size: 6, delay: "30ms" },
                            { x: 40, y: 30, color: "#10B981", size: 8, delay: "50ms" },
                            { x: 0, y: -55, color: "#9A7B1A", size: 7, delay: "10ms" },
                            { x: -20, y: -45, color: "#10B981", size: 5, delay: "70ms" },
                            { x: 20, y: -50, color: "#EC4899", size: 6, delay: "50ms" },
                            { x: -60, y: 5, color: "#F59E0B", size: 6, delay: "80ms" },
                            { x: 60, y: 5, color: "#10B981", size: 7, delay: "40ms" },
                            { x: 0, y: 40, color: "#9A7B1A", size: 6, delay: "90ms" },
                          ].map((p, i) => (
                            <span
                              key={i}
                              style={{
                                position: "absolute",
                                width: `${p.size}px`,
                                height: `${p.size}px`,
                                borderRadius: i % 2 === 0 ? "50%" : "2px",
                                backgroundColor: p.color,
                                animation: `profileConfetti 0.85s cubic-bezier(0.25, 1, 0.5, 1) ${p.delay} forwards`,
                                ["--dx" as string]: `${p.x}px`,
                                ["--dy" as string]: `${p.y}px`,
                              } as React.CSSProperties}
                            />
                          ))}
                        </div>
                      )}

                      <button
                        type="submit"
                        disabled={isSaving}
                        className="profile-save-btn"
                        style={{
                          backgroundColor: justSaved ? "#10B981" : "#9A7B1A",
                          color: "#FFFFFF",
                          padding: "10px 22px",
                          borderRadius: "8px",
                          border: "none",
                          fontSize: "14px",
                          fontWeight: 600,
                          cursor: isSaving ? "not-allowed" : "pointer",
                          opacity: isSaving ? 0.7 : 1,
                          boxShadow: justSaved
                            ? "0 4px 16px rgba(16, 185, 129, 0.35)"
                            : "0 4px 14px rgba(154, 123, 26, 0.25)",
                          transition: "all 0.25s ease",
                          animation: justSaved ? "profileButtonSuccess 0.4s cubic-bezier(0.16, 1, 0.3, 1)" : "none",
                        }}
                      >
                        {isSaving ? (
                          <>
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ animation: "spin 0.8s linear infinite" }}>
                              <circle cx="12" cy="12" r="10" stroke="currentColor" strokeOpacity="0.25" />
                              <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" />
                            </svg>
                            <span>Saving...</span>
                          </>
                        ) : justSaved ? (
                          <>
                            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" style={{ animation: "profileCheckBounce 0.45s cubic-bezier(0.16, 1, 0.3, 1) forwards" }}>
                              <polyline points="20 6 9 17 4 12" />
                            </svg>
                            <span>Saved!</span>
                          </>
                        ) : (
                          "Save Changes"
                        )}
                      </button>
                    </div>
                  </form>
                </div>

                {/* Security */}
                <div className="profile-side-card profile-settings-row">
                  <div className="profile-side-head">
                    <span className="profile-side-icon">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="4" y="10.5" width="16" height="10.5" rx="2" /><path d="M8 10.5V7a4 4 0 0 1 8 0v3.5" /></svg>
                    </span>
                    <div>
                      <h3>Password &amp; security</h3>
                      <p>Change your password and how you sign in to SieLabs.</p>
                    </div>
                  </div>
                  <Link href="/forgot-password" className="profile-secondary-btn">
                    Reset password
                  </Link>
                </div>
              </div>
            )}

            {/* ── TAB 2: MY ENROLLED PROGRAMS & PROGRESS ── */}
            {activeTab === "programs" && (
              <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
                {!loadingProgress && continueProg && continueModule && (
                  <a href={`#program-${continueProg.programId}`} className="profile-continue">
                    <div className="profile-continue-main">
                      <span className="profile-continue-eyebrow">Continue learning</span>
                      <span className="profile-continue-title">
                        <span className="pm-icon is-current" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" /><path d="M12 6.5a5.5 5.5 0 0 1 0 11z" /></svg></span>
                        {continueModule.title}
                      </span>
                      <span className="profile-continue-sub">
                        Module {String(continueModuleIdx + 1).padStart(2, "0")} of {continueProg.totalModules} &middot; {continueProg.programName}
                      </span>
                    </div>
                    <div className="profile-continue-progress">
                      <span className="profile-continue-pct">{continueProg.percentage}%</span>
                      <span className="profile-continue-bar"><span style={{ width: `${continueProg.percentage}%` }} /></span>
                    </div>
                  </a>
                )}

                {loadingProgress ? (
                  <div style={{ backgroundColor: "#FFFFFF", borderRadius: "20px", padding: "48px 32px", textAlign: "center", border: "1px solid rgba(0, 0, 0, 0.08)" }}>
                    <div style={{ width: "36px", height: "36px", border: "3px solid rgba(154, 123, 26, 0.2)", borderTopColor: "#9A7B1A", borderRadius: "50%", animation: "spin 0.8s linear infinite", margin: "0 auto 16px" }} />
                    <p style={{ margin: 0, fontSize: "14px", color: "rgba(26, 26, 26, 0.6)" }}>Loading your program progress and syllabus modules...</p>
                  </div>
                ) : enrolledProgramsProgress.length === 0 ? (
                  <div style={{ backgroundColor: "#FFFFFF", borderRadius: "20px", padding: "48px 32px", textAlign: "center", border: "1px solid rgba(0, 0, 0, 0.08)", boxShadow: "0 4px 16px rgba(0, 0, 0, 0.02)" }}>
                    <div style={{ width: "56px", height: "56px", borderRadius: "50%", backgroundColor: "rgba(154, 123, 26, 0.1)", color: "#9A7B1A", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
                      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
                        <path d="M6 12v5c3 3 9 3 12 0v-5" />
                      </svg>
                    </div>
                    <h3 style={{ fontSize: "18px", fontWeight: 700, margin: "0 0 8px" }}>No Enrolled Programs Yet</h3>
                    <p style={{ fontSize: "14px", color: "rgba(26, 26, 26, 0.6)", margin: "0 auto 24px", maxWidth: "420px", lineHeight: 1.5 }}>
                      You have not been enrolled into any cohort yet. Please contact the administrator or browse our available engineering programs.
                    </p>
                    <div style={{ display: "flex", gap: "12px", justifyContent: "center", flexWrap: "wrap" }}>
                      <a
                        href="/programs/index.html"
                        style={{ backgroundColor: "#9A7B1A", color: "#FFFFFF", padding: "10px 22px", borderRadius: "10px", fontSize: "13px", fontWeight: 600, textDecoration: "none" }}
                      >
                        Explore Programs →
                      </a>
                      <button
                        type="button"
                        onClick={() => fetchProgramProgress()}
                        style={{ backgroundColor: "rgba(154, 123, 26, 0.1)", color: "#9A7B1A", border: "1px solid rgba(154, 123, 26, 0.3)", padding: "10px 22px", borderRadius: "10px", fontSize: "13px", fontWeight: 600, cursor: "pointer" }}
                      >
                        Refresh Progress
                      </button>
                      {userRole === "admin" && (
                        <Link
                          href="/admin"
                          style={{ backgroundColor: "rgba(154, 123, 26, 0.1)", color: "#9A7B1A", border: "1px solid rgba(154, 123, 26, 0.3)", padding: "10px 22px", borderRadius: "10px", fontSize: "13px", fontWeight: 600, textDecoration: "none" }}
                        >
                          Enroll in Admin Panel
                        </Link>
                      )}
                    </div>
                  </div>
                ) : (
                  enrolledProgramsProgress.map((prog) => {
                    const isComplete = prog.percentage === 100;
                    const modules: { id: string; title: string; isCompleted: boolean; subtopics?: string[] }[] = prog.modules || [];
                    const currentIdx = modules.findIndex((m) => !m.isCompleted);
                    const hasAnySubtopics = modules.some((m) => (m.subtopics || []).length > 0);
                    const allExpanded = modules.length > 0 && modules.every((m) => Boolean(expandedModules[`${prog.programId}_${m.id}`]));
                    const statusLabel = (prog.badge || "Active Cohort").replace(/\s*•.*$/, "").trim() || "Active Cohort";
                    const cert: { credentialId: string; programName: string; issuedAt: string } | null = prog.certificate || null;
                    const certHref = cert ? `/certificate?id=${cert.credentialId}` : `/certificate?course=${encodeURIComponent(prog.programName)}`;

                    return (
                      <div key={prog.programId} id={`program-${prog.programId}`} className={`profile-program-card${isComplete ? " is-complete" : ""}`}>
                        {/* Header: title + progress ring */}
                        <div className="pp-head">
                          <div className="pp-head-main">
                            <span className={`pp-status${isComplete ? " is-complete" : ""}`}>
                              <span className="pp-status-dot" aria-hidden="true" />
                              {isComplete ? "Completed" : statusLabel}
                            </span>
                            <h3 className="pp-title">{prog.programName}</h3>
                            <div className="pp-meta">
                              <span>
                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="4.5" width="18" height="16" rx="2" /><path d="M16 2.5v4M8 2.5v4M3 10h18" /></svg>
                                {prog.schedule}
                              </span>
                              <span>
                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
                                {prog.duration}
                              </span>
                            </div>
                          </div>

                          <div className="pp-progress" aria-label={`${prog.percentage}% complete`}>
                            <div className="pp-ring">
                              <svg width="60" height="60" viewBox="0 0 60 60" aria-hidden="true">
                                <circle cx="30" cy="30" r="25" fill="none" stroke="#EEEAE1" strokeWidth="5" />
                                <circle
                                  cx="30"
                                  cy="30"
                                  r="25"
                                  fill="none"
                                  stroke={isComplete ? "#2F8F4E" : "#9A7B1A"}
                                  strokeWidth="5"
                                  strokeLinecap="round"
                                  strokeDasharray={157.08}
                                  strokeDashoffset={157.08 * (1 - (prog.percentage || 0) / 100)}
                                  transform="rotate(-90 30 30)"
                                  style={{ transition: "stroke-dashoffset 0.6s ease" }}
                                />
                              </svg>
                              <span>{prog.percentage}%</span>
                            </div>
                            <div className="pp-progress-text">
                              <b>{prog.completedCount} of {prog.totalModules} modules</b>
                              <small>{isComplete ? "All modules complete" : `${prog.totalModules - prog.completedCount} remaining`}</small>
                            </div>
                          </div>
                        </div>

                        {/* Certificate row */}
                        {cert ? (
                          <div className="pp-cert is-ready">
                            <span className="pp-cert-icon" aria-hidden="true">
                              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="9" r="6" /><path d="m8.5 14-1.5 8 5-3 5 3-1.5-8" /></svg>
                            </span>
                            <div className="pp-cert-text">
                              <b>Certificate earned</b>
                              <small>Issued {formatIssueMonth(cert.issuedAt)}</small>
                              <span className="pp-cert-id">
                                <span>Credential ID <code>{cert.credentialId}</code></span>
                                <button
                                  type="button"
                                  className="pp-copy-btn"
                                  onClick={() => copyCredentialId(cert.credentialId)}
                                  aria-label={copiedCredential === cert.credentialId ? "Credential ID copied" : "Copy Credential ID"}
                                  title="Copy Credential ID"
                                >
                                  {copiedCredential === cert.credentialId ? (
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
                                  ) : (
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2" /><path d="M5 15V5a2 2 0 0 1 2-2h10" /></svg>
                                  )}
                                </button>
                              </span>
                            </div>
                            <div className="pp-cert-actions">
                              <Link href={certHref} className="profile-secondary-btn is-small">Show credential</Link>
                              <a href={linkedInAddUrl(cert)} target="_blank" rel="noreferrer" className="profile-secondary-btn is-small is-accent">
                                Add to LinkedIn
                              </a>
                            </div>
                          </div>
                        ) : (
                          <div className="pp-cert">
                            <span className="pp-cert-icon" aria-hidden="true">
                              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="9" r="6" /><path d="m8.5 14-1.5 8 5-3 5 3-1.5-8" /></svg>
                            </span>
                            <div className="pp-cert-text">
                              <b>Certificate</b>
                              <small>{isComplete ? "Being issued. Refresh in a moment." : "Issued automatically when you complete all modules."}</small>
                            </div>
                            <Link href={certHref} className="profile-text-link">
                              Preview
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                            </Link>
                          </div>
                        )}

                        {/* Curriculum timeline */}
                        <div>
                          <div className="pp-curr-head">
                            <div>
                              <h4>Curriculum</h4>
                              <div className="pp-legend">
                                <span><span className="pm-icon is-done" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" /><path d="m7.5 12.5 3 3 6-6.5" /></svg></span>Completed</span>
                                <span><span className="pm-icon is-current" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" /><path d="M12 6.5a5.5 5.5 0 0 1 0 11z" /></svg></span>In progress</span>
                                <span><span className="pm-icon is-upcoming" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" /></svg></span>Upcoming</span>
                              </div>
                            </div>
                            {hasAnySubtopics && (
                              <button
                                type="button"
                                className="profile-secondary-btn is-small"
                                onClick={() => toggleAllModulesForProgram(modules, prog.programId)}
                              >
                                {allExpanded ? "Collapse all" : "Expand all"}
                              </button>
                            )}
                          </div>

                          <ol className="pm-list">
                            {modules.map((m, mIdx) => {
                              const moduleKey = `${prog.programId}_${m.id}`;
                              const hasSubtopics = Boolean(m.subtopics && m.subtopics.length > 0);
                              const isExpanded = Boolean(expandedModules[moduleKey]);
                              const status = m.isCompleted ? "done" : mIdx === currentIdx ? "current" : "upcoming";
                              const statusText = status === "done" ? "Completed" : status === "current" ? "In progress" : "Upcoming";
                              const rawDigits = String(m.id).replace(/[^0-9]/g, "");
                              const moduleNumber = rawDigits ? rawDigits.padStart(2, "0") : String(mIdx + 1).padStart(2, "0");

                              const rowInner = (
                                <>
                                  <span className={`pm-icon is-${status}`} title={statusText}>
                                    {status === "done" && (
                                      <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" /><path d="m7.5 12.5 3 3 6-6.5" /></svg>
                                    )}
                                    {status === "current" && (
                                      <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" /><path d="M12 6.5a5.5 5.5 0 0 1 0 11z" /></svg>
                                    )}
                                    {status === "upcoming" && (
                                      <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" /></svg>
                                    )}
                                    <span className="sr-only">{statusText}: </span>
                                  </span>
                                  <span className="pm-num">Module {moduleNumber}</span>
                                  <span className="pm-title">{m.title}</span>
                                  {status === "current" && <span className="pm-now">Now</span>}
                                  {hasSubtopics && (
                                    <svg className="pm-chev" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
                                  )}
                                </>
                              );

                              return (
                                <li key={m.id} className={`pm-row is-${status}${isExpanded ? " is-open" : ""}`}>
                                  {hasSubtopics ? (
                                    <button
                                      type="button"
                                      className="pm-head"
                                      aria-expanded={isExpanded}
                                      onClick={() => toggleModuleSubtopics(moduleKey)}
                                    >
                                      {rowInner}
                                    </button>
                                  ) : (
                                    <div className="pm-head">{rowInner}</div>
                                  )}

                                  {hasSubtopics && isExpanded && (
                                    <ul className="pm-subs">
                                      {m.subtopics!.map((sub: string, sIdx: number) => (
                                        <li key={sIdx}>{sub}</li>
                                      ))}
                                    </ul>
                                  )}
                                </li>
                              );
                            })}
                          </ol>
                        </div>
                      </div>
                    );
                  })

                )}
              </div>
            )}
              </section>
            </div>

          </>
        )}
      </main>

      {/* ── DICEBEAR AVATAR CUSTOMIZER MODAL ── */}
      {isAvatarModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="avatar-modal-title"
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 99999,
            backgroundColor: "rgba(15, 23, 42, 0.55)",
            backdropFilter: "blur(4px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "16px",
            boxSizing: "border-box",
            animation: "fadeIn 0.2s ease-out",
          }}
          onClick={() => setIsAvatarModalOpen(false)}
        >
          <div
            style={{
              backgroundColor: "#FFFFFF",
              borderRadius: "20px",
              width: "100%",
              maxWidth: "520px",
              maxHeight: "90vh",
              overflowY: "auto",
              boxShadow: "0 20px 50px rgba(0, 0, 0, 0.2), 0 0 0 1px rgba(0, 0, 0, 0.08)",
              boxSizing: "border-box",
              padding: "24px",
              position: "relative",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: "20px", gap: "12px" }}>
              <div>
                <h2 id="avatar-modal-title" style={{ margin: 0, fontSize: "19px", fontWeight: 700, color: "#1A1A1A" }}>
                  Customize Illustration
                </h2>
                <p style={{ margin: "4px 0 0", fontSize: "13px", color: "rgba(26, 26, 26, 0.6)" }}>
                  Choose an art style and roll the dice to generate a unique look.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsAvatarModalOpen(false)}
                aria-label="Close modal"
                style={{
                  background: "transparent",
                  border: "none",
                  cursor: "pointer",
                  color: "rgba(26, 26, 26, 0.5)",
                  padding: "4px",
                  borderRadius: "8px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            {/* Live Preview & Randomizer Card */}
            <div
              style={{
                backgroundColor: "#FBFBF9",
                borderRadius: "16px",
                border: "1px solid rgba(154, 123, 26, 0.2)",
                padding: "20px",
                display: "flex",
                alignItems: "center",
                gap: "20px",
                marginBottom: "22px",
                flexWrap: "wrap",
              }}
            >
              {/* Preview Avatar Image (Rectangular 16px radius) */}
              <div
                style={{
                  width: "84px",
                  height: "84px",
                  borderRadius: "16px",
                  border: "2.5px solid #9A7B1A",
                  backgroundColor: "rgba(154, 123, 26, 0.08)",
                  overflow: "hidden",
                  boxShadow: "0 8px 24px rgba(154, 123, 26, 0.2)",
                  flexShrink: 0,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <img
                  src={tempAvatarUrl}
                  alt="Preview"
                  style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                />
              </div>

              {/* Controls next to preview */}
              <div style={{ flex: 1, minWidth: "180px", display: "flex", flexDirection: "column", gap: "10px" }}>
                <button
                  type="button"
                  onClick={handleRandomizeAvatar}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "8px",
                    backgroundColor: "#9A7B1A",
                    color: "#FFFFFF",
                    border: "none",
                    borderRadius: "10px",
                    padding: "9px 16px",
                    fontSize: "13px",
                    fontWeight: 600,
                    cursor: "pointer",
                    boxShadow: "0 3px 12px rgba(154, 123, 26, 0.25)",
                    transition: "transform 0.15s ease, background-color 0.15s ease",
                    fontFamily: "inherit",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = "#7A6015";
                    e.currentTarget.style.transform = "translateY(-1px)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = "#9A7B1A";
                    e.currentTarget.style.transform = "translateY(0)";
                  }}
                >
                  <span style={{ fontSize: "16px" }}>🎲</span>
                  <span>Roll Random Look</span>
                </button>

                {/* Seed Input */}
                <div>
                  <label
                    htmlFor="custom-avatar-seed"
                    style={{ display: "block", fontSize: "11px", fontWeight: 600, color: "rgba(26, 26, 26, 0.6)", marginBottom: "4px" }}
                  >
                    Custom seed or nickname:
                  </label>
                  <input
                    id="custom-avatar-seed"
                    type="text"
                    value={tempAvatarSeed}
                    onChange={(e) => setTempAvatarSeed(e.target.value)}
                    placeholder="e.g. SieLabs, Alex, Ninja..."
                    style={{
                      width: "100%",
                      padding: "7px 10px",
                      borderRadius: "8px",
                      border: "1px solid rgba(0, 0, 0, 0.15)",
                      fontSize: "12.5px",
                      backgroundColor: "#FFFFFF",
                      color: "#1A1A1A",
                      outline: "none",
                      boxSizing: "border-box",
                      fontFamily: "inherit",
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Illustration Styles Selector */}
            <div style={{ marginBottom: "22px" }}>
              <label style={{ display: "block", fontSize: "13px", fontWeight: 700, color: "#1A1A1A", marginBottom: "10px" }}>
                Select Art Style
              </label>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))",
                  gap: "10px",
                }}
              >
                {DICEBEAR_STYLES.map((styleOpt) => {
                  const isSelected = tempAvatarStyle === styleOpt.id;
                  const previewThumbUrl = getUserAvatarUrl(tempAvatarSeed || userName || "SieLabs", styleOpt.id);

                  return (
                    <button
                      key={styleOpt.id}
                      type="button"
                      onClick={() => setTempAvatarStyle(styleOpt.id)}
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        textAlign: "center",
                        padding: "12px 10px",
                        borderRadius: "14px",
                        border: isSelected ? "2px solid #9A7B1A" : "1.5px solid rgba(0, 0, 0, 0.08)",
                        backgroundColor: isSelected ? "rgba(154, 123, 26, 0.08)" : "#FFFFFF",
                        cursor: "pointer",
                        transition: "all 0.15s ease",
                        position: "relative",
                        fontFamily: "inherit",
                      }}
                    >
                      {/* Mini Thumbnail */}
                      <div
                        style={{
                          width: "50px",
                          height: "50px",
                          borderRadius: "12px",
                          backgroundColor: isSelected ? "#FFFFFF" : "rgba(0, 0, 0, 0.03)",
                          border: isSelected ? "1.5px solid rgba(154, 123, 26, 0.3)" : "1px solid rgba(0, 0, 0, 0.06)",
                          overflow: "hidden",
                          marginBottom: "8px",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <img
                          src={previewThumbUrl}
                          alt={styleOpt.label}
                          style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                        />
                      </div>

                      {/* Label & Description */}
                      <span style={{ fontSize: "12px", fontWeight: 700, color: isSelected ? "#9A7B1A" : "#1A1A1A" }}>
                        {styleOpt.label}
                      </span>
                      <span style={{ fontSize: "10px", color: "rgba(26, 26, 26, 0.55)", marginTop: "2px", lineHeight: 1.3 }}>
                        {styleOpt.description}
                      </span>

                      {/* Active indicator badge */}
                      {isSelected && (
                        <div
                          style={{
                            position: "absolute",
                            top: "6px",
                            right: "6px",
                            width: "16px",
                            height: "16px",
                            borderRadius: "50%",
                            backgroundColor: "#9A7B1A",
                            color: "#FFFFFF",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: "10px",
                            fontWeight: 700,
                          }}
                        >
                          ✓
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Modal Actions */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: "10px", paddingTop: "8px" }}>
              <button
                type="button"
                onClick={() => setIsAvatarModalOpen(false)}
                style={{
                  backgroundColor: "transparent",
                  color: "#1A1A1A",
                  border: "1px solid rgba(0, 0, 0, 0.12)",
                  padding: "9px 18px",
                  borderRadius: "10px",
                  fontSize: "13px",
                  fontWeight: 600,
                  cursor: "pointer",
                  fontFamily: "inherit",
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveAvatar}
                style={{
                  backgroundColor: "#9A7B1A",
                  color: "#FFFFFF",
                  border: "none",
                  padding: "9px 22px",
                  borderRadius: "10px",
                  fontSize: "13px",
                  fontWeight: 600,
                  cursor: "pointer",
                  boxShadow: "0 3px 12px rgba(154, 123, 26, 0.25)",
                  fontFamily: "inherit",
                }}
              >
                Save Illustration
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

