import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  createActivity,
  fetchActivities,
  type ActivityInput,
} from "@/services/activities"
import { queryKeys } from "./use-workspace-data"

export function useActivities(options?: {
  applicationId?: string
  companyId?: string
  limit?: number
  enabled?: boolean
}) {
  return useQuery({
    queryKey: queryKeys.activityList(options?.applicationId, options?.limit),
    queryFn: () =>
      fetchActivities({
        applicationId: options?.applicationId,
        companyId: options?.companyId,
        limit: options?.limit,
      }),
    staleTime: 20_000,
    retry: 1,
    enabled: options?.enabled ?? true,
  })
}

export function useCreateActivity() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: ActivityInput) => createActivity(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.activities })
      void queryClient.invalidateQueries({ queryKey: queryKeys.dashboard })
    },
  })
}
