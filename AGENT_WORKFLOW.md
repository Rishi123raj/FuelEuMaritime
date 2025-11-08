# AI Agent Workflow Log

## Agents Used
- GitHub Copilot (VSCode) — inline completions & boilerplate
- ChatGPT (assistant) — architecture review, algorithms, docs
- Claude Code (local) — refactor suggestions (used ad-hoc)

## Prompts & Outputs
- Example prompt: "Write computeCB TypeScript function with TARGET=89.3368 and MJ_PER_TON=41000"
- Copilot produced the initial snippet; I validated numeric correctness and units.

## Validation / Corrections
- Verified units (grams vs tonnes) and persisted CB as grams.
- Added transaction safety in `setBaseline`.
- Wrote unit tests for `computeCB`.

## Observations
- Agents saved scaffolding time but hallucinated some DB column names; manual review required.
- Best approach: use agents for drafts, validate with tests and run manual review.

## Best Practices
- Keep core domain free of framework deps.
- Validate agent outputs with tests and small runs.
