import { redirect } from "next/navigation";

import { db } from "@/lib/db";

export const metadata = {
  title: "Dashboard",
  description: "Your workspaces",
};

export default async function DashboardPage() {
  // For simplified dashboard - just redirect to first available workspace or create one
  const workspace = await db.query.workspaces.findFirst();

  if (!workspace) {
    redirect(`/dashboard/new-workspace`);
  }

  redirect(`/dashboard/${workspace.id}`);
}
