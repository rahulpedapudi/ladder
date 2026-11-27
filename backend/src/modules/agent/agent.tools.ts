import { eq, sql } from "drizzle-orm";
import { db } from "../../db/db";
import { applicationTable } from "../../db/schemas/application";
import { companyTable } from "../../db/schemas/company";
import { resumeTable } from "../../db/schemas/resume";
import { HttpError } from "../../lib/errors";
import {
  getAllApplications,
  getApplicationById,
  insertApplication,
  updateApplication,
} from "../applications/application.service";
import {
  getAllActivities,
  insertActivity,
} from "../activities/activity.service";
import { getAllCompanies, insertCompany } from "../companies/company.service";
import { getAllContacts } from "../contacts/contact.service";
import { getDashboardStats } from "../dashboard/dashboard.service";
import {
  getAllFollowUps,
  insertFollowUp,
} from "../follow-ups/follow-up.service";
import { getAllResumes } from "../resumes/resume.service";
import { normalizeStatus } from "../../lib/values";

export type AgentTool = {
  name: string;
  description: string;
  parameters: Record<string, unknown>;
};

export const agentTools: AgentTool[] = [
  {
    name: "get_dashboard_stats",
    description:
      "Get an overview of the job pipeline: totals, active applications, interviews, offers, response rate, follow-ups due and per-stage counts.",
    parameters: { type: "object", properties: {} },
  },
  {
    name: "list_applications",
    description:
      "List job applications with their company, status, dates and salary. Filter by status, job type, work mode, source, company or free-text search.",
    parameters: {
      type: "object",
      properties: {
        status: {
          type: "string",
          description:
            "Comma-separated statuses to include: saved, applied, screening, interview, offer, rejected",
        },
        jobType: {
          type: "string",
          description: "internship, full-time or contract",
        },
        workMode: { type: "string", description: "remote, hybrid or on-site" },
        search: {
          type: "string",
          description: "Free-text match on role or company",
        },
        companyId: {
          type: "string",
          description: "Only this company's applications",
        },
        limit: {
          type: "number",
          description: "Max rows to return (default 20, max 50)",
        },
      },
    },
  },
  {
    name: "get_application",
    description:
      "Get one application in detail, including its activities and follow-ups.",
    parameters: {
      type: "object",
      properties: {
        applicationId: { type: "string", description: "The application id" },
      },
      required: ["applicationId"],
    },
  },
  {
    name: "list_companies",
    description: "List tracked companies with name, industry and location.",
    parameters: {
      type: "object",
      properties: {
        search: {
          type: "string",
          description: "Free-text match on company name",
        },
      },
    },
  },
  {
    name: "list_contacts",
    description: "List recruiter/company contacts, optionally for one company.",
    parameters: {
      type: "object",
      properties: {
        companyId: {
          type: "string",
          description: "Only this company's contacts",
        },
      },
    },
  },
  {
    name: "list_follow_ups",
    description:
      "List follow-ups with their application and company. Status: pending (default), completed or all.",
    parameters: {
      type: "object",
      properties: {
        status: { type: "string", description: "pending, completed or all" },
      },
    },
  },
  {
    name: "list_resumes",
    description:
      "List resume versions (labels) and how many applications use each one.",
    parameters: { type: "object", properties: {} },
  },
  {
    name: "create_application",
    description:
      "Add a job application. The company is matched by name (case-insensitive) or created if unknown. Only 'company' and 'role' are required; the rest is optional and defaults to a status of 'applied' with today's date.",
    parameters: {
      type: "object",
      properties: {
        company: { type: "string", description: "Company name or company id" },
        role: { type: "string", description: "Job role/title applied for" },
        status: {
          type: "string",
          description:
            "saved, applied (default), screening, interview, offer, rejected",
        },
        jobType: {
          type: "string",
          description: "internship, full-time or contract",
        },
        workMode: { type: "string", description: "remote, hybrid or on-site" },
        salary: { type: "number", description: "Annual CTC / salary amount" },
        currency: { type: "string", description: "Currency code, default INR" },
        source: {
          type: "string",
          description: "career-page, linkedin, referral, cold-email or other",
        },
        appliedAt: {
          type: "string",
          description: "Application date as YYYY-MM-DD (default today)",
        },
        followUpAt: {
          type: "string",
          description: "Follow-up date as YYYY-MM-DD (optional)",
        },
        resumeLabel: {
          type: "string",
          description:
            "Label of an uploaded resume version to link to this application",
        },
        notes: { type: "string", description: "Free-form notes" },
      },
      required: ["company", "role"],
    },
  },
  {
    name: "create_company",
    description: "Track a new company.",
    parameters: {
      type: "object",
      properties: {
        name: { type: "string" },
        website: { type: "string" },
        industry: { type: "string" },
        location: { type: "string" },
      },
      required: ["name"],
    },
  },
  {
    name: "update_application_status",
    description:
      "Move an application to another pipeline stage (saved, applied, screening, interview, offer, rejected).",
    parameters: {
      type: "object",
      properties: {
        applicationId: { type: "string" },
        status: {
          type: "string",
          description:
            "saved, applied, screening, interview, offer or rejected",
        },
      },
      required: ["applicationId", "status"],
    },
  },
  {
    name: "schedule_follow_up",
    description:
      "Schedule a follow-up reminder for an application on a specific date.",
    parameters: {
      type: "object",
      properties: {
        applicationId: { type: "string" },
        dueAt: { type: "string", description: "Date as YYYY-MM-DD" },
        notes: { type: "string" },
      },
      required: ["applicationId", "dueAt"],
    },
  },
  {
    name: "add_note",
    description:
      "Add a note activity to an application (what happened, prep reminders...).",
    parameters: {
      type: "object",
      properties: {
        applicationId: { type: "string" },
        note: { type: "string" },
      },
      required: ["applicationId", "note"],
    },
  },
];

function limit(value: unknown, fallback: number, max: number) {
  const parsed = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(parsed) || parsed < 1) return fallback;
  return Math.min(max, Math.floor(parsed));
}

function compactApplication(application: Record<string, unknown>) {
  const company = application.company as Record<string, unknown> | undefined;
  return {
    id: application.id,
    role: application.role,
    company: company?.name ?? null,
    companyId: application.companyId,
    status: application.status,
    jobType: application.jobType,
    workMode: application.workMode,
    salary: application.salary,
    currency: application.currency,
    source: application.source,
    appliedAt: application.appliedAt,
    followUpAt: application.followUpAt,
    resumeId: application.resumeId,
    resume: application.resume ?? null,
    hasPendingFollowUp: Boolean(application.followUpId),
  };
}

async function findOrCreateCompany(name: string): Promise<string> {
  const trimmed = name.trim();
  const [existing] = await db
    .select({ id: companyTable.id })
    .from(companyTable)
    .where(sql`lower(${companyTable.name}) = ${trimmed.toLowerCase()}`)
    .limit(1);

  if (existing) return existing.id;
  return insertCompany({ name: trimmed });
}

async function findResumeId(label: string): Promise<string | null> {
  const resumes = await getAllResumes();
  const needle = label.trim().toLowerCase();
  const match =
    resumes.find((resume) => resume.label.toLowerCase() === needle) ??
    resumes.find((resume) => resume.label.toLowerCase().includes(needle));
  return match?.id ?? null;
}

type ToolArgs = Record<string, unknown>;

type ToolResult = { ok: true; data: unknown } | { ok: false; error: string };

export async function executeAgentTool(
  name: string,
  args: ToolArgs,
): Promise<ToolResult> {
  try {
    return { ok: true, data: await runTool(name, args) };
  } catch (error) {
    if (error instanceof HttpError) {
      return { ok: false, error: error.message };
    }
    return {
      ok: false,
      error: "The tool failed while reading or writing data.",
    };
  }
}

async function runTool(name: string, args: ToolArgs): Promise<unknown> {
  switch (name) {
    case "get_dashboard_stats":
      return getDashboardStats();

    case "list_applications": {
      const status =
        typeof args.status === "string" && args.status.trim()
          ? args.status.split(",").map((value) => normalizeStatus(value.trim()))
          : undefined;
      const { data } = await getAllApplications({
        status,
        jobType:
          typeof args.jobType === "string" && args.jobType
            ? args.jobType.toLowerCase().includes("intern")
              ? "internship"
              : args.jobType.toLowerCase().includes("contract")
                ? "contract"
                : "full-time"
            : undefined,
        workMode:
          typeof args.workMode === "string" && args.workMode
            ? args.workMode.toLowerCase().includes("hybrid")
              ? "hybrid"
              : args.workMode.toLowerCase().includes("site") ||
                  args.workMode.toLowerCase().includes("office")
                ? "on-site"
                : "remote"
            : undefined,
        search: typeof args.search === "string" ? args.search : undefined,
        companyId:
          typeof args.companyId === "string" ? args.companyId : undefined,
        pageSize: limit(args.limit, 20, 50),
        page: 1,
      });
      return data.map((application) =>
        compactApplication(application as unknown as Record<string, unknown>),
      );
    }

    case "get_application": {
      const applicationId = String(args.applicationId ?? "");
      const application = await getApplicationById(applicationId);
      const [activities, followUps] = await Promise.all([
        getAllActivities({ applicationId, limit: 20 }),
        getAllFollowUps({ applicationId, status: "all" }),
      ]);
      return {
        ...compactApplication(
          application as unknown as Record<string, unknown>,
        ),
        notes: application.notes,
        activities,
        followUps: followUps.map((followUp) => ({
          id: followUp.id,
          dueAt: followUp.dueAt,
          completedAt: followUp.completedAt,
          notes: followUp.notes,
        })),
      };
    }

    case "list_companies": {
      const companies = await getAllCompanies({
        search: typeof args.search === "string" ? args.search : undefined,
      });
      return companies;
    }

    case "list_contacts": {
      const contacts = await getAllContacts({
        companyId:
          typeof args.companyId === "string" ? args.companyId : undefined,
        search: typeof args.search === "string" ? args.search : undefined,
      });
      return contacts;
    }

    case "list_follow_ups": {
      const status =
        args.status === "completed" || args.status === "all"
          ? args.status
          : "pending";
      return getAllFollowUps({ status });
    }

    case "list_resumes": {
      const resumes = await getAllResumes();
      return resumes.map((resume) => ({
        id: resume.id,
        label: resume.label,
        fileName: resume.fileName,
        usageCount: resume.usageCount,
        createdAt: resume.createdAt,
      }));
    }

    case "create_application": {
      const company = String(args.company ?? "").trim();
      const role = String(args.role ?? "").trim();
      if (!company || !role) {
        throw new HttpError(400, "Both 'company' and 'role' are required");
      }

      const companyId = company.match(/^[0-9a-f-]{36}$/i)
        ? company
        : await findOrCreateCompany(company);

      const resumeId =
        typeof args.resumeLabel === "string" && args.resumeLabel.trim()
          ? await findResumeId(args.resumeLabel)
          : null;

      const id = await insertApplication({
        companyId,
        role,
        jobType: typeof args.jobType === "string" ? args.jobType : "internship",
        status: typeof args.status === "string" ? args.status : "applied",
        workMode: typeof args.workMode === "string" ? args.workMode : undefined,
        salary: args.salary,
        currency: typeof args.currency === "string" ? args.currency : undefined,
        source: typeof args.source === "string" ? args.source : undefined,
        appliedAt:
          typeof args.appliedAt === "string" ? args.appliedAt : undefined,
        followUpAt:
          typeof args.followUpAt === "string" ? args.followUpAt : "none",
        resumeId: resumeId ?? undefined,
        notes: typeof args.notes === "string" ? args.notes : undefined,
      });

      const [saved] = await db
        .select({ status: applicationTable.status })
        .from(applicationTable)
        .where(eq(applicationTable.id, id))
        .limit(1);

      await insertActivity({
        applicationId: id,
        companyId,
        type: saved?.status === "saved" ? "note" : "applied",
        title:
          saved?.status === "saved" ? `Saved ${role}` : `Applied to ${role}`,
        description: "Added via the AI assistant.",
      });

      const created = await getApplicationById(id);
      return compactApplication(created as unknown as Record<string, unknown>);
    }

    case "create_company": {
      const id = await insertCompany({
        name: String(args.name ?? ""),
        website: typeof args.website === "string" ? args.website : undefined,
        industry: typeof args.industry === "string" ? args.industry : undefined,
        location: typeof args.location === "string" ? args.location : undefined,
      });
      return { id, name: args.name };
    }

    case "update_application_status": {
      const applicationId = String(args.applicationId ?? "");
      const status = String(args.status ?? "");
      const updated = await updateApplication(applicationId, { status });
      await insertActivity({
        applicationId,
        companyId: updated.companyId,
        type: "status_change",
        title: `Moved to ${updated.status}`,
        description: "Updated via the AI assistant.",
      });
      return compactApplication(updated as unknown as Record<string, unknown>);
    }

    case "schedule_follow_up": {
      const id = await insertFollowUp({
        applicationId: String(args.applicationId ?? ""),
        dueAt: String(args.dueAt ?? ""),
        notes: typeof args.notes === "string" ? args.notes : undefined,
      });
      return { id };
    }

    case "add_note": {
      const applicationId = String(args.applicationId ?? "");
      const note = String(args.note ?? "");
      const application = await getApplicationById(applicationId);
      await insertActivity({
        applicationId,
        companyId: application.companyId,
        type: "note",
        title: "Note",
        description: note,
      });
      return { added: true };
    }

    default:
      throw new HttpError(400, `Unknown tool: ${name}`);
  }
}
