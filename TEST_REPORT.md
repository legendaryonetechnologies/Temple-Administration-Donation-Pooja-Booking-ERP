# TEST_REPORT.md — LEO Temple ERP

## Verified Executions (2026-12-23)

| Check | Command | Result | Details |
| --- | --- | --- | --- |
| TypeScript Strict Check | `node node_modules/typescript/bin/tsc --noEmit -p tsconfig.json` | **PASS** | 0 errors |
| ESLint | `node node_modules/eslint/bin/eslint.js src` | **PASS** | 0 errors, 15 `react-hooks/exhaustive-deps` warnings |
| Unit & Integration Tests | `node node_modules/vitest/vitest.mjs run` | **PASS** | 11 / 11 passed (`src/tests/erp.test.ts`, 463ms) |
| Production Build | `node node_modules/vite/bin/vite.js build` | **PASS** | 2,646 modules transformed, built in 15.07s |
| Playwright E2E | `e2e/app.spec.ts` | Not executed | Spec authored; Playwright Chromium browser not invoked in this session |

## Build Output Sizes
- `dist/index.html` — 1.66 kB (gzip: 0.74 kB)
- `dist/assets/index-CnGZpc7c.css` — 26.94 kB (gzip: 6.03 kB)
- `dist/assets/purify.es-BwoZCkIS.js` — 22.03 kB (gzip: 8.77 kB)
- `dist/assets/db-DROkaq-e.js` — 100.97 kB (gzip: 33.06 kB)
- `dist/assets/vendor-ej8gbDIC.js` — 165.44 kB (gzip: 54.07 kB)
- `dist/assets/index.es-B1XdfXv8.js` — 169.71 kB (gzip: 57.54 kB)
- `dist/assets/html2canvas.esm-QH1iLAAe.js` — 202.38 kB (gzip: 48.04 kB)
- `dist/assets/charts-ByPxygCV.js` — 435.16 kB (gzip: 116.81 kB)
- `dist/assets/index-Bq0ymppR.js` — 497.23 kB (gzip: 130.93 kB)
- `dist/assets/export-DVDDOAZP.js` — 784.59 kB (gzip: 256.45 kB)
