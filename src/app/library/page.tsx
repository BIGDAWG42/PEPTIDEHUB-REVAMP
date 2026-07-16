import { Metadata } from "next";
import { LibraryContent } from "./library-content";

export const metadata: Metadata = {
  title: "Peptide Library",
  description: "Browse and search our comprehensive peptide research database.",
};

export default function LibraryPage() {
  return <LibraryContent />;
}
