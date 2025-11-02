// /server/src/db/prismaClient.ts

import { PrismaClient } from '@prisma/client';

// 1. Singleton pattern to prevent multiple Prisma Client instances in development
const globalForPrisma = global as unknown as {
  prisma: PrismaClient | undefined;
};

// 2. Export the single, globally shared Prisma Client instance
export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    // Optional: Log all database queries in development for debugging
    log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
  });

// 3. Store the instance on the global object in non-production environments
if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

export default prisma;
