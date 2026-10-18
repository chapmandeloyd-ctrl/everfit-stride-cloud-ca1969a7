import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Check, Pencil } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const GOAL_MIN = 1000;
const GOAL_MAX = 30000;
const GOAL_CUSTOM_MAX = 100000;
const GOAL_STEP = 500;
const PRESETS = [5000, 8000, 10000, 12500];

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  clientId: string | null | undefined;
  /** When "admin", copy is written from the trainer's perspective */
  context?: "client" | "admin";
}

export function StepTrackerSettingsDialog({
  open,
  onOpenChange,
  clientId,
  context = "client",
}: Props) {
  const queryClient = useQueryClient();
  const [draftGoal, setDraftGoal] = useState<number>(10000);
  const [showCustom, setShowCustom] = useState(false);
  const [customText, setCustomText] = useState<string>("");
  const [saving, setSaving] = useState(false);

  const { data: settings } = useQuery({
    queryKey: ["step-goal-settings", clientId],
    queryFn: async () => {
      if (!clientId) return null;
      const { data } = await supabase
        .from("step_goal_settings")
        .select("daily_goal_steps")
        .eq("client_id", clientId)
        .maybeSingle();
      return data;
    },
    enabled: !!clientId && open,
  });

  useEffect(() => {
    if (!open) return;
    const saved = Number(settings?.daily_goal_steps ?? 10000);
    setDraftGoal(saved);
    setShowCustom(!PRESETS.includes(saved));
    setCustomText("");
  }, [open, settings]);

  const handleSave = async () => {
    if (!clientId) return;
    setSaving(true);
    const goal = Math.round(draftGoal);

    const { error } = await supabase
      .from("step_goal_settings")
      .upsert(
        { client_id: clientId, daily_goal_steps: goal },
        { onConflict: "client_id" },
      );

    setSaving(false);
    if (error) {
      toast.error("Couldn't save");
      return;
    }
    toast.success(
      context === "admin" ? "Client step tracker updated" : "Step tracker updated",
    );
    onOpenChange(false);
    queryClient.invalidateQueries({ queryKey: ["step-goal-settings", clientId] });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl">
            Step Tracker Settings
            {context === "admin" && (
              <span className="ml-2 text-xs font-normal text-muted-foreground">
                (Admin view)
              </span>
            )}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-2">
          <div className="space-y-3">
            <div className="flex items-baseline justify-between">
              <div>
                <div className="text-sm font-medium text-muted-foreground">
                  {context === "admin" ? "Client's Daily Goal" : "Your Daily Goal"}
                </div>
                <div className="text-xs text-muted-foreground/80">
                  Steps sync automatically from Apple Health
                </div>
              </div>
              <div className="text-lg font-bold text-foreground tabular-nums">
                {draftGoal.toLocaleString()}
              </div>
            </div>

            <Slider
              value={[draftGoal]}
              min={GOAL_MIN}
              max={GOAL_MAX}
              step={GOAL_STEP}
              onValueChange={(v) => setDraftGoal(v[0])}
              className="py-2"
            />

            <div className="grid grid-cols-4 gap-2 pt-1">
              {PRESETS.map((p) => {
                const selected = draftGoal === p;
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setDraftGoal(p)}
                    className={cn(
                      "relative py-2 rounded-lg text-xs font-semibold transition-all",
                      selected
                        ? "border-2 border-emerald-400 bg-emerald-400/10 text-foreground"
                        : "bg-secondary/50 text-muted-foreground hover:bg-secondary",
                    )}
                  >
                    {selected && (
                      <div className="absolute -top-1.5 -right-1.5 h-4 w-4 rounded-full bg-emerald-500 flex items-center justify-center">
                        <Check className="h-2.5 w-2.5 text-white" strokeWidth={3} />
                      </div>
                    )}
                    {(p / 1000).toLocaleString()}k
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-2">
          <Button
            variant="ghost"
            onClick={() => onOpenChange(false)}
            className="text-emerald-500 hover:text-emerald-400"
            disabled={saving}
          >
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            disabled={saving}
            className="bg-emerald-500 hover:bg-emerald-600 text-white"
          >
            {saving ? "Saving…" : "Save"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default StepTrackerSettingsDialog;
