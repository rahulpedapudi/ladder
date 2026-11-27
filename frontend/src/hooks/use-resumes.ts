import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import {
  deleteResume,
  fetchResumes,
  updateResume,
  uploadResume,
} from "@/services/resumes"
import { queryKeys } from "./use-workspace-data"

export function useResumesQuery() {
  return useQuery({
    queryKey: queryKeys.resumes,
    queryFn: fetchResumes,
    staleTime: 60_000,
    retry: 1,
  })
}

export function useResumeMutations() {
  const queryClient = useQueryClient()

  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: queryKeys.resumes })
    void queryClient.invalidateQueries({ queryKey: queryKeys.applications })
    void queryClient.invalidateQueries({ queryKey: queryKeys.dashboard })
  }

  const upload = useMutation({
    mutationFn: uploadResume,
    onSuccess: (id) => {
      invalidate()
      toast.success("Resume uploaded", {
        description: id ? "Ready to map to applications." : undefined,
      })
    },
    onError: (error: Error) => {
      toast.error("Couldn't upload resume", { description: error.message })
    },
  })

  const update = useMutation({
    mutationFn: ({
      id,
      input,
    }: {
      id: string
      input: { label?: string; notes?: string | null }
    }) => updateResume(id, input),
    onSuccess: invalidate,
    onError: (error: Error) => {
      toast.error("Couldn't update resume", { description: error.message })
    },
  })

  const remove = useMutation({
    mutationFn: (resume: { id: string; label: string; usageCount: number }) =>
      deleteResume(resume.id).then(() => resume),
    onSuccess: (resume) => {
      invalidate()
      toast.success("Resume deleted", {
        description:
          resume.usageCount > 0
            ? `${resume.usageCount} application${
                resume.usageCount === 1 ? "" : "s"
              } no longer reference it.`
            : undefined,
      })
    },
    onError: (error: Error) => {
      toast.error("Couldn't delete resume", { description: error.message })
    },
  })

  return { upload, update, remove }
}
