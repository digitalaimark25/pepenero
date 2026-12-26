"use client";

import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { AdminLoginGate } from "@/components/admin/AdminLoginGate";
import { getFirebaseAuth, isFirebaseConfigured } from "@/lib/firebase";
import { resolveStaffProfile, signOutStaff } from "@/lib/staffAuth";
import type { StaffProfile } from "@/types/staff";

interface AdminPortalClientProps {
  /** When true, redirects to /admin after successful authentication */
  redirectOnLogin?: boolean;
}

export function AdminPortalClient({
  redirectOnLogin = false,
}: AdminPortalClientProps) {
  const router = useRouter();
  const [authState, setAuthState] = useState<{
    checked: boolean;
    profile: StaffProfile | null;
  }>({
    checked: !isFirebaseConfigured,
    profile: null,
  });

  useEffect(() => {
    const auth = getFirebaseAuth();
    if (!auth || !isFirebaseConfigured) return;

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user?.email) {
        setAuthState({ checked: true, profile: null });
        return;
      }

      const resolved = await resolveStaffProfile(user.email);
      if (!resolved) {
        await signOutStaff();
        setAuthState({ checked: true, profile: null });
        return;
      }

      setAuthState({ checked: true, profile: resolved });
      if (redirectOnLogin) {
        router.replace("/admin");
      }
    });

    return unsubscribe;
  }, [redirectOnLogin, router]);

  if (!authState.checked) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-espresso text-parchment">
        <Loader2 className="h-6 w-6 animate-spin text-gold" />
        <p className="mt-3 text-xs uppercase tracking-[0.24em] text-muted">
          Checking staff session...
        </p>
      </main>
    );
  }

  if (!authState.profile || redirectOnLogin) {
    return (
      <AdminLoginGate
        onSuccess={(profile) => {
          setAuthState({ checked: true, profile });
          if (redirectOnLogin) {
            router.replace("/admin");
          }
        }}
      />
    );
  }

  return (
    <AdminDashboard
      profile={authState.profile}
      onSignedOut={() => setAuthState({ checked: true, profile: null })}
    />
  );
}
