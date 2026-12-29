import { createHash, createHmac, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { db } from './db';

export function digest(value: string) {
  return createHash('sha256').update(value).digest('hex');
}
export function hashPassword(password: string) {
  const salt = randomBytes(16).toString('hex');
  return salt + ':' + scryptSync(password, salt, 64, { N:32768, maxmem:64*1024*1024 }).toString('hex');
}
export function verifyPassword(password: string, hash: string) {
  const [salt, key] = hash.split(':');
  if (!salt || key?.length !== 128) return false;
  return timingSafeEqual(Buffer.from(hashPasswordWithSalt(password, salt), 'hex'), Buffer.from(key, 'hex'));
}
function hashPasswordWithSalt(password: string, salt: string) {
  return scryptSync(password, salt, 64, { N:32768, maxmem:64*1024*1024 }).toString('hex');
}
export function sameOrigin(headers: Headers) {
  const posted = headers.get('origin');
  const host = headers.get('host');
  if (!posted || !host || headers.get('sec-fetch-site') === 'cross-site') return false;
  const canonical = process.env.SITE_URL || process.env.URL || process.env.RENDER_EXTERNAL_URL;
  try {
    const source = new URL(posted);
    if (canonical) return source.origin === new URL(canonical).origin;
    return process.env.NODE_ENV !== 'production' && source.host === host;
  } catch { return false; }
}
export async function allow(headers: Headers, scope: string, limit: number, minutes: number) {
  const secret = process.env.RATE_LIMIT_SECRET;
  if (!secret || secret.length < 32) throw new Error('RATE_LIMIT_SECRET must have at least 32 characters');
  const forwarded = process.env.TRUST_PROXY === 'true'
    ? headers.get('x-forwarded-for')?.split(',').at(-1)?.trim()
    : null;
  const client = forwarded || 'local';
  const now = Date.now();
  const windowMs = minutes * 60000;
  const window = Math.floor(now / windowMs);
  const key = createHmac('sha256', secret).update(scope+'|'+client+'|'+window).digest('hex');
  const expires = new Date((window+1)*windowMs);
  const [result] = await db.$queryRaw<{count:number}[]>`
    INSERT INTO "RateBucket" ("key","count","expiresAt") VALUES (${key},1,${expires})
    ON CONFLICT ("key") DO UPDATE SET "count" = LEAST("RateBucket"."count" + 1, ${limit+1})
    RETURNING "count"`;
  return result.count <= limit;
}
export function validPhone(value: string) {
  return /^\+1[2-9]\d{2}[2-9]\d{6}$/.test(value) && !/^\+1\d{3}55501\d{2}$/.test(value);
}
export function normalizePhone(value: string) {
  const digits = value.replace(/\D/g,'');
  return digits.length===10 ? '+1'+digits : '+'+digits;
}

