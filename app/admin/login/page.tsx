import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/login-form";
import { isAdminSession } from "@/lib/auth";

export const metadata: Metadata = { title: "CRM Login", robots: { index: false, follow: false } };

export default async function LoginPage() {
  if (await isAdminSession()) redirect("/crm");
  return <section className="login-section"><div className="container"><LoginForm /></div></section>;
}
