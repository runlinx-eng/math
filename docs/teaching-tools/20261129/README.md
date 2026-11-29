# Eight teaching-tool templates — recovered reference / migration preflight (#378)

Current source base: fb9e213b024d0f3bdda4554980d4d960c5efed3d. This checkpoint restores the prior independent HTML preview (46,697 UTF-8 bytes, 27 representative source task IDs, eight families). The previous conversation reported 1,044 Chromium assertions across three viewport sizes; the original ZIP and receipts were not available in this context, so this run does not reproduce or re-certify those checks.

## Actual scope after checking the original source registrations and current curriculum mapping

- stage3-extension: 12 representative positions
- lower-primary: 5 representative positions
- stage3-main: 7 representative positions
- thinking-unmapped: 2 representative positions
- outside-primary: 1 representative positions

Only the seven stage3-main representative positions are first production contract-review candidates. The other 20 remain reference examples, including extension, lower-primary, and thinking/outside-primary tasks. A template's reusable visual pattern is not a production math model. Keep the existing V54 shell, original source IDs/task semantics, grading, event replay, attempts, State-v2, backup/restore, Next/Retry, and strict evidence rules. No fourth-tier changes or deployment.

## Run on a complete checkout

```sh
node --test tests/teaching-tool-template-candidates.test.mjs
node scripts/teaching-tool-inventory.mjs > /tmp/math-tool-inventory.json
node scripts/teaching-tool-template-candidates.mjs < /tmp/math-tool-inventory.json > /tmp/math-tool-candidates.json
```

The report joins only real native positions by original session/index, source node, curriculum scope and original type/op/mode. It rejects mismatches and changed source blobs. Similar variants are leads for independent mathematical-contract review, not authorized or automatically migrated positions; practice and bridge positions are never included. The HTML stays under docs as a standalone experiment, outside the production runtime. Its alternate completion checks and session-local state must not be imported as production grading or persistence.

## Next implementation boundary

1. Run the runtime audit and inspect the exact review queue by original mathematical contract; resolve any mismatch without weakening gates.
2. Integrate the five represented main-scope modes (equivalent fractions, ratios, unit-step number line, prism net, bag probability) via original production views and controls, preserving model events and grading. Any topology/operation contract or record incompatibility needs independent treatment, not a generic replacement.
3. Expand to compatible main-scope positions only, after real wrong/correct/retry/Next and State-v2/backup/offline regression, with original source and evidence contracts intact. Other template families remain reference until actual main-scope candidates are independently established.
4. Latest-HEAD CI and new-main regression are mandatory. User requested no intermediate manual validation; do not report children's understanding or Mac manual verification as complete.

This checkpoint is **not production integration**. No full checkout was accessible locally (GitHub DNS failed), so local preflight and runtime/Chromium tests were not run in this session. The new tests are intended for the actual repository checkout/CI.

## PR #407 checkpoint: reviewed production view changes and historical pins

At HEAD `8dc9281c6d0fc95d0dd59c9cb4e036aa5e0fef0f`, Chromium smoke, p9-thinking-feedback, p10-learning-continuity and the seven-position teaching-tool-production suite passed (run 46225966163). The Node run reported 2,434 passing and 13 failing of 2,447 tests. All 13 reported failures were exact historical view-file SHA-256 checks; a second pinned view in the cube-fraction navigation fixture also requires the current B37 pin. These are deliberate view changes, not permission to change the historic task or evidence fixtures.

The reviewed B16 change adds whole-unit guides to the existing number line; B17 keeps the same quantity color and labels saved names; B37 adds allocation counts and clarifies reassignment. The PR also changes B22 bag composition and sequencing, and B27 fold/unfold controls. Model, source task, grading and persistence files are unchanged by this PR. Preserve historical fixture hashes and historical acceptance records. A narrowly scoped test helper maps only the three exact old view hashes to fixed new hashes; all other file and task hashes continue to be checked. No hash is generated from the file under test as its expected value. The full latest-HEAD CI remains required; no claim of fresh historical browser acceptance or deployment.
