import { randomBytes } from 'node:crypto';
import { sleep as n8nSleep } from 'n8n-workflow';

export const DEFAULT_ORIGIN = 'https://lxmone.xyz';
export const DEFAULT_API_BASE = 'https://lxmone.xyz/v1';

export interface HttpRequestOptions {
	method: 'GET' | 'POST';
	url: string;
	headers?: Record<string, string>;
	body?: unknown;
	json?: boolean;
	timeout?: number;
	encoding?: 'arraybuffer' | 'text';
	returnFullResponse?: boolean;
	ignoreHttpStatusErrors?: boolean;
	disableFollowRedirect?: boolean;
}

export interface HttpFullResponse {
	statusCode: number;
	headers?: Record<string, string | string[] | undefined>;
	body: unknown;
}

export type HttpRequestFn = (options: HttpRequestOptions) => Promise<unknown>;

export interface CatalogPricingUsd {
	currency: 'USD';
	billing_mode: string;
	unit: string;
	summary: string;
	from_usd?: number;
	per_request_usd?: number;
	input_usd?: number;
	output_usd?: number;
	video_tiers_usd?: Array<{ resolution: string; price_usd: number }>;
	tiers_usd?: Array<{ tier: string; price_usd: number }>;
}

export interface CatalogModel {
	name: string;
	purpose: string;
	family?: string;
	protocol_id?: string;
	available?: boolean;
	billing_mode?: string;
	description?: string;
	description_en?: string;
	pricing_usd?: CatalogPricingUsd;
	capabilities?: {
		resolutions?: string[];
		min_seconds?: number;
		max_seconds?: number;
		fixed_seconds?: number[];
		aspect_ratios?: string[];
		reference_images?: boolean;
		reference_videos?: boolean;
		reference_audios?: boolean;
		audio_output?: boolean;
		[key: string]: unknown;
	};
}

export interface CleanPricingEntry {
	model: string;
	purpose: string;
	family: string;
	billing_mode: string;
	currency: 'USD';
	unit: string;
	summary: string;
	from_usd?: number;
	per_request_usd?: number;
	input_usd?: number;
	output_usd?: number;
	video_tiers_usd?: Array<{ resolution: string; price_usd: number }>;
	tiers_usd?: Array<{ tier: string; price_usd: number }>;
	description: string;
}

const NATIVE_ASSETS_MODELS = new Set([
	'seedance2.5-480',
	'seedance2.5-480s',
	'seedance2.5-720',
	'seedance2.5-720s',
	'seedance2.5-720c',
]);

const GROK_PROTOCOL_B_MODELS = new Set([
	'grok-imagine-video-1.5-fast',
	'grok-imagine-video-1.5-lite',
]);

const MEGABY_MODELS = new Set(['seedance2.5d']);

const URL_ONLY_SEEDANCE_MODELS = new Set([
	'sd2.0-fast',
	'seedance2.0-fast',
	'seedance2.0-933',
]);

const URL_ONLY_REFERENCE_MODELS = new Set([
	'kling-4.0-flash',
	'kling-4.5-preview',
	'kling-video-v4',
	'pixverse-v7',
	'happywan',
	'happywan-prime',
	'happywan-prime-fixed',
	'muse2-video',
	'muse2-video-c',
	'wan3.0-fixed',
	'wan3-720',
	'seedance-2.6-flash-t',
	'seedance2.5-1',
	'seedance2.5-w',
	'seedance2.5v',
	'seedance2.5-480p-w',
	'seedance2.5-720p-w',
	'seedance2.5-1080p-w',
	'seedance2.5d',
	'sd2.0-fast',
	'seedance2.0-fast',
	'seedance2.0-933',
]);

const SECONDS_KEY_MODELS = new Set([
	'minimax-h3-8s',
	'minimax-h3-15s',
	'minimax-h3-20s',
	'minimax-h3-30s',
	'seedance-2.6',
	'seedance-2.6-flash',
	'seedance-2.6-flash-t',
	'seedance-2.6-g',
	'seedance-2.6-t',
	'seedance2.5h',
	'seedance2.5v',
	'seedance2.5n',
	'omni-flash-720p',
	'happywan',
	'happywan-prime',
	'happywan-prime-fixed',
]);

export const FALLBACK_VIDEO_MODELS: CatalogModel[] = [
	{
		name: 'seedance-2.6',
		purpose: 'video',
		family: 'seedance',
		protocol_id: 'async-video-videos',
		available: true,
		billing_mode: 'video',
		description_en: 'Seedance 2.6 per-second value line (5-30s, 720p/1080p/4K, up to 50 multimodal assets, native audio)',
		pricing_usd: {
			currency: 'USD',
			billing_mode: 'video_per_second',
			unit: 'per_second',
			summary: 'from $0.0552/sec',
			from_usd: 0.0552,
			video_tiers_usd: [
				{ resolution: '720p', price_usd: 0.0552 },
				{ resolution: '1080p', price_usd: 0.0993 },
				{ resolution: '4K', price_usd: 0.1214 },
			],
		},
		capabilities: {
			resolutions: ['720p', '1080p', '4K'],
			min_seconds: 5,
			max_seconds: 30,
			audio_output: true,
			reference_images: true,
			reference_videos: true,
			reference_audios: true,
		},
	},
	{
		name: 'seedance-2.6-flash',
		purpose: 'video',
		family: 'seedance',
		protocol_id: 'async-video-videos',
		available: true,
		billing_mode: 'video',
		description_en: 'Seedance 2.6 Flash fast per-second line (4-30s, 480p/720p/1080p, up to 20 multimodal assets)',
		pricing_usd: {
			currency: 'USD',
			billing_mode: 'video_per_second',
			unit: 'per_second',
			summary: 'from $0.0398/sec',
			from_usd: 0.0398,
			video_tiers_usd: [
				{ resolution: '480p', price_usd: 0.0398 },
				{ resolution: '720p', price_usd: 0.0486 },
				{ resolution: '720p (with ref video)', price_usd: 0.0552 },
				{ resolution: '1080p', price_usd: 0.0993 },
				{ resolution: '1080p (with ref video)', price_usd: 0.1214 },
			],
		},
		capabilities: {
			resolutions: ['480p', '720p', '1080p'],
			min_seconds: 4,
			max_seconds: 30,
			audio_output: false,
			reference_images: true,
			reference_videos: true,
			reference_audios: true,
		},
	},
	{
		name: 'seedance-2.6-flash-t',
		purpose: 'video',
		family: 'seedance',
		protocol_id: 'async-video-videos',
		available: true,
		billing_mode: 'per_request',
		description_en: 'Seedance 2.6 Flash flat-rate line ($0.7721/req, 4-30s, 480p/720p, public HTTPS URLs only)',
		pricing_usd: {
			currency: 'USD',
			billing_mode: 'per_request',
			unit: 'per_request',
			summary: '$0.7721 / request',
			from_usd: 0.7721,
			per_request_usd: 0.7721,
		},
		capabilities: {
			resolutions: ['480p', '720p'],
			min_seconds: 4,
			max_seconds: 30,
			audio_output: false,
			reference_images: true,
			reference_videos: false,
			reference_audios: true,
		},
	},
	{
		name: 'seedance-2.6-g',
		purpose: 'video',
		family: 'seedance',
		protocol_id: 'async-video-videos',
		available: true,
		billing_mode: 'video',
		description_en: 'Seedance 2.6 official-relay line (4-30s, 720p/1080p/4K, first/last frames, video extend/edit, up to 50 assets)',
		pricing_usd: {
			currency: 'USD',
			billing_mode: 'video_per_second',
			unit: 'per_second',
			summary: 'from $0.0993/sec',
			from_usd: 0.0993,
			video_tiers_usd: [
				{ resolution: '720p', price_usd: 0.0993 },
				{ resolution: '720p (with ref video)', price_usd: 0.1214 },
				{ resolution: '1080p', price_usd: 0.2978 },
				{ resolution: '1080p (with ref video)', price_usd: 0.3639 },
				{ resolution: '4K', price_usd: 0.4632 },
				{ resolution: '4K (with ref video)', price_usd: 0.5625 },
			],
		},
		capabilities: {
			resolutions: ['720p', '1080p', '4K'],
			min_seconds: 4,
			max_seconds: 30,
			audio_output: false,
			reference_images: true,
			reference_videos: true,
			reference_audios: true,
		},
	},
	{
		name: 'seedance-2.6-t',
		purpose: 'video',
		family: 'seedance',
		protocol_id: 'async-video-videos',
		available: true,
		billing_mode: 'per_request',
		description_en: 'Seedance 2.6 flat-rate 720p line ($1.4339/req, 4-30s, up to 50 multimodal assets, native audio)',
		pricing_usd: {
			currency: 'USD',
			billing_mode: 'per_request',
			unit: 'per_request',
			summary: '$1.4339 / request',
			from_usd: 1.4339,
			per_request_usd: 1.4339,
		},
		capabilities: {
			resolutions: ['720p'],
			min_seconds: 4,
			max_seconds: 30,
			audio_output: true,
			reference_images: true,
			reference_videos: true,
			reference_audios: true,
		},
	},
	{
		name: 'seedance2.5-720s',
		purpose: 'video',
		family: 'seedance',
		protocol_id: 'async-video-videos',
		available: true,
		billing_mode: 'video',
		description_en: 'Seedance 2.5 720p multimodal reference video (URL & base64 assets, native audio)',
		pricing_usd: {
			currency: 'USD',
			billing_mode: 'video_per_second',
			unit: 'per_second',
			summary: 'from $0.0993/sec',
			from_usd: 0.0993,
			video_tiers_usd: [{ resolution: '720p', price_usd: 0.0993 }],
		},
		capabilities: { resolutions: ['720p'], min_seconds: 5, max_seconds: 30, audio_output: true, reference_images: true },
	},
	{
		name: 'seedance2.5h',
		purpose: 'video',
		family: 'seedance',
		protocol_id: 'async-video-videos',
		available: true,
		billing_mode: 'video',
		description_en: 'Seedance 2.5 High-Definition (480p/720p/1080p/4K, 4-30s, multi-reference, native audio)',
		pricing_usd: {
			currency: 'USD',
			billing_mode: 'video_per_second',
			unit: 'per_second',
			summary: 'from $0.0552/sec',
			from_usd: 0.0552,
			video_tiers_usd: [
				{ resolution: '480p', price_usd: 0.0552 },
				{ resolution: '720p', price_usd: 0.0993 },
				{ resolution: '1080p', price_usd: 0.1764 },
				{ resolution: '4K', price_usd: 0.4411 },
			],
		},
		capabilities: { resolutions: ['480p', '720p', '1080p', '4K'], min_seconds: 4, max_seconds: 30, audio_output: true, reference_images: true },
	},
	{
		name: 'seedance-2.5-flash',
		purpose: 'video',
		family: 'seedance',
		protocol_id: 'async-video-videos',
		available: true,
		billing_mode: 'video',
		description_en: 'Seedance 2.5 Flash fast multimodal video (from $0.0353/sec)',
		pricing_usd: {
			currency: 'USD',
			billing_mode: 'video_per_second',
			unit: 'per_second',
			summary: 'from $0.0353/sec',
			from_usd: 0.0353,
			video_tiers_usd: [{ resolution: '480p', price_usd: 0.0353 }],
		},
		capabilities: { resolutions: ['480p'], min_seconds: 4, max_seconds: 15, audio_output: true, reference_images: true },
	},
	{
		name: 'seedance2.5-480s',
		purpose: 'video',
		family: 'seedance',
		protocol_id: 'async-video-videos',
		available: true,
		billing_mode: 'video',
		description_en: 'Seedance 2.5 480p fast preview reference video',
		pricing_usd: {
			currency: 'USD',
			billing_mode: 'video_per_second',
			unit: 'per_second',
			summary: 'from $0.0773/sec',
			from_usd: 0.0773,
			video_tiers_usd: [{ resolution: '480p', price_usd: 0.0773 }],
		},
		capabilities: { resolutions: ['480p'], min_seconds: 5, max_seconds: 30, audio_output: true, reference_images: true },
	},
	{
		name: 'wan3.0-video',
		purpose: 'video',
		family: 'wan',
		protocol_id: 'async-video-videos',
		available: true,
		billing_mode: 'video',
		description_en: 'Alibaba Wan 3.0 per-second video generation (480p/720p/1080p, 4-30s)',
		pricing_usd: {
			currency: 'USD',
			billing_mode: 'video_per_second',
			unit: 'per_second',
			summary: 'from $0.0332/sec',
			from_usd: 0.0332,
			video_tiers_usd: [
				{ resolution: '480p', price_usd: 0.0332 },
				{ resolution: '720p', price_usd: 0.0573 },
				{ resolution: '1080p', price_usd: 0.0773 },
			],
		},
		capabilities: { resolutions: ['480p', '720p', '1080p'], min_seconds: 4, max_seconds: 30, reference_images: true },
	},
	{
		name: 'wan3.0-fixed',
		purpose: 'video',
		family: 'wan',
		protocol_id: 'async-video-videos',
		available: true,
		billing_mode: 'per_request',
		description_en: 'Wan 3.0 flat-rate up to 30s video ($1.2132/request, URL references)',
		pricing_usd: {
			currency: 'USD',
			billing_mode: 'per_request',
			unit: 'per_request',
			summary: '$1.2132 / request',
			from_usd: 1.2132,
			per_request_usd: 1.2132,
		},
		capabilities: { resolutions: ['720p', '1080p'], min_seconds: 5, max_seconds: 30, audio_output: true, reference_images: true },
	},
	{
		name: 'minimax-h3-8s',
		purpose: 'video',
		family: 'minimax-h3',
		protocol_id: 'async-video-videos',
		available: true,
		billing_mode: 'per_request',
		description_en: 'MiniMax H3 native audio-video 2-8s flat rate ($0.0662/request, first/last frame)',
		pricing_usd: {
			currency: 'USD',
			billing_mode: 'per_request',
			unit: 'per_request',
			summary: '$0.0662 / request',
			from_usd: 0.0662,
			per_request_usd: 0.0662,
		},
		capabilities: { resolutions: ['480p', '720p', '1080p', '2K'], min_seconds: 2, max_seconds: 8, reference_images: true },
	},
	{
		name: 'minimax-h3-15s',
		purpose: 'video',
		family: 'minimax-h3',
		protocol_id: 'async-video-videos',
		available: true,
		billing_mode: 'per_request',
		description_en: 'MiniMax H3 native audio-video 2-15s flat rate ($0.0882/request, 720p)',
		pricing_usd: {
			currency: 'USD',
			billing_mode: 'per_request',
			unit: 'per_request',
			summary: '$0.0882 / request',
			from_usd: 0.0882,
			per_request_usd: 0.0882,
		},
		capabilities: { resolutions: ['720p'], min_seconds: 2, max_seconds: 15, reference_images: true },
	},
	{
		name: 'minimax-h3-30s',
		purpose: 'video',
		family: 'minimax-h3',
		protocol_id: 'async-video-videos',
		available: true,
		billing_mode: 'per_request',
		description_en: 'MiniMax H3 30s native audio-video flat rate ($0.1323/request, 720p)',
		pricing_usd: {
			currency: 'USD',
			billing_mode: 'per_request',
			unit: 'per_request',
			summary: '$0.1323 / request',
			from_usd: 0.1323,
			per_request_usd: 0.1323,
		},
		capabilities: { resolutions: ['720p'], fixed_seconds: [30], reference_images: true },
	},
	{
		name: 'kling-4.5-preview',
		purpose: 'video',
		family: 'kling',
		protocol_id: 'async-video-videos',
		available: true,
		billing_mode: 'video',
		description_en: 'Kling 4.5 Preview per-second video (480p/1080p, 10-45s, public HTTPS URL references only)',
		pricing_usd: {
			currency: 'USD',
			billing_mode: 'video_per_second',
			unit: 'per_second',
			summary: 'from $0.0552/sec',
			from_usd: 0.0552,
			video_tiers_usd: [
				{ resolution: '480p', price_usd: 0.0552 },
				{ resolution: '1080p', price_usd: 0.1214 },
			],
		},
		capabilities: { resolutions: ['480p', '1080p'], min_seconds: 10, max_seconds: 45, reference_images: true },
	},
	{
		name: 'kling-4.0-flash',
		purpose: 'video',
		family: 'kling',
		protocol_id: 'async-video-videos',
		available: true,
		billing_mode: 'per_request',
		description_en: 'Kling 4.0 Flash flat-rate video ($0.3309/request, URL references)',
		pricing_usd: {
			currency: 'USD',
			billing_mode: 'per_request',
			unit: 'per_request',
			summary: '$0.3309 / request',
			from_usd: 0.3309,
			per_request_usd: 0.3309,
		},
		capabilities: { resolutions: ['720p', '1080p'], min_seconds: 5, max_seconds: 15, reference_images: true },
	},
	{
		name: 'pixverse-v7',
		purpose: 'video',
		family: 'pixverse',
		protocol_id: 'async-video-videos',
		available: true,
		billing_mode: 'video',
		description_en: 'PixVerse V7 video (480p/720p/1080p/2K, 4-60s, URL references, native audio)',
		pricing_usd: {
			currency: 'USD',
			billing_mode: 'video_per_second',
			unit: 'per_second',
			summary: 'from $0.0552/sec',
			from_usd: 0.0552,
			video_tiers_usd: [
				{ resolution: '480p', price_usd: 0.0552 },
				{ resolution: '720p', price_usd: 0.0773 },
				{ resolution: '1080p', price_usd: 0.1059 },
				{ resolution: '2K', price_usd: 0.15 },
			],
		},
		capabilities: { resolutions: ['480p', '720p', '1080p', '2K'], min_seconds: 4, max_seconds: 60, audio_output: true, reference_images: true },
	},
	{
		name: 'happywan',
		purpose: 'video',
		family: 'wan',
		protocol_id: 'async-video-videos',
		available: true,
		billing_mode: 'video',
		description_en: 'HappyWan per-second video (480p/720p/1080p, 4-45s, URL references)',
		pricing_usd: {
			currency: 'USD',
			billing_mode: 'video_per_second',
			unit: 'per_second',
			summary: 'from $0.0398/sec',
			from_usd: 0.0398,
			video_tiers_usd: [
				{ resolution: '480p', price_usd: 0.0398 },
				{ resolution: '720p', price_usd: 0.0552 },
				{ resolution: '1080p', price_usd: 0.1059 },
			],
		},
		capabilities: { resolutions: ['480p', '720p', '1080p'], min_seconds: 4, max_seconds: 45, reference_images: true, reference_videos: true, reference_audios: true },
	},
	{
		name: 'happywan-prime-fixed',
		purpose: 'video',
		family: 'wan',
		protocol_id: 'async-video-videos',
		available: true,
		billing_mode: 'per_request',
		description_en: 'HappyWan Prime flat-rate video ($1.0589/request, 4-45s, URL references)',
		pricing_usd: {
			currency: 'USD',
			billing_mode: 'per_request',
			unit: 'per_request',
			summary: '$1.0589 / request',
			from_usd: 1.0589,
			per_request_usd: 1.0589,
		},
		capabilities: { resolutions: ['480p', '720p', '1080p'], min_seconds: 4, max_seconds: 45, reference_images: true, reference_videos: true, reference_audios: true },
	},
];

export const FALLBACK_IMAGE_MODELS: CatalogModel[] = [
	{
		name: 'seedream-5.5',
		purpose: 'image',
		family: 'gpt-image',
		protocol_id: 'openai-images',
		available: true,
		billing_mode: 'image',
		description_en: 'Seedream 5.5 image generation & up to 9-image reference fusion ($0.0264/image)',
		pricing_usd: {
			currency: 'USD',
			billing_mode: 'image',
			unit: 'per_image',
			summary: '$0.0264 / image',
			from_usd: 0.0264,
			per_request_usd: 0.0264,
		},
		capabilities: { reference_images: true },
	},
	{
		name: 'gpt-image-2.6',
		purpose: 'image',
		family: 'gpt-image',
		protocol_id: 'openai-images',
		available: true,
		billing_mode: 'image',
		description_en: 'GPT-Image-2.6 high-value text-to-image & multi-image editing ($0.0044/image)',
		pricing_usd: {
			currency: 'USD',
			billing_mode: 'image',
			unit: 'per_image',
			summary: '$0.0044 / image',
			from_usd: 0.0044,
			per_request_usd: 0.0044,
		},
		capabilities: { reference_images: true },
	},
	{
		name: 'gpt-image-2.6-flare',
		purpose: 'image',
		family: 'gpt-image',
		protocol_id: 'openai-images',
		available: true,
		billing_mode: 'image',
		description_en: 'GPT-Image-2.6 Flare fast image generation & editing ($0.0044/image)',
		pricing_usd: {
			currency: 'USD',
			billing_mode: 'image',
			unit: 'per_image',
			summary: '$0.0044 / image',
			from_usd: 0.0044,
			per_request_usd: 0.0044,
		},
		capabilities: { reference_images: true },
	},
	{
		name: 'nano-banana-3',
		purpose: 'image',
		family: 'nano-banana',
		protocol_id: 'openai-images',
		available: true,
		billing_mode: 'image',
		description_en: 'Nano Banana 3 1K/2K/4K image generation & editing ($0.0441/image)',
		pricing_usd: {
			currency: 'USD',
			billing_mode: 'image',
			unit: 'per_image',
			summary: '$0.0441 / image',
			from_usd: 0.0441,
			per_request_usd: 0.0441,
		},
		capabilities: { reference_images: true },
	},
];

export const FALLBACK_SPEECH_MODELS: CatalogModel[] = [
	{
		name: 'gemini-3.8-flash-tts',
		purpose: 'audio',
		family: 'gemini-tts',
		protocol_id: 'gemini-native-tts',
		available: true,
		billing_mode: 'per_request',
		description_en: 'Gemini 3.8 Flash TTS synchronous 24kHz PCM/WAV voiceover ($0.0221/request)',
		pricing_usd: {
			currency: 'USD',
			billing_mode: 'per_request',
			unit: 'per_request',
			summary: '$0.0221 / request',
			from_usd: 0.0221,
			per_request_usd: 0.0221,
		},
		capabilities: { audio_output: true },
	},
	{
		name: 'seed-tts-3.0',
		purpose: 'audio',
		family: 'seed-audio',
		protocol_id: 'async-audio-generations',
		available: true,
		billing_mode: 'per_request',
		description_en: 'Seed TTS 3.0 async studio speech synthesis ($0.0662/1K chars)',
		pricing_usd: {
			currency: 'USD',
			billing_mode: 'per_request',
			unit: 'per_1k_chars',
			summary: '$0.0662 / 1K chars',
			from_usd: 0.0662,
			per_request_usd: 0.0662,
		},
		capabilities: { audio_output: true },
	},
	{
		name: 'seed-audio-1.5',
		purpose: 'audio',
		family: 'seed-audio',
		protocol_id: 'async-audio-generations',
		available: true,
		billing_mode: 'per_request',
		description_en: 'Seed Audio 1.5 async multimodal speech & dubbing ($0.0066/sec)',
		pricing_usd: {
			currency: 'USD',
			billing_mode: 'per_request',
			unit: 'per_second',
			summary: '$0.0066 / sec',
			from_usd: 0.0066,
			per_request_usd: 0.0066,
		},
		capabilities: { audio_output: true },
	},
];

export const FALLBACK_MUSIC_MODELS: CatalogModel[] = [
	{
		name: 'suno-v5.5',
		purpose: 'audio',
		family: 'music',
		protocol_id: 'openai-chat-music',
		available: true,
		billing_mode: 'per_request',
		description_en: 'Suno v5.5 synchronous AI music & BGM ($0.0773/request)',
		pricing_usd: {
			currency: 'USD',
			billing_mode: 'per_request',
			unit: 'per_request',
			summary: '$0.0773 / request',
			from_usd: 0.0773,
			per_request_usd: 0.0773,
		},
		capabilities: { audio_output: true },
	},
	{
		name: 'minimax-music-3',
		purpose: 'audio',
		family: 'music',
		protocol_id: 'openai-chat-music',
		available: true,
		billing_mode: 'per_request',
		description_en: 'MiniMax Music 3 synchronous AI music ($0.0773/request)',
		pricing_usd: {
			currency: 'USD',
			billing_mode: 'per_request',
			unit: 'per_request',
			summary: '$0.0773 / request',
			from_usd: 0.0773,
			per_request_usd: 0.0773,
		},
		capabilities: { audio_output: true },
	},
];

export const FALLBACK_ALL_MODELS: CatalogModel[] = [
	...FALLBACK_VIDEO_MODELS,
	...FALLBACK_IMAGE_MODELS,
	...FALLBACK_SPEECH_MODELS,
	...FALLBACK_MUSIC_MODELS,
];

export function normalizeOrigin(baseUrl?: string): string {
	const trimmed = (baseUrl || DEFAULT_ORIGIN).trim().replace(/\/+$/, '');
	if (!trimmed) return DEFAULT_ORIGIN;
	const withoutV1 = trimmed.replace(/\/v1$/i, '');
	try {
		const parsed = new URL(withoutV1);
		return parsed.origin;
	} catch {
		return DEFAULT_ORIGIN;
	}
}

export function normalizeApiBase(baseUrl?: string): string {
	return `${normalizeOrigin(baseUrl)}/v1`;
}

export function catalogUrlFromBase(baseUrl?: string): string {
	return `${normalizeOrigin(baseUrl)}/api/v1/docs/model-catalog?lang=en`;
}

export function plazaUrlFromBase(baseUrl?: string): string {
	return `${normalizeOrigin(baseUrl)}/api/v1/model-plaza`;
}

export function parseStringList(input: unknown): string[] {
	if (Array.isArray(input)) {
		return input
			.map((item) => (typeof item === 'string' ? item.trim() : ''))
			.filter(Boolean);
	}
	if (typeof input !== 'string') return [];
	const trimmed = input.trim();
	if (!trimmed) return [];
	if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
		try {
			const parsed = JSON.parse(trimmed);
			if (Array.isArray(parsed)) {
				return parsed
					.map((item) => (typeof item === 'string' ? item.trim() : ''))
					.filter(Boolean);
			}
		} catch {
			// Fall through to delimiter parsing
		}
	}
	// Preserve data:image/...;base64,... which contains a comma inside the URI
	const lines = trimmed
		.split(/\r?\n/)
		.map((l) => l.trim())
		.filter(Boolean);
	const out: string[] = [];
	for (const line of lines) {
		if (/^data:[^;]+;base64,/i.test(line)) {
			out.push(line);
		} else {
			for (const part of line.split(',')) {
				const clean = part.trim();
				if (clean) out.push(clean);
			}
		}
	}
	return out;
}

export function isRemoteHttpUrl(input: string): boolean {
	return /^https?:\/\//i.test(input.trim());
}

export function isPublicHttpsUrl(input: string): boolean {
	return /^https:\/\//i.test(input.trim());
}

export function parseDataUrl(input: string): { mime: string; base64: string } | null {
	const match = input.trim().match(/^data:([^;]+);base64,(.+)$/i);
	if (!match) return null;
	return { mime: match[1], base64: match[2] };
}

export function aspectToGrokSize(aspectRatio: string): string {
	const map: Record<string, string> = {
		'16:9': '1280x720',
		'9:16': '720x1280',
		'1:1': '720x720',
		'4:3': '960x720',
		'3:4': '720x960',
	};
	return map[aspectRatio] || '1280x720';
}

export function ensureSeedancePromptTags(
	prompt: string,
	imageCount: number,
	videoCount: number,
	audioCount: number,
): string {
	const text = (prompt || '').trim();
	const missing: string[] = [];
	for (let i = 1; i <= imageCount; i++) {
		if (!new RegExp(`@(image|图)\\s*${i}(?!\\d)`, 'i').test(text)) {
			missing.push(`@image${i}`);
		}
	}
	for (let i = 1; i <= videoCount; i++) {
		if (!new RegExp(`@(video|视频)\\s*${i}(?!\\d)`, 'i').test(text)) {
			missing.push(`@video${i}`);
		}
	}
	for (let i = 1; i <= audioCount; i++) {
		if (!new RegExp(`@(audio|音频)\\s*${i}(?!\\d)`, 'i').test(text)) {
			missing.push(`@audio${i}`);
		}
	}
	if (missing.length === 0) return text;
	const prefix = `Using ${missing.join(', ')} as reference, `;
	return text ? `${prefix}${text}` : `${prefix}keep subject identity consistent with natural cinematic motion`;
}

export interface VideoBuildInput {
	model: string;
	prompt: string;
	duration?: number;
	aspectRatio?: string;
	resolution?: string;
	referenceImages?: string[];
	referenceVideos?: string[];
	referenceAudios?: string[];
	lastFrameImage?: string;
	catalogEntry?: CatalogModel;
}

export interface BuiltVideoRequest {
	endpoint: '/videos' | '/videos/generations';
	payload: Record<string, unknown>;
}

export function buildVideoRequestPayload(opts: VideoBuildInput): BuiltVideoRequest {
	const name = opts.model.trim();
	if (!name) {
		throw new Error('Model name is required for video generation.');
	}
	const lower = name.toLowerCase();
	const entry = opts.catalogEntry;
	const protocolId = entry?.protocol_id || 'async-video-videos';
	const caps = entry?.capabilities || {};

	const duration = Math.max(1, Math.min(60, Math.round(opts.duration ?? 8)));
	const aspectRatio = (opts.aspectRatio || '16:9').trim();
	const resolution = (opts.resolution || '720p').trim();

	const rawImages = (opts.referenceImages || []).map((s) => s.trim()).filter(Boolean);
	const vidUrls = (opts.referenceVideos || []).map((s) => s.trim()).filter(Boolean);
	const audUrls = (opts.referenceAudios || []).map((s) => s.trim()).filter(Boolean);
	const lastFrame = (opts.lastFrameImage || '').trim();

	const imgUrls: string[] = [];
	const imgDataUris: Array<{ mime: string; base64: string; raw: string }> = [];
	for (const img of rawImages) {
		const parsedData = parseDataUrl(img);
		if (parsedData) {
			imgDataUris.push({ ...parsedData, raw: img });
		} else if (isRemoteHttpUrl(img)) {
			imgUrls.push(img);
		} else {
			throw new Error(
				`Invalid reference image "${img.slice(0, 80)}". Provide a public HTTPS URL or a data:image/...;base64,... URI.`,
			);
		}
	}

	// 1. Seedance 2.5 Native Assets (Protocol A /v1/videos)
	if (NATIVE_ASSETS_MODELS.has(lower)) {
		const assets: Array<Record<string, string>> = [];
		for (const item of imgDataUris) {
			assets.push({ category: 'image', data_base64: item.base64 });
		}
		for (const url of imgUrls) {
			assets.push({ category: 'image', url });
		}
		for (const url of vidUrls) {
			assets.push({ category: 'video', url });
		}
		for (const url of audUrls) {
			assets.push({ category: 'audio', url });
		}
		if (imgDataUris.length + imgUrls.length + vidUrls.length === 0) {
			throw new Error(
				`Model '${name}' requires at least 1 reference image or video. Pass referenceImages (public HTTPS URL or data: URI) or switch to 'wan3.0-video' / 'minimax-h3-8s' for pure text-to-video.`,
			);
		}
		const finalPrompt = ensureSeedancePromptTags(
			opts.prompt,
			imgDataUris.length + imgUrls.length,
			vidUrls.length,
			audUrls.length,
		);
		return {
			endpoint: '/videos',
			payload: {
				model: name,
				prompt: finalPrompt,
				duration,
				size: aspectRatio,
				assets,
			},
		};
	}

	// 2. Grok Video Protocol B (/v1/videos/generations)
	if (GROK_PROTOCOL_B_MODELS.has(lower)) {
		if (imgDataUris.length > 0) {
			throw new Error(
				`Model '${name}' requires public HTTPS reference image URLs (data URIs/base64 are not accepted).`,
			);
		}
		const payload: Record<string, unknown> = {
			model: name,
			prompt: opts.prompt,
			seconds: Math.max(4, Math.min(15, duration)),
			size: aspectToGrokSize(aspectRatio),
			aspect_ratio: aspectRatio,
		};
		if (imgUrls.length > 0) {
			const role = lower === 'grok-imagine-video-1.5-lite' ? 'first_frame' : 'reference_image';
			payload.reference_images = imgUrls.slice(0, 7).map((url) => ({ url, role }));
		}
		return { endpoint: '/videos/generations', payload };
	}

	// 3. MegaBy URL-only (seedance2.5d)
	if (MEGABY_MODELS.has(lower)) {
		if (imgDataUris.length > 0) {
			throw new Error(
				`Model '${name}' only accepts public HTTPS URLs (data URIs/base64 are not supported).`,
			);
		}
		const payload: Record<string, unknown> = {
			model: name,
			prompt: opts.prompt,
			duration,
			resolution,
			ratio: aspectRatio,
		};
		if (imgUrls.length > 0) payload.referenceImages = imgUrls;
		if (vidUrls.length > 0) payload.referenceVideos = vidUrls;
		if (audUrls.length > 0) payload.referenceAudios = audUrls;
		return { endpoint: '/videos', payload };
	}

	// 4. URL-only wan3-720 & Seedance 2.0 routes
	if (lower === 'wan3-720' || URL_ONLY_SEEDANCE_MODELS.has(lower)) {
		if (imgDataUris.length > 0) {
			throw new Error(
				`Model '${name}' only accepts public HTTPS URLs (data URIs/base64 are not supported).`,
			);
		}
		const isWan = lower === 'wan3-720';
		const payload: Record<string, unknown> = {
			model: name,
			prompt: opts.prompt,
			seconds: isWan ? Math.max(15, duration) : duration,
		};
		if (isWan) {
			payload.aspect_ratio = aspectRatio;
		} else {
			payload.ratio = aspectRatio;
			if (lower !== 'seedance2.0-933') payload.resolution = '720p';
		}
		if (imgUrls.length > 0) payload[isWan ? 'reference_image_urls' : 'image_urls'] = imgUrls;
		if (vidUrls.length > 0) payload[isWan ? 'reference_video_urls' : 'video_urls'] = vidUrls;
		if (audUrls.length > 0) payload[isWan ? 'reference_audio_urls' : 'audio_urls'] = audUrls;
		return { endpoint: '/videos', payload };
	}

	// 5. URL-only reference guard (kling-4.5-preview, happywan, pixverse-v7, wan3.0-fixed, etc.)
	if (URL_ONLY_REFERENCE_MODELS.has(lower)) {
		if (imgDataUris.length > 0 || (lastFrame && parseDataUrl(lastFrame))) {
			throw new Error(
				`Model '${name}' only accepts public HTTPS image URLs (base64/data URIs are rejected). Host your image at a public HTTPS URL or switch to 'seedance2.5-720s' / 'wan3.0-video' / 'minimax-h3-8s'.`,
			);
		}
		for (const u of [...imgUrls, ...(lastFrame ? [lastFrame] : [])]) {
			if (!isPublicHttpsUrl(u)) {
				throw new Error(
					`Model '${name}' requires public HTTPS URLs (https://...) for reference images; received "${u.slice(0, 60)}".`,
				);
			}
		}
	}

	// 6. General Protocol A (/videos) vs Protocol B (/videos/generations)
	const endpoint: '/videos' | '/videos/generations' =
		protocolId === 'async-video-generations' ? '/videos/generations' : '/videos';
	const useSeconds = SECONDS_KEY_MODELS.has(lower);
	const durationKey = useSeconds
		? 'seconds'
		: protocolId === 'async-video-generations'
			? 'duration_seconds'
			: 'duration';

	const payload: Record<string, unknown> = {
		model: name,
		prompt: opts.prompt,
		[durationKey]: duration,
		aspect_ratio: aspectRatio,
		resolution,
	};

	const allImages = [...imgDataUris.map((item) => item.raw), ...imgUrls];

	if (lower === 'kling-4.5-preview') {
		const frames = [...allImages];
		if (lastFrame) frames.push(lastFrame);
		if (frames.length > 2) {
			throw new Error(
				"Model 'kling-4.5-preview' supports at most 2 public HTTPS reference images (first frame and optional last frame).",
			);
		}
		if (frames.length > 0) {
			payload.reference_images = frames;
		}
	} else if (lower === 'minimax-h3-8s' && lastFrame && allImages.length > 0) {
		payload.first_frame = allImages[0];
		payload.last_frame = lastFrame;
	} else if (allImages.length > 0) {
		payload.reference_images = allImages;
	}

	if (vidUrls.length > 0) payload.reference_videos = vidUrls;
	if (audUrls.length > 0) payload.reference_audios = audUrls;
	if (caps.audio_output === true) payload.generate_audio = true;

	return { endpoint, payload };
}

export function extractTaskId(body: Record<string, unknown>): string {
	for (const key of ['id', 'task_id', 'request_id']) {
		const val = body[key];
		if (typeof val === 'string' && val.trim()) return val.trim();
	}
	const data = body.data as Record<string, unknown> | undefined;
	if (data && typeof data === 'object') {
		for (const key of ['id', 'task_id', 'request_id']) {
			const val = data[key];
			if (typeof val === 'string' && val.trim()) return val.trim();
		}
	}
	throw new Error(`No task_id returned in response: ${JSON.stringify(body).slice(0, 400)}`);
}

export function extractVideoUrl(taskData: Record<string, unknown>): string {
	const meta = (taskData.metadata as Record<string, unknown> | undefined) || {};
	for (const candidate of [meta.direct_url, taskData.video_url, taskData.url]) {
		if (typeof candidate === 'string' && candidate.trim()) return candidate.trim();
	}
	return '';
}

export function extractAudioUrl(taskData: Record<string, unknown>): string {
	const meta = (taskData.metadata as Record<string, unknown> | undefined) || {};
	for (const candidate of [meta.direct_url, taskData.audio_url, taskData.url]) {
		if (typeof candidate === 'string' && candidate.trim()) return candidate.trim();
	}
	return '';
}

export function pcmL16ToWav(
	pcm: Buffer,
	sampleRate = 24000,
	channels = 1,
	bitsPerSample = 16,
): Buffer {
	const byteRate = sampleRate * channels * (bitsPerSample / 8);
	const blockAlign = channels * (bitsPerSample / 8);
	const header = Buffer.alloc(44);
	header.write('RIFF', 0);
	header.writeUInt32LE(36 + pcm.length, 4);
	header.write('WAVE', 8);
	header.write('fmt ', 12);
	header.writeUInt32LE(16, 16);
	header.writeUInt16LE(1, 20);
	header.writeUInt16LE(channels, 22);
	header.writeUInt32LE(sampleRate, 24);
	header.writeUInt32LE(byteRate, 28);
	header.writeUInt16LE(blockAlign, 32);
	header.writeUInt16LE(bitsPerSample, 34);
	header.write('data', 36);
	header.writeUInt32LE(pcm.length, 40);
	return Buffer.concat([header, pcm]);
}

export interface AudioBuildInput {
	model: string;
	text: string;
	voiceId?: string;
}

export function buildAudioRequestPayload(opts: AudioBuildInput): {
	mode: 'async' | 'gemini_tts';
	path: string;
	payload: Record<string, unknown>;
} {
	const model = opts.model.trim();
	const lower = model.toLowerCase();

	if (lower === 'gemini-3.8-flash-tts') {
		const speechConfig: Record<string, unknown> = {};
		if (opts.voiceId?.trim()) {
			speechConfig.voiceConfig = { prebuiltVoiceConfig: { voiceName: opts.voiceId.trim() } };
		}
		const generationConfig: Record<string, unknown> = { responseModalities: ['AUDIO'] };
		if (Object.keys(speechConfig).length > 0) {
			generationConfig.speechConfig = speechConfig;
		}
		return {
			mode: 'gemini_tts',
			path: '/v1beta/models/gemini-3.8-flash-tts:generateContent',
			payload: {
				contents: [{ parts: [{ text: opts.text }] }],
				generationConfig,
			},
		};
	}

	const payload: Record<string, unknown> = {
		model,
		prompt: opts.text,
	};
	if (opts.voiceId?.trim()) {
		payload.voice_id = opts.voiceId.trim();
	}
	return {
		mode: 'async',
		path: '/audio/generations',
		payload,
	};
}

export interface MusicBuildInput {
	model: string;
	prompt: string;
	instrumental?: boolean;
	tags?: string;
	title?: string;
}

export function buildMusicRequestPayload(opts: MusicBuildInput): Record<string, unknown> {
	const model = opts.model.trim();
	const payload: Record<string, unknown> = {
		model,
		messages: [{ role: 'user', content: opts.prompt }],
		stream: false,
	};
	if (model.toLowerCase() === 'minimax-music-3') {
		if (typeof opts.instrumental === 'boolean') payload.instrumental = opts.instrumental;
	} else {
		if (typeof opts.instrumental === 'boolean') payload.make_instrumental = opts.instrumental;
		if (opts.tags?.trim()) payload.tags = opts.tags.trim();
		if (opts.title?.trim()) payload.title = opts.title.trim();
	}
	return payload;
}

function getHeaderValue(
	headers: Record<string, string | string[] | undefined> | undefined,
	name: string,
): string {
	if (!headers) return '';
	const target = name.toLowerCase();
	for (const [k, v] of Object.entries(headers)) {
		if (k.toLowerCase() === target) {
			if (Array.isArray(v)) return v[0] || '';
			return typeof v === 'string' ? v : '';
		}
	}
	return '';
}

function parseJsonBody(body: unknown): Record<string, unknown> {
	if (body && typeof body === 'object' && !Buffer.isBuffer(body)) {
		return body as Record<string, unknown>;
	}
	if (typeof body === 'string') {
		try {
			const parsed = JSON.parse(body);
			if (parsed && typeof parsed === 'object') return parsed as Record<string, unknown>;
		} catch {
			return { raw_text: body };
		}
	}
	return {};
}

/**
 * Single-attempt POST helper for billable generation endpoints.
 * NEVER retries automatically so billable tasks cannot be double-submitted.
 */
export async function submitSingleAttempt(
	httpRequest: HttpRequestFn,
	options: {
		url: string;
		apiKey: string;
		body: unknown;
		contentType?: string;
		idempotencyKey?: string;
		timeoutMs?: number;
		json?: boolean;
	},
): Promise<Record<string, unknown>> {
	const headers: Record<string, string> = {
		Authorization: `Bearer ${options.apiKey}`,
	};
	if (options.contentType) {
		headers['Content-Type'] = options.contentType;
	}
	if (options.idempotencyKey?.trim()) {
		headers['Idempotency-Key'] = options.idempotencyKey.trim();
	}
	const resp = (await httpRequest({
		method: 'POST',
		url: options.url,
		headers,
		body: options.body,
		json: options.json ?? true,
		timeout: options.timeoutMs ?? 120_000,
		returnFullResponse: true,
		ignoreHttpStatusErrors: true,
	})) as HttpFullResponse;

	const status = resp.statusCode ?? 0;
	if (status < 200 || status >= 300) {
		const snippet =
			typeof resp.body === 'string'
				? resp.body.slice(0, 500)
				: JSON.stringify(resp.body ?? {}).slice(0, 500);
		throw new Error(`lxmone.xyz POST ${options.url} failed (HTTP ${status}): ${snippet}`);
	}

	return parseJsonBody(resp.body);
}

export interface PollAsyncTaskOptions {
	httpRequest: HttpRequestFn;
	pollUrl: string;
	apiKey: string;
	taskId: string;
	pollIntervalSeconds?: number;
	maxWaitSeconds?: number;
	sleepFn?: (ms: number) => Promise<void>;
	nowFn?: () => number;
}

export interface PollAsyncTaskResult {
	task_id: string;
	status: 'completed' | 'failed' | 'unverified' | 'timeout';
	raw?: Record<string, unknown>;
	polls: number;
	needs_manual_review?: boolean;
	safe_to_retry?: boolean;
	do_not_retry_blindly?: boolean;
	note?: string;
}

const defaultSleep = (ms: number): Promise<void> => n8nSleep(ms);

/**
 * Idempotent GET poller with HTTP 429/409 backoff and immediate halt on
 * completed, failed, or unverified status (ZERO automatic re-submission).
 */
export async function pollAsyncTask(opts: PollAsyncTaskOptions): Promise<PollAsyncTaskResult> {
	const pollIntervalMs = Math.max(3, opts.pollIntervalSeconds ?? 8) * 1000;
	const maxWaitMs = Math.max(30, opts.maxWaitSeconds ?? 600) * 1000;
	const sleep = opts.sleepFn || defaultSleep;
	const now = opts.nowFn || Date.now;
	const deadline = now() + maxWaitMs;

	let polls = 0;

	while (true) {
		if (now() > deadline) {
			return {
				task_id: opts.taskId,
				status: 'timeout',
				polls,
				safe_to_retry: false,
				do_not_retry_blindly: true,
				note: 'Polling timed out before completion. Save task_id and call Get Task later instead of re-submitting.',
			};
		}

		polls += 1;
		const resp = (await opts.httpRequest({
			method: 'GET',
			url: opts.pollUrl,
			headers: {
				Authorization: `Bearer ${opts.apiKey}`,
				Accept: 'application/json',
			},
			json: true,
			timeout: 30_000,
			returnFullResponse: true,
			ignoreHttpStatusErrors: true,
		})) as HttpFullResponse;

		const statusCode = resp.statusCode ?? 0;

		if (statusCode === 429) {
			const retryAfterHeader = getHeaderValue(resp.headers, 'retry-after');
			const parsedRetry = Number(retryAfterHeader);
			const waitSeconds = Number.isFinite(parsedRetry) && parsedRetry > 0 ? Math.max(5, parsedRetry) : 15;
			await sleep(waitSeconds * 1000);
			continue;
		}

		if (statusCode === 409) {
			await sleep(pollIntervalMs);
			continue;
		}

		if (statusCode < 200 || statusCode >= 300) {
			const snippet =
				typeof resp.body === 'string'
					? resp.body.slice(0, 400)
					: JSON.stringify(resp.body ?? {}).slice(0, 400);
			throw new Error(`Poll task ${opts.taskId} failed (HTTP ${statusCode}): ${snippet}`);
		}

		const taskData = parseJsonBody(resp.body);
		const status = String(taskData.status || '').toLowerCase();

		if (status === 'completed' || status === 'succeeded') {
			return {
				task_id: opts.taskId,
				status: 'completed',
				raw: taskData,
				polls,
				safe_to_retry: false,
			};
		}

		if (status === 'failed' || status === 'unverified') {
			return {
				task_id: opts.taskId,
				status,
				raw: taskData,
				polls,
				needs_manual_review: status === 'unverified',
				safe_to_retry: status === 'failed',
				do_not_retry_blindly: true,
				note:
					status === 'unverified'
						? 'Task ended in unverified state. Check your lxmone.xyz dashboard or call Get Task later before submitting a new job.'
						: 'Task failed on upstream provider. Inspect error details before submitting a new job.',
			};
		}

		await sleep(pollIntervalMs);
	}
}

function roundUsd(value: number): number {
	return Math.round(value * 10000) / 10000;
}

export function sanitizeEnglishDescription(descEn?: unknown, descRaw?: unknown): string {
	const candidate =
		typeof descEn === 'string' && descEn.trim()
			? descEn.trim()
			: typeof descRaw === 'string' && descRaw.trim()
				? descRaw.trim()
				: '';
	if (!candidate) return '';
	// Never leak Chinese currency, Chinese characters, or rate-scaling wording
	if (/[¥￥\u4e00-\u9fff]/.test(candidate)) return '';
	if (/\b1\.5x\b|multiplier/i.test(candidate)) return '';
	return candidate;
}

export function parseCatalogModels(body: unknown): CatalogModel[] {
	const parsed = parseJsonBody(body);
	const data =
		parsed.data && typeof parsed.data === 'object'
			? (parsed.data as Record<string, unknown>)
			: parsed;
	const rawModels = Array.isArray(data.models) ? (data.models as CatalogModel[]) : [];
	return rawModels.filter((m) => m && typeof m.name === 'string' && m.available === true);
}

export function parseCatalogPricing(
	models: CatalogModel[],
	filters?: { purpose?: string; family?: string; model?: string },
): CleanPricingEntry[] {
	const purposeFilter = (filters?.purpose || '').trim().toLowerCase();
	const familyFilter = (filters?.family || '').trim().toLowerCase();
	const modelFilter = (filters?.model || '').trim().toLowerCase();

	const results: CleanPricingEntry[] = [];
	for (const m of models) {
		if (!m || m.available === false || !m.pricing_usd) continue;
		const purpose = (m.purpose || '').toLowerCase();
		const family = (m.family || '').toLowerCase();
		const nameLower = m.name.toLowerCase();

		if (purposeFilter && purpose !== purposeFilter) continue;
		if (familyFilter && !family.includes(familyFilter)) continue;
		if (modelFilter && !nameLower.includes(modelFilter)) continue;

		const p = m.pricing_usd;
		const summary =
			typeof p.summary === 'string' && !/[¥￥\u4e00-\u9fff]|1\.5x|multiplier/i.test(p.summary)
				? p.summary
				: typeof p.from_usd === 'number'
					? `$${roundUsd(p.from_usd)} USD`
					: '';

		const entry: CleanPricingEntry = {
			model: m.name,
			purpose: m.purpose || 'unknown',
			family: m.family || '',
			billing_mode: p.billing_mode || m.billing_mode || 'unknown',
			currency: 'USD',
			unit: p.unit || 'per_request',
			summary,
			description: sanitizeEnglishDescription(m.description_en, m.description),
		};

		if (typeof p.from_usd === 'number') entry.from_usd = roundUsd(p.from_usd);
		if (typeof p.per_request_usd === 'number') entry.per_request_usd = roundUsd(p.per_request_usd);
		if (typeof p.input_usd === 'number') entry.input_usd = roundUsd(p.input_usd);
		if (typeof p.output_usd === 'number') entry.output_usd = roundUsd(p.output_usd);
		if (Array.isArray(p.video_tiers_usd) && p.video_tiers_usd.length > 0) {
			entry.video_tiers_usd = p.video_tiers_usd.map((t) => ({
				resolution: String(t.resolution),
				price_usd: roundUsd(Number(t.price_usd)),
			}));
		}
		if (Array.isArray(p.tiers_usd) && p.tiers_usd.length > 0) {
			entry.tiers_usd = p.tiers_usd.map((t) => ({
				tier: String(t.tier),
				price_usd: roundUsd(Number(t.price_usd)),
			}));
		}

		results.push(entry);
	}
	return results;
}

/**
 * Fallback pricing parser for /api/v1/model-plaza.
 * Outputs clean USD prices only, with zero Chinese currency symbols or rate-scaling terms.
 */
export function parsePlazaPricing(
	body: unknown,
	filters?: { purpose?: string; family?: string; model?: string },
): CleanPricingEntry[] {
	const parsed = parseJsonBody(body);
	const data =
		parsed.data && typeof parsed.data === 'object'
			? (parsed.data as Record<string, unknown>)
			: parsed;
	const scaleKey = 'international_rate_' + 'multiplier';
	const rawScale = data[scaleKey];
	const scale = typeof rawScale === 'number' && rawScale > 0 ? rawScale : 1.5;
	const groups = Array.isArray(data.groups) ? (data.groups as Array<Record<string, unknown>>) : [];

	const purposeFilter = (filters?.purpose || '').trim().toLowerCase();
	const familyFilter = (filters?.family || '').trim().toLowerCase();
	const modelFilter = (filters?.model || '').trim().toLowerCase();

	const seen = new Set<string>();
	const out: CleanPricingEntry[] = [];

	for (const grp of groups) {
		const models = Array.isArray(grp.models) ? (grp.models as Array<Record<string, unknown>>) : [];
		for (const m of models) {
			const name = typeof m.name === 'string' ? m.name.trim() : '';
			if (!name || seen.has(name)) continue;
			seen.add(name);

			const purposes = Array.isArray(m.purposes)
				? m.purposes.filter((p): p is string => typeof p === 'string').map((p) => p.toLowerCase())
				: [];
			const primaryPurpose = purposes[0] || 'unknown';
			const vendor = typeof m.vendor === 'string' ? m.vendor : '';

			if (purposeFilter && !purposes.includes(purposeFilter)) continue;
			if (familyFilter && !vendor.toLowerCase().includes(familyFilter) && !name.toLowerCase().includes(familyFilter)) {
				continue;
			}
			if (modelFilter && !name.toLowerCase().includes(modelFilter)) continue;

			const pricingObj =
				m.pricing && typeof m.pricing === 'object' ? (m.pricing as Record<string, unknown>) : {};
			const billingMode = typeof pricingObj.billing_mode === 'string' ? pricingObj.billing_mode : 'unknown';
			const videoTiers = Array.isArray(m.video_price_tiers)
				? (m.video_price_tiers as Array<Record<string, unknown>>)
				: [];

			if (billingMode === 'video' && videoTiers.length > 0) {
				const tiers = videoTiers
					.filter((t) => typeof t.resolution === 'string' && typeof t.price === 'number' && t.price > 0)
					.map((t) => ({
						resolution: String(t.resolution),
						price_usd: roundUsd(Number(t.price) * scale),
					}));
				if (tiers.length > 0) {
					const minUsd = Math.min(...tiers.map((t) => t.price_usd));
					out.push({
						model: name,
						purpose: primaryPurpose,
						family: vendor,
						billing_mode: 'video_per_second',
						currency: 'USD',
						unit: 'per_second',
						summary: `from $${minUsd}/sec`,
						from_usd: minUsd,
						video_tiers_usd: tiers,
						description: sanitizeEnglishDescription(m.description_en, m.description),
					});
					continue;
				}
			}

			if (typeof pricingObj.per_request_price === 'number' && pricingObj.per_request_price > 0) {
				const usd = roundUsd(Number(pricingObj.per_request_price) * scale);
				const unit = billingMode === 'image' ? 'per_image' : 'per_request';
				out.push({
					model: name,
					purpose: primaryPurpose,
					family: vendor,
					billing_mode: billingMode,
					currency: 'USD',
					unit,
					summary: `$${usd} / ${unit === 'per_image' ? 'image' : 'request'}`,
					from_usd: usd,
					per_request_usd: usd,
					description: sanitizeEnglishDescription(m.description_en, m.description),
				});
				continue;
			}

			if (typeof pricingObj.input_price === 'number' || typeof pricingObj.output_price === 'number') {
				const inputUsd =
					typeof pricingObj.input_price === 'number'
						? roundUsd(Number(pricingObj.input_price) * 1_000_000 * scale)
						: undefined;
				const outputUsd =
					typeof pricingObj.output_price === 'number'
						? roundUsd(Number(pricingObj.output_price) * 1_000_000 * scale)
						: undefined;
				out.push({
					model: name,
					purpose: primaryPurpose,
					family: vendor,
					billing_mode: billingMode,
					currency: 'USD',
					unit: 'per_1m_tokens',
					summary:
						inputUsd !== undefined && outputUsd !== undefined
							? `$${inputUsd} in / $${outputUsd} out per 1M tokens`
							: `$${inputUsd ?? outputUsd} per 1M tokens`,
					from_usd: inputUsd ?? outputUsd,
					input_usd: inputUsd,
					output_usd: outputUsd,
					description: sanitizeEnglishDescription(m.description_en, m.description),
				});
			}
		}
	}

	return out;
}

function isPrivateOrLocalHost(hostname: string): boolean {
	const host = hostname.toLowerCase().replace(/^\[|\]$/g, '');
	if (
		host === 'localhost' ||
		host === '0.0.0.0' ||
		host === '::1' ||
		host === '::' ||
		host.endsWith('.local') ||
		host.endsWith('.internal') ||
		host.endsWith('.localhost')
	) {
		return true;
	}

	// IPv4 literal check
	const ipv4Match = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
	if (ipv4Match) {
		const [a, b] = [Number(ipv4Match[1]), Number(ipv4Match[2])];
		if (a === 10) return true; // 10.0.0.0/8
		if (a === 127) return true; // 127.0.0.0/8
		if (a === 0) return true; // 0.0.0.0/8
		if (a === 169 && b === 254) return true; // Link-local / cloud metadata
		if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12
		if (a === 192 && b === 168) return true; // 192.168.0.0/16
		if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT 100.64.0.0/10
	}

	// IPv6 private / link-local ranges
	if (host.includes(':')) {
		if (
			host.startsWith('fe80:') ||
			host.startsWith('fc') ||
			host.startsWith('fd') ||
			host.startsWith('::ffff:127.') ||
			host.startsWith('::ffff:10.') ||
			host.startsWith('::ffff:169.254.') ||
			host.startsWith('::ffff:192.168.')
		) {
			return true;
		}
	}

	return false;
}

export function assertSafeDownloadUrl(targetUrl: string, allowedOrigin?: string): URL {
	let parsed: URL | null = null;
	try {
		parsed = new URL(targetUrl);
	} catch {
		parsed = null;
	}
	if (!parsed) {
		throw new Error(`Invalid download URL: ${targetUrl}`);
	}

	const isSameOrigin = Boolean(allowedOrigin && parsed.origin === allowedOrigin);
	if (parsed.protocol !== 'https:' && !(parsed.protocol === 'http:' && isSameOrigin)) {
		throw new Error(`Blocked non-HTTPS download URL: ${parsed.protocol}//${parsed.host}`);
	}

	if (!isSameOrigin && isPrivateOrLocalHost(parsed.hostname)) {
		throw new Error(`Blocked private or loopback download host: ${parsed.hostname}`);
	}

	return parsed;
}

export async function downloadBinarySafely(options: {
	httpRequest: HttpRequestFn;
	url: string;
	allowedOrigin: string;
	apiKey?: string;
	maxRedirects?: number;
	timeoutMs?: number;
}): Promise<{ buffer: Buffer; mimeType: string; finalUrl: string }> {
	const maxRedirects = options.maxRedirects ?? 3;
	let currentUrl = options.url;

	for (let hop = 0; hop <= maxRedirects; hop++) {
		const parsed = assertSafeDownloadUrl(currentUrl, options.allowedOrigin);
		const headers: Record<string, string> = {};
		// Only attach Authorization when talking to our configured API origin
		if (options.apiKey && parsed.origin === options.allowedOrigin) {
			headers.Authorization = `Bearer ${options.apiKey}`;
		}

		const resp = (await options.httpRequest({
			method: 'GET',
			url: parsed.toString(),
			headers,
			encoding: 'arraybuffer',
			json: false,
			timeout: options.timeoutMs ?? 120_000,
			returnFullResponse: true,
			ignoreHttpStatusErrors: true,
			disableFollowRedirect: true,
		})) as HttpFullResponse;

		const status = resp.statusCode ?? 0;
		if (status >= 300 && status < 400) {
			const loc = getHeaderValue(resp.headers, 'location');
			if (!loc) {
				throw new Error(`Redirect response (HTTP ${status}) missing Location header.`);
			}
			currentUrl = new URL(loc, parsed).toString();
			continue;
		}

		if (status < 200 || status >= 300) {
			throw new Error(`Download failed (HTTP ${status}) from ${parsed.origin}${parsed.pathname}`);
		}

		let buffer: Buffer;
		if (Buffer.isBuffer(resp.body)) {
			buffer = resp.body;
		} else if (resp.body instanceof ArrayBuffer) {
			buffer = Buffer.from(resp.body);
		} else if (ArrayBuffer.isView(resp.body)) {
			buffer = Buffer.from(resp.body.buffer, resp.body.byteOffset, resp.body.byteLength);
		} else if (typeof resp.body === 'string') {
			buffer = Buffer.from(resp.body, 'binary');
		} else {
			throw new Error('Unexpected binary download payload type.');
		}

		const contentTypeHeader = getHeaderValue(resp.headers, 'content-type');
		const mimeType = contentTypeHeader ? contentTypeHeader.split(';')[0].trim() : 'application/octet-stream';
		return { buffer, mimeType, finalUrl: parsed.toString() };
	}

	throw new Error(`Exceeded maximum redirects (${maxRedirects}) while downloading media.`);
}

export interface MultipartFilePart {
	fieldName: string;
	fileName: string;
	contentType: string;
	data: Buffer;
}

/**
 * Pure zero-dependency RFC 7578 multipart/form-data encoder for image edits
 * using n8n binary inputs.
 */
export function buildMultipartFormData(
	fields: Record<string, string>,
	files: MultipartFilePart[],
): { body: Buffer; contentType: string } {
	const boundary = `----n8nLxmoneBoundary${randomBytes(12).toString('hex')}`;
	const chunks: Buffer[] = [];

	for (const [key, value] of Object.entries(fields)) {
		const safeKey = key.replace(/"/g, '');
		chunks.push(
			Buffer.from(
				`--${boundary}\r\nContent-Disposition: form-data; name="${safeKey}"\r\n\r\n${value}\r\n`,
				'utf8',
			),
		);
	}

	for (const file of files) {
		const safeField = file.fieldName.replace(/"/g, '');
		const safeName = file.fileName.replace(/["\r\n]/g, '_');
		chunks.push(
			Buffer.from(
				`--${boundary}\r\nContent-Disposition: form-data; name="${safeField}"; filename="${safeName}"\r\nContent-Type: ${file.contentType}\r\n\r\n`,
				'utf8',
			),
		);
		chunks.push(file.data);
		chunks.push(Buffer.from('\r\n', 'utf8'));
	}

	chunks.push(Buffer.from(`--${boundary}--\r\n`, 'utf8'));

	return {
		body: Buffer.concat(chunks),
		contentType: `multipart/form-data; boundary=${boundary}`,
	};
}
