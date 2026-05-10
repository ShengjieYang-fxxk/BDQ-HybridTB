import type { AnalysisReport, SampleInput } from "@/lib/analysis-types";

export function buildMockReport(sample: SampleInput): AnalysisReport {
  return {
    sample,
    qc: [
      {
        label: "Mean depth",
        labelCn: "平均深度",
        value: "184x",
        status: "pass",
        detail: "BDQ panel loci above reporting threshold",
      },
      {
        label: "Genome coverage",
        labelCn: "基因组覆盖度",
        value: "97.8%",
        status: "pass",
        detail: "Callable sites sufficient for catalogue lookup",
      },
      {
        label: "Mixed infection",
        labelCn: "混合感染提示",
        value: "Watch",
        status: "watch",
        detail: "Minor allele signals detected at two non-panel loci",
      },
    ],
    mutations: [
      {
        gene: "Rv0678",
        variant: "c.192_193insG",
        effect: "Frameshift / loss-of-function candidate",
        frequency: "81%",
        depth: 166,
        whoCatalogue: "Associated",
        crypticGrade: "High",
        interpretation: "Strong evidence for bedaquiline resistance mechanism via MmpL5-MmpS5 efflux regulation.",
      },
      {
        gene: "pepQ",
        variant: "p.Gln212Arg",
        effect: "Missense",
        frequency: "44%",
        depth: 152,
        whoCatalogue: "Interim",
        crypticGrade: "Moderate",
        interpretation: "Potential modifier; evaluate with MIC and isolate context.",
      },
      {
        gene: "atpE",
        variant: "No reportable variant",
        effect: "Wild type at covered sites",
        frequency: "-",
        depth: 191,
        whoCatalogue: "Not listed",
        crypticGrade: "Unclassified",
        interpretation: "No ATP synthase target mutation detected in this mock run.",
      },
      {
        gene: "mmpL5",
        variant: "p.Ala446Val",
        effect: "Missense, unknown significance",
        frequency: "18%",
        depth: 139,
        whoCatalogue: "Uncertain",
        crypticGrade: "Low",
        interpretation: "Subclonal signal; AI explanation flags possible contribution but evidence remains limited.",
      },
      {
        gene: "mmpS5",
        variant: "No reportable variant",
        effect: "Wild type at covered sites",
        frequency: "-",
        depth: 174,
        whoCatalogue: "Not listed",
        crypticGrade: "Unclassified",
        interpretation: "No companion efflux component mutation detected.",
      },
    ],
    prediction: {
      probability: 0.86,
      riskCategory: "High",
      predictedMic: "0.50 mg/L",
      modelVersion: "hybrid-bdq-demo-0.1",
    },
    explanation: {
      confidence: 0.78,
      importantFeatures: [
        { name: "Rv0678 frameshift", contribution: 0.36, direction: "raises risk" },
        { name: "WHO catalogue evidence", contribution: 0.21, direction: "raises risk" },
        { name: "pepQ p.Gln212Arg", contribution: 0.12, direction: "raises risk" },
        { name: "Panel mean depth", contribution: -0.07, direction: "lowers risk" },
        { name: "mmpL5 subclonal signal", contribution: 0.06, direction: "raises risk" },
      ],
    },
    clinical: {
      caution:
        "High-risk molecular signal. Interpret together with regimen history, phenotypic DST, and local laboratory validation.",
      pDST: "Recommended",
      crossResistance: ["Clofazimine efflux cross-resistance should be considered", "Review other group A/B drug options"],
    },
  };
}
