import { createHash, createHmac, timingSafeEqual } from "node:crypto";

// Signed session tokens: "<base64url payload>.<base64url HMAC-SHA256>".
// `scope` ties a token to one purpose ("admin" or "share:<shareToken>"), so a
// token issued for one can never be used for another.

const MIN_SECRET_LENGTH = 32;

function getSecret(): string | null {
    const secret = process.env.SESSION_SECRET;
    return secret && secret.length >= MIN_SECRET_LENGTH ? secret : null;
}

function sign(payload: string, secret: string): Buffer {
    return createHmac("sha256", secret).update(payload).digest();
}

/** Returns null when SESSION_SECRET is missing or too short. */
export function createSessionToken(scope: string, maxAgeSeconds: number): string | null {
    const secret = getSecret();
    if (!secret) return null;

    const exp = Math.floor(Date.now() / 1000) + maxAgeSeconds;
    const payload = Buffer.from(JSON.stringify({ scope, exp })).toString("base64url");
    return `${payload}.${sign(payload, secret).toString("base64url")}`;
}

export function verifySessionToken(token: string | undefined, scope: string): boolean {
    const secret = getSecret();
    if (!secret || !token) return false;

    const [payload, signature, ...rest] = token.split(".");
    if (!payload || !signature || rest.length > 0) return false;

    const expected = sign(payload, secret);
    const received = Buffer.from(signature, "base64url");
    if (received.length !== expected.length || !timingSafeEqual(received, expected)) return false;

    try {
        const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
        return data.scope === scope && typeof data.exp === "number" && data.exp > Date.now() / 1000;
    } catch {
        return false;
    }
}

/** Constant-time comparison. Always false when the expected password is not configured. */
export function passwordMatches(received: unknown, expected: string | undefined): boolean {
    if (!expected || typeof received !== "string") return false;
    const digest = (value: string) => createHash("sha256").update(value).digest();
    return timingSafeEqual(digest(received), digest(expected));
}
