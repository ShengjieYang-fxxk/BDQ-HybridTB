export type AnalysisState = "idle" | "validating" | "running" | "completed";

export type SampleInput = {
  sampleId: string;
  platform: "Illumina" | "MGI" | "ONT" | "Other";
  notes: string;
  read1Name?: string;
  read2Name?: string;
};

export type QCMetric = {
  label: string;
  labelCn: string;
  value: string;
  status: "pass" | "watch" | "fail";
  detail: string;
};

export type MutationFinding = {
  gene: "Rv0678" | "atpE" | "pepQ" | "mmpL5" | "mmpS5";
  variant: string;
  effect: string;
  frequency: string;
  depth: number;
  whoCatalogue: "Associated" | "Interim" | "Uncertain" | "Not listed";
  crypticGrade: "High" | "Moderate" | "Low" | "Unclassified";
  interpretation: string;
};

export type ResistancePrediction = {
  probability: number;
  riskCategory: "Low" | "Intermediate" | "High";
  predictedMic: string;
  modelVersion: string;
};

export type AIExplanation = {
  confidence: number;
  importantFeatures: Array<{
    name: string;
    contribution: number;
    direction: "raises risk" | "lowers risk";
  }>;
};

export type ClinicalInterpretation = {
  caution: string;
  pDST: "Recommended" | "Consider" | "Not urgent";
  crossResistance: string[];
};

export type AnalysisReport = {
  sample: SampleInput;
  qc: QCMetric[];
  mutations: MutationFinding[];
  prediction: ResistancePrediction;
  explanation: AIExplanation;
  clinical: ClinicalInterpretation;
};
