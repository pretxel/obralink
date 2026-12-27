import "server-only";

import { createHash } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createSessionToken, verifySessionToken } from "@/lib/session-token";

const ADMIN_COOKIE = "obralink_admin";
const ADMIN_SCOPE = "admin";
const ADMIN_MAX_AGE = 60 * 60 * 8; // 8 hours
const SHARE_MAX_AGE = 60 * 60; // 1 hour

const shareScope = (shareToken: string) => `share:${shareToken}`;

// The share token comes from the URL, so hash it to get a valid cookie name.
const shareCookie = (shareToken: string) =>
    `obralink_share_${createHash("sha256").update(shareToken).digest("hex").slice(0, 32)}`;

/** Returns false when the session cannot be signed (SESSION_SECRET not configured). */
async function startSession(cookie: string, scope: string, maxAge: number): Promise<boolean> {
    const token = createSessionToken(scope, maxAge);
    if (!token) {
        console.error("SESSION_SECRET is missing or shorter than 32 characters");
        return false;
    }
    (await cookies()).set(cookie, token, {
        maxAge,
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
    });
    return true;
}

export const startAdminSession = () => startSession(ADMIN_COOKIE, ADMIN_SCOPE, ADMIN_MAX_AGE);

export async function endAdminSession(): Promise<void> {
    (await cookies()).delete(ADMIN_COOKIE);
}

export async function isAdmin(): Promise<boolean> {
    return verifySessionToken((await cookies()).get(ADMIN_COOKIE)?.value, ADMIN_SCOPE);
}

/**
 * Call at the top of every dashboard page and every mutating action.
 * redirect() works by throwing, so keep this call outside try/catch.
 */
export async function requireAdmin(): Promise<void> {
    if (!(await isAdmin())) redirect("/login");
}

export const startShareSession = (shareToken: string) =>
    startSession(shareCookie(shareToken), shareScope(shareToken), SHARE_MAX_AGE);

export async function hasShareAccess(shareToken: string): Promise<boolean> {
    return verifySessionToken(
        (await cookies()).get(shareCookie(shareToken))?.value,
        shareScope(shareToken),
    );
}
