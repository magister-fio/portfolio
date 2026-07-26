import { ensureJobsTable, sql } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type JobInput = {
  company?: unknown;
  role?: unknown;
  bidder?: unknown;
  region?: unknown;
  link?: unknown;
  createdAt?: unknown;
};

function readText(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function normalizeUrl(value: string): string {
  if (!value) return "";
  return /^https?:\/\//i.test(value) ? value : `https://${value}`;
}

function parseInput(body: JobInput) {
  const createdAtText = readText(body.createdAt);
  const createdAt = createdAtText ? new Date(createdAtText) : new Date();

  return {
    company: readText(body.company),
    role: readText(body.role),
    bidder: readText(body.bidder),
    region: readText(body.region),
    link: normalizeUrl(readText(body.link)),
    createdAt,
  };
}

function validateJob(job: ReturnType<typeof parseInput>): string | null {
  if (!job.company || !job.role || !job.bidder || !job.region || !job.link) {
    return "Company, role, bidder, region, and link are required.";
  }

  if (Number.isNaN(job.createdAt.getTime())) {
    return "Created date is invalid.";
  }

  try {
    new URL(job.link);
  } catch {
    return "Link must be a valid URL.";
  }

  return null;
}

export async function GET() {
  try {
    await ensureJobsTable();

    const jobs = await sql`
      SELECT
        id::text AS id,
        company,
        role,
        bidder,
        region,
        link,
        created_at AS "createdAt"
      FROM jobs
      ORDER BY created_at DESC, id DESC
    `;

    return Response.json(jobs, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("GET /api/jobs failed", error);
    return Response.json({ error: "Unable to load jobs." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    await ensureJobsTable();

    const body = (await request.json()) as JobInput;
    const job = parseInput(body);
    const validationError = validateJob(job);

    if (validationError) {
      return Response.json({ error: validationError }, { status: 400 });
    }

    const rows = await sql`
      INSERT INTO jobs (company, role, bidder, region, link, created_at)
      VALUES (
        ${job.company},
        ${job.role},
        ${job.bidder},
        ${job.region},
        ${job.link},
        ${job.createdAt.toISOString()}
      )
      RETURNING
        id::text AS id,
        company,
        role,
        bidder,
        region,
        link,
        created_at AS "createdAt"
    `;

    return Response.json(rows[0], { status: 201 });
  } catch (error) {
    console.error("POST /api/jobs failed", error);
    return Response.json({ error: "Unable to create the job." }, { status: 500 });
  }
}
