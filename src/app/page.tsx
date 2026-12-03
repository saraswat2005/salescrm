import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { getDashboardData } from "@/services/dashboard";
import { DashboardClient } from "@/components/DashboardClient";

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const data = await getDashboardData(user);
  return (
    <DashboardClient
      initialData={data}
      userName={user.name}
      userRole={user.role}
    />
  );
}
