import { Card, CardContent } from "@/components/ui/card";
import { CloudUpload } from "lucide-react";

interface EmptyStateProps {
  title: string;
  description: string;
}

export function EmptyState({ title, description }: EmptyStateProps) {
  return (
    <Card className="border-2 border-dashed">
      <CardContent className="flex flex-col items-center justify-center py-12">
        <CloudUpload className="w-16 h-16 text-gray-300 mb-4" />
        <h3 className="heading-md text-gray-700 mb-2">{title}</h3>
        <p className="body-md text-gray-500 text-center max-w-md">{description}</p>
      </CardContent>
    </Card>
  );
}