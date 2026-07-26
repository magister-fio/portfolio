import { neon } from "@neondatabase/serverless";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL is not configured. Add it to .env.local or your hosting environment.");
}

export const sql = neon(databaseUrl);

let tableReady: Promise<void> | null = null;

export function ensureJobsTable(): Promise<void> {
  if (!tableReady) {
    tableReady = (async () => {
      await sql`
        CREATE TABLE IF NOT EXISTS jobs (
          id BIGSERIAL PRIMARY KEY,
          company TEXT NOT NULL,
          role TEXT NOT NULL,
          bidder TEXT NOT NULL,
          region TEXT NOT NULL,
          link TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;

      await sql`
        CREATE INDEX IF NOT EXISTS jobs_created_at_idx
        ON jobs (created_at DESC)
      `;
    })().catch((error) => {
      tableReady = null;
      throw error;
    });
  }

  return tableReady;
}
