"use client";

import {
  Activity,
  AlertTriangle,
  Brain,
  CheckCircle2,
  ChevronRight,
  Database,
  Dna,
  FileArchive,
  FlaskConical,
  LineChart,
  Loader2,
  Microscope,
  ShieldAlert,
  UploadCloud,
} from "lucide-react";
import { DragEvent, useMemo, useState } from "react";
import { buildMockReport } from "@/lib/mock-analysis";
import type {
  AnalysisReport,
  AnalysisState,
  MutationFinding,
  QCMetric,
  SampleInput,
} from "@/lib/analysis-types";

const statusCopy: Record<AnalysisState, string> = {
  idle: "Ready / 待分析",
  validating: "Validating FASTQ / 校验中",
  running: "Hybrid inference / 推理中",
  completed: "Report ready / 报告完成",
};

const platforms: SampleInput["platform"][] = ["Illumina", "MGI", "ONT", "Other"];

export default function Home() {
  const [sample, setSample] = useState<SampleInput>({
    sampleId: "BDQ-2026-001",
    platform: "Illumina",
    notes: "Pulmonary TB isolate, BDQ exposure history unknown.",
  });
  const [state, setState] = useState<AnalysisState>("idle");
  const [report, setReport] = useState<AnalysisReport | null>(null);

  const canRun = Boolean(sample.read1Name && sample.read2Name && sample.sampleId.trim());
  const progress = state === "idle" ? 12 : state === "validating" ? 38 : state === "running" ? 74 : 100;

  function updateSample(patch: Partial<SampleInput>) {
    setSample((current) => ({ ...current, ...patch }));
  }

  function handleRun() {
    if (!canRun || state === "validating" || state === "running") return;

    setReport(null);
    setState("validating");
    window.setTimeout(() => setState("running"), 850);
    window.setTimeout(() => {
      setReport(buildMockReport(sample));
      setState("completed");
    }, 1900);
  }

  return (
    <main className="min-h-screen bg-[#eef3f5] text-slate-950">
      <div className="mx-auto flex min-h-screen w-full max-w-[1500px] flex-col px-4 py-4 sm:px-5 lg:px-7">
        <TopBar state={state} />

        <section className="grid flex-1 gap-4 py-4 lg:grid-cols-[330px_minmax(0,1fr)]">
          <aside className="space-y-4">
            <Panel className="p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-teal-700">
                    Analysis setup
                  </p>
                  <h1 className="mt-1 text-2xl font-semibold tracking-tight">BDQ-HybridTB</h1>
                </div>
                <div className="grid size-11 place-items-center rounded-lg bg-teal-900 text-white">
                  <Dna size={22} />
                </div>
              </div>

              <div className="mt-5 grid gap-3">
                <Field label="Sample ID / 样本编号">
                  <input
                    value={sample.sampleId}
                    onChange={(event) => updateSample({ sampleId: event.target.value })}
                    className="input"
                  />
                </Field>
                <Field label="Sequencing platform / 测序平台">
                  <div className="grid grid-cols-2 gap-2">
                    {platforms.map((platform) => (
                      <button
                        key={platform}
                        onClick={() => updateSample({ platform })}
                        className={`h-9 rounded-md border text-sm font-medium transition ${
                          sample.platform === platform
                            ? "border-teal-800 bg-teal-900 text-white"
                            : "border-slate-200 bg-white text-slate-700 hover:border-teal-500"
                        }`}
                      >
                        {platform}
                      </button>
                    ))}
                  </div>
                </Field>
                <Field label="Notes / 备注">
                  <textarea
                    value={sample.notes}
                    onChange={(event) => updateSample({ notes: event.target.value })}
                    className="input min-h-20 resize-none"
                  />
                </Field>
              </div>
            </Panel>

            <Panel className="p-4">
              <div className="mb-3 flex items-center justify-between">
                <SectionTitle icon={<UploadCloud size={17} />} title="FASTQ Input / 文件输入" />
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
                  Paired-end
                </span>
              </div>
              <div className="grid gap-3">
                <FastqDropzone
                  label="Read 1 / R1"
                  fileName={sample.read1Name}
                  onFile={(name) => updateSample({ read1Name: name })}
                />
                <FastqDropzone
                  label="Read 2 / R2"
                  fileName={sample.read2Name}
                  onFile={(name) => updateSample({ read2Name: name })}
                />
              </div>
              <button
                onClick={() =>
                  updateSample({
                    read1Name: "BDQ-2026-001_R1.fastq.gz",
                    read2Name: "BDQ-2026-001_R2.fastq.gz",
                  })
                }
                className="mt-3 flex h-9 w-full items-center justify-center gap-2 rounded-md border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700 transition hover:border-teal-600 hover:text-teal-800"
              >
                <FileArchive size={16} />
                Load demo pair / 载入示例双端
              </button>
              <button
                onClick={handleRun}
                disabled={!canRun || state === "validating" || state === "running"}
                className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-md bg-teal-900 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                {state === "validating" || state === "running" ? (
                  <Loader2 className="animate-spin" size={17} />
                ) : (
                  <FlaskConical size={17} />
                )}
                Run hybrid analysis / 开始分析
              </button>
            </Panel>

            <Panel className="p-4">
              <SectionTitle icon={<Activity size={17} />} title="Pipeline Status / 流程状态" />
              <div className="mt-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold text-slate-800">{statusCopy[state]}</span>
                  <span className="font-mono text-xs text-slate-500">{progress}%</span>
                </div>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full rounded-full bg-teal-700 transition-all duration-500" style={{ width: `${progress}%` }} />
                </div>
                <div className="mt-4 grid gap-2 text-xs text-slate-600">
                  <StatusRow done={progress >= 38} text="FASTQ integrity check" />
                  <StatusRow done={progress >= 74} text="tb-profiler/snippy compatible variant layer" />
                  <StatusRow done={progress >= 100} text="WHO + CRyPTIC + ML hybrid report" />
                </div>
              </div>
            </Panel>
          </aside>

          <section className="min-w-0 space-y-4">
            <EvidenceHero report={report} state={state} sample={sample} />

            {report ? (
              <ReportView report={report} />
            ) : (
              <EmptyReport canRun={canRun} state={state} />
            )}
          </section>
        </section>
      </div>
    </main>
  );
}

function TopBar({ state }: { state: AnalysisState }) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 pb-3">
      <div className="flex items-center gap-3">
        <div className="grid size-9 place-items-center rounded-lg border border-slate-200 bg-white text-teal-800">
          <Microscope size={19} />
        </div>
        <div>
          <p className="text-sm font-semibold text-slate-950">Bedaquiline Resistance Workbench</p>
          <p className="text-xs text-slate-500">WHO catalogue + CRyPTIC grading + custom ML hybrid prototype</p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Badge tone="neutral">Research use / 科研验证</Badge>
        <Badge tone={state === "completed" ? "good" : "neutral"}>{statusCopy[state]}</Badge>
      </div>
    </header>
  );
}

function EvidenceHero({
  report,
  state,
  sample,
}: {
  report: AnalysisReport | null;
  state: AnalysisState;
  sample: SampleInput;
}) {
  const mutationCount = report?.mutations.filter((mutation) => !mutation.variant.startsWith("No ")).length ?? 0;

  return (
    <Panel className="overflow-hidden">
      <div className="grid gap-4 p-4 xl:grid-cols-[minmax(0,1.5fr)_minmax(320px,0.8fr)]">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="strong">Mutation-first report / 突变优先</Badge>
            <Badge tone="neutral">{sample.sampleId || "Unlabeled sample"}</Badge>
          </div>
          <h2 className="mt-3 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
            Mutation evidence panel / 突变证据面板
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
            Rv0678, atpE, pepQ, mmpL5, and mmpS5 are presented before probability and MIC so reviewers can inspect catalogue evidence and model drivers first.
          </p>
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            <MetricTile label="Reportable variants" value={String(mutationCount)} sublabel="panel genes" />
            <MetricTile
              label="Risk category"
              value={report?.prediction.riskCategory ?? "Pending"}
              sublabel="hybrid model"
            />
            <MetricTile label="Predicted MIC" value={report?.prediction.predictedMic ?? "-"} sublabel="demo output" />
          </div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
          <div className="flex items-center justify-between">
            <SectionTitle icon={<Database size={17} />} title="Evidence stack / 证据栈" />
            <span className="text-xs font-semibold text-slate-500">{state.toUpperCase()}</span>
          </div>
          <div className="mt-4 space-y-3">
            {["WHO catalogue", "CRyPTIC confidence grading", "Custom ML + SHAP", "Clinical caution layer"].map(
              (item, index) => (
                <div key={item} className="flex items-center gap-3">
                  <div className="grid size-7 place-items-center rounded-md bg-white text-xs font-bold text-teal-800 ring-1 ring-slate-200">
                    {index + 1}
                  </div>
                  <span className="text-sm font-medium text-slate-700">{item}</span>
                </div>
              ),
            )}
          </div>
        </div>
      </div>
    </Panel>
  );
}

function ReportView({ report }: { report: AnalysisReport }) {
  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
      <div className="space-y-4">
        <MutationPanel mutations={report.mutations} />
        <QcPanel qc={report.qc} />
      </div>
      <div className="space-y-4">
        <PredictionPanel report={report} />
        <ExplanationPanel report={report} />
        <ClinicalPanel report={report} />
      </div>
    </div>
  );
}

function MutationPanel({ mutations }: { mutations: MutationFinding[] }) {
  return (
    <Panel className="p-4">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <SectionTitle icon={<Dna size={17} />} title="Mutation Panel / 突变面板" />
        <div className="flex gap-2">
          <Badge tone="neutral">Rv0678</Badge>
          <Badge tone="neutral">atpE</Badge>
          <Badge tone="neutral">pepQ</Badge>
          <Badge tone="neutral">mmpL5/S5</Badge>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[700px] border-separate border-spacing-0 text-left text-sm">
          <thead>
            <tr className="text-xs uppercase tracking-[0.12em] text-slate-500">
              <th className="w-[12%] border-b border-slate-200 px-3 py-2">Gene</th>
              <th className="w-[19%] border-b border-slate-200 px-3 py-2">Variant</th>
              <th className="w-[24%] border-b border-slate-200 px-3 py-2">Effect</th>
              <th className="w-[14%] border-b border-slate-200 px-3 py-2">AF / Depth</th>
              <th className="w-[31%] border-b border-slate-200 px-3 py-2">Evidence</th>
            </tr>
          </thead>
          <tbody>
            {mutations.map((mutation) => (
              <tr key={`${mutation.gene}-${mutation.variant}`} className="align-top">
                <td className="border-b border-slate-100 px-3 py-3 font-semibold text-slate-950">{mutation.gene}</td>
                <td className="border-b border-slate-100 px-3 py-3 font-mono text-xs text-slate-800">{mutation.variant}</td>
                <td className="border-b border-slate-100 px-3 py-3 text-slate-700">{mutation.effect}</td>
                <td className="border-b border-slate-100 px-3 py-3 text-slate-700">
                  <span className="font-semibold">{mutation.frequency}</span>
                  <span className="ml-2 text-slate-400">{mutation.depth}x</span>
                </td>
                <td className="border-b border-slate-100 px-3 py-3">
                  <div className="flex flex-col items-start gap-1.5">
                    <EvidenceBadge label={mutation.whoCatalogue} />
                    <EvidenceBadge label={`CRyPTIC ${mutation.crypticGrade}`} />
                  </div>
                  <p className="mt-2 max-w-md text-xs leading-5 text-slate-500">{mutation.interpretation}</p>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}

function QcPanel({ qc }: { qc: QCMetric[] }) {
  return (
    <Panel className="p-4">
      <SectionTitle icon={<CheckCircle2 size={17} />} title="QC Summary / 质控摘要" />
      <div className="mt-4 grid gap-3 md:grid-cols-3">
        {qc.map((metric) => (
          <div key={metric.label} className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">{metric.label}</p>
              <StatusDot status={metric.status} />
            </div>
            <p className="mt-2 text-2xl font-semibold tracking-tight">{metric.value}</p>
            <p className="mt-1 text-xs font-medium text-slate-500">{metric.labelCn}</p>
            <p className="mt-3 text-xs leading-5 text-slate-600">{metric.detail}</p>
          </div>
        ))}
      </div>
    </Panel>
  );
}

function PredictionPanel({ report }: { report: AnalysisReport }) {
  const probability = Math.round(report.prediction.probability * 100);

  return (
    <Panel className="p-4">
      <SectionTitle icon={<ShieldAlert size={17} />} title="Resistance Prediction / 耐药预测" />
      <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 p-4">
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold text-rose-950">Risk category</span>
          <Badge tone="danger">{report.prediction.riskCategory}</Badge>
        </div>
        <div className="mt-4 flex items-end justify-between gap-4">
          <div>
            <p className="text-4xl font-semibold tracking-tight text-rose-950">{probability}%</p>
            <p className="text-xs font-medium text-rose-700">Probability / 概率</p>
          </div>
          <div className="text-right">
            <p className="text-xl font-semibold text-rose-950">{report.prediction.predictedMic}</p>
            <p className="text-xs font-medium text-rose-700">Predicted MIC</p>
          </div>
        </div>
        <div className="mt-4 h-2 rounded-full bg-white">
          <div className="h-full rounded-full bg-rose-600" style={{ width: `${probability}%` }} />
        </div>
      </div>
      <p className="mt-3 font-mono text-xs text-slate-500">{report.prediction.modelVersion}</p>
    </Panel>
  );
}

function ExplanationPanel({ report }: { report: AnalysisReport }) {
  return (
    <Panel className="p-4">
      <SectionTitle icon={<Brain size={17} />} title="AI Explanation / AI解释" />
      <div className="mt-4 space-y-3">
        {report.explanation.importantFeatures.map((feature) => {
          const width = Math.max(12, Math.round(Math.abs(feature.contribution) * 100));
          const positive = feature.contribution > 0;

          return (
            <div key={feature.name}>
              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="font-medium text-slate-800">{feature.name}</span>
                <span className={positive ? "text-rose-700" : "text-teal-700"}>
                  {feature.contribution > 0 ? "+" : ""}
                  {feature.contribution.toFixed(2)}
                </span>
              </div>
              <div className="mt-1 h-2 rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full ${positive ? "bg-rose-500" : "bg-teal-600"}`}
                  style={{ width: `${width}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
      <div className="mt-4 flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 p-3">
        <span className="text-sm font-semibold text-slate-700">SHAP confidence / 置信度</span>
        <span className="text-xl font-semibold text-slate-950">{Math.round(report.explanation.confidence * 100)}%</span>
      </div>
    </Panel>
  );
}

function ClinicalPanel({ report }: { report: AnalysisReport }) {
  return (
    <Panel className="p-4">
      <SectionTitle icon={<AlertTriangle size={17} />} title="Clinical Interpretation / 临床解释" />
      <div className="mt-4 space-y-3">
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-3">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-amber-700">Suggested caution</p>
          <p className="mt-2 text-sm leading-6 text-amber-950">{report.clinical.caution}</p>
        </div>
        <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-white p-3">
          <span className="text-sm font-semibold text-slate-700">Need pDST / 需要表型药敏</span>
          <Badge tone="danger">{report.clinical.pDST}</Badge>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-3">
          <p className="text-sm font-semibold text-slate-700">Potential cross-resistance / 潜在交叉耐药</p>
          <div className="mt-3 space-y-2">
            {report.clinical.crossResistance.map((item) => (
              <div key={item} className="flex items-start gap-2 text-sm text-slate-600">
                <ChevronRight className="mt-0.5 shrink-0 text-teal-700" size={15} />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Panel>
  );
}

function EmptyReport({ canRun, state }: { canRun: boolean; state: AnalysisState }) {
  const active = state === "validating" || state === "running";

  return (
    <Panel className="grid min-h-[430px] place-items-center p-6">
      <div className="max-w-xl text-center">
        <div className="mx-auto grid size-14 place-items-center rounded-lg border border-slate-200 bg-slate-50 text-teal-800">
          {active ? <Loader2 className="animate-spin" size={25} /> : <LineChart size={25} />}
        </div>
        <h3 className="mt-4 text-xl font-semibold tracking-tight">
          {active ? "Hybrid report running / 正在生成报告" : "Awaiting paired FASTQ / 等待双端文件"}
        </h3>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          {canRun
            ? "Run the mock workflow to render mutation evidence, resistance prediction, AI explanation, and clinical interpretation."
            : "Add R1 and R2 files with a sample ID to enable the analysis action."}
        </p>
      </div>
    </Panel>
  );
}

function FastqDropzone({
  label,
  fileName,
  onFile,
}: {
  label: string;
  fileName?: string;
  onFile: (name: string) => void;
}) {
  const inputId = useMemo(() => `fastq-${label.replace(/\W+/g, "-").toLowerCase()}`, [label]);

  function onDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    const file = event.dataTransfer.files.item(0);
    if (file) onFile(file.name);
  }

  return (
    <label
      htmlFor={inputId}
      onDragOver={(event) => event.preventDefault()}
      onDrop={onDrop}
      className="group flex min-h-24 cursor-pointer flex-col justify-between rounded-lg border border-dashed border-slate-300 bg-slate-50 p-3 transition hover:border-teal-600 hover:bg-teal-50/70"
    >
      <input
        id={inputId}
        type="file"
        accept=".fastq,.fq,.gz,.fastq.gz,.fq.gz"
        className="sr-only"
        onChange={(event) => {
          const file = event.target.files?.item(0);
          if (file) onFile(file.name);
        }}
      />
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm font-semibold text-slate-800">{label}</span>
        <FileArchive size={17} className="text-slate-400 group-hover:text-teal-700" />
      </div>
      <p className="mt-3 truncate text-sm text-slate-500">{fileName ?? "Drop or select FASTQ / 拖放或选择文件"}</p>
    </label>
  );
}

function Panel({ className = "", children }: { className?: string; children: React.ReactNode }) {
  return <div className={`rounded-lg border border-slate-200 bg-white shadow-sm ${className}`}>{children}</div>;
}

function SectionTitle({ icon, title }: { icon: React.ReactNode; title: string }) {
  return (
    <div className="flex items-center gap-2 text-sm font-semibold text-slate-950">
      <span className="grid size-7 place-items-center rounded-md bg-slate-100 text-teal-800">{icon}</span>
      <span>{title}</span>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="grid gap-1.5">
      <span className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">{label}</span>
      {children}
    </label>
  );
}

function MetricTile({ label, value, sublabel }: { label: string; value: string; sublabel: string }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3">
      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">{label}</p>
      <p className="mt-2 text-2xl font-semibold tracking-tight text-slate-950">{value}</p>
      <p className="mt-1 text-xs text-slate-500">{sublabel}</p>
    </div>
  );
}

function StatusRow({ done, text }: { done: boolean; text: string }) {
  return (
    <div className="flex items-center gap-2">
      <CheckCircle2 size={15} className={done ? "text-teal-700" : "text-slate-300"} />
      <span>{text}</span>
    </div>
  );
}

function StatusDot({ status }: { status: QCMetric["status"] }) {
  const color = status === "pass" ? "bg-teal-600" : status === "watch" ? "bg-amber-500" : "bg-rose-600";
  return <span className={`size-2.5 rounded-full ${color}`} />;
}

function Badge({ tone, children }: { tone: "neutral" | "good" | "strong" | "danger"; children: React.ReactNode }) {
  const styles = {
    neutral: "border-slate-200 bg-white text-slate-600",
    good: "border-teal-200 bg-teal-50 text-teal-800",
    strong: "border-teal-800 bg-teal-900 text-white",
    danger: "border-rose-200 bg-rose-100 text-rose-800",
  };

  return <span className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${styles[tone]}`}>{children}</span>;
}

function EvidenceBadge({ label }: { label: string }) {
  const riskTone =
    label.includes("High") || label === "Associated"
      ? "border-rose-200 bg-rose-50 text-rose-800"
      : label.includes("Moderate") || label === "Interim"
        ? "border-amber-200 bg-amber-50 text-amber-800"
        : "border-slate-200 bg-slate-50 text-slate-600";

  return <span className={`rounded-md border px-2 py-1 text-xs font-semibold ${riskTone}`}>{label}</span>;
}
