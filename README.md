# BDQ-HybridTB

Frontend prototype for a bedaquiline resistance prediction and mutation interpretation workbench.

## Stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- Mock frontend-only analysis data

## Run

```bash
npm install
npm run dev
```

Open `http://127.0.0.1:3000`.

## Prototype Flow

1. Enter or keep the sample metadata.
2. Select paired FASTQ files or use `Load demo pair`.
3. Run the mock hybrid analysis.
4. Review QC, mutation evidence, resistance prediction, AI explanation, and clinical interpretation.

The current implementation does not run FastAPI, PostgreSQL, tb-profiler, snippy, Docker, or a real ML model. Mock data is isolated in `src/lib/mock-analysis.ts` so it can later be replaced with backend calls.
