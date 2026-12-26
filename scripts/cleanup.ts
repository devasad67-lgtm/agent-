import 'dotenv/config';
import { db } from '../lib/db';
const now=new Date();
async function cleanup(){
  const [sessions,limits]=await db.$transaction([
    db.session.deleteMany({where:{expiresAt:{lt:now}}}),
    db.rateBucket.deleteMany({where:{expiresAt:{lt:now}}}),
  ]);
  console.log('Expired sessions removed',sessions.count,'Expired rate buckets removed',limits.count);
}
cleanup().catch(error=>{console.error(error);process.exitCode=1;}).finally(()=>db.$disconnect());
