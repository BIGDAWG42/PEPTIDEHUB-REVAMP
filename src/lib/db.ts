import { PrismaClient } from "../generated/prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const db =
  globalForPrisma.prisma ??
  new PrismaClient({
    accelerateUrl:
      process.env.DATABASE_URL ||
      "prisma+postgres://localhost:51213/?api_key=eyJkYXRhYmFzZVVybCI6InBvc3RncmVzOi8vcG9zdGdyZXM6cG9zdGdyZXNAbG9jYWxob3N0OjUxMjE0L3RlbXBsYXRlMT9zc2xlPWRpc2FibGUiLCJuYW1lIjoiZGVmYXVsdCJ9",
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = db;
}
