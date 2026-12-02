import { cookies } from "next/headers";
import { getSessionUser, SessionUser } from "@/services/auth";

export const SESSION_COOKIE_NAME = "crm_session";

export async function getCurrentUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  return getSessionUser(token);
}
