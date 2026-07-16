import { Metadata } from "next";
import { Suspense } from "react";
import { CalculatorsContent } from "./calculators-content";

export const metadata: Metadata = {
  title: "Research Calculators",
  description: "Precision reconstitution, unit conversion, and vial calculators for peptide research.",
};

export default function CalculatorsPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center p-12 text-sm text-muted-foreground">
        Loading calculators...
      </div>
    }>
      <CalculatorsContent />
    </Suspense>
  );
}
