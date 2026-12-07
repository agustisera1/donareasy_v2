import { Progress } from "@/components/ui/progress";
import { calculatePercentage } from "@/lib/utils";

interface GoalProgressProps {
  current: number;
  goal: number;
  /** Sustantivo de lo que se cuenta, para el texto y el nombre accesible ("donaciones"). */
  unit: string;
}

export function GoalProgress({ current, goal, unit }: GoalProgressProps) {
  const percentage = Math.min(calculatePercentage(current, goal, 0), 100);
  return (
    <div className="min-w-32 space-y-1.5">
      <Progress value={percentage} aria-label={`${current} de ${goal} ${unit}`} />
      <p className="text-xs tabular-nums text-muted-foreground">
        {current} / {goal} {unit} · <span className="font-semibold text-tertiary">{percentage}%</span>
      </p>
    </div>
  );
}
