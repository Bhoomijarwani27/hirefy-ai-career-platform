import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "@/lib/auth";
import { getDashboardPath, type UserRole } from "@/lib/auth-utils";

export type AuthUser = {
  id: string;
  email: string;
  name?: string | null;
  image?: string | null;
  role?: UserRole;
};

export async function getServerSession() {
  return auth.api.getSession({
    headers: await headers(),
  });
}

export async function requireAuthUser() {
  const session = await getServerSession();

  if (!session?.user) {
    redirect("/auth/login?error=session_expired");
  }

  return session.user as AuthUser;
}

export async function requireRole(allowed: UserRole | UserRole[]) {
  const user = await requireAuthUser();
  const allowedRoles = Array.isArray(allowed) ? allowed : [allowed];

  if (!user.role || !allowedRoles.includes(user.role)) {
    redirect(getDashboardPath(user.role));
  }

  return user;
}
