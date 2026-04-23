import type { Config } from 'drizzle-kit';

export default {
  schema: './src/db/schema.ts',
  out: './src/db/migrations',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL ?? 'postgres://penalty_waiver_app:changeme@127.0.0.1:5432/penalty_waiver',
  },
} satisfies Config;
