"use client";

import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { LogOut } from "lucide-react";

export function SignOutLink({ className = "" }) {
  const router = useRouter();
  const { signOut } = useAuth();

  const handleSignOut = async () => {
    await signOut();
    router.push("/");
    router.refresh();
  };

  return (
    <button
      type="button"
      onClick={handleSignOut}
      className={className || "inline-flex items-center gap-2 text-white/60 hover:text-white transition-colors"}
    >
      <LogOut className="w-4 h-4" />
      Sign out
    </button>
  );
}
