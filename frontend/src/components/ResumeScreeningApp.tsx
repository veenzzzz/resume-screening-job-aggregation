import { useState, useCallback, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { FileUploadZone } from "./FileUploadZone";
import { CandidateCard } from "./CandidateCard";
import { CandidateDetailModal } from "./CandidateDetailModal";
import { EmptyState } from "./EmptyState";
import { Download, Sparkles, CircleAlert, Settings as SettingsIcon } from "lucide-react";
import { loadSettings } from "@/utils/settings";
import type {
  UploadedFile,
  CandidateResult,
  RootComponentProps,
  ProcessingResult
} from "@/types/schema";
import { ProcessingStatus } from "@/types/enums";

export function ResumeScreeningApp({
  initialMinScore = 0.0,
  maxFileSize = 10485760,
  acceptedFileTypes = [".pdf", ".docx"],
  apiEndpoint
}: RootComponentProps) {
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [jobDescription, setJobDescription] = useState("");
  const [minScore, setMinScore] = useState(initialMinScore);
  const [processingStatus, setProcessingStatus] = useState<ProcessingStatus>(ProcessingStatus.IDLE);
  const [candidates, setCandidates] = useState<CandidateResult[]>([]);
  const [selectedCandidate, setSelectedCandidate] = useState<CandidateResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const settings = useMemo(() => loadSettings(), []);
  const resolvedEndpoint = apiEndpoint ?? import.meta.env.VITE_API_ENDPOINT ?? "/api/process-resumes";

  const handleFilesSelected = useCallback((newFiles: File[]) => {
    const uploadedFiles: UploadedFile[] = newFiles.map(file => ({
      file,
      id: `${file.name}-${Date.now()}`,
      status: ProcessingStatus.IDLE
    }));
    setFiles(prev => [...prev, ...uploadedFiles]);
  }, []);

  const handleRemoveFile = useCallback((fileId: string) => {
    setFiles(prev => prev.filter(f => f.id !== fileId));
  }, []);

  const handleProcessResumes = useCallback(async () => {
    setError(null);
    setSelectedCandidate(null);
    
    if (files.length === 0) {
      setError("Please upload at least one resume.");
      return;
    }
    
    if (!jobDescription.trim()) {
      setError("Please provide a job description.");
      return;
    }

    setProcessingStatus(ProcessingStatus.PROCESSING);
    setFiles(prev => prev.map(file => ({ ...file, status: ProcessingStatus.PROCESSING })));

    const formData = new FormData();
    formData.append("job_description", jobDescription);
    formData.append("min_score", String(minScore));
    files.forEach(uploadedFile => {
      formData.append("files", uploadedFile.file, uploadedFile.file.name);
    });

    try {
      const response = await fetch(resolvedEndpoint, {
        method: "POST",
        body: formData,
        // Don't set Content-Type header, let browser set it with boundary for multipart/form-data
      }).catch((networkError) => {
        // Handle network errors (connection refused, CORS, etc.)
        throw new Error(
          `Failed to connect to the server. Please ensure the API server is running at ${resolvedEndpoint}. ` +
          `Error: ${networkError.message}`
        );
      });

      if (!response.ok) {
        let message = `Unable to process resumes (status ${response.status}).`;
        try {
          const payload = await response.json();
          if (payload?.detail) {
            message = payload.detail;
          } else if (payload?.message) {
            message = payload.message;
          }
        } catch {
          // If response is not JSON, try to get text
          try {
            const text = await response.text();
            if (text) {
              message = text;
            }
          } catch {
            // ignore text parsing issues
          }
        }
        throw new Error(message);
      }

      const payload: ProcessingResult = await response.json();
      
      // Show warnings if some files failed
      if (payload.failedFiles && payload.failedFiles.length > 0) {
        const failedNames = payload.failedFiles.map((f: any) => f.fileName).join(", ");
        setError(
          `Warning: Some files could not be processed: ${failedNames}. ` +
          `Successfully processed ${payload.totalProcessed || 0} out of ${payload.totalUploaded || files.length} files.`
        );
      }
      
      const sanitizedCandidates = (payload.candidates ?? [])
        .map((candidate, index) => ({
          ...candidate,
          id: candidate.id || `${candidate.fileName}-${index}`,
          skills: candidate.skills ?? [],
          education: candidate.education ?? [],
          experienceYears: candidate.experienceYears ?? null
        }));

      setCandidates(sanitizedCandidates);
      setProcessingStatus(ProcessingStatus.COMPLETED);
      setFiles(prev => prev.map(file => ({ ...file, status: ProcessingStatus.COMPLETED })));
    } catch (err) {
      console.error("Error processing resumes:", err);
      setCandidates([]);
      setProcessingStatus(ProcessingStatus.ERROR);
      setFiles(prev => prev.map(file => ({ ...file, status: ProcessingStatus.ERROR })));
      
      // Provide more helpful error messages
      let errorMessage = "Something went wrong while processing resumes.";
      if (err instanceof Error) {
        errorMessage = err.message;
        // Check for common network errors
        if (err.message.includes("Failed to fetch") || err.message.includes("NetworkError") || 
            err.message.includes("Cannot connect") || err.message.includes("ECONNREFUSED")) {
          errorMessage = `Cannot connect to the API server. Please ensure the server is running. ` +
            `Trying to reach: ${resolvedEndpoint}. ` +
          ` To fix this: 1) Open a terminal in the project root, 2) Run: python -m uvicorn api_server:app --reload --port 8002, ` +
            `3) Or use the start_api_server.bat file (Windows) or start_api_server.sh (Linux/Mac), ` +
            `4) Wait for the server to start, then try again. ` +
            `You can verify the server is running by visiting: http://localhost:8002/api/health`;
        }
      }
      setError(errorMessage);
    }
  }, [files, jobDescription, minScore, resolvedEndpoint]);

  const handleClearResults = useCallback(() => {
    setCandidates([]);
    setFiles([]);
    setJobDescription("");
    setProcessingStatus(ProcessingStatus.IDLE);
    setError(null);
    setSelectedCandidate(null);
  }, []);

  const handleExportToPdf = useCallback(async () => {
    if (files.length === 0) {
      setError("Please upload at least one resume.");
      return;
    }
    
    if (!jobDescription.trim()) {
      setError("Please provide a job description.");
      return;
    }

    setProcessingStatus(ProcessingStatus.PROCESSING);

    const formData = new FormData();
    formData.append("job_description", jobDescription);
    formData.append("min_score", String(minScore));
    files.forEach(uploadedFile => {
      formData.append("files", uploadedFile.file, uploadedFile.file.name);
    });

    try {
      const exportEndpoint = resolvedEndpoint.replace("/process-resumes", "/export-pdf");
      const response = await fetch(exportEndpoint, {
        method: "POST",
        body: formData
      });

      if (!response.ok) {
        let message = `Unable to export PDF (status ${response.status}).`;
        try {
          const payload = await response.json();
          if (payload?.detail) {
            message = payload.detail;
          }
        } catch {
          // ignore JSON parsing issues
        }
        throw new Error(message);
      }

      // Download the file
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "candidate_rankings.pdf";
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      setProcessingStatus(ProcessingStatus.COMPLETED);
    } catch (err) {
      console.error(err);
      setProcessingStatus(ProcessingStatus.ERROR);
      setError(err instanceof Error ? err.message : "Something went wrong while exporting the PDF report.");
    }
  }, [files, jobDescription, minScore, resolvedEndpoint]);

  const filteredCandidates = candidates.filter(c => c.matchScore >= minScore);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center gap-3 justify-between">
            <Sparkles className="w-8 h-8 text-primary-600" />
            <div className="flex-1 ml-2">
              <h1 className="heading-xl text-gray-900">{settings.companyName}</h1>
              <p className="body-md text-gray-600">{settings.companyTagline}</p>
            </div>
            <button className="inline-flex items-center gap-2 border rounded px-3 py-2" onClick={()=>{
              window.dispatchEvent(new Event("open-settings"));
            }}>
              <SettingsIcon className="w-4 h-4" /> Settings
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Sidebar - Upload & Settings */}
          <div className="lg:col-span-1 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="heading-md">Upload Resumes</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <FileUploadZone
                  files={files}
                  onFilesSelected={handleFilesSelected}
                  onRemoveFile={handleRemoveFile}
                  acceptedTypes={acceptedFileTypes}
                  maxSize={maxFileSize}
                />
                <div className="rounded-lg border border-primary-200 bg-primary-50 px-4 py-3">
                  <p className="body-sm font-semibold text-primary-900">
                    "Upload your resume to get accurate candidate matching."
                  </p>
                  <p className="body-sm text-primary-800 mt-1">
                    "System will only show results based on the uploaded resume."
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="heading-md">Job Description</CardTitle>
              </CardHeader>
              <CardContent>
                <Textarea
                  placeholder="Paste the job description here..."
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  rows={8}
                  className="resize-none"
                />
                <p className="body-sm text-gray-500 mt-2">
                  {jobDescription.length} characters
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="heading-md">Minimum Match Score</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <Label>Threshold</Label>
                    <span className="body-sm font-medium text-primary-600">
                      {(minScore * 100).toFixed(0)}%
                    </span>
                  </div>
                  <Slider
                    value={[minScore * 100]}
                    onValueChange={([value]) => setMinScore(value / 100)}
                    max={100}
                    step={1}
                    className="w-full"
                  />
                </div>
              </CardContent>
            </Card>

            <Button
              className="w-full"
              size="lg"
              onClick={handleProcessResumes}
              disabled={processingStatus === ProcessingStatus.PROCESSING}
            >
              {processingStatus === ProcessingStatus.PROCESSING ? "Processing..." : "Process & Rank Candidates"}
            </Button>

            {error && (
              <Alert variant="destructive">
                <CircleAlert className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
          </div>

          {/* Right Content - Results */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="heading-lg text-gray-900">Ranked Candidates</h2>
                <p className="body-md text-gray-600">
                  {filteredCandidates.length} {filteredCandidates.length === 1 ? "candidate" : "candidates"} match your criteria
                </p>
              </div>
              {candidates.length > 0 && (
                <div className="flex gap-2">
                  <Button variant="outline" onClick={handleExportToPdf} disabled={processingStatus === ProcessingStatus.PROCESSING}>
                    <Download className="w-4 h-4 mr-2" />
                    Export PDF Report
                  </Button>
                  <Button variant="outline" onClick={handleClearResults}>
                    Clear Results
                  </Button>
                </div>
              )}
            </div>

            {processingStatus === ProcessingStatus.PROCESSING && (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <Card key={i}>
                    <CardContent className="p-6 space-y-3">
                      <Skeleton className="h-6 w-3/4" />
                      <Skeleton className="h-4 w-1/2" />
                      <Skeleton className="h-2 w-full" />
                      <div className="flex gap-2">
                        <Skeleton className="h-8 w-20" />
                        <Skeleton className="h-8 w-20" />
                        <Skeleton className="h-8 w-20" />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

            {processingStatus !== ProcessingStatus.PROCESSING && candidates.length === 0 && (
              <EmptyState
                title="No resumes uploaded yet"
                description="Start by uploading candidate resumes and entering a job description to see ranked results"
              />
            )}

            {processingStatus !== ProcessingStatus.PROCESSING && filteredCandidates.length === 0 && candidates.length > 0 && (
              <EmptyState
                title="No candidates match your criteria"
                description="Try lowering the minimum match score threshold to see more results"
              />
            )}

            {processingStatus !== ProcessingStatus.PROCESSING && filteredCandidates.length > 0 && (
              <div className="space-y-4">
                {filteredCandidates.map((candidate) => (
                  <CandidateCard
                    key={candidate.id}
                    candidate={candidate}
                    onViewDetails={setSelectedCandidate}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Candidate Detail Modal */}
      <CandidateDetailModal
        candidate={selectedCandidate}
        open={selectedCandidate !== null}
        onClose={() => setSelectedCandidate(null)}
      />
    </div>
  );
}