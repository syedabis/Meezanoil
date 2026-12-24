import { cookies } from "next/headers";

import { SESSION_COOKIE_NAME, type UserSession, verifySessionToken } from "./session";

export async function getAuthenticatedUser(request: Request): Promise<UserSession | null> {
  const authHeader = request.headers.get("authorization");
  if (authHeader?.startsWith("Bearer ")) {
    const bearerToken = authHeader.slice(7).trim();
    if (bearerToken) {
      const user = await verifySessionToken(bearerToken);
      if (user) return user;
    }
  }

  const cookieStore = await cookies();
  const cookieToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (cookieToken) {
    return verifySessionToken(cookieToken);
  }

  return null;
}
