import { SignJWT, jwtVerify } from "jose";

// Edge-safe session token helpers. This module must stay free of Node-only
// and next/headers imports so that proxy.ts can use it directly.

export const SESSION_COOKIE = "tigard_session";
export const USER_COOKIE = "tigard_user";

const secret = new TextEncoder().encode(
  process.env.AUTH_SECRET ?? "tigard-dev-secret"
);

export interface AdminSession {
  id: string;
  email: string;
  name: string;
  department: string;
}

export interface UserSession {
  id: string;
  email: string;
  name: string;
}

async function signToken(
  subject: string,
  claims: Record<string, string>
): Promise<string> {
  return new SignJWT(claims)
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(subject)
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secret);
}

export async function createSessionToken(admin: AdminSession): Promise<string> {
  return signToken(admin.id, {
    kind: "admin",
    email: admin.email,
    name: admin.name,
    department: admin.department,
  });
}

export async function createUserSessionToken(
  user: UserSession
): Promise<string> {
  return signToken(user.id, {
    kind: "user",
    email: user.email,
    name: user.name,
  });
}

export async function verifySessionToken(
  token: string | null | undefined
): Promise<AdminSession | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret);
    if (payload.kind !== "admin") return null;
    if (
      typeof payload.sub !== "string" ||
      typeof payload.email !== "string" ||
      typeof payload.name !== "string"
    ) {
      return null;
    }
    return {
      id: payload.sub,
      email: payload.email,
      name: payload.name,
      department:
        typeof payload.department === "string" ? payload.department : "MANAGEMENT",
    };
  } catch {
    return null;
  }
}

export async function verifyUserSessionToken(
  token: string | null | undefined
): Promise<UserSession | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret);
    if (payload.kind !== "user") return null;
    if (
      typeof payload.sub !== "string" ||
      typeof payload.email !== "string" ||
      typeof payload.name !== "string"
    ) {
      return null;
    }
    return { id: payload.sub, email: payload.email, name: payload.name };
  } catch {
    return null;
  }
}
