import type { Metadata } from "next";
import { AdminPortalClient } from "@/components/admin/AdminPortalClient";

export const metadata: Metadata = {
  title: "Host Dashboard",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminPortalPage() {
  return <AdminPortalClient />;
}
