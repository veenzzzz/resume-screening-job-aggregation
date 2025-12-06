import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { MatchBadge } from "./MatchBadge";
import { Briefcase, GraduationCap, Code } from "lucide-react";
import type { CandidateResult } from "@/types/schema";
import { formatMatchScore, formatExperienceYears } from "@/utils/formatters";

interface CandidateDetailModalProps {
  candidate: CandidateResult | null;
  open: boolean;
  onClose: () => void;
}

export function CandidateDetailModal({ candidate, open, onClose }: CandidateDetailModalProps) {
  if (!candidate) return null;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh]">
        <DialogHeader>
          <DialogTitle className="heading-lg">{candidate.fileName}</DialogTitle>
        </DialogHeader>
        
        <ScrollArea className="max-h-[60vh] pr-4">
          <div className="space-y-6">
            {/* Match Score Section */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="heading-xl text-primary-600">{formatMatchScore(candidate.matchScore)}</p>
                  <p className="body-md text-gray-600">Match Score</p>
                </div>
                <MatchBadge score={candidate.matchScore} />
              </div>
              <Progress value={candidate.matchScore * 100} className="h-3" />
            </div>

            <Separator />

            {/* Skills Section */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Code className="w-5 h-5 text-primary-600" />
                <h3 className="heading-sm text-gray-900">Technical Skills</h3>
              </div>
              {candidate.skills.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {candidate.skills.map((skill, index) => (
                    <Badge key={index} variant="secondary" className="body-md">
                      {skill}
                    </Badge>
                  ))}
                </div>
              ) : (
                <p className="body-md text-gray-500">No skills detected</p>
              )}
            </div>

            <Separator />

            {/* Education Section */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <GraduationCap className="w-5 h-5 text-primary-600" />
                <h3 className="heading-sm text-gray-900">Education</h3>
              </div>
              {candidate.education.length > 0 ? (
                <ul className="space-y-2">
                  {candidate.education.map((edu, index) => (
                    <li key={index} className="body-md text-gray-700 flex items-start gap-2">
                      <span className="text-primary-600 mt-1">•</span>
                      <span>{edu}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="body-md text-gray-500">No education information found</p>
              )}
            </div>

            <Separator />

            {/* Experience Section */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Briefcase className="w-5 h-5 text-primary-600" />
                <h3 className="heading-sm text-gray-900">Work Experience</h3>
              </div>
              <p className="body-lg text-gray-700 font-medium">
                {formatExperienceYears(candidate.experienceYears)}
              </p>
              <p className="body-sm text-gray-500 mt-1">Estimated from resume content</p>
            </div>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}