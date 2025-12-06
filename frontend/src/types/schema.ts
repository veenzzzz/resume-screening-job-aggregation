// Type definitions for resume screening application
import type { ProcessingStatus } from './enums';

// Props types
export interface RootComponentProps {
  initialMinScore?: number;
  maxFileSize?: number;
  acceptedFileTypes?: readonly string[];
  apiEndpoint?: string;
}

export interface CandidateCardProps {
  candidate: CandidateResult;
  onViewDetails: (candidate: CandidateResult) => void;
}

export interface FileUploadProps {
  onFilesSelected: (files: File[]) => void;
  acceptedTypes: readonly string[];
  maxSize: number;
}

// Data types
export interface CandidateResult {
  id: string;
  fileName: string;
  matchScore: number;
  skills: string[];
  education: string[];
  experienceYears: number | null;
}

export interface UploadedFile {
  file: File;
  id: string;
  status: ProcessingStatus;
}

export interface ProcessingResult {
  candidates: CandidateResult[];
  processingTimeMs: number;
  totalProcessed: number;
  totalUploaded?: number;
  failedFiles?: Array<{
    fileName: string;
    error: string;
  }>;
}