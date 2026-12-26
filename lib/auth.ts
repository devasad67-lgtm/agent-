import { cache } from 'react';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { randomBytes } from 'node:crypto';
import { db } from './db';
import { digest } from './security';
const cookieName = 'connect_session';
export const viewer = cache(async () => {
  const token = (await cookies()).get(cookieName)?.value;
  if (!token) return null;
  const session = await db.session.findUnique({ where: {tokenHash:digest(token)}, include:{user:true} });
  if (!session || session.expiresAt <= new Date() || !session.user.active) return null;
  const { id, name, email, role } = session.user;
  return { id, name, email, role };
});
export async function requireUser() {
  const user = await viewer();
  if (!user) redirect('/login');
  return user;
}
export async function requireAdmin() {
  const user = await requireUser();
  if (user.role !== 'ADMIN') redirect('/admin');
  return user;
}
export async function signIn(userId: string) {
  await signOut();
  const token = randomBytes(32).toString('base64url');
  const expiresAt = new Date(Date.now()+8*60*60*1000);
  await db.session.create({data:{tokenHash:digest(token), userId, expiresAt}});
  const secure = (process.env.SITE_URL || process.env.RENDER_EXTERNAL_URL || '').startsWith('https:');
  (await cookies()).set(cookieName, token, {httpOnly:true, secure, sameSite:'lax', path:'/', expires:expiresAt});
}
export async function signOut() {
  const jar = await cookies();
  const token = jar.get(cookieName)?.value;
  if (token) await db.session.deleteMany({where:{tokenHash:digest(token)}});
  jar.delete(cookieName);
}

