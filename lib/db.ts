import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
const shared = globalThis as unknown as { connectDb?: PrismaClient };
const connectionString = process.env.DATABASE_URL;
const usesPrismaPool = connectionString && new URL(connectionString).hostname === 'pooled.db.prisma.io';
export const db = shared.connectDb ?? new PrismaClient({
  adapter:new PrismaPg({
    connectionString,
    max:8,
    connectionTimeoutMillis:5000,
    // Compute can suspend an instance while the upstream pool closes its idle connections.
    maxUses:usesPrismaPool ? 1 : undefined,
  }),
});
if (process.env.NODE_ENV !== 'production') shared.connectDb = db;

