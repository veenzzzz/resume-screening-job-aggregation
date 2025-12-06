// String formatting functions for resume screening
import { MatchLevel } from '../types/enums';

export const formatMatchScore = (score: number): string => {
  return `${(score * 100).toFixed(1)}%`;
};

export const formatExperienceYears = (years: number | null): string => {
  if (years === null || years === 0) return "Not specified";
  return `${years} ${years === 1 ? "year" : "years"}`;
};

export const formatSkillsList = (skills: string[]): string => {
  if (skills.length === 0) return "No skills detected";
  if (skills.length <= 3) return skills.join(", ");
  return `${skills.slice(0, 3).join(", ")} +${skills.length - 3} more`;
};

export const getMatchLevel = (score: number): MatchLevel => {
  if (score >= 0.8) return MatchLevel.TOP;
  if (score >= 0.6) return MatchLevel.STRONG;
  if (score >= 0.4) return MatchLevel.GOOD;
  if (score >= 0.2) return MatchLevel.FAIR;
  return MatchLevel.WEAK;
};

export const getMatchLevelLabel = (level: MatchLevel): string => {
  const labels = {
    [MatchLevel.TOP]: "Top Match",
    [MatchLevel.STRONG]: "Strong Match",
    [MatchLevel.GOOD]: "Good Match",
    [MatchLevel.FAIR]: "Fair Match",
    [MatchLevel.WEAK]: "Weak Match"
  };
  return labels[level];
};