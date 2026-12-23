---
applyTo: "**"
---

# Prove CI before "done"

Never claim a change is done, reviewable, or CI-safe without **local proof** of the same gates GitHub Actions runs.

- **`pnpm build`** is mandatory after TS/React/Next edits (this is **Next.js Production Build**: `next build --webpack` + production `tsc`). Vitest alone is not enough.
- Run affected Vitest files as well; they do not replace `pnpm build`.
- If a gate cannot be run, say so. Do not imply CI will pass.
- If the PR checks are red, fix from the job log. You are not done.
