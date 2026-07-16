import { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPeptideById, getPeptides } from "../actions";
import { ProfileContent } from "./profile-content";

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const res = await getPeptideById(id);

  if (!res.success || !res.data) {
    return {
      title: "Profile Not Found",
    };
  }

  const peptide = res.data;
  return {
    title: `${peptide.name} Research Profile`,
    description: `Scientific specifications, mechanism of action, storage protocols, and PubMed studies for ${peptide.name}.`,
  };
}

export async function generateStaticParams() {
  const res = await getPeptides();
  if (res.success && res.data) {
    return res.data.map((peptide: any) => ({
      id: peptide.name.toLowerCase(),
    }));
  }
  return [];
}

export default async function PeptideProfilePage({ params }: PageProps) {
  const { id } = await params;
  const res = await getPeptideById(id);

  if (!res.success || !res.data) {
    notFound();
  }

  return <ProfileContent peptide={res.data} />;
}
