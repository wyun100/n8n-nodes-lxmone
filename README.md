# n8n-nodes-lxmone

Official **n8n Cloud–Verified Community Node** & production-ready workflow templates for **[lxmone.xyz](https://lxmone.xyz/)** — one unified API key for flagship AI video, image, speech (TTS), and music models with built-in auto-polling, native binary outputs (`MP4` / `PNG` / `WAV` / `MP3`), zero runtime dependencies, and **n8n AI Agent (`usableAsTool: true`)** support.

[![n8n Cloud Verified Node — LIVE](https://img.shields.io/badge/n8n%20Cloud-Verified%20Node%20(LIVE)-00c853.svg)](https://docs.n8n.io/integrations/community-nodes/installation/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Zero Runtime Dependencies](https://img.shields.io/badge/dependencies-0-brightgreen.svg)](package.json)
[![n8n Community Node](https://img.shields.io/badge/n8n-community%20node-ff6d5a.svg)](https://docs.n8n.io/integrations/community-nodes/installation/)

> **Official Verified Node — LIVE on n8n Cloud:** `n8n-nodes-lxmone` is an officially verified n8n community node live on **n8n Cloud** and self-hosted n8n. Enable **Verified community nodes** in your n8n Cloud Admin Panel, search **`lxmone.xyz`** directly inside the n8n canvas, and drag it into any workflow in one click — no npm install or server access required.

---

## Why Use `n8n-nodes-lxmone`?

Most popular n8n AI video templates require **4–5 separate API keys** (OpenAI + fal.ai/kie.ai + ElevenLabs + Suno) and fragile **6–8 node `HTTP Request -> Wait -> Switch` polling loops** that risk infinite hangs or accidental double-billing.

`n8n-nodes-lxmone` replaces all of that with **one single node and one `lxmone.xyz` API key**:

- **Zero-Loop Built-In Auto-Polling:** Submit a video or async speech task and let the node poll with automatic HTTP `429` (`Retry-After`) and `409` backoff — no manual `Wait`/`Switch` spaghetti.
- **Double-Billing Protection:** Single-attempt billable POSTs with optional `Idempotency-Key` support and immediate non-resubmit halt on `unverified` or `failed` task states.
- **Native n8n AI Agent Tool (`usableAsTool: true`):** Attach `lxmone.xyz` directly to n8n AI Agent nodes so agents can check live USD pricing, generate storyboards, render videos, or synthesize voiceovers autonomously.
- **Zero Runtime Dependencies (`"dependencies": {}`):** Built strictly on n8n's `this.helpers.httpRequest` and Node.js built-ins (including a built-in 44-byte RIFF/WAV header wrapper for `gemini-3.8-flash-tts` 24kHz PCM audio and SSRF-safe binary downloads) — officially verified for **n8n Cloud** and self-hosted n8n.
- **Zero-Auth Live Catalog & USD Pricing:** Query available models and live transparent USD pricing directly inside workflows before spending a single cent.

---

## Installation

### Install on n8n Cloud (1-Click — Verified Community Node)

1. In your **n8n Cloud Admin Panel**, ensure **Verified community nodes** is enabled.
2. Open any workflow canvas in **n8n Cloud**, click **+** (Add Node), and search **`lxmone.xyz`**.
3. Click **`lxmone.xyz`** and drag it straight into your workflow — n8n Cloud installs the verified node automatically with zero server setup.

### Self-Hosted n8n UI (Community Nodes)

1. Open **Settings -> Community Nodes** in your self-hosted n8n instance.
2. Select **Install a community node**.
3. Enter `n8n-nodes-lxmone` and confirm.

### Self-Hosted / Manual npm Install

```bash
npm install n8n-nodes-lxmone
```

### Credentials Setup (60 Seconds)

1. Create an account and generate an API key at [lxmone.xyz](https://lxmone.xyz/) (see [API Documentation](https://lxmone.xyz/docs/)).
2. In n8n, create a new **`lxmone.xyz API`** credential:
   - **API Key:** your `lxmone.xyz` API key
   - **Base URL:** `https://lxmone.xyz` (default)
3. Click **Test** — verifies your API key against `GET https://lxmone.xyz/v1/models` without triggering any billable request.

> **Tip:** The **Catalog & Pricing** resource (`List Models` / `Get Pricing`) works with **zero authentication** — no API key needed to inspect live models and USD rates.

---

## Supported Flagship Models & Live Transparent USD Pricing

Check real-time rates and availability any time on the [lxmone.xyz Pricing Page](https://lxmone.xyz/pricing), query the zero-auth `Catalog & Pricing` operation inside n8n, or estimate multi-shot campaign budgets with the [AI Video API Cost Calculator](https://lxmone.xyz/tools/ai-video-api-cost-calculator).

### Video Generation (Live `available: true` Models)

| Model Family | Live Model IDs | Transparent USD Pricing | Highlights | Deep-Link Docs |
| --- | --- | --- | --- | --- |
| **Seedance 2.6** | `seedance-2.6-flash`, `seedance-2.6-flash-t`, `seedance-2.6-g`, `seedance-2.6-t` | From **$0.0398/s** (`flash`), **$0.7721 flat** (`flash-t`), from **$0.0993/s** (`2.6-g`, up to 4K), **$1.875 flat** (`2.6-t`) | Up to 50 multimodal assets, 480p–4K tiers, `seconds` routing & URL-only guard on `flash-t` | [Seedance 2.6 API](https://lxmone.xyz/models/seedance-2-6-api) ([Flash](https://lxmone.xyz/models/seedance-2-6-flash-api) · [Flash-T](https://lxmone.xyz/models/seedance-2-6-flash-t-api) · [G](https://lxmone.xyz/models/seedance-2-6-g-api) · [T](https://lxmone.xyz/models/seedance-2-6-t-api)) |
| **Seedance 2.5** | `seedance-2.5-flash`, `seedance2.5-480s`, `seedance2.5-720s`, `seedance2.5h`, `seedance2.5-4ks` | From **$0.0353/s** (`flash`), **$0.0773/s** (`480s`), **$0.0993/s** (`720s`), from **$0.0552/s** up to 4K (`2.5h`), **$0.1875/s** (`4ks`) | Multi-reference (`@image1` auto-injected), native audio | [Seedance 2.5 API](https://lxmone.xyz/models/seedance-2-5-api) |
| **Alibaba Wan 3.0** | `wan3.0-fixed`, `wan3.0-video`, `wan3.0-video-s` | **$1.2132 flat** (5–30s `wan3.0-fixed`) or from **$0.0332/s** (`wan3.0-video` / `wan3.0-video-s`) | Flat-rate 30s cinematic clips & multi-reference portrait fidelity | [Wan 3.0 API](https://lxmone.xyz/models/wan-3-0-api) |
| **MiniMax H3** | `minimax-h3-8s`, `minimax-h3-15s`, `minimax-h3-30s`, `minimax-h3-b`, `minimax-h3-c` | **$0.0662** (8s) / **$0.0882** (15s) / **$0.1323 flat** (30s) or from **$0.0132/s** (`h3-b` / `h3-c`) | Native audio-video, `first_frame` + `last_frame`, ultra-low flat rate | [MiniMax H3 API](https://lxmone.xyz/models/minimax-h3-api) |
| **Kling 4.5** | `kling-4.5-preview`, `kling-4.0-flash` | From **$0.0552/s** (`4.5-preview`, 10–45s) / **$0.3309 flat** (`4.0-flash`) | Public HTTPS first/last frame control with built-in URL-only guard | [Kling 4.5 API](https://lxmone.xyz/models/kling-4-5-api) |
| **PixVerse V7** | `pixverse-v7` | From **$0.0552/s** (480p–2K, up to 60s) | Native audio & long-form 4–60s shots | [PixVerse V7 API](https://lxmone.xyz/models/pixverse-v7-api) |
| **HappyWan** | `happywan`, `happywan-prime-fixed` | From **$0.0398/s** (`happywan`) or **$1.0589 flat** (`happywan-prime-fixed`, 4–45s) | Up to 50 reference images, automatic `seconds` key routing | [HappyWan API](https://lxmone.xyz/models/happywan-api) |

### Image Generation & Multi-Reference Editing (Live `available: true` Models)

| Model Family | Live Model IDs | Transparent USD Pricing | Highlights | Deep-Link Docs |
| --- | --- | --- | --- | --- |
| **Seedream 5.5** | `seedream-5.5` | **$0.0264 / image** | Up to 9 reference images for character & product consistency | [Seedream 5.5 API](https://lxmone.xyz/models/seedream-5-5-api) |
| **GPT-Image-2.6** | `gpt-image-2.6`, `gpt-image-2.6-flare` | **$0.0044 / image** | High-volume text-to-image & editing (1K/2K/4K) | [GPT-Image-2.6 API](https://lxmone.xyz/models/gpt-image-2-6-api) |
| **Nano Banana 3** | `nano-banana-3` | **$0.0441 / image** | Native 1K/2K/4K/8K, RGBA transparency & editing | [Nano Banana 3 API](https://lxmone.xyz/models/nano-banana-3-api) |

### Speech (TTS) & AI Music

| Model | Model ID | Transparent USD Pricing | Output / Transport | Live Availability |
| --- | --- | --- | --- | --- |
| **Seed TTS 3.0** | `seed-tts-3.0` | **$0.0662 / 1K chars** | Async studio MP3 with built-in polling | **Live** |
| **Seed Audio 1.5** | `seed-audio-1.5` | **$0.0066 / sec** | Async multimodal speech & dubbing | **Live** |
| **Gemini 3.8 Flash TTS** | `gemini-3.8-flash-tts` | **$0.0221 / request** | Sync 24kHz PCM auto-wrapped to playable `.wav` binary | Paused (check `Catalog: List Models`) |
| **Suno v5.5** | `suno-v5.5` | **$0.0773 / request** | Sync music & instrumental BGM (600s timeout, zero auto-retry) | Paused (check `Catalog: List Models`) |
| **MiniMax Music 3** | `minimax-music-3` | **$0.0773 / request** | Sync AI music track (600s timeout, zero auto-retry) | Paused (check `Catalog: List Models`) |

---

## Node Operations Reference

| Resource | Operation | Description |
| --- | --- | --- |
| **Video** | `Generate` | Submit video job (Protocol A `/v1/videos` or Protocol B `/v1/videos/generations`), optional `Idempotency-Key`, built-in auto-polling, optional MP4 binary download. |
| **Video** | `Get Task` | Inspect an existing `task_id` without creating a new charge; optionally download MP4 binary. |
| **Image** | `Generate` | Text-to-image via `/v1/images/generations` with optional PNG binary download. |
| **Image** | `Edit / Fuse` | Multi-reference editing via `/v1/images/edits` accepting public HTTPS URLs or n8n binary inputs (zero-dep multipart encoder). |
| **Audio & Music** | `Generate Speech (TTS)` | Synthesize narration via `gemini-3.8-flash-tts` (auto PCM -> WAV), `seed-tts-3.0`, or `seed-audio-1.5`. |
| **Audio & Music** | `Get Audio Task` | Poll an existing async audio task by `task_id` without re-submitting. |
| **Audio & Music** | `Generate Music` | Generate full tracks/BGM via `suno-v5.5` or `minimax-music-3` (600s timeout, zero auto-retry). |
| **Catalog & Pricing** | `List Models` | Zero-auth query of live available models (`purpose` / `family` filters). |
| **Catalog & Pricing** | `Get Pricing` | Zero-auth query of live transparent USD pricing (`purpose` / `family` / `model` filters). |

---

## Ready-to-Import Workflow Templates (`templates/`)

Drop any of the **6** `.json` templates from [`templates/`](templates/README.md) straight into your **n8n Cloud** or self-hosted canvas (**Workflows -> Import from File**):

1. **[`05-viral-video-teardown-and-remake-factory.json`](templates/05-viral-video-teardown-and-remake-factory.json)** — **One-Click Viral Video Teardown & Copyright-Safe Remake Factory (Verified Cloud Node)**: Dual-input Form Trigger (public HTTPS MP4 URL or direct file upload) + new original topic -> `$0.00` pre-flight check + zero-auth live USD pricing -> `gemini-4-hydrogen` multimodal hook/pacing/camera/lighting teardown into a 100% original copyright-safe remake blueprint -> Telegram HITL cost approval -> `seedream-5.5` anchor keyframe + user-selected video engine (`minimax-h3-15s`, `seedance-2.6-flash`, `wan3.0-video`, or `pixverse-v7`) + optional `seed-tts-3.0` / `seed-audio-1.5` voiceover -> 3-way billing guard -> Drive/Sheets archive + Telegram delivery (`~$0.12–$1.29 / 15s run`).
2. **[`06-google-sheets-batch-asmr-viral-shorts-factory.json`](templates/06-google-sheets-batch-asmr-viral-shorts-factory.json)** — **Google Sheets Batch AI ASMR & Viral Sensory Shorts Factory (Verified Cloud Node)**: Daily Schedule or Manual Trigger -> reads `ASMR_Queue` Google Sheet (auto-brainstorms a fresh non-duplicate concept via `gpt-6.2-sol` if empty) -> live USD pricing + `max_batch_budget_usd` cap guard -> Telegram HITL approval -> zero-loop paced render (`seedream-5.5` 9:16 anchor + `minimax-h3-15s` native-audio video, switchable to `minimax-h3-30s` / `seedance-2.6-flash` / `wan3.0-video` / `pixverse-v7` / `seedance-2.6-flash-t`, plus optional `seed-tts-3.0` whisper narration) -> 3-way billing guard -> Drive/Sheets/Telegram delivery (`~$0.115 / 15s short`).
3. **[`04-daily-reddit-to-shorts-auto-factory-cloud-native.json`](templates/04-daily-reddit-to-shorts-auto-factory-cloud-native.json)** — **Daily RSS Trend to 30s Faceless Shorts Factory (Built-In Nodes)**: 37 native n8n nodes (zero community node required) — Daily Schedule -> Google Sheets dedup -> built-in RSS Feed Read -> `gpt-6.2-sol` virality gate -> Telegram HITL approval -> parallel 30s video (`minimax-h3-30s` / `seedance-2.6-flash-t` / `wan3.0-fixed` / `seedance-2.6-t`) + `seedream-5.5` cover + `seed-tts-3.0` MP3 voice -> Drive/Sheets/Telegram + billing-guard alert (`~$0.23–$1.97 / 30s run`).
4. **[`01-faceless-shorts-30s-flat-rate-factory.json`](templates/01-faceless-shorts-30s-flat-rate-factory.json)** — **Zero-Loop 30s Faceless Shorts & Reels Factory**: Form Trigger -> `gpt-6.2-sol` script planner -> parallel flat-rate 30s video (`minimax-h3-30s` at **$0.1323** or `wan3.0-fixed` at **$1.2132**) + TTS voiceover (`seed-tts-3.0` live; optional `gemini-3.8-flash-tts` / `suno-v5.5` when active) -> billing safety guard + publish manifest.
5. **[`02-product-photo-to-3-tiktok-ugc-ads.json`](templates/02-product-photo-to-3-tiktok-ugc-ads.json)** — **1 Product Photo -> 3 Vertical TikTok Shop / Reels UGC Video Ads**: Form Trigger -> 3 ad angles -> `seedream-5.5` / `gpt-image-2.6` consistent 9:16 product scenes -> parallel 9:16 video clips (`minimax-h3-8s` or `seedance2.5-720s`) -> campaign manifest & USD spend tracker (~$0.28 for all 3 ads).
6. **[`03-multi-shot-short-drama-continuity-pipeline.json`](templates/03-multi-shot-short-drama-continuity-pipeline.json)** — **Multi-Shot AI Short Drama / Storyboard Pipeline with Character Anchor & Safety Guard**: Character turnaround sheet via `seedream-5.5` -> sequential multi-shot loop (`seedance2.5h` / `pixverse-v7` / `happywan` / `minimax-h3-8s`) -> explicit `completed` vs `unverified` vs `failed` safety branch preventing double-billing -> episode edit manifest.

See [`templates/README.md`](templates/README.md) for the full 6-template side-by-side comparison table and 3-step import guide.

---

## Using with n8n AI Agents (`usableAsTool: true`)

Because `Lxmone.node.ts` sets `usableAsTool: true`, you can wire **lxmone.xyz** directly into the **Tools** port of an n8n **AI Agent** node:

- Give your agent a `Catalog: Get Pricing` tool so it checks live USD prices before committing to a model.
- Give your agent `Image: Generate` and `Video: Generate` tools with `$fromAI()` parameters for autonomous creative pipelines.

---

## Development & Testing

```bash
npm ci
npm run build
npx tsc --noEmit
npm test
```

## Official `lxmone.xyz` Open-Source Ecosystem

| Integration | Install / Live Listing | Source Repository |
| --- | --- | --- |
| **Dify Marketplace Plugin** | [Official Dify Marketplace](https://marketplace.dify.ai/plugin/wyun100/lxmone_video_api) | [wyun100/dify-plugin-lxmone](https://github.com/wyun100/dify-plugin-lxmone) |
| **MCP Server & Agent Skill** | `npx -y lxmone-mcp-server` / `https://lxmone.xyz/mcp` | [wyun100/lxmone-mcp-server](https://github.com/wyun100/lxmone-mcp-server) |
| **ComfyUI Custom Nodes + 4K Workflows** | `comfy node install comfyui-wanyou-api` · [Civitai](https://civitai.com/models/3096791) | [wyun100/ComfyUI-WanYou-API](https://github.com/wyun100/ComfyUI-WanYou-API) |
| **Open WebUI Video & Image Tool** | [Open WebUI Community](https://openwebui.com/) | [wyun100/openwebui-lxmone-video](https://github.com/wyun100/openwebui-lxmone-video) |
| **Seedance 2.6 Python / TS / cURL Examples** | Live Cost Calculator: [lxmone.xyz](https://lxmone.xyz/tools/ai-video-api-cost-calculator?utm_source=github) | [wyun100/seedance-2.6-api-examples](https://github.com/wyun100/seedance-2.6-api-examples) |

## License

[MIT](LICENSE)
