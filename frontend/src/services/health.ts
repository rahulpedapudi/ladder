import { apiRequest } from "@/lib/api"

type HealthResponse = {
  success: boolean
  data: { status: string }
}

export async function fetchHealth(): Promise<{ status: string }> {
  const response = await apiRequest<HealthResponse>("/health")
  return response.data
}
