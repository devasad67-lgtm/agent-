import { PrismaClient } from '@prisma/client';
const shared = globalThis as unknown as { connectDb?: PrismaClient };
export const db = shared.connectDb ?? new PrismaClient();
if (process.env.NODE_ENV !== 'production') shared.connectDb = db;

