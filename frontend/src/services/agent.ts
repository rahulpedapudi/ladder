import { apiRequest } from "@/lib/api"
import type { AgentReply, ChatMessage } from "@/types"

type AgentResponse = {
  success: boolean
  data: AgentReply
}

export async function sendAgentMessage(
  message: string,
  history: Pick<ChatMessage, "role" | "content">[]
): Promise<AgentReply> {
  const response = await apiRequest<AgentResponse>("/agent/chat", {
    method: "POST",
    body: JSON.stringify({ message, history }),
  })
  return response.data
}

export const STEP_LABELS: Record<string, string> = {
  get_dashboard_stats: "Checked your pipeline stats",
  list_applications: "Looked up applications",
  get_application: "Read an application's details",
  list_companies: "Looked up companies",
  list_contacts: "Looked up contacts",
  list_follow_ups: "Checked follow-ups",
  list_resumes: "Checked resume versions",
  create_application: "Added an application",
  create_company: "Added a company",
  update_application_status: "Moved an application",
  schedule_follow_up: "Scheduled a follow-up",
  add_note: "Added a note",
}

export function stepLabel(tool: string): string {
  return STEP_LABELS[tool] ?? `Used ${tool}`
}
