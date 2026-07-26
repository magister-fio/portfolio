import { ensureJobsTable, sql } from "@/lib/db";

export const runtime = "nodejs";

type JobInput = {
  company?: unknown;
  role?: unknown;
  bidder?: unknown;
  region?: unknown;
  link?: unknown;
  createdAt?: unknown;
};

type RouteContext = {
  params: Promise<{ id: string }>;
};

function readText(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function normalizeUrl(value: string): string {
  if (!value) return "";
  return /^https?:\/\//i.test(value) ? value : `https://${value}`;
}

function parseInput(body: JobInput) {
  return {
    company: readText(body.company),
    role: readText(body.role),
    bidder: readText(body.bidder),
    region: readText(body.region),
    link: normalizeUrl(readText(body.link)),
    createdAt: new Date(readText(body.createdAt)),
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

async function readJobId(context: RouteContext): Promise<number | null> {
  const { id } = await context.params;
  const parsed = Number(id);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    await ensureJobsTable();

    const jobId = await readJobId(context);
    if (!jobId) {
      return Response.json({ error: "Invalid job ID." }, { status: 400 });
    }

    const body = (await request.json()) as JobInput;
    const job = parseInput(body);
    const validationError = validateJob(job);

    if (validationError) {
      return Response.json({ error: validationError }, { status: 400 });
    }

    const rows = await sql`
      UPDATE jobs
      SET
        company = ${job.company},
        role = ${job.role},
        bidder = ${job.bidder},
        region = ${job.region},
        link = ${job.link},
        created_at = ${job.createdAt.toISOString()}
      WHERE id = ${jobId}
      RETURNING
        id::text AS id,
        company,
        role,
        bidder,
        region,
        link,
        created_at AS "createdAt"
    `;

    if (rows.length === 0) {
      return Response.json({ error: "Job not found." }, { status: 404 });
    }

    return Response.json(rows[0]);
  } catch (error) {
    console.error("PATCH /api/jobs/[id] failed", error);
    return Response.json({ error: "Unable to update the job." }, { status: 500 });
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    await ensureJobsTable();

    const jobId = await readJobId(context);
    if (!jobId) {
      return Response.json({ error: "Invalid job ID." }, { status: 400 });
    }

    const rows = await sql`
      DELETE FROM jobs
      WHERE id = ${jobId}
      RETURNING id
    `;

    if (rows.length === 0) {
      return Response.json({ error: "Job not found." }, { status: 404 });
    }

    return new Response(null, { status: 204 });
  } catch (error) {
    console.error("DELETE /api/jobs/[id] failed", error);
    return Response.json({ error: "Unable to remove the job." }, { status: 500 });
  }
}
