import { apiRequest } from "@/lib/api"
import type { DashboardStats } from "@/types"

export async function fetchDashboardStats(): Promise<DashboardStats> {
  const response = await apiRequest<{ success: boolean; data: DashboardStats }>(
    "/dashboard/stats"
  )
  return response.data
}
