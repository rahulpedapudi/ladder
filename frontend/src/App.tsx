import { lazy } from "react"
import { Navigate, Route, Routes } from "react-router-dom"
import { AppShell } from "@/components/layout/app-shell"

const DashboardPage = lazy(() =>
  import("@/pages/DashboardPage").then((module) => ({
    default: module.DashboardPage,
  }))
)
const ApplicationsPage = lazy(() =>
  import("@/pages/ApplicationsPage").then((module) => ({
    default: module.ApplicationsPage,
  }))
)
const ApplicationDetailsPage = lazy(() =>
  import("@/pages/ApplicationDetailsPage").then((module) => ({
    default: module.ApplicationDetailsPage,
  }))
)
const CompaniesPage = lazy(() =>
  import("@/pages/CompaniesPage").then((module) => ({
    default: module.CompaniesPage,
  }))
)
const ResumesPage = lazy(() =>
  import("@/pages/ResumesPage").then((module) => ({
    default: module.ResumesPage,
  }))
)
const CompanyDetailsPage = lazy(() =>
  import("@/pages/CompanyDetailsPage").then((module) => ({
    default: module.CompanyDetailsPage,
  }))
)
const ContactsPage = lazy(() =>
  import("@/pages/ContactsPage").then((module) => ({
    default: module.ContactsPage,
  }))
)
const FollowUpsPage = lazy(() =>
  import("@/pages/FollowUpsPage").then((module) => ({
    default: module.FollowUpsPage,
  }))
)
const SettingsPage = lazy(() =>
  import("@/pages/SettingsPage").then((module) => ({
    default: module.SettingsPage,
  }))
)
const AssistantPage = lazy(() =>
  import("@/pages/AssistantPage").then((module) => ({
    default: module.AssistantPage,
  }))
)
const NotFoundPage = lazy(() =>
  import("@/pages/NotFoundPage").then((module) => ({
    default: module.NotFoundPage,
  }))
)

export function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/applications" element={<ApplicationsPage />} />
        <Route
          path="/applications/:id"
          element={<ApplicationDetailsPage />}
        />
        <Route path="/companies" element={<CompaniesPage />} />
        <Route path="/companies/:id" element={<CompanyDetailsPage />} />
        <Route path="/resumes" element={<ResumesPage />} />
        <Route path="/contacts" element={<ContactsPage />} />
        <Route path="/follow-ups" element={<FollowUpsPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/assistant" element={<AssistantPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}

export default App
