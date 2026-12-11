import { cookies } from "next/headers";
import { timingSafeEqual as nodeTimingSafeEqual } from "node:crypto";
import {
  SESSION_COOKIE,
  USER_COOKIE,
  createSessionToken,
  createUserSessionToken,
  verifySessionToken,
  verifyUserSessionToken,
  type AdminSession,
  type UserSession,
} from "@/lib/session";

export {
  SESSION_COOKIE,
  USER_COOKIE,
  createSessionToken,
  createUserSessionToken,
  verifySessionToken,
  verifyUserSessionToken,
};
export type { AdminSession, UserSession };

export async function getSessionAdmin(): Promise<AdminSession | null> {
  const store = await cookies();
  return verifySessionToken(store.get(SESSION_COOKIE)?.value);
}

export async function getSessionUser(): Promise<UserSession | null> {
  const store = await cookies();
  return verifyUserSessionToken(store.get(USER_COOKIE)?.value);
}

export function timingSafeCompare(a: string, b: string): boolean {
  const bufferA = Buffer.from(a, "utf8");
  const bufferB = Buffer.from(b, "utf8");
  if (bufferA.length === 0 || bufferA.length !== bufferB.length) return false;
  return nodeTimingSafeEqual(bufferA, bufferB);
}
