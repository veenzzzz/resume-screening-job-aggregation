import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { MatchBadge } from "./MatchBadge";
import { Briefcase, GraduationCap, Code, ChevronDown } from "lucide-react";
import type { CandidateResult } from "@/types/schema";
import { formatMatchScore, formatExperienceYears, formatSkillsList } from "@/utils/formatters";

interface CandidateCardProps {
  candidate: CandidateResult;
  onViewDetails: (candidate: CandidateResult) => void;
}

export function CandidateCard({ candidate, onViewDetails }: CandidateCardProps) {
  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="heading-md text-gray-900">{candidate.fileName}</CardTitle>
            <div className="mt-2">
              <MatchBadge score={candidate.matchScore} />
            </div>
          </div>
          <div className="text-right">
            <p className="heading-lg text-primary-600">{formatMatchScore(candidate.matchScore)}</p>
            <p className="body-sm text-gray-500">Match Score</p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Progress value={candidate.matchScore * 100} className="h-2" />
        </div>

        <div className="space-y-3">
          <div className="flex items-start gap-2">
            <Code className="w-5 h-5 text-primary-600 mt-0.5 flex-shrink-0" />
            <div className="flex-1">
              <p className="body-sm font-medium text-gray-700">Skills</p>
              <p className="body-md text-gray-600">{formatSkillsList(candidate.skills)}</p>
            </div>
          </div>

          <div className="flex items-start gap-2">
            <GraduationCap className="w-5 h-5 text-primary-600 mt-0.5 flex-shrink-0" />
            <div className="flex-1">
              <p className="body-sm font-medium text-gray-700">Education</p>
              <p className="body-md text-gray-600">
                {candidate.education.length > 0 ? candidate.education[0] : "Not specified"}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2">
            <Briefcase className="w-5 h-5 text-primary-600 mt-0.5 flex-shrink-0" />
            <div className="flex-1">
              <p className="body-sm font-medium text-gray-700">Experience</p>
              <p className="body-md text-gray-600">{formatExperienceYears(candidate.experienceYears)}</p>
            </div>
          </div>
        </div>

        <Button
          variant="outline"
          className="w-full"
          onClick={() => onViewDetails(candidate)}
        >
          View Details
          <ChevronDown className="w-4 h-4 ml-2" />
        </Button>
      </CardContent>
    </Card>
  );
}