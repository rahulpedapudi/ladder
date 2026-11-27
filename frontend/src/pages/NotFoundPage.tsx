import { Compass } from "lucide-react"
import { Link } from "react-router-dom"
import { EmptyState } from "@/components/common/empty-state"
import { Button } from "@/components/ui/button"

export function NotFoundPage() {
  return (
    <div className="page-enter space-y-4">
      <h1 className="font-heading text-3xl tracking-[-0.025em]">
        Page not found
      </h1>
      <div className="rounded-xl border border-border bg-card">
        <EmptyState
          icon={Compass}
          title="That page isn't part of Ladder"
          description="The link may be out of date, or the page may have moved. Head back to the overview to pick up where you left off."
          action={
            <Button nativeButton={false} render={<Link to="/dashboard" />}>
              Back to overview
            </Button>
          }
        />
      </div>
    </div>
  )
}
