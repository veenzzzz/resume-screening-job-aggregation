// Enums for the resume screening application

export enum MatchLevel {
  TOP = "top",
  STRONG = "strong", 
  GOOD = "good",
  FAIR = "fair",
  WEAK = "weak"
}

export enum ProcessingStatus {
  IDLE = "idle",
  UPLOADING = "uploading",
  PROCESSING = "processing",
  COMPLETED = "completed",
  ERROR = "error"
}

export enum FileType {
  PDF = "pdf",
  DOCX = "docx"
}