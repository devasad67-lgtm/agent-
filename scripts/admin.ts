import 'dotenv/config';
import { createInterface } from 'node:readline';
import { Writable } from 'node:stream';
import { db } from '../lib/db';
import { hashPassword } from '../lib/security';
import { z } from 'zod';

async function main() {
  const email = z.email().parse(process.argv[2]?.toLowerCase());
  if (!process.stdin.isTTY && !process.env.INITIAL_ADMIN_PASSWORD) throw new Error('Use an interactive terminal or a one-time INITIAL_ADMIN_PASSWORD secret.');
  let password = process.env.INITIAL_ADMIN_PASSWORD;
  if (!password) {
    process.stderr.write('New admin password (minimum 14 characters, hidden): ');
    const masked = new Writable({write(_chunk,_encoding,done) { done(); }});
    const rl = createInterface({ input:process.stdin, output:masked, terminal:true });
    password = await new Promise<string>(resolve => rl.question('',resolve));
    rl.close();
    process.stderr.write('\n');
  }
  const name = process.argv[3]?.trim() || 'Site administrator';
  await db.user.create({ data: { email, name, password:hashPassword(z.string().min(14).max(128).parse(password)), role:'ADMIN', active:true } });
  console.log('Administrator created for '+email);
}
main().catch(error => { console.error(error.code === 'P2002' ? 'An account already uses this email.' : error.message); process.exitCode=1; }).finally(() => db.$disconnect());

