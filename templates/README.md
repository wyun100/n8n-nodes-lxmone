# Production-Ready n8n AI Video Workflow Templates (`lxmone.xyz`)

Six drop-in-importable `.json` workflow templates — featuring our two newest **n8n Cloud–Verified Node flagship factories** (`05` Viral Video Teardown & Copyright-Safe Remake Factory and `06` Google Sheets Batch AI ASMR & Viral Sensory Shorts Factory, built on the officially verified [`n8n-nodes-lxmone`](../README.md) community node now **LIVE on n8n Cloud**), our built-in-nodes-only daily RSS Shorts factory (`04`), and three zero-loop templates (`01`–`03`). Each workflow runs on **1 single `lxmone.xyz` API key** (covering multimodal LLM teardown/scripting, multi-reference image generation/editing, flat-rate & flagship AI video, and speech synthesis), with explicit `unverified` billing safety guards so paid video jobs are never blindly resubmitted.

---

## Old Popular n8n Patterns vs. Upgraded `n8n-nodes-lxmone` Templates

| Workflow Template | Old Popular n8n Pattern (fal.ai / kie.ai / Runway + OpenAI + ElevenLabs + Suno) | Our Upgraded `lxmone.xyz` Template | Key Advantage | Transparent USD Cost / Run |
| --- | --- | --- | --- | --- |
| [**05 — One-Click Viral Video Teardown & Copyright-Safe Remake Factory**](./05-viral-video-teardown-and-remake-factory.json) | 4–5 API keys (separate video analyzer + image + video + TTS); brittle 6–8 node polling loops; risky brand/character cloning with zero cost gate; `$2.50–$8.00 / 15s remake` | **34 functional nodes** (+9 Sticky Notes), **4 verified `n8n-nodes-lxmone` v1 nodes (LIVE on n8n Cloud)**, **1 API key**: Dual-input Form (public HTTPS MP4 URL or upload) + original topic -> `$0.00` pre-flight check + live USD catalog -> `gemini-4-hydrogen` hook/pacing/camera/lighting teardown into 100% original blueprint -> **Telegram HITL approval** -> `seedream-5.5` anchor + `minimax-h3-15s` / `seedance-2.6-flash` / `wan3.0-video` / `pixverse-v7` + optional `seed-tts-3.0` / `seed-audio-1.5` -> 3-way billing guard -> Drive/Sheets + Telegram delivery | **100% copyright-safe structural remake + zero polling loops on n8n Cloud** | **~$0.12** (`minimax-h3-15s` native audio) to **~$0.18** (+ `seed-tts-3.0`), **~$0.76–$0.86** (`seedance-2.6-flash`), **~$0.89–$0.99** (`wan3.0-video`), or **~$1.19–$1.29** (`pixverse-v7`) |
| [**06 — Google Sheets Batch AI ASMR & Viral Sensory Shorts Factory**](./06-google-sheets-batch-asmr-viral-shorts-factory.json) | 4 separate API keys (OpenAI + Wavespeed/Seedance + Fal ASMR SFX + Creatomate); 25+ polling-loop nodes; no budget cap or human spend gate; `$1.50–$4.00 / short` | **42 functional nodes** (+8 Sticky Notes), **4 verified `n8n-nodes-lxmone` v1 nodes (LIVE on n8n Cloud)**, **1 API key**: Daily/Manual Trigger -> `ASMR_Queue` Google Sheet dedup (auto-brainstorms fresh concept via `gpt-6.2-sol` if empty) -> live USD pricing + `max_batch_budget_usd` cap -> **Telegram HITL approval** -> paced zero-loop render (`seedream-5.5` 9:16 anchor + `minimax-h3-15s` native audio, switchable to `minimax-h3-30s` / `seedance-2.6-flash` / `wan3.0-video` / `pixverse-v7` / `seedance-2.6-flash-t`, optional `seed-tts-3.0` whisper) -> 3-way billing guard -> Drive/Sheets/Telegram | **90%+ cheaper native-audio ASMR batch factory on n8n Cloud** | **~$0.115 / 15s short** (`minimax-h3-15s` default) or **~$0.16** (`minimax-h3-30s` 30s flat) |
| [**04 — Daily RSS Trend to 30s Faceless Shorts Factory (Cloud-Native)**](./04-daily-reddit-to-shorts-auto-factory-cloud-native.json) | 4 separate API keys; no topic deduplication; blind rendering with no spend approval; `$3.00–$12.00 / 30s` | **37 built-in n8n nodes** (zero community nodes required, 100% **n8n Cloud** compatible): Daily Schedule -> Google Sheets dedup -> built-in `RSS Feed Read` (Reddit/HN/News/any RSS) -> `gpt-6.2-sol` virality gate -> **Telegram Human-in-the-Loop approval** -> parallel 30s video (`minimax-h3-30s` / `seedance-2.6-flash-t` / `wan3.0-fixed` / `seedance-2.6-t`) + 9:16 `seedream-5.5` cover + `seed-tts-3.0` MP3 voice -> Google Drive archive + Sheets ledger + Telegram delivery & parallel billing-guard alert | **Zero community-node dependency + full HITL cost gate** | **~$0.23** (`minimax-h3-30s`), **~$0.87** (`seedance-2.6-flash-t`), **~$1.31** (`wan3.0-fixed`), or **~$1.97** (`seedance-2.6-t`) |
| [**01 — Zero-Loop 30s Faceless Shorts & Reels Factory**](./01-faceless-shorts-30s-flat-rate-factory.json) | 20–24 nodes across 4 separate API keys; 6–8 node manual `HTTP Submit -> Wait -> Poll -> Switch` loop; raw PCM TTS needing FFmpeg; per-second video costing **$3.00–$12.00 / 30s** | **21 functional nodes** (+7 Sticky Notes), **1 API key**, verified `n8n-nodes-lxmone` auto-polling, parallel 30s video + optional `seed-tts-3.0`/`seed-audio-1.5` + optional `seedream-5.5` cover, Google Drive/Sheets/Telegram delivery & billing-safe alert | **Zero polling loops + full Drive/Sheets/Telegram delivery** | **~$0.14–$0.23** (`minimax-h3-30s` flat 30s), **~$0.80** (`seedance-2.6-flash-t`), or **~$1.31** (`wan3.0-fixed` flat 30s) |
| [**02 — 1 Product Photo -> 3 Vertical TikTok Shop / Reels UGC Video Ads**](./02-product-photo-to-3-tiktok-ugc-ads.json) | 23–27 nodes; single-frame I2V where product shape/logo drifts; brittle Wait+Poll loops inside `Split In Batches`; no pre-flight URL validation; **$4.50–$9.00 for 3 ads** | **20 functional nodes** (+7 Sticky Notes), **1 API key**, HTTPS pre-flight guard, **dual-anchor reference locking** (`[product_photo_url, scene_image_url]`) via `seedream-5.5` -> `minimax-h3-8s` / `seedance-2.6-flash` / `seedance2.5-720s`, Google Drive/Sheets/Telegram delivery | **Zero polling loops + full Drive/Sheets/Telegram delivery** | **~$0.28 for all 3 ads** (`~$0.093 / ad` on `minimax-h3-8s`), **~$0.81** (`seedance-2.6-flash`), or **~$1.57** (`seedance2.5-720s`) |
| [**03 — Multi-Shot AI Short Drama / Storyboard Pipeline**](./03-multi-shot-short-drama-continuity-pipeline.json) | 24–30 nodes; text-only shots causing character morphing every cut; blind `retryOnFail` risking silent double-billing on multi-shot loops; **$6.00–$18.00 / 4-shot episode** | **16 functional nodes** (+4 Sticky Notes), **1 API key**, `seedream-5.5` 3-view character turnaround anchor + per-shot keyframe fusion, deterministic `Idempotency-Key`, **3-way `Switch` billing safety guard** (`completed` vs `unverified` vs `failed`), FFmpeg concat manifest | **8–14 nodes saved** | **~$0.40** (`minimax-h3-8s`), **~$1.24** (`happywan`), **~$1.68** (`pixverse-v7`), or **~$2.12** (`seedance2.5h` 720p) |

> **Cost Estimator:** Customize resolutions, durations, and models anytime at the live [AI Video API Cost Calculator](https://lxmone.xyz/tools/ai-video-api-cost-calculator) or inspect [lxmone.xyz Pricing](https://lxmone.xyz/pricing).

---

## 3-Step Import Guide (Under 60 Seconds)

1. **Install the Official Verified Community Node (`n8n-nodes-lxmone`)**
   - **n8n Cloud (1-Click):** Ensure **Verified community nodes** is enabled in your n8n Cloud **Admin Panel**, then search **`lxmone.xyz`** directly inside the n8n Cloud canvas and click to install.
   - **Self-Hosted n8n:** Open **Settings -> Community Nodes -> Install** and enter `n8n-nodes-lxmone` (or run `npm install n8n-nodes-lxmone`).
2. **Add 1 Single Credential (`lxmone.xyz API`)**
   - Go to **Credentials -> Add Credential -> `lxmone.xyz API`**.
   - Paste your API key from [`lxmone.xyz`](https://lxmone.xyz/pricing) (leave Base URL as `https://lxmone.xyz`).
   - This single credential authenticates **both** the `lxmone.xyz` node and the built-in `HTTP Request` LLM planner node (`/v1/chat/completions`).
3. **Import Any Template JSON & Run**
   - In n8n, click **Workflows -> Add Workflow -> Menu (`...`) -> Import from File** and choose any `.json` file from this folder.
   - Select your `lxmone.xyz API` credential on the highlighted nodes, click **Execute Workflow** (or open the Form Trigger URL), and swap the final placeholder `NoOp` node with your preferred destination (Google Drive, Telegram, Slack, Notion, or Google Sheets).

---

## Template Details & Verified Live Model References

### 5. [`05-viral-video-teardown-and-remake-factory.json`](./05-viral-video-teardown-and-remake-factory.json) (Featured Verified Cloud Node Template)
- **Best for:** Short-form creators, growth teams, and agencies who want to reverse-engineer why a viral short hooks viewers in the first 3 seconds and generate a **100% original, copyright-safe remake** on a brand-new topic — using **1 `lxmone.xyz` API key** on **n8n Cloud** (`n8n-nodes-lxmone@0.1.4`).
- **End-to-end architecture (34 functional nodes + 9 Sticky Notes, 4 verified `n8n-nodes-lxmone.lxmone` nodes):** Dual-input `Form Trigger` (public HTTPS MP4 URL or direct MP4/MOV/WebM upload + required `New Original Topic / Creative Angle` + engine/ratio/voiceover dropdowns) -> `$0.00` pre-flight validation + `Fetch Live Video Pricing` (`catalog:getPricing`) -> `gemini-4-hydrogen` multimodal teardown (`hook_breakdown`, `pacing_beats`, `camera_grammar`, `lighting_palette` -> original script & prompts) -> `Telegram` `sendAndWait` Human-in-the-Loop cost & blueprint approval -> zero-loop `seedream-5.5` anchor keyframe -> user-selected video engine (`waitForCompletion: true`, `downloadBinary: true`) + optional voiceover -> 3-way billing safety guard (`completed` -> Google Drive upload + Google Sheets `Remake_Ledger` + Telegram delivery card with FFmpeg mux command; `unverified` / `failed` -> Telegram recovery alert with `GET /v1/videos/{task_id}` URL).
- **100% Live verified models used:**
  - Multimodal Teardown & Original Blueprint LLM: [`gemini-4-hydrogen`](https://lxmone.xyz/models/gemini-4-hydrogen-api) ($0.3309 in / $1.6544 out per 1M tokens, ~$0.0040 / run)
  - Visual Anchor Keyframe: [`seedream-5.5`](https://lxmone.xyz/models/seedream-5-5-api) ($0.0264 / image)
  - Selectable 15s Video Engines (720p): [`minimax-h3-15s`](https://lxmone.xyz/models/minimax-h3-15s-api) ($0.0882 flat, native audio), [`seedance-2.6-flash`](https://lxmone.xyz/models/seedance-2-6-flash-api) ($0.0486/s at 720p -> $0.7290), [`wan3.0-video`](https://lxmone.xyz/models/wan3-0-video-api) ($0.0573/s at 720p -> $0.8595), or [`pixverse-v7`](https://lxmone.xyz/models/pixverse-v7-api) ($0.0773/s at 720p -> $1.1595, native audio)
  - Optional Voiceover: [`seed-tts-3.0`](https://lxmone.xyz/models/seed-tts-3-0-api) ($0.0662 / 1K chars), [`seed-audio-1.5`](https://lxmone.xyz/models/seed-audio-1-5-api) ($0.0066/s), or native video audio ($0.00)
- **Built-in safety:** Strictly transfers hook/pacing/camera/lighting structure onto a brand-new original topic (zero brand swapping or copyrighted character cloning), `retryOnFail: false` on every billable node, deterministic `Idempotency-Key`, Telegram HITL approval before spending, and 3-way billing-safe recovery routing.

### 6. [`06-google-sheets-batch-asmr-viral-shorts-factory.json`](./06-google-sheets-batch-asmr-viral-shorts-factory.json) (Featured Verified Cloud Node Template)
- **Best for:** Automated daily faceless ASMR, satisfying sensory, and POV short-form channels running batch queues from Google Sheets on **n8n Cloud** (`n8n-nodes-lxmone@0.1.4`) at **~$0.115 / 15s short**.
- **End-to-end architecture (42 functional nodes + 8 Sticky Notes, 4 verified `n8n-nodes-lxmone.lxmone` nodes):** Daily `Schedule Trigger` + `Manual Trigger` -> `Set Workspace Config` -> reads `ASMR_Queue` Google Sheet & deduplicates history (auto-brainstorms 1 fresh non-duplicate sensory concept via `gpt-6.2-sol` and appends `pending` when queue is empty) -> `Fetch Live Video Pricing` (`catalog:getPricing`) -> `gpt-6.2-sol` micro-foley prompt director + deterministic `Idempotency-Key` -> `Enforce Max Batch Budget Guard` (`max_batch_budget_usd`) -> `Telegram` `sendAndWait` approval gate -> paced `Split In Batches` (size 1) zero-loop rendering (`seedream-5.5` 9:16 anchor + `minimax-h3-15s` native-audio video + optional `seed-tts-3.0` whisper narration) -> 3-way `Switch` billing guard (`completed` -> Google Drive archive + Google Sheets `row_id` update + Telegram delivery; `unverified` / `failed` -> Sheet status update + Telegram recovery alert with `GET /v1/videos/{task_id}`).
- **100% Live verified models used:**
  - Auto-Brainstorm & Micro-Foley Director LLM: [`gpt-6.2-sol`](https://lxmone.xyz/models/gpt-6-2-sol-api) ($0.0441 in / $0.2207 out per 1M tokens)
  - 9:16 Anchor Keyframe: [`seedream-5.5`](https://lxmone.xyz/models/seedream-5-5-api) ($0.0264 / image)
  - Native-Audio Video Engine (configurable in `Set Workspace Config`): [`minimax-h3-15s`](https://lxmone.xyz/models/minimax-h3-15s-api) ($0.0882 flat 15s default -> ~$0.1151/short); drop-in switchable to [`minimax-h3-30s`](https://lxmone.xyz/models/minimax-h3-30s-api) ($0.1323 flat), [`seedance-2.6-flash`](https://lxmone.xyz/models/seedance-2-6-flash-api) (from $0.0398/s), [`wan3.0-video`](https://lxmone.xyz/models/wan3-0-video-api) (from $0.0332/s), [`pixverse-v7`](https://lxmone.xyz/models/pixverse-v7-api) (from $0.0552/s, native audio), or [`seedance-2.6-flash-t`](https://lxmone.xyz/models/seedance-2-6-flash-t-api) ($0.7721 flat)
  - Optional Whisper Narration (`include_narration: true`): [`seed-tts-3.0`](https://lxmone.xyz/models/seed-tts-3-0-api) ($0.0662 / 1K chars)
- **Built-in safety:** Dual cost protection (`max_batch_budget_usd` cap + Telegram HITL approval), `retryOnFail: false` on all 5 billable nodes, deterministic `Idempotency-Key` (`asmr-{row_id}-{hash}`), and 3-way `Switch` billing safety router.

### 4. [`04-daily-reddit-to-shorts-auto-factory-cloud-native.json`](./04-daily-reddit-to-shorts-auto-factory-cloud-native.json) (Built-In Nodes Cloud-Native Template)
- **Best for:** Automated daily faceless YouTube Shorts, TikTok, and Instagram Reels channels on **n8n Cloud** or self-hosted n8n (zero community node install required).
- **End-to-end integrations:** `Schedule Trigger` -> `Google Sheets` deduplication (`executeOnce`) -> built-in `RSS Feed Read` (`executeOnce`, default Reddit RSS or any Hacker News / Google News / niche blog RSS) -> `lxmone.xyz` live USD catalog -> `gpt-6.2-sol` virality gate -> `Telegram` `sendAndWait` Human-in-the-Loop approval -> parallel 30s video + 9:16 cover + MP3 voiceover -> `Google Drive` upload -> `Google Sheets` content calendar -> `Telegram` delivery card & parallel billing-guard alert branch.
- **Live verified models used:**
  - Virality Scorer & Script Director: [`gpt-6.2-sol`](https://lxmone.xyz/models/gpt-6-2-sol-api) ($0.0441 in / $0.2207 out per 1M tokens)
  - 30s Flat-Rate Video: [`minimax-h3-30s`](https://lxmone.xyz/models/minimax-h3-30s-api) ($0.1323 flat 30s, default) — drop-in switchable in `Set Channel Config` to [`seedance-2.6-flash-t`](https://lxmone.xyz/models/seedance-2-6-flash-t-api) ($0.7721 flat), [`wan3.0-fixed`](https://lxmone.xyz/models/wan3-0-fixed-api) ($1.2132 flat), or [`seedance-2.6-t`](https://lxmone.xyz/models/seedance-2-6-t-api) ($1.875 flat)
  - 9:16 Vertical Cover Thumbnail: [`seedream-5.5`](https://lxmone.xyz/models/seedream-5-5-api) ($0.0264 / image)
  - 30s MP3 Voiceover: [`seed-tts-3.0`](https://lxmone.xyz/models/seed-tts-3-0-api) ($0.0662 / 1K chars, async MP3 output)
- **Built-in safety:** Human approval before spending credits, `retryOnFail: false` on every billable POST, deterministic `Idempotency-Key`, bounded `Wait`/`Switch` polling with `429`/`409` handling, zero auth headers leaked to third-party CDNs, and a dedicated incident-alert branch that never blindly resubmits billable jobs.

### 1. [`01-faceless-shorts-30s-flat-rate-factory.json`](./01-faceless-shorts-30s-flat-rate-factory.json)
- **Best for:** Faceless YouTube Shorts, TikTok, and Instagram Reels creators and agencies.
- **Models used (100% live):**
  - Scripting LLM: [`gpt-6.2-sol`](https://lxmone.xyz/models/gpt-6-2-sol-api) ($0.0441 in / $0.2207 out per 1M tokens)
  - 30s Flat-Rate Video: [`minimax-h3-30s`](https://lxmone.xyz/models/minimax-h3-30s-api) ($0.1323 flat 30s), [`seedance-2.6-flash-t`](https://lxmone.xyz/models/seedance-2-6-flash-t-api) ($0.7721 flat), or [`wan3.0-fixed`](https://lxmone.xyz/models/wan3-0-fixed-api) ($1.2132 flat)
  - Optional Voiceover: [`seed-tts-3.0`](https://lxmone.xyz/models/seed-tts-3-0-api) ($0.0662 / 1K chars), [`seed-audio-1.5`](https://lxmone.xyz/models/seed-audio-1-5-api) ($0.0066/s), or native video audio
  - Optional 9:16 Cover Thumbnail: [`seedream-5.5`](https://lxmone.xyz/models/seedream-5-5-api) ($0.0264 / image)
- **Built-in safety & delivery:** `retryOnFail: false` on every billable node, deterministic `Idempotency-Key`, Google Drive MP4 archive + Google Sheets ledger + Telegram delivery card, and an `IF` guard sending a Telegram billing-safe alert on `unverified`/`failed` tasks with zero auto-retries.

### 2. [`02-product-photo-to-3-tiktok-ugc-ads.json`](./02-product-photo-to-3-tiktok-ugc-ads.json)
- **Best for:** TikTok Shop sellers, DTC e-commerce brands, and UGC performance ad agencies.
- **Models used (100% live):**
  - Ad Concept Planner: [`gpt-6.2-sol`](https://lxmone.xyz/models/gpt-6-2-sol-api) (generates 3 angles: Unboxing Hook, Lifestyle Demo, Social Proof CTA)
  - Multi-Ref Scene Keyframes: [`seedream-5.5`](https://lxmone.xyz/models/seedream-5-5-api) ($0.0264 / image, up to 9 refs) or [`gpt-image-2.6`](https://lxmone.xyz/models/gpt-image-2-6-api) ($0.0044 / image)
  - 9:16 Video Animation: [`minimax-h3-8s`](https://lxmone.xyz/models/minimax-h3-8s-api) ($0.0662 flat 8s, native audio), [`seedance-2.6-flash`](https://lxmone.xyz/models/seedance-2-6-flash-api) ($0.0486/s at 720p), or [`seedance2.5-720s`](https://lxmone.xyz/models/seedance2-5-720s-api) ($0.0993/s, native audio)
- **Built-in safety & delivery:** Pre-flight HTTPS URL validation before spending $0.00, paced `Split In Batches` (size 1), per-variant Google Drive upload + `IF` billing safety guard, Google Sheets `UGC_Ad_Ledger` logging, and Telegram campaign summary card.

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
