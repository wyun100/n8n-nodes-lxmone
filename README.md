# n8n-nodes-lxmone

Official **n8n community node** & production-ready workflow templates for **[lxmone.xyz](https://lxmone.xyz/)** — one unified API key for flagship AI video, image, speech (TTS), and music models with built-in auto-polling, native binary outputs (`MP4` / `PNG` / `WAV` / `MP3`), zero runtime dependencies, and **n8n AI Agent (`usableAsTool: true`)** support.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Zero Runtime Dependencies](https://img.shields.io/badge/dependencies-0-brightgreen.svg)](package.json)
[![n8n Community Node](https://img.shields.io/badge/n8n-community%20node-ff6d5a.svg)](https://docs.n8n.io/integrations/community-nodes/installation/)

---

## Why Use `n8n-nodes-lxmone`?

Most popular n8n AI video templates require **4–5 separate API keys** (OpenAI + fal.ai/kie.ai + ElevenLabs + Suno) and fragile **6–8 node `HTTP Request -> Wait -> Switch` polling loops** that risk infinite hangs or accidental double-billing.

`n8n-nodes-lxmone` replaces all of that with **one single node and one `lxmone.xyz` API key**:

- **Zero-Loop Built-In Auto-Polling:** Submit a video or async speech task and let the node poll with automatic HTTP `429` (`Retry-After`) and `409` backoff — no manual `Wait`/`Switch` spaghetti.
- **Double-Billing Protection:** Single-attempt billable POSTs with optional `Idempotency-Key` support and immediate non-resubmit halt on `unverified` or `failed` task states.
- **Native n8n AI Agent Tool (`usableAsTool: true`):** Attach `lxmone.xyz` directly to n8n AI Agent nodes so agents can check live USD pricing, generate storyboards, render videos, or synthesize voiceovers autonomously.
- **Zero Runtime Dependencies (`"dependencies": {}`):** Built strictly on n8n's `this.helpers.httpRequest` and Node.js built-ins (including a built-in 44-byte RIFF/WAV header wrapper for `gemini-3.8-flash-tts` 24kHz PCM audio and SSRF-safe binary downloads) — ready for self-hosted n8n and n8n Cloud verification.
- **Zero-Auth Live Catalog & USD Pricing:** Query available models and live transparent USD pricing directly inside workflows before spending a single cent.

---

## Installation

### In n8n UI (Community Nodes)

1. Open **Settings -> Community Nodes** in your n8n instance.
2. Select **Install a community node**.
3. Enter `n8n-nodes-lxmone` and confirm.

### Self-Hosted / Manual Install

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

Check real-time rates any time on the [lxmone.xyz Pricing Page](https://lxmone.xyz/pricing) or estimate multi-shot campaign budgets with the [AI Video API Cost Calculator](https://lxmone.xyz/tools/ai-video-api-cost-calculator).

### Video Generation

| Model Family | Live Model IDs | Transparent USD Pricing | Highlights | Deep-Link Docs |
| --- | --- | --- | --- | --- |
| **Seedance 2.6** | `seedance-2.6`, `seedance-2.6-flash`, `seedance-2.6-flash-t`, `seedance-2.6-g`, `seedance-2.6-t` | **$0.0552–$0.1214/s** (`4K`), **$0.0398/s** (`flash`), **$0.7721** (`flash-t`), **$1.4339 flat** (`2.6-t`) | Up to 50 multimodal assets, 4K value line, `seconds` routing & URL-only guard on `flash-t` | [Seedance 2.6 API](https://lxmone.xyz/models/seedance-2-6-api) ([Flash](https://lxmone.xyz/models/seedance-2-6-flash-api) · [Flash-T](https://lxmone.xyz/models/seedance-2-6-flash-t-api) · [G](https://lxmone.xyz/models/seedance-2-6-g-api) · [T](https://lxmone.xyz/models/seedance-2-6-t-api)) |
| **Seedance 2.5** | `seedance2.5-720s`, `seedance2.5h`, `seedance-2.5-flash`, `seedance2.5-480s` | From **$0.0353/sec** (`flash`), **$0.0993/sec** (`720s`), up to 4K (`2.5h`) | Multi-reference (`@image1` auto-injected), native audio | [Seedance 2.5 API](https://lxmone.xyz/models/seedance-2-5-api) |
| **Alibaba Wan 3.0** | `wan3.0-fixed`, `wan3.0-video` | **$1.2132 flat** (5–30s `wan3.0-fixed`) or from **$0.0332/sec** | Flat-rate 30s cinematic clips & portrait fidelity | [Wan 3.0 API](https://lxmone.xyz/models/wan-3-0-api) |
| **MiniMax H3** | `minimax-h3-8s`, `minimax-h3-15s`, `minimax-h3-30s` | **$0.0662** (8s) / **$0.0882** (15s) / **$0.1323 flat** (30s!) | Native audio-video, `first_frame` + `last_frame`, ultra-low flat rate | [MiniMax H3 API](https://lxmone.xyz/models/minimax-h3-api) |
| **Kling 4.5** | `kling-4.5-preview`, `kling-4.0-flash` | From **$0.0552/sec** (`4.5-preview`, 10–45s) / **$0.3309 flat** (`4.0-flash`) | Public HTTPS first/last frame control with built-in URL-only guard | [Kling 4.5 API](https://lxmone.xyz/models/kling-4-5-api) |
| **PixVerse V7** | `pixverse-v7` | From **$0.0552/sec** (480p–2K, up to 60s) | Native audio & long-form 4–60s shots | [PixVerse V7 API](https://lxmone.xyz/models/pixverse-v7-api) |
| **HappyWan** | `happywan`, `happywan-prime-fixed` | From **$0.0398/sec** or **$1.0589 flat** (4–45s) | Up to 50 reference images, automatic `seconds` key routing | [HappyWan API](https://lxmone.xyz/models/happywan-api) |

### Image Generation & Multi-Reference Editing

| Model Family | Live Model IDs | Transparent USD Pricing | Highlights | Deep-Link Docs |
| --- | --- | --- | --- | --- |
| **Seedream 5.5** | `seedream-5.5` | **$0.0264 / image** | Up to 9 reference images for character & product consistency | [Seedream 5.5 API](https://lxmone.xyz/models/seedream-5-5-api) |
| **GPT-Image-2.6** | `gpt-image-2.6`, `gpt-image-2.6-flare` | **$0.0044 / image** | High-volume text-to-image & editing (1K/2K/4K) | [GPT-Image-2.6 API](https://lxmone.xyz/models/gpt-image-2-6-api) |
| **Nano Banana 3** | `nano-banana-3` | **$0.0441 / image** | Native 1K/2K/4K/8K, RGBA transparency & editing | [Nano Banana 3 API](https://lxmone.xyz/models/nano-banana-3-api) |

### Speech (TTS) & AI Music

| Model | Live Model ID | Transparent USD Pricing | Output / Transport |
| --- | --- | --- | --- |
| **Gemini 3.8 Flash TTS** | `gemini-3.8-flash-tts` | **$0.0221 / request** | Sync 24kHz PCM automatically wrapped to playable `.wav` binary |
| **Seed TTS 3.0** | `seed-tts-3.0` | **$0.0662 / 1K chars** | Async studio MP3 with built-in polling |
| **Seed Audio 1.5** | `seed-audio-1.5` | **$0.0066 / sec** | Async multimodal speech & dubbing |
| **Suno v5.5** | `suno-v5.5` | **$0.0773 / request** | Sync music & instrumental BGM (600s timeout, zero auto-retry) |
| **MiniMax Music 3** | `minimax-music-3` | **$0.0773 / request** | Sync AI music track (600s timeout, zero auto-retry) |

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

Drop any `.json` file from [`templates/`](templates/README.md) straight into your n8n canvas (**Workflows -> Import from File**):

1. **[`01-faceless-shorts-30s-flat-rate-factory.json`](templates/01-faceless-shorts-30s-flat-rate-factory.json)** — **Zero-Loop 30s Faceless Shorts & Reels Factory**: Form Trigger -> `gpt-6.2-sol` script planner -> parallel flat-rate 30s video (`minimax-h3-30s` at **$0.1323** or `wan3.0-fixed` at **$1.2132**) + `gemini-3.8-flash-tts` WAV voiceover + `suno-v5.5` instrumental BGM -> billing safety guard + publish manifest (~$0.23 total per 30s Short).
2. **[`02-product-photo-to-3-tiktok-ugc-ads.json`](templates/02-product-photo-to-3-tiktok-ugc-ads.json)** — **1 Product Photo -> 3 Vertical TikTok Shop / Reels UGC Video Ads**: Form Trigger -> 3 ad angles -> `seedream-5.5` / `gpt-image-2.6` consistent 9:16 product scenes -> parallel 9:16 video clips (`minimax-h3-8s` or `seedance2.5-720s`) -> campaign manifest & USD spend tracker (~$0.28 for all 3 ads).
3. **[`03-multi-shot-short-drama-continuity-pipeline.json`](templates/03-multi-shot-short-drama-continuity-pipeline.json)** — **Multi-Shot AI Short Drama / Storyboard Pipeline with Character Anchor & Safety Guard**: Character turnaround sheet via `seedream-5.5` -> sequential multi-shot loop (`seedance2.5h` / `pixverse-v7` / `happywan` / `minimax-h3-8s`) -> explicit `completed` vs `unverified` vs `failed` safety branch preventing double-billing -> episode edit manifest.

See [`templates/README.md`](templates/README.md) for the side-by-side comparison table and 3-step import guide.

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
