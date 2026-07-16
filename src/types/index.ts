export interface Peptide {
  id: string;
  name: string;
  commonNames: string[];
  aliases: string[];
  description: string;
  mechanismOfAction: string;
  researchStatus: string;
  halfLife: string;
  molecularWeight: string;
  casNumber: string;
  storageInformation: string;
  stabilityInformation: string;
  researchCategory: string;
  safetyInformation: string;
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  description: string;
}

export interface Study {
  id: string;
  peptideId: string;
  title: string;
  authors: string;
  publicationYear: number;
  studyType: string;
  summary: string;
  pubmedId: string;
  referenceUrl: string;
}

export interface CalculatorResult {
  volume: number;
  unit: string;
  concentration: number;
  concentrationUnit: string;
}
