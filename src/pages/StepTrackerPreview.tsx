import { StepTrackerCard } from "@/components/client/StepTrackerCard";

/**
 * Preview-only page: shows the real daily Step Tracker card (sneaker style)
 * with its working settings dialog. Visit /preview/step-tracker
 * Steps sync from the Apple Health snapshot; the goal is saved per client.
 */
export default function StepTrackerPreview() {
  return (
    <div className="min-h-screen bg-background p-4 pb-24">
      <div className="max-w-md mx-auto space-y-3">
        <h1 className="text-2xl font-bold tracking-tight">Step Tracker</h1>
        <p className="text-sm text-muted-foreground">
          Sneaker style with settings — tap the gear to set your daily goal.
          Steps sync automatically from your Apple Health snapshot.
        </p>
        <StepTrackerCard />
      </div>
    </div>
  );
}
