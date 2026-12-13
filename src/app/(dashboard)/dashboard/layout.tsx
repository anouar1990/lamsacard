import React from "react";
import { requireBusinessContext } from "@/lib/supabase/helpers";
import { DashboardShell } from "@/components/dashboard/DashboardShell";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const ctx = await requireBusinessContext();

  return (
    <DashboardShell
      businessName={ctx.business.name}
      businessSlug={ctx.business.slug}
      userEmail={ctx.userEmail}
      role={ctx.role}
    >
      {children}
    </DashboardShell>
  );
}
