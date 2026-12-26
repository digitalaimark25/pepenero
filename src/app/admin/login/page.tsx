import type { Metadata } from "next";
import { AdminPortalClient } from "@/components/admin/AdminPortalClient";

export const metadata: Metadata = {
  title: "Staff Login",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminLoginPage() {
  return <AdminPortalClient redirectOnLogin />;
}
