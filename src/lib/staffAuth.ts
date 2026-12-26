import { signInWithEmailAndPassword, signOut } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { getFirebaseAuth, getFirebaseDb, isFirebaseConfigured } from "@/lib/firebase";
import type { BranchAccess, StaffProfile, StaffRole } from "@/types/staff";

/**
 * Fallback role mapping used if Firestore `staffUsers/{email}` does not yet
 * contain a record (e.g., immediate demo testing after creating Auth accounts).
 */
export const FALLBACK_STAFF_MAP: Record<
  string,
  Omit<StaffProfile, "email" | "fromFallback">
> = {
  "owner@pepenero.eg": {
    role: "owner",
    branchAccess: "all",
    displayName: "Restaurant Owner",
  },
  "korba@pepenero.eg": {
    role: "host",
    branchAccess: "korba",
    displayName: "Korba Host Desk",
  },
  "newcairo@pepenero.eg": {
    role: "host",
    branchAccess: "new_cairo",
    displayName: "New Cairo Host Desk",
  },
};

function isValidRole(value: unknown): value is StaffRole {
  return value === "owner" || value === "host";
}

function isValidBranchAccess(value: unknown): value is BranchAccess {
  return value === "all" || value === "korba" || value === "new_cairo";
}

export function getFallbackStaffProfile(email: string): StaffProfile | null {
  const normalized = email.trim().toLowerCase();
  const entry = FALLBACK_STAFF_MAP[normalized];
  if (!entry) return null;
  return {
    email: normalized,
    ...entry,
    fromFallback: true,
  };
}

/**
 * Resolves a staff user's role & branch access from Firestore `staffUsers/{email}`,
 * falling back cleanly to `FALLBACK_STAFF_MAP` so demo accounts work immediately.
 */
export async function resolveStaffProfile(
  email: string | null | undefined
): Promise<StaffProfile | null> {
  if (!email) return null;
  const normalized = email.trim().toLowerCase();
  const db = getFirebaseDb();

  if (db && isFirebaseConfigured) {
    try {
      const snap = await getDoc(doc(db, "staffUsers", normalized));
      if (snap.exists()) {
        const data = snap.data();
        const role = isValidRole(data.role) ? data.role : "host";
        const branchAccess = isValidBranchAccess(data.branchAccess)
          ? data.branchAccess
          : role === "owner"
          ? "all"
          : "korba";
        const displayName =
          typeof data.displayName === "string" && data.displayName.trim()
            ? data.displayName.trim()
            : normalized;
        return {
          email: normalized,
          role,
          branchAccess,
          displayName,
          fromFallback: false,
        };
      }
    } catch {
      // Fall through to demo mapping if rules restrict staffUsers reads or offline
    }
  }

  return getFallbackStaffProfile(normalized);
}

export async function signInStaff(
  email: string,
  password: string
): Promise<StaffProfile> {
  const auth = getFirebaseAuth();
  if (!auth || !isFirebaseConfigured) {
    throw new Error(
      "Firebase is not configured yet. Add NEXT_PUBLIC_FIREBASE_* values to .env.local to enable staff login."
    );
  }

  const normalized = email.trim().toLowerCase();
  const credential = await signInWithEmailAndPassword(auth, normalized, password);
  const profile = await resolveStaffProfile(credential.user.email);

  if (!profile) {
    await signOut(auth);
    throw new Error(
      `The account "${normalized}" is not authorized for the Pepenero Staff Portal.`
    );
  }

  return profile;
}

export async function signOutStaff(): Promise<void> {
  const auth = getFirebaseAuth();
  if (!auth) return;
  await signOut(auth);
}

export function mapAuthErrorMessage(error: unknown): string {
  if (typeof error === "object" && error !== null && "code" in error) {
    const code = String((error as { code?: unknown }).code);
    switch (code) {
      case "auth/invalid-credential":
      case "auth/wrong-password":
      case "auth/user-not-found":
        return "Invalid staff email or password.";
      case "auth/invalid-email":
        return "Please enter a valid email address.";
      case "auth/too-many-requests":
        return "Too many login attempts. Please wait a moment and try again.";
      case "auth/network-request-failed":
        return "Network error. Please check your connection and try again.";
      default:
        break;
    }
  }
  if (error instanceof Error) {
    return error.message;
  }
  return "Unable to sign in right now. Please try again.";
}
