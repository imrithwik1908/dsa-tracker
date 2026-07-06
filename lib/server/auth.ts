import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/server/mongodb";

const sessionCookie = "dsa_journey_session";
const secret = new TextEncoder().encode(process.env.AUTH_SECRET ?? "dev-secret");

export type SessionUser = {
  id: string;
  username: string;
};

export async function createSession(user: SessionUser) {
  const token = await new SignJWT(user)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("14d")
    .sign(secret);

  cookies().set(sessionCookie, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 14
  });
}

export function clearSession() {
  cookies().delete(sessionCookie);
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const token = cookies().get(sessionCookie)?.value;
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, secret);
    if (typeof payload.id !== "string" || typeof payload.username !== "string") {
      return null;
    }
    return { id: payload.id, username: payload.username };
  } catch {
    return null;
  }
}

export async function requireSessionUser() {
  const user = await getSessionUser();
  if (!user) {
    throw new Response("Unauthorized", { status: 401 });
  }
  return user;
}

export async function getUserById(id: string) {
  const db = await getDb();
  if (!ObjectId.isValid(id)) return null;
  return db.collection("users").findOne({ _id: new ObjectId(id) });
}
