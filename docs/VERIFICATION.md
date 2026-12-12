# AGRISENSE deployment verification

12 December 2026 · [Public production](https://agrisense-two-fawn.vercel.app) · [Function health](https://agrisense-two-fawn.vercel.app/api/health) · [CI history](https://github.com/Divyansh-114/AGRISENSE/actions/workflows/production.yml)

## Coverage

Checks use Node's test runner, HTTP requests with no credentials or automatic redirects, and fresh headless Chrome contexts. The release suite includes seven unit and request tests, 21 calls to the live application, and three browser scenarios. See [API tests](../tests/api.test.js), [live checks](../scripts/verify.js) and [browser checks](../tests/public.spec.js). Dates, prices and weather change with provider updates.

| Feature | Observed result | Scope |
| --- | --- | --- |
| Public access | Passed | Production alias returned HTML and JSON without cookies or an authentication challenge. Direct routes and reloads worked. |
| Navigation | Passed | All eleven sidebar destinations plus sensor detail. Checked page width at 375, 768, 1024 and 1440 CSS pixels. |
| Dashboard | Passed | Weather, dated wheat records and news loaded independently. No device is selected by default. |
| Crop comparison | Passed | Input vector [90, 42, 43, 20.88, 82, 6.5, 203] returned rice. Maize comparison returned seven ranges. Invalid pH returned 422. This checks a nearest-record lookup. |
| Original trained models | Unavailable | The base repository, history and releases contained no weights, preprocessing assets or label files. The separate 38-class notebook did not supply an export. |
| Crop yield | Unavailable | No saved regressor, feature specification, training workflow or yield page in the base project. No yield value is generated. |
| Leaf classifier | Passed on three samples | Public PlantVillage images returned Tomato healthy, Bell pepper bacterial spot and Potato late blight. The independent model has 15 classes. The photos may overlap training data. This test does not measure generalization. |
| Upload validation | Passed | Browser rejected an invalid file and allowed removal. Server tests rejected malformed image bytes, unsupported type, size greater than 4 MB and cross-site submission. |
| Weather | Passed | Kanpur and Delhi returned seven daily entries with temperature and precipitation. Saved location persists across reloads. |
| Market | Passed | Dated UP wheat and rice records, available market table, history and time filters. This is a limited five-state feed with provider-dependent gaps. |
| Fertilizer | Passed with limited coverage | Government references for urea and DAP link to the relevant publications. No local dealer or realtime subsidy feed was supplied. |
| News and schemes | Passed | English and Hindi feeds returned headline links. The directory displayed four official services. Checked that the four portals and two PIB links responded. No application or transaction was submitted. |
| Chat | Passed on supported questions | Weather and wheat queries returned sourced values. Hindi crop insurance led to PMFBY. Semantic topic matching and Hindi keywords have a fixed scope. |
| Settings | Passed | Hindi navigation, dark theme and local profile persisted. Hindi is partial. Raw provider strings and several explanations remain in English. |
| IoT | Passed with a public test channel | Added channel 9, read its published fields and opened its detail route. No private hardware or actual farm channel was available to verify. |
| Errors | Passed | Invalid sensor ID, unknown path, malformed forms, missing inputs and method errors were rejected. Rate-limit expiry was tested locally. |
| Dependencies | Passed | Production build and lint succeeded. npm audit reported no known vulnerabilities in the checked lockfile. |

## Runtime and cost

- Vercel Hobby, one Node 24 function with a 60-second execution cap, plus Vite static output. Vercel reported a 60.91 MB function on the first successful production build. The six model and tokenizer files total 30,139,090 bytes. No GPU service is used.
- A local CPU smoke test measured about 620 ms for the first leaf request and 26 ms for the next. One sentence embedding took about 343 ms initially and 6 ms warm. Process RSS after both model loads was approximately 143 MB. These are single-process observations, not production peak-memory measurements.
- The first public three-image run took 998, 546 and 279 ms end to end. Network conditions and function reuse affect latency. No load test or model accuracy benchmark was performed.
- No purchase or upgrade was made. [Hobby](https://vercel.com/docs/plans/hobby) is for personal, noncommercial projects. [Function limits](https://vercel.com/docs/functions/limitations) include 2 GB memory, a standard 250 MB uncompressed Node bundle and 4.5 MB default request limit. [Open-Meteo](https://open-meteo.com/en/terms) requires noncommercial usage below 10,000 requests daily, 5,000 hourly and 600 per minute. Other public feeds can throttle, sleep or change.
- Deployment uses the [OIDC workflow](../.github/workflows/production.yml). The direct Vercel GitHub App link lacked access. The workflow uses a project-scoped identity and no long-lived deployment token. The original history and [pre-change branch](https://github.com/Divyansh-114/AGRISENSE/tree/codex/backup-before-production-20261212) remain available.

## Reproduction

From a fresh checkout, follow the [development setup](../README.md#development-and-tests). Set `BASE_URL` to the public production origin before running `npm run test:live` and `npm run test:e2e`. The test suite only uses public data and checksum-verified pictures. The browser test stores screenshots under `.local/` and never sends a personal photo.
