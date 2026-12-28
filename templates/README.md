# Production-Ready n8n AI Video Workflow Templates (`lxmone.xyz`)

Four drop-in-importable `.json` workflow templates — including our **100% Cloud-Native end-to-end daily Shorts factory** (built exclusively with native n8n nodes so both **n8n Cloud** and self-hosted builders can run it immediately) plus three zero-loop templates built for [`n8n-nodes-lxmone`](../README.md). Each workflow runs on **1 single `lxmone.xyz` API key** (covering LLM scripting, multi-reference image generation/editing, flat-rate & flagship AI video, and speech synthesis), with explicit `unverified` billing safety guards so paid video jobs are never blindly resubmitted.

---

## Old Popular n8n Patterns vs. Upgraded `n8n-nodes-lxmone` Templates

| Workflow Template | Old Popular n8n Pattern (fal.ai / kie.ai / Runway + OpenAI + ElevenLabs + Suno) | Our Upgraded `lxmone.xyz` Template | Key Advantage | Transparent USD Cost / Run |
| --- | --- | --- | --- | --- |
| [**04 — Daily RSS Trend to 30s Faceless Shorts Factory (Cloud-Native)**](./04-daily-reddit-to-shorts-auto-factory-cloud-native.json) | 4 separate API keys; no topic deduplication; blind rendering with no spend approval; `$3.00–$12.00 / 30s` | **37 built-in n8n nodes** (zero community nodes required, 100% **n8n Cloud** compatible): Daily Schedule -> Google Sheets dedup -> built-in `RSS Feed Read` (Reddit/HN/News/any RSS) -> `gpt-6.2-sol` virality gate -> **Telegram Human-in-the-Loop approval** -> parallel 30s video (`minimax-h3-30s` / `seedance-2.6-flash-t` / `wan3.0-fixed` / `seedance-2.6-t`) + 9:16 `seedream-5.5` cover + `seed-tts-3.0` MP3 voice -> Google Drive archive + Sheets ledger + Telegram delivery & parallel billing-guard alert | **Runs on n8n Cloud today** (zero `NoOp` placeholders, full HITL cost gate) | **~$0.23** (`minimax-h3-30s`), **~$0.87** (`seedance-2.6-flash-t`), **~$1.31** (`wan3.0-fixed`), or **~$1.53** (`seedance-2.6-t`) |
| [**01 — Zero-Loop 30s Faceless Shorts & Reels Factory**](./01-faceless-shorts-30s-flat-rate-factory.json) | 20–24 nodes across 4 separate API keys; 6–8 node manual `HTTP Submit -> Wait -> Poll -> Switch` loop; raw PCM TTS needing FFmpeg; per-second video costing **$3.00–$12.00 / 30s** | **15 functional nodes** (+7 Sticky Notes), **1 API key**, built-in auto-polling, parallel video + voice + optional BGM, `IF` billing guard | **5–9 nodes saved** (zero polling loops) | **~$0.23** (`minimax-h3-30s` flat 30s) or **~$1.31** (`wan3.0-fixed` flat 30s) |
| [**02 — 1 Product Photo -> 3 Vertical TikTok Shop / Reels UGC Video Ads**](./02-product-photo-to-3-tiktok-ugc-ads.json) | 23–27 nodes; single-frame I2V where product shape/logo drifts; brittle Wait+Poll loops inside `Split In Batches`; no pre-flight URL validation; **$4.50–$9.00 for 3 ads** | **17 functional nodes** (+4 Sticky Notes), **1 API key**, HTTPS pre-flight guard, **dual-anchor reference locking** (`[product_photo_url, scene_image_url]`) via `seedream-5.5` -> `minimax-h3-8s` / `seedance2.5-720s`, live USD ledger | **6–10 nodes saved** | **~$0.28 for all 3 ads** (`~$0.093 / ad` on `minimax-h3-8s`) or **~$1.57** (`seedance2.5-720s` native audio) |
| [**03 — Multi-Shot AI Short Drama / Storyboard Pipeline**](./03-multi-shot-short-drama-continuity-pipeline.json) | 24–30 nodes; text-only shots causing character morphing every cut; blind `retryOnFail` risking silent double-billing on multi-shot loops; **$6.00–$18.00 / 4-shot episode** | **16 functional nodes** (+4 Sticky Notes), **1 API key**, `seedream-5.5` 3-view character turnaround anchor + per-shot keyframe fusion, deterministic `Idempotency-Key`, **3-way `Switch` billing safety guard** (`completed` vs `unverified` vs `failed`), FFmpeg concat manifest | **8–14 nodes saved** | **~$0.40** (`minimax-h3-8s`), **~$1.24** (`happywan`), **~$1.68** (`pixverse-v7`), or **~$2.12** (`seedance2.5h` 720p) |

> **Cost Estimator:** Customize resolutions, durations, and models anytime at the live [AI Video API Cost Calculator](https://lxmone.xyz/tools/ai-video-api-cost-calculator) or inspect [lxmone.xyz Pricing](https://lxmone.xyz/pricing).

---

## 3-Step Import Guide (Under 60 Seconds)

1. **Install the Community Node**
   - In n8n, open **Settings -> Community Nodes -> Install** and enter `n8n-nodes-lxmone` (or install from source via `npm install n8n-nodes-lxmone`).
2. **Add 1 Single Credential (`lxmone.xyz API`)**
   - Go to **Credentials -> Add Credential -> `lxmone.xyz API`**.
   - Paste your API key from [`lxmone.xyz`](https://lxmone.xyz/pricing) (leave Base URL as `https://lxmone.xyz`).
   - This single credential authenticates **both** the `lxmone.xyz` node and the built-in `HTTP Request` LLM planner node (`/v1/chat/completions`).
3. **Import Any Template JSON & Run**
   - In n8n, click **Workflows -> Add Workflow -> Menu (`...`) -> Import from File** and choose any `.json` file from this folder.
   - Select your `lxmone.xyz API` credential on the highlighted nodes, click **Execute Workflow** (or open the Form Trigger URL), and swap the final placeholder `NoOp` node with your preferred destination (Google Drive, Telegram, Slack, Notion, or Google Sheets).

---

## Template Details & Verified Live Model References

### 4. [`04-daily-reddit-to-shorts-auto-factory-cloud-native.json`](./04-daily-reddit-to-shorts-auto-factory-cloud-native.json) (Featured Cloud-Native Production Template)
- **Best for:** Automated daily faceless YouTube Shorts, TikTok, and Instagram Reels channels on **n8n Cloud** or self-hosted n8n (zero community node install required).
- **End-to-end integrations:** `Schedule Trigger` -> `Google Sheets` deduplication (`executeOnce`) -> built-in `RSS Feed Read` (`executeOnce`, default Reddit RSS or any Hacker News / Google News / niche blog RSS) -> `lxmone.xyz` live USD catalog -> `gpt-6.2-sol` virality gate -> `Telegram` `sendAndWait` Human-in-the-Loop approval -> parallel 30s video + 9:16 cover + MP3 voiceover -> `Google Drive` upload -> `Google Sheets` content calendar -> `Telegram` delivery card & parallel billing-guard alert branch.
- **Live verified models used:**
  - Virality Scorer & Script Director: [`gpt-6.2-sol`](https://lxmone.xyz/models/gpt-6-2-sol-api) ($0.0441 in / $0.2207 out per 1M tokens)
  - 30s Flat-Rate Video: [`minimax-h3-30s`](https://lxmone.xyz/models/minimax-h3-30s-api) ($0.1323 flat 30s, default) — drop-in switchable in `Set Channel Config` to [`seedance-2.6-flash-t`](https://lxmone.xyz/models/seedance-2-6-flash-t-api) ($0.7721 flat), [`wan3.0-fixed`](https://lxmone.xyz/models/wan3-0-fixed-api) ($1.2132 flat), or [`seedance-2.6-t`](https://lxmone.xyz/models/seedance-2-6-t-api) ($1.4339 flat)
  - 9:16 Vertical Cover Thumbnail: [`seedream-5.5`](https://lxmone.xyz/models/seedream-5-5-api) ($0.0264 / image)
  - 30s MP3 Voiceover: [`seed-tts-3.0`](https://lxmone.xyz/models/seed-tts-3-0-api) ($0.0662 / 1K chars, async MP3 output)
- **Built-in safety:** Human approval before spending credits, `retryOnFail: false` on every billable POST, deterministic `Idempotency-Key`, bounded `Wait`/`Switch` polling with `429`/`409` handling, zero auth headers leaked to third-party CDNs, and a dedicated incident-alert branch that never blindly resubmits billable jobs.

### 1. [`01-faceless-shorts-30s-flat-rate-factory.json`](./01-faceless-shorts-30s-flat-rate-factory.json)
- **Best for:** Faceless YouTube Shorts, TikTok, and Instagram Reels creators and agencies.
- **Models used:**
  - Scripting LLM: [`gpt-6.2-sol`](https://lxmone.xyz/models/gpt-6-2-sol-api) ($0.0441 in / $0.2207 out per 1M tokens)
  - 30s Flat-Rate Video: [`minimax-h3-30s`](https://lxmone.xyz/models/minimax-h3-30s-api) ($0.1323 flat 30s, automatic 2-segment `---` prompt formatting) or [`wan3.0-fixed`](https://lxmone.xyz/models/wan3-0-fixed-api) ($1.2132 flat 5–30s)
  - Voiceover: [`gemini-3.8-flash-tts`](https://lxmone.xyz/models/gemini-3-8-flash-tts-api) ($0.0221 flat with automatic PCM-to-WAV binary header wrapping) or [`seed-tts-3.0`](https://lxmone.xyz/models/seed-tts-3-0-api) ($0.0662 / 1K chars)
  - Optional BGM: [`suno-v5.5`](https://lxmone.xyz/models/suno-v5-5-api) ($0.0773 flat instrumental track)
- **Built-in safety:** `retryOnFail: false` on every billable node, deterministic `Idempotency-Key`, and an `IF` guard routing `unverified`/`failed` tasks to a manual-recovery log instead of auto-retrying.

### 2. [`02-product-photo-to-3-tiktok-ugc-ads.json`](./02-product-photo-to-3-tiktok-ugc-ads.json)
- **Best for:** TikTok Shop sellers, DTC e-commerce brands, and UGC performance ad agencies.
- **Models used:**
  - Ad Concept Planner: [`gpt-6.2-sol`](https://lxmone.xyz/models/gpt-6-2-sol-api) (generates 3 angles: Unboxing Hook, Lifestyle Demo, Social Proof CTA)
  - Multi-Ref Scene Keyframes: [`seedream-5.5`](https://lxmone.xyz/models/seedream-5-5-api) ($0.0264 / image, up to 9 refs) or [`gpt-image-2.6`](https://lxmone.xyz/models/gpt-image-2-6-api) ($0.0044 / image)
  - 9:16 Video Animation: [`minimax-h3-8s`](https://lxmone.xyz/models/minimax-h3-8s-api) ($0.0662 flat 8s, native audio) or [`seedance2.5-720s`](https://lxmone.xyz/models/seedance2-5-720s-api) ($0.0993/s, native audio, up to 30 ref images)
- **Built-in safety:** Pre-flight HTTPS URL validation before spending $0.00, paced `Split In Batches` (size 1), and per-variant `IF` billing safety guard.

### 3. [`03-multi-shot-short-drama-continuity-pipeline.json`](./03-multi-shot-short-drama-continuity-pipeline.json)
- **Best for:** AI filmmakers, short-drama studios, and serialized storytellers.
- **Models used:**
  - Storyboard Director LLM: [`claude-sonnet-5-kiro`](https://lxmone.xyz/models/claude-sonnet-5-kiro-api)
  - Character Turnaround Sheet & Shot Keyframes: [`seedream-5.5`](https://lxmone.xyz/models/seedream-5-5-api) ($0.0264 / image)
  - Multi-Shot Video Engine: [`seedance2.5h`](https://lxmone.xyz/models/seedance2-5h-api), [`pixverse-v7`](https://lxmone.xyz/models/pixverse-v7-api), [`happywan`](https://lxmone.xyz/models/happywan-api), or [`minimax-h3-8s`](https://lxmone.xyz/models/minimax-h3-8s-api)
- **Built-in safety:** Dedicated 3-way `Switch` billing safety guard (`completed` -> episode cut | `unverified`/`timeout` -> manual recovery queue via `GET /v1/videos/{task_id}` | `failed` -> refunded log).

---

## Compare & Explore

- [lxmone.xyz API Documentation](https://lxmone.xyz/docs/)
- [Transparent USD Pricing](https://lxmone.xyz/pricing)
- [AI Video API Cost Calculator](https://lxmone.xyz/tools/ai-video-api-cost-calculator)
- [lxmone.xyz vs fal.ai](https://lxmone.xyz/compare/fal-ai-alternative) | [lxmone.xyz vs kie.ai](https://lxmone.xyz/compare/kie-ai-alternative)
