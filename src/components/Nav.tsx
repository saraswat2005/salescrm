import React, { Suspense } from "react";
import { getCurrentUser } from "@/lib/session";
import { getOverdueAlertCount } from "@/services/alerts";
import { AppShell } from "@/components/AppShell";

export async function Nav({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  const alertCount = user ? await getOverdueAlertCount(user) : 0;

  return (
    <Suspense fallback={<>{children}</>}>
      <AppShell user={user} alertCount={alertCount}>
        {children}
      </AppShell>
    </Suspense>
  );
}
