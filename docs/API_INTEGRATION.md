# AGRISENSE API

The live base is [https://agrisense-two-fawn.vercel.app/api](https://agrisense-two-fawn.vercel.app/api/health). Vite mounts the same handler during development and preview. Browser requests stay on the application's origin and need no sign-in. Each successful response has a `data` property. Errors contain a public `message` and a non-2xx status. Requests to providers are server-side and use fixed HTTPS hosts.

| Method | Path | Input and result |
| --- | --- | --- |
| GET | `/health` | Routing and function liveness. Does not probe dependencies. |
| GET | `/weather?location=Kanpur` | Indian city. Returns matched city, current model estimate, forecast for seven dates, precipitation and summary in IST. |
| GET | `/market/prices`, `/market/history` | Optional `state`, `crop`, exact `market` and `days` (7, 30, 90, 365). Both return current row, market list and series. `summary=1` skips history. |
| GET | `/fertilizers/prices` | Dated national references, bag size, caveats and source links. |
| GET | `/news?lang=hi` | Headlines with publisher links and publication timestamps. English by default. |
| GET | `/schemes` | Official service directory. Verify current eligibility at the linked portal. |
| GET | `/sensors/9` | One public ThingSpeak channel. Returns published labels, raw readings and original timestamp. Channel 9 is a public example independent of the user's farm. |
| POST | `/recommendations` | JSON numeric fields in the table below. Returns counts, comparison crop and empirical ranges. |
| POST | `/recommendations/analyze` | Same fields plus a lowercase `crop` from the first response's `crops` array. |
| POST | `/disease/detect` | Multipart body with exactly one field named `image`. Outputs ordered top three class scores and model ID. |
| POST | `/chatbot/message?lang=en` | JSON with `message` (2–350 characters, up to 160 tokens for MiniLM) and optional Indian city `location`. Returns text and a source or tool link. Each question stands alone. |

## Crop inputs

| Field order | Meaning |
| --- | --- |
| N, P, K | Dataset nutrient ratios. Do not substitute a mass per area. |
| temperature | Air temperature in °C |
| humidity | Relative humidity in percent |
| ph | Soil pH |
| rainfall | Millimetres. The source omits the accumulation period. |

The API rejects missing, non-numeric and out-of-range inputs. It divides each difference by that column's full observed range and sorts records by squared Euclidean distance. The most frequent label among the nearest 15 rows wins. Ties use the nearest matching row. Counts describe the dataset neighborhood. They cannot estimate probability of a successful harvest, agronomic requirements or local yield.

## Safeguards

- Image size is capped at 4,000,000 bytes. JPEG or PNG only, minimum 96 pixels on both axes, 16 million pixels maximum. Sharp checks declared format against decoded metadata, rejects malformed input and normalizes EXIF orientation. Image buffers are used for the request only.
- JSON is limited to 8 KiB. Unsupported media, malformed input and oversized requests return 4xx responses. The hosting platform may reject the body before the handler.
- A bounded in-memory limiter allows 12 inference posts, 12 crop comparisons and 100 reads per client IP per minute per warm instance. It resets on cold starts and is independent across instances. A deployment-wide quota needs shared storage or edge rate limiting.
- Outbound calls have timeouts. Identical reads share a promise and expire after 60 seconds for sensors, 15 minutes for weather and 30 minutes for news and prices. Failed reads are not cached. History can be empty even when price rows are available.
- No arbitrary external URLs, browser tokens or public write access to channels. The service stores no accounts. Preferences and channel IDs are local to each browser.

The original frontend's mock authentication, dummy device registration and fabricated replies have no production counterparts. The previous service layer remains available on the [backup branch](https://github.com/Divyansh-114/AGRISENSE/tree/codex/backup-before-production-20261212).
