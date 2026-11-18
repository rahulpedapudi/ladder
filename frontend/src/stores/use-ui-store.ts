import { create } from "zustand"
import { persist } from "zustand/middleware"
import { DEFAULT_PROFILE } from "@/lib/constants"
import type { UserProfile, ViewMode } from "@/types"

type ApplicationFormState = {
  open: boolean
  applicationId?: string
  defaultCompanyId?: string
}

type UIState = {
  sidebarCollapsed: boolean
  viewMode: ViewMode
  commandOpen: boolean
  mobileNavOpen: boolean
  profile: UserProfile
  applicationForm: ApplicationFormState
  toggleSidebar: () => void
  setSidebarCollapsed: (collapsed: boolean) => void
  setViewMode: (mode: ViewMode) => void
  setCommandOpen: (open: boolean) => void
  setMobileNavOpen: (open: boolean) => void
  setProfile: (profile: Partial<UserProfile>) => void
  openApplicationForm: (options?: {
    applicationId?: string
    defaultCompanyId?: string
  }) => void
  closeApplicationForm: () => void
}

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      sidebarCollapsed: false,
      viewMode: "table",
      commandOpen: false,
      mobileNavOpen: false,
      profile: DEFAULT_PROFILE,
      applicationForm: { open: false },
      toggleSidebar: () =>
        set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
      setSidebarCollapsed: (sidebarCollapsed) => set({ sidebarCollapsed }),
      setViewMode: (viewMode) => set({ viewMode }),
      setCommandOpen: (commandOpen) => set({ commandOpen }),
      setMobileNavOpen: (mobileNavOpen) => set({ mobileNavOpen }),
      setProfile: (profile) =>
        set((state) => ({ profile: { ...state.profile, ...profile } })),
      openApplicationForm: (options) =>
        set({
          applicationForm: {
            open: true,
            applicationId: options?.applicationId,
            defaultCompanyId: options?.defaultCompanyId,
          },
        }),
      closeApplicationForm: () => set({ applicationForm: { open: false } }),
    }),
    {
      name: "ladder-ui",
      partialize: (state) => ({
        sidebarCollapsed: state.sidebarCollapsed,
        viewMode: state.viewMode,
        profile: state.profile,
      }),
    }
  )
)
