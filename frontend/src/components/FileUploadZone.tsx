import { useCallback, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CloudUpload, FileText, Trash } from "lucide-react";
import type { UploadedFile } from "@/types/schema";

interface FileUploadZoneProps {
  files: UploadedFile[];
  onFilesSelected: (files: File[]) => void;
  onRemoveFile: (fileId: string) => void;
  acceptedTypes: readonly string[];
  maxSize: number;
}

export function FileUploadZone({
  files,
  onFilesSelected,
  onRemoveFile,
  acceptedTypes,
  maxSize
}: FileUploadZoneProps) {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const droppedFiles = Array.from(e.dataTransfer.files);
    const validFiles = droppedFiles.filter(file => {
      const extension = `.${file.name.split('.').pop()?.toLowerCase()}`;
      return acceptedTypes.includes(extension) && file.size <= maxSize;
    });
    
    if (validFiles.length > 0) {
      onFilesSelected(validFiles);
    }
  }, [acceptedTypes, maxSize, onFilesSelected]);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = e.target.files ? Array.from(e.target.files) : [];
    if (selectedFiles.length > 0) {
      onFilesSelected(selectedFiles);
    }
  }, [onFilesSelected]);

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="space-y-4">
      <Card
        className={`p-8 border-2 border-dashed transition-colors ${
          isDragging ? "border-primary-500 bg-primary-50" : "border-gray-300 hover:border-gray-400"
        }`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <div className="flex flex-col items-center justify-center text-center space-y-4">
          <CloudUpload className="w-12 h-12 text-gray-400" />
          <div>
            <p className="heading-sm text-gray-700">Drag & drop PDF or DOCX files here</p>
            <p className="body-md text-gray-500 mt-1">or click to browse</p>
          </div>
          <input
            type="file"
            multiple
            accept={acceptedTypes.join(",")}
            onChange={handleFileInput}
            className="hidden"
            id="file-upload"
          />
          <Button asChild variant="outline">
            <label htmlFor="file-upload" className="cursor-pointer">
              Browse Files
            </label>
          </Button>
          <p className="body-sm text-gray-400">
            Max file size: {formatFileSize(maxSize)}
          </p>
        </div>
      </Card>

      {files.length > 0 && (
        <div className="space-y-2">
          <p className="label-text">Uploaded Files ({files.length})</p>
          {files.map((uploadedFile) => (
            <Card key={uploadedFile.id} className="p-3 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <FileText className="w-5 h-5 text-primary-600" />
                <div>
                  <p className="body-md font-medium text-gray-900">{uploadedFile.file.name}</p>
                  <p className="body-sm text-gray-500">{formatFileSize(uploadedFile.file.size)}</p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onRemoveFile(uploadedFile.id)}
              >
                <Trash className="w-4 h-4 text-danger-600" />
              </Button>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}