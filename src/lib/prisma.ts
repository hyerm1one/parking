import { PrismaClient } from '@prisma/client';

// 서버리스(Vercel)·개발 HMR에서 커넥션이 늘어나지 않도록 하나만 재사용
const g = globalThis as unknown as { prisma?: PrismaClient };
export const prisma = g.prisma ?? new PrismaClient();
if (process.env.NODE_ENV !== 'production') g.prisma = prisma;
