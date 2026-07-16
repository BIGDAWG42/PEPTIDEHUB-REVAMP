import { Metadata } from "next";
import { Suspense } from "react";
import { ResearchContent } from "./research-content";

export const metadata: Metadata = {
  title: "Research Database",
  description: "Access peer-reviewed peptide research studies and publications or consult the AI assistant.",
};

export default function ResearchPage() {
  return (
    <Suspense fallback={
      <div className="flex h-[200px] items-center justify-center text-xs text-muted-foreground animate-pulse">
        Loading research hub...
      </div>
    }>
      <ResearchContent />
    </Suspense>
  );
}
