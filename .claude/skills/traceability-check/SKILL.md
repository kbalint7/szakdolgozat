---
name: traceability-check
description: Checks that the requirement → implementation → test chain in docs/traceability.md still matches docs/SPEC.md, the source tree and the latest test run, and that the counts in docs/test-report.md and README.md agree. Use after changing code, tests or docs, before a release, or when asked whether the documentation is in sync with the code.
license: MIT
compatibility: Node.js 22+, pnpm, Docker (the integration and E2E tests need the db container)
metadata:
  author: kbalint7
  version: "1.0.3"
---

# Requirement → code → test traceability check

A recurring check: does every row of the `docs/traceability.md` matrix point to a real requirement, an existing file
and an existing test, and do the test report and the README state the same numbers?

The documentation is in Hungarian. Section names below are quoted as they appear in the files, so search for them
verbatim; write any text you add to those files in Hungarian, matching the surrounding style.

## Steps

1. **Automated check.** From the repository root, run:

   ```bash
   node .claude/skills/traceability-check/scripts/check-traceability.mjs
   ```

   The script has no dependencies. It checks that:
   - every requirement and business-rule ID in `docs/SPEC.md` (e.g. `AUTH-3`, `BR-15`, `NFR-SEC-2`) has a row in the
     matrix, and that the matrix names no ID missing from the SPEC;
   - every file reference in backticks in the matrix exists (shortened paths such as `rules/rule-form.tsx` are
     matched as suffixes of the files in the working tree, tracked or new and not ignored; ambiguous ones are only
     reported as warnings);
   - every `unit/…`, `int/…` and `e2e/…` test reference points to an existing test file.

   It exits non-zero on any error. Fix each error in the matrix (or in the code), then run it again.

2. **Test counts.** Run the test suites and note the number of files and tests for each:

   ```bash
   pnpm test:unit
   pnpm test:integration   # needs the db container: pnpm db:up
   pnpm test:e2e
   ```

3. **Numeric sync.** Compare those numbers with the following places and fix any that differ:
   - `docs/test-report.md`: the *Futtatási környezet* table (versions, date) and the *Összesítés* table;
   - `README.md`: the *Állapot* section (date, test counts);
   - `docs/traceability.md`: the *Tesztek* column of the matching row when a new test was added.

4. **Open defects.** If the change closed an open defect, move it from the *Nyitott hibák és korlátok* table of
   `docs/test-report.md` to its *Lezárt hibák* table.

## Output

Briefly: the script's result, the test counts and the list of files you fixed. Never edit measurement results
(`docs/results/*.json`) and never make up a number: if something did not run, say so.
