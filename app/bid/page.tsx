"use client";

import Link from "next/link";
import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import styles from "./bid.module.css";

type Job = {
  id: string;
  company: string;
  role: string;
  bidder: string;
  region: string;
  link: string;
  createdAt: string;
};

type JobForm = Omit<Job, "id">;
type SortKey = keyof JobForm;
type SortDirection = "asc" | "desc";

type SortState = {
  key: SortKey;
  direction: SortDirection;
} | null;

const columns: Array<{ key: SortKey; label: string }> = [
  { key: "company", label: "Company" },
  { key: "role", label: "Role" },
  { key: "bidder", label: "Bidder" },
  { key: "region", label: "Region" },
  { key: "link", label: "Link" },
  { key: "createdAt", label: "Created" },
];

function newForm(): JobForm {
  return {
    company: "",
    role: "",
    bidder: "",
    region: "",
    link: "",
    createdAt: new Date().toISOString(),
  };
}

function toDateTimeLocal(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60_000).toISOString().slice(0, 16);
}

function fromDateTimeLocal(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? new Date().toISOString() : date.toISOString();
}

function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

async function readError(response: Response): Promise<string> {
  try {
    const payload = (await response.json()) as { error?: string };
    return payload.error || "The request failed.";
  } catch {
    return "The request failed.";
  }
}

export default function BidPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortState>({ key: "createdAt", direction: "desc" });
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingJob, setEditingJob] = useState<Job | null>(null);
  const [form, setForm] = useState<JobForm>(newForm);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const loadJobs = useCallback(async () => {
    setPageError("");

    try {
      const response = await fetch("/api/jobs", { cache: "no-store" });
      if (!response.ok) throw new Error(await readError(response));
      setJobs((await response.json()) as Job[]);
    } catch (error) {
      setPageError(error instanceof Error ? error.message : "Unable to load jobs.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadJobs();
  }, [loadJobs]);

  useEffect(() => {
    if (!isDialogOpen) return;

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !saving) closeDialog();
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", closeOnEscape);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [isDialogOpen, saving]);

  const visibleJobs = useMemo(() => {
    const term = query.trim().toLowerCase();
    const filtered = term
      ? jobs.filter((job) =>
          [job.company, job.role, job.bidder, job.region, job.link, formatDate(job.createdAt)]
            .join(" ")
            .toLowerCase()
            .includes(term),
        )
      : [...jobs];

    if (!sort) return filtered;

    return filtered.sort((left, right) => {
      const comparison =
        sort.key === "createdAt"
          ? new Date(left.createdAt).getTime() - new Date(right.createdAt).getTime()
          : left[sort.key].localeCompare(right[sort.key], undefined, {
              numeric: true,
              sensitivity: "base",
            });

      return sort.direction === "asc" ? comparison : -comparison;
    });
  }, [jobs, query, sort]);

  function openCreateDialog() {
    setEditingJob(null);
    setForm(newForm());
    setFormError("");
    setIsDialogOpen(true);
  }

  function openEditDialog(job: Job) {
    setEditingJob(job);
    setForm({
      company: job.company,
      role: job.role,
      bidder: job.bidder,
      region: job.region,
      link: job.link,
      createdAt: job.createdAt,
    });
    setFormError("");
    setIsDialogOpen(true);
  }

  function closeDialog() {
    if (saving) return;
    setIsDialogOpen(false);
    setEditingJob(null);
    setFormError("");
  }

  function handleSort(key: SortKey) {
    setSort((current) => {
      if (!current || current.key !== key) return { key, direction: "desc" };
      return { key, direction: current.direction === "desc" ? "asc" : "desc" };
    });
  }

  function sortIcon(key: SortKey) {
    if (!sort || sort.key !== key) return "↕";
    return sort.direction === "desc" ? "↓" : "↑";
  }

  function ariaSort(key: SortKey): "none" | "ascending" | "descending" {
    if (!sort || sort.key !== key) return "none";
    return sort.direction === "asc" ? "ascending" : "descending";
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");
    setSaving(true);

    const endpoint = editingJob ? `/api/jobs/${editingJob.id}` : "/api/jobs";

    try {
      const response = await fetch(endpoint, {
        method: editingJob ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (!response.ok) throw new Error(await readError(response));

      closeDialogAfterSave();
      setLoading(true);
      await loadJobs();
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Unable to save the job.");
    } finally {
      setSaving(false);
    }
  }

  function closeDialogAfterSave() {
    setIsDialogOpen(false);
    setEditingJob(null);
    setFormError("");
  }

  async function removeJob(job: Job) {
    const confirmed = window.confirm(`Remove ${job.role} at ${job.company}?`);
    if (!confirmed) return;

    setDeletingId(job.id);
    setPageError("");

    try {
      const response = await fetch(`/api/jobs/${job.id}`, { method: "DELETE" });
      if (!response.ok) throw new Error(await readError(response));
      setJobs((current) => current.filter((item) => item.id !== job.id));
    } catch (error) {
      setPageError(error instanceof Error ? error.message : "Unable to remove the job.");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <main className={styles.page}>
      <div className={styles.glowOne} aria-hidden="true" />
      <div className={styles.glowTwo} aria-hidden="true" />

      <section className={styles.shell}>
        <header className={styles.header}>
          <div>
            <Link className={styles.backLink} href="/">
              ← Portfolio
            </Link>
            <p className={styles.eyebrow}>JOB BID TRACKER</p>
            <h1>Review every opportunity in one place.</h1>
            <p className={styles.intro}>
              Add jobs, assign a bidder, search the pipeline, and sort any column before taking action.
            </p>
          </div>

          <button className={styles.primaryButton} type="button" onClick={openCreateDialog}>
            <span aria-hidden="true">＋</span> Add job
          </button>
        </header>

        <div className={styles.toolbar}>
          <label className={styles.searchBox}>
            <span aria-hidden="true">⌕</span>
            <span className={styles.srOnly}>Search jobs</span>
            <input
              type="search"
              placeholder="Search company, role, bidder, region or link"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
          <p className={styles.count}>
            {visibleJobs.length} {visibleJobs.length === 1 ? "job" : "jobs"}
          </p>
        </div>

        {pageError ? (
          <div className={styles.errorBanner} role="alert">
            <span>{pageError}</span>
            <button type="button" onClick={() => void loadJobs()}>
              Try again
            </button>
          </div>
        ) : null}

        <div className={styles.tableFrame}>
          <div className={styles.tableScroll}>
            <table className={styles.table}>
              <thead>
                <tr>
                  {columns.map((column) => (
                    <th key={column.key} aria-sort={ariaSort(column.key)}>
                      <button type="button" onClick={() => handleSort(column.key)}>
                        <span>{column.label}</span>
                        <span className={styles.sortIcon} aria-hidden="true">
                          {sortIcon(column.key)}
                        </span>
                      </button>
                    </th>
                  ))}
                  <th className={styles.actionsHeading}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td className={styles.emptyCell} colSpan={7}>
                      Loading jobs…
                    </td>
                  </tr>
                ) : visibleJobs.length === 0 ? (
                  <tr>
                    <td className={styles.emptyCell} colSpan={7}>
                      <strong>{query ? "No matching jobs" : "No jobs yet"}</strong>
                      <span>{query ? "Try a different search." : "Add the first opportunity to your tracker."}</span>
                    </td>
                  </tr>
                ) : (
                  visibleJobs.map((job) => (
                    <tr key={job.id}>
                      <td className={styles.companyCell}>{job.company}</td>
                      <td>{job.role}</td>
                      <td>{job.bidder}</td>
                      <td>
                        <span className={styles.regionPill}>{job.region}</span>
                      </td>
                      <td>
                        <a className={styles.jobLink} href={job.link} target="_blank" rel="noreferrer">
                          Open ↗
                        </a>
                      </td>
                      <td className={styles.dateCell}>{formatDate(job.createdAt)}</td>
                      <td>
                        <div className={styles.rowActions}>
                          <button type="button" onClick={() => openEditDialog(job)}>
                            Edit
                          </button>
                          <button
                            className={styles.removeButton}
                            type="button"
                            disabled={deletingId === job.id}
                            onClick={() => void removeJob(job)}
                          >
                            {deletingId === job.id ? "Removing…" : "Remove"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {isDialogOpen ? (
        <div className={styles.dialogBackdrop} role="presentation" onMouseDown={closeDialog}>
          <section
            className={styles.dialog}
            role="dialog"
            aria-modal="true"
            aria-labelledby="job-dialog-title"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className={styles.dialogHeader}>
              <div>
                <p className={styles.eyebrow}>{editingJob ? "UPDATE ENTRY" : "NEW ENTRY"}</p>
                <h2 id="job-dialog-title">{editingJob ? "Edit job" : "Add a job"}</h2>
              </div>
              <button className={styles.closeButton} type="button" onClick={closeDialog} aria-label="Close dialog">
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className={styles.formGrid}>
                <label>
                  <span>Company</span>
                  <input
                    autoFocus
                    required
                    value={form.company}
                    onChange={(event) => setForm((current) => ({ ...current, company: event.target.value }))}
                    placeholder="Acme Inc."
                  />
                </label>

                <label>
                  <span>Role</span>
                  <input
                    required
                    value={form.role}
                    onChange={(event) => setForm((current) => ({ ...current, role: event.target.value }))}
                    placeholder="Senior Backend Engineer"
                  />
                </label>

                <label>
                  <span>Bidder</span>
                  <input
                    required
                    value={form.bidder}
                    onChange={(event) => setForm((current) => ({ ...current, bidder: event.target.value }))}
                    placeholder="Juan"
                  />
                </label>

                <label>
                  <span>Region</span>
                  <input
                    required
                    value={form.region}
                    onChange={(event) => setForm((current) => ({ ...current, region: event.target.value }))}
                    placeholder="United States / Remote"
                  />
                </label>

                <label className={styles.fullField}>
                  <span>Job link</span>
                  <input
                    required
                    inputMode="url"
                    value={form.link}
                    onChange={(event) => setForm((current) => ({ ...current, link: event.target.value }))}
                    placeholder="https://example.com/jobs/123"
                  />
                </label>

                <label className={styles.fullField}>
                  <span>Created at</span>
                  <input
                    required
                    type="datetime-local"
                    value={toDateTimeLocal(form.createdAt)}
                    onChange={(event) =>
                      setForm((current) => ({ ...current, createdAt: fromDateTimeLocal(event.target.value) }))
                    }
                  />
                </label>
              </div>

              {formError ? <p className={styles.formError}>{formError}</p> : null}

              <div className={styles.dialogActions}>
                <button className={styles.secondaryButton} type="button" onClick={closeDialog} disabled={saving}>
                  Cancel
                </button>
                <button className={styles.primaryButton} type="submit" disabled={saving}>
                  {saving ? "Saving…" : editingJob ? "Save changes" : "Add job"}
                </button>
              </div>
            </form>
          </section>
        </div>
      ) : null}
    </main>
  );
}
