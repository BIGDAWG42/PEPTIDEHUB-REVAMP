import { Metadata } from "next";
import { CompareContent } from "./compare-content";

export const metadata: Metadata = {
  title: "Compare Peptides",
  description: "Side-by-side comparison of peptide compounds.",
};

export default function ComparePage() {
  return <CompareContent />;
}
