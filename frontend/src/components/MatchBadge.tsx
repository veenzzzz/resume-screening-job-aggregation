import { Badge } from "@/components/ui/badge";
import { MatchLevel } from "@/types/enums";
import { getMatchLevel, getMatchLevelLabel } from "@/utils/formatters";

interface MatchBadgeProps {
  score: number;
}

export function MatchBadge({ score }: MatchBadgeProps) {
  const level = getMatchLevel(score);
  const label = getMatchLevelLabel(level);

  const variantMap: Record<MatchLevel, string> = {
    [MatchLevel.TOP]: "bg-success-500 text-white hover:bg-success-600",
    [MatchLevel.STRONG]: "bg-success-100 text-success-700 hover:bg-success-200",
    [MatchLevel.GOOD]: "bg-primary-100 text-primary-700 hover:bg-primary-200",
    [MatchLevel.FAIR]: "bg-warning-100 text-warning-700 hover:bg-warning-200",
    [MatchLevel.WEAK]: "bg-danger-100 text-danger-700 hover:bg-danger-200"
  };

  return (
    <Badge className={variantMap[level]}>
      {label}
    </Badge>
  );
}