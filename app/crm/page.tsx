import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { CrmDashboard } from "@/components/crm-dashboard";
import { isAdminConfigured, isAdminSession } from "@/lib/auth";

export const metadata: Metadata = {
  title: "CRM Dashboard",
  description: "Review qualified leads, scores, next actions and appointments.",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function CrmPage() {
  if (isAdminConfigured() && !(await isAdminSession())) redirect("/admin/login");
  return <section className="crm-section"><div className="container"><CrmDashboard /></div></section>;
}
