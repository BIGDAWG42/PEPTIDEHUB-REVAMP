import { Metadata } from "next";
import { PageHeader } from "@/components/page-header";
import { AiAssistant } from "@/app/research/ai-assistant";

export const metadata: Metadata = {
  title: "AI Research Assistant",
  description: "Consult our AI scientific assistant for peptide research guidance.",
};

export default function AssistantPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Research Assistant"
        description="Ask questions about peptide compounds, mechanisms, study summaries, and reconstitution rules"
      />
      <AiAssistant />
    </div>
  );
}
