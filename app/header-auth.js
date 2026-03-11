"use client";

import Link from "next/link";
import { useAuth } from "@/lib/auth-context";

export function HeaderAuth() {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (user) {
    return (
      <Link href="/dashboard" className="header-cta docs-cta">
        Open dashboard
      </Link>
    );
  }
  return (
    <Link href="/login?returnUrl=%2Fdashboard" className="header-cta docs-cta">
      Login
    </Link>
  );
}
