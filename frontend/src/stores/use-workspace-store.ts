import { addDays, formatISO } from "date-fns"
import { create } from "zustand"
import { persist } from "zustand/middleware"
import type {
  Activity,
  ActivityType,
  Application,
  Company,
  Contact,
  WorkMode,
} from "@/types"
import { normalizeStatus, parseDateValue, statusLabel } from "@/lib/format"

type CompletedFollowUp = {
  id: string
  applicationId: string
  companyName: string
  role: string
  dueAt: string
  completedAt: string
}

type ApplicationMeta = {
  workMode?: WorkMode
}

type WorkspaceState = {
  contacts: Contact[]
  contactsSeeded: boolean
  activities: Activity[]
  activitiesSeeded: boolean
  applicationMeta: Record<string, ApplicationMeta>
  hiddenApplicationIds: string[]
  completedFollowUps: CompletedFollowUp[]

  seedContacts: (companies: Company[]) => void
  seedActivities: (applications: Application[], companies: Company[]) => void
  addContact: (contact: Omit<Contact, "id" | "createdAt">) => Contact
  updateContact: (id: string, contact: Partial<Contact>) => void
  deleteContact: (id: string) => void
  addActivity: (
    activity: Omit<Activity, "id" | "occurredAt"> & { occurredAt?: string }
  ) => Activity
  setWorkMode: (applicationId: string, workMode?: WorkMode) => void
  hideApplication: (applicationId: string) => void
  completeFollowUp: (payload: {
    applicationId: string
    companyName: string
    role: string
    dueAt: string
  }) => void
  resetLocalData: () => void
}

const seedContactNames: Array<{
  name: string
  designation: string
  note: string
}> = [
  {
    name: "Ananya Rao",
    designation: "Technical Recruiter",
    note: "Prefers a short email with the role ID in the subject.",
  },
  {
    name: "Marcus Chen",
    designation: "Engineering Manager",
    note: "Met at the campus tech fair. Ask about the team's on-call rotation.",
  },
  {
    name: "Sofia Alvarez",
    designation: "University Recruiter",
    note: "Handles internship conversions. Follow up after final reviews.",
  },
  {
    name: "Dev Patel",
    designation: "Hiring Manager",
    note: "Interested in backend and distributed systems work.",
  },
  {
    name: "Nina Kapoor",
    designation: "People Operations",
    note: "Best reached on LinkedIn between Tuesday and Thursday.",
  },
  {
    name: "Ethan Brooks",
    designation: "Senior Engineer",
    note: "Referred me to the platform team. Send a thank-you note.",
  },
]

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "")
    .slice(0, 18)
}

function mailDomain(company: Company): string {
  if (company.website) {
    try {
      const host = new URL(
        company.website.startsWith("http")
          ? company.website
          : `https://${company.website}`
      ).hostname
      return host.replace(/^www\./, "")
    } catch {
      // Fall through to the company slug.
    }
  }
  return `${slugify(company.name) || "company"}.com`
}

function makeId(prefix: string): string {
  return `${prefix}_${crypto.randomUUID()}`
}

function isoToday(): string {
  return formatISO(new Date())
}

function seedActivitiesFor(
  applications: Application[],
  companies: Company[]
): Activity[] {
  const companyById = new Map(companies.map((company) => [company.id, company]))
  const activities: Activity[] = []
  const now = new Date()

  applications.slice(0, 8).forEach((application) => {
    const company = companyById.get(application.companyId)
    const companyName = company?.name ?? "the company"
    const appliedAt =
      parseDateValue(application.appliedAt) ?? addDays(now, -14)
    const status = normalizeStatus(application.status)

    const push = (
      type: ActivityType,
      title: string,
      date: Date,
      description?: string
    ) => {
      const occurredAt = date > now ? now : date
      activities.push({
        id: makeId("act"),
        applicationId: application.id,
        companyId: application.companyId,
        type,
        title,
        description,
        occurredAt: formatISO(occurredAt),
      })
    }

    push(
      "applied",
      `Applied to ${application.role}`,
      appliedAt,
      `Submitted through ${application.source || "the careers page"}`
    )

    if (["screening", "interview", "offer", "rejected"].includes(status)) {
      push(
        "email_received",
        `${companyName} replied`,
        addDays(appliedAt, 3),
        "A recruiter asked for availability and a short introduction."
      )
      push(
        "status_change",
        `Moved to ${statusLabel(status)}`,
        addDays(appliedAt, 3),
        "Status updated after the first response."
      )
    }

    if (["interview", "offer"].includes(status)) {
      push(
        "interview",
        `Interview scheduled with ${companyName}`,
        addDays(appliedAt, 7),
        "45 minutes with the hiring manager."
      )
    }

    if (status === "offer") {
      push(
        "email_received",
        `Offer received from ${companyName}`,
        addDays(appliedAt, 12),
        "Review the compensation details before replying."
      )
    }

    const followUp = parseDateValue(application.followUpAt)
    if (followUp && followUp <= addDays(now, 10)) {
      push(
        "follow_up",
        `Follow-up planned with ${companyName}`,
        addDays(appliedAt, 5),
        "Send a concise note to keep the conversation moving."
      )
    }
  })

  return activities
}

export const useWorkspaceStore = create<WorkspaceState>()(
  persist(
    (set, get) => ({
      contacts: [],
      contactsSeeded: false,
      activities: [],
      activitiesSeeded: false,
      applicationMeta: {},
      hiddenApplicationIds: [],
      completedFollowUps: [],

      seedContacts: (companies) => {
        if (get().contactsSeeded || companies.length === 0) return

        const contacts = seedContactNames
          .slice(0, Math.max(3, Math.min(6, companies.length)))
          .map((seed, index) => {
            const company = companies[index % companies.length]!
            const domain = mailDomain(company)
            const first = seed.name.split(" ")[0]!.toLowerCase()
            return {
              id: makeId("con"),
              companyId: company.id,
              name: seed.name,
              designation: seed.designation,
              email: `${first}@${domain}`,
              linkedinUrl: `https://linkedin.com/in/${slugify(seed.name)}`,
              notes: seed.note,
              createdAt: isoToday(),
            } satisfies Contact
          })

        set({ contacts, contactsSeeded: true })
      },

      seedActivities: (applications, companies) => {
        if (get().activitiesSeeded || applications.length === 0) return
        const seeded = seedActivitiesFor(applications, companies)
        set({ activities: seeded, activitiesSeeded: true })
      },

      addContact: (contact) => {
        const created: Contact = {
          ...contact,
          id: makeId("con"),
          createdAt: isoToday(),
        }
        set((state) => ({ contacts: [created, ...state.contacts] }))
        return created
      },

      updateContact: (id, contact) =>
        set((state) => ({
          contacts: state.contacts.map((item) =>
            item.id === id ? { ...item, ...contact } : item
          ),
        })),

      deleteContact: (id) =>
        set((state) => ({
          contacts: state.contacts.filter((item) => item.id !== id),
        })),

      addActivity: (activity) => {
        const created: Activity = {
          ...activity,
          id: makeId("act"),
          occurredAt: activity.occurredAt ?? isoToday(),
        }
        set((state) => ({ activities: [created, ...state.activities] }))
        return created
      },

      setWorkMode: (applicationId, workMode) =>
        set((state) => ({
          applicationMeta: {
            ...state.applicationMeta,
            [applicationId]: {
              ...state.applicationMeta[applicationId],
              workMode,
            },
          },
        })),

      hideApplication: (applicationId) =>
        set((state) => ({
          hiddenApplicationIds: state.hiddenApplicationIds.includes(
            applicationId
          )
            ? state.hiddenApplicationIds
            : [...state.hiddenApplicationIds, applicationId],
        })),

      completeFollowUp: ({ applicationId, companyName, role, dueAt }) =>
        set((state) => ({
          completedFollowUps: [
            {
              id: makeId("fu"),
              applicationId,
              companyName,
              role,
              dueAt,
              completedAt: isoToday(),
            },
            ...state.completedFollowUps,
          ],
        })),

      resetLocalData: () =>
        set({
          contacts: [],
          contactsSeeded: false,
          activities: [],
          activitiesSeeded: false,
          applicationMeta: {},
          hiddenApplicationIds: [],
          completedFollowUps: [],
        }),
    }),
    {
      name: "ladder-workspace",
      version: 1,
    }
  )
)
