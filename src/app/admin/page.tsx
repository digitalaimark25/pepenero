import type { Metadata } from "next";
import { AdminPortalClient } from "@/components/admin/AdminPortalClient";

export const metadata: Metadata = {
  title: "Host Dashboard | Pepenero Ristorante Italiano",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminPortalPage() {
  return <AdminPortalClient />;
}
