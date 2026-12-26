import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
const shared = globalThis as unknown as { connectDb?: PrismaClient };
export const db = shared.connectDb ?? new PrismaClient({
  adapter:new PrismaPg({connectionString:process.env.DATABASE_URL,max:8,connectionTimeoutMillis:5000}),
});
if (process.env.NODE_ENV !== 'production') shared.connectDb = db;

