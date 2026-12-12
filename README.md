# AGRISENSE

[Open the live app](https://agrisense-two-fawn.vercel.app) · [API health](https://agrisense-two-fawn.vercel.app/api/health) · [API reference](docs/API_INTEGRATION.md) · [Verification report](docs/VERIFICATION.md)

AGRISENSE is a public agricultural dashboard for India. Explore a seven-day forecast, compare dated mandi prices, connect a public sensor channel and screen supported leaf photos. You can use the site without signing in or installing anything.

![AGRISENSE dashboard with a Kanpur forecast, dated wheat prices and agricultural headlines](docs/dashboard.png)

[View the mobile weather screen in dark mode](docs/mobile.png)

## What the tools do

| Tool | Data and scope |
| --- | --- |
| Dashboard | Shows available readings, the most recent crop comparison in the current session, a city forecast, wheat prices and news. Missing data stays empty. |
| Crop comparison | Looks up 15 nearby records from 2,200 augmented observations covering 22 crop labels. Compare another crop's observed ranges. No training or yield regression. |
| Disease detection | Runs a 15-class MobileNetV3 for tomato, potato and bell pepper. Upload one centered JPEG or PNG up to 4 MB and 16 MP. |
| Weather | [Open-Meteo](https://open-meteo.com/) current estimates, daily highs and lows, rain amounts and probabilities in IST. Search an Indian city in Weather or Profile and save it. |
| Market prices | [AGMARKNET](https://data.gov.in/catalog/current-daily-price-various-commodities-various-markets-mandi) via [Mandi API](https://mandi-api.vercel.app/). Per-market daily averages of available modal prices in ₹ per quintal. Coverage and dates vary by crop. |
| Fertilizer prices | Published [urea](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2243036) and [DAP](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2290436) references for the stated period. Local dealer quotes are unavailable. |
| Updates | English and Hindi Google News headlines and links to PM-KISAN, PMFBY, Soil Health Card and e-NAM. |
| AI assistant | MiniLM retrieves supported topics and connects them to the app's weather, prices, news, tools and government resources. Hindi keywords cover common queries. Try “Weather today” or “Wheat market prices”. Open-ended agronomy advice is outside its scope. |
| Sensors | Add a public [ThingSpeak](https://thingspeak.mathworks.com/) ID. Verify the latest timestamp and units before copying values into the comparison form. No private device credentials are needed. |
| Personalization | English and Hindi navigation, selected translated controls, light and dark modes, preferred city and display name saved in this browser. Some content stays in English. |

## Model provenance and limits

The original [AGRISENSE snapshot](https://github.com/Divyansh-114/AGRISENSE/tree/9ea89e2fe37bef62dd0d237e67509f0de4d5dd3e) contained a React UI and mock data. It contained no trained model, encoder, backend or yield module. The separate [Plant Disease notebook](https://github.com/Divyansh-114/PLANT_DISEASE) describes a 38-class MobileNetV2. Its final weights were unavailable. Original accuracy, preprocessing parity and yield predictions are unverified.

This deployment uses separately identified public resources. No models were trained or retrained.

- [PlantVillage MobileNetV3 Small](https://huggingface.co/imaflower/plantvillage-mobilenetv3) by imaflower, MIT. The deployment uses the ONNX graph and its external weights. Resize the short edge to 256, center crop to 224, convert to RGB and normalize with the published channel means and standard deviations. The class order comes from the same revision's training configuration. Outputs are softmax scores. Even an unrelated image can receive a high score. Confirm any diagnosis with a local specialist before treating a crop.
- [Xenova/all-MiniLM-L6-v2](https://huggingface.co/Xenova/all-MiniLM-L6-v2), Apache 2.0. Quantized ONNX sentence embeddings with mean pooling, unit normalization and cosine matching. Low-scoring questions return an error.
- [Crop Recommendation Dataset](https://www.kaggle.com/datasets/atharvaingle/crop-recommendation-dataset) by Atharva Ingle, version 1, [Apache 2.0](server/data/Apache-2.0.txt). Included with normalized line endings. Its NPK ratios and rainfall time basis limit comparison to compatible input data.
- Model files download from pinned revisions during the build. [Checksums](scripts/assets.js) are verified before use. Images and messages stay in the function during inference. No inference-provider account or paid API is needed.

## Architecture

```mermaid
flowchart LR
  Browser[React + Vite on Vercel] -->|same origin /api| API[Node 24 Vercel Function]
  API --> ML[Sharp and ONNX Runtime CPU]
  API --> CSV[Crop reference records]
  API --> Feeds[Open-Meteo, Mandi API, Google News, ThingSpeak]
  Browser --> Prefs[Local browser preferences]
```

[React views](src/pages) use a common [HTTP client](src/services/apiClient.js). The [function](api/index.js) dispatches to [provider and inference modules](server). Client routes and security headers are in [vercel.json](vercel.json). There is no separate Python runtime, database or requirements file.

## Development and tests

Use Node.js 24 and npm from the repository root. The first build needs internet access to fetch approximately 30 MB of verified model assets. On CPU-only Linux set `ONNXRUNTIME_NODE_INSTALL=skip` before installation to skip optional GPU downloads.

```sh
npm ci
npm run build
npm run lint
npm test
npm run dev -- --port 5176
```

Open the local URL printed by Vite. The development server and `npm run preview` mount the same API as the public site. Keep the server running for the following checks. The default test port is 5176. Set `BASE_URL` to match your server.

```sh
npm run test:live
npm run test:e2e
```

The live suite retrieves three checksum-verified [PlantVillage](https://github.com/spMohanty/PlantVillage-Dataset) photos into the ignored `.local` folder. Browser tests use installed Google Chrome with Playwright. Live providers must be reachable. Repeated tests can hit rate limits.

## Deployment and configuration

The [production workflow](.github/workflows/production.yml) checks pushes to `main`, then exchanges GitHub OIDC for a short-lived Vercel deployment credential. Its policy is restricted to this repository, workflow, branch and project. The project root is the repository root. Vercel runs `npm run build` and serves `dist` plus the Node function.

| Variable | Where it is used |
| --- | --- |
| `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` | GitHub Actions repository variables for deployment only |
| `VERCEL_TOKEN` | Temporary token provided by the authentication action during the deploy job |
| `ONNXRUNTIME_NODE_INSTALL` | CPU-only install setting supplied by CI and Vercel |
| `BASE_URL` | Optional live test target, for example `https://agrisense-two-fawn.vercel.app` |

No runtime secret or `VITE_*` variable is required. Never put keys into the browser bundle. This release uses [Vercel Hobby](https://vercel.com/docs/plans/hobby) for personal noncommercial use. The [free weather API](https://open-meteo.com/en/terms) also restricts commercial use and request volume. Free services may throttle or become unavailable.

Maintained by [Divyansh Saini](https://github.com/Divyansh-114).
