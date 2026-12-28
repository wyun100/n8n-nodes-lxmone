import type {
	IDataObject,
	IExecuteFunctions,
	IHttpRequestOptions,
	ILoadOptionsFunctions,
	INodeExecutionData,
	INodePropertyOptions,
	INodeType,
	INodeTypeDescription,
} from 'n8n-workflow';
import { NodeConnectionTypes, NodeOperationError } from 'n8n-workflow';
import {
	buildAudioRequestPayload,
	buildMultipartFormData,
	buildMusicRequestPayload,
	buildVideoRequestPayload,
	catalogUrlFromBase,
	downloadBinarySafely,
	extractAudioUrl,
	extractTaskId,
	extractVideoUrl,
	FALLBACK_ALL_MODELS,
	FALLBACK_IMAGE_MODELS,
	FALLBACK_SPEECH_MODELS,
	FALLBACK_VIDEO_MODELS,
	normalizeApiBase,
	normalizeOrigin,
	parseCatalogModels,
	parseCatalogPricing,
	parsePlazaPricing,
	parseStringList,
	pcmL16ToWav,
	plazaUrlFromBase,
	pollAsyncTask,
	sanitizeEnglishDescription,
	submitSingleAttempt,
	type CatalogModel,
	type HttpRequestFn,
	type MultipartFilePart,
} from './lxmoneHelpers';

function wrapHttpHelper(
	ctx: IExecuteFunctions | ILoadOptionsFunctions,
): HttpRequestFn {
	return async (options) => {
		const reqOpts: IHttpRequestOptions = {
			method: options.method,
			url: options.url,
			headers: options.headers,
			body: options.body as IHttpRequestOptions['body'],
			json: options.json,
			timeout: options.timeout,
			returnFullResponse: options.returnFullResponse,
			ignoreHttpStatusErrors: options.ignoreHttpStatusErrors,
			disableFollowRedirect: options.disableFollowRedirect,
		};
		if (options.encoding !== undefined) {
			reqOpts.encoding = options.encoding;
		}
		return ctx.helpers.httpRequest(reqOpts);
	};
}

async function fetchLiveCatalog(
	httpRequest: HttpRequestFn,
	baseUrl?: string,
): Promise<CatalogModel[]> {
	try {
		const body = await httpRequest({
			method: 'GET',
			url: catalogUrlFromBase(baseUrl),
			headers: { Accept: 'application/json' },
			json: true,
			timeout: 10_000,
		});
		const parsed = parseCatalogModels(body);
		if (parsed.length > 0) return parsed;
	} catch {
		// Fall back to curated live models list
	}
	return FALLBACK_ALL_MODELS;
}

function toOptionLabel(m: CatalogModel): INodePropertyOptions {
	const priceSummary = m.pricing_usd?.summary ? ` (${m.pricing_usd.summary})` : '';
	const desc = sanitizeEnglishDescription(m.description_en, m.description);
	return {
		name: `${m.name}${priceSummary}`,
		value: m.name,
		description: desc || undefined,
	};
}

function guessExtensionFromMime(mimeType: string, fallback: string): string {
	const lower = mimeType.toLowerCase();
	if (lower.includes('mp4')) return 'mp4';
	if (lower.includes('webm')) return 'webm';
	if (lower.includes('png')) return 'png';
	if (lower.includes('jpeg') || lower.includes('jpg')) return 'jpg';
	if (lower.includes('webp')) return 'webp';
	if (lower.includes('mpeg') || lower.includes('mp3')) return 'mp3';
	if (lower.includes('wav')) return 'wav';
	return fallback;
}

function getOptionParam<T>(
	ctx: IExecuteFunctions,
	additionalOptions: IDataObject,
	name: string,
	itemIndex: number,
	defaultValue: T,
): T {
	if (additionalOptions[name] !== undefined && additionalOptions[name] !== null) {
		return additionalOptions[name] as T;
	}
	try {
		const legacy = ctx.getNodeParameter(name, itemIndex, undefined);
		if (legacy !== undefined && legacy !== null) {
			return legacy as T;
		}
	} catch {
		// Parameter is scoped to additionalOptions on v0.1.4+
	}
	return defaultValue;
}

export class Lxmone implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'lxmone.xyz',
		name: 'lxmone',
		icon: {
			light: 'file:lxmone.svg',
			dark: 'file:lxmone.dark.svg',
		},
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description:
			'Generate AI videos (Seedance 2.6 / 2.5, Wan 3.0, MiniMax H3, Kling 4.5, PixVerse v7, HappyWan), images (Seedream 5.5, GPT-Image-2.6, Nano Banana 3), speech (TTS), music (Suno v5.5, MiniMax Music 3), and query live USD pricing via lxmone.xyz',
		defaults: {
			name: 'lxmone.xyz',
		},
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		usableAsTool: true,
		credentials: [
			{
				name: 'lxmoneApi',
				required: true,
				displayOptions: {
					hide: {
						resource: ['catalog'],
					},
				},
			},
		],
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{ name: 'Video', value: 'video' },
					{ name: 'Image', value: 'image' },
					{ name: 'Audio & Music', value: 'audio' },
					{ name: 'Catalog & Pricing', value: 'catalog' },
				],
				default: 'video',
			},

			// ---------------- VIDEO OPERATIONS ----------------
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: {
					show: {
						resource: ['video'],
					},
				},
				options: [
					{
						name: 'Generate',
						value: 'generate',
						action: 'Generate a video',
						description:
							'Submit a video generation task with built-in auto-polling and zero blind re-submission',
					},
					{
						name: 'Get Task',
						value: 'getTask',
						action: 'Get video task status',
						description: 'Check an existing video task by task ID and optionally download MP4 binary',
					},
				],
				default: 'generate',
			},
			{
				displayName: 'Model Name or ID',
				name: 'model',
				type: 'options',
				typeOptions: {
					loadOptionsMethod: 'getVideoModels',
				},
				required: true,
				default: 'seedance2.5-720s',
				displayOptions: {
					show: {
						resource: ['video'],
						operation: ['generate'],
					},
				},
				description:
					'Choose from the list, or specify an ID using an <a href="https://docs.n8n.io/code/expressions/">expression</a>',
			},
			{
				displayName: 'Prompt',
				name: 'prompt',
				type: 'string',
				typeOptions: { rows: 4 },
				required: true,
				default: '',
				displayOptions: {
					show: {
						resource: ['video'],
						operation: ['generate'],
					},
				},
				description:
					'Visual and motion description. For Seedance 2.5 models, @image1/@video1 tags are injected automatically if omitted.',
			},
			{
				displayName: 'Additional Options',
				name: 'additionalOptions',
				type: 'collection',
				placeholder: 'Add Option',
				default: {},
				displayOptions: {
					show: {
						resource: ['video'],
						operation: ['generate'],
					},
				},
				options: [
					{
						displayName: 'Aspect Ratio',
						name: 'aspectRatio',
						type: 'options',
						options: [
							{ name: '1:1 (Square)', value: '1:1' },
							{ name: '16:9 (Landscape)', value: '16:9' },
							{ name: '21:9 (Cinematic)', value: '21:9' },
							{ name: '3:4', value: '3:4' },
							{ name: '4:3', value: '4:3' },
							{ name: '9:16 (Vertical Shorts / TikTok)', value: '9:16' },
						],
						default: '16:9',
					},
					{
						displayName: 'Binary Property Name',
						name: 'binaryPropertyName',
						type: 'string',
						default: 'data',
						description: 'Name of the n8n binary property used when Download Binary is enabled',
					},
					{
						displayName: 'Download Binary',
						name: 'downloadBinary',
						type: 'boolean',
						default: false,
						description: 'Whether to download the completed MP4 into an n8n binary property',
					},
					{
						displayName: 'Duration (Seconds)',
						name: 'duration',
						type: 'number',
						typeOptions: {
							minValue: 1,
							maxValue: 60,
						},
						default: 8,
						description: 'Clip duration in seconds (exact supported range depends on the chosen model)',
					},
					{
						displayName: 'Idempotency Key',
						name: 'idempotencyKey',
						type: 'string',
						default: '',
						description:
							'Optional Idempotency-Key header (for example, ep-01-shot-1) to prevent duplicate charges if a job is triggered twice',
					},
					{
						displayName: 'Last Frame Image',
						name: 'lastFrameImage',
						type: 'string',
						default: '',
						description:
							'Optional ending frame URL (supported by minimax-h3-8s and kling-4.5-preview)',
					},
					{
						displayName: 'Max Wait (Seconds)',
						name: 'maxWaitSeconds',
						type: 'number',
						typeOptions: { minValue: 30, maxValue: 1800 },
						default: 600,
						description: 'Maximum total seconds to poll when Wait For Completion is enabled',
					},
					{
						displayName: 'Poll Interval (Seconds)',
						name: 'pollIntervalSeconds',
						type: 'number',
						typeOptions: { minValue: 3, maxValue: 60 },
						default: 8,
						description: 'Seconds between status polls when Wait For Completion is enabled',
					},
					{
						displayName: 'Reference Audios',
						name: 'referenceAudios',
						type: 'string',
						default: '',
						description: 'Optional comma-separated or newline-separated public HTTPS reference audio URLs',
					},
					{
						displayName: 'Reference Images',
						name: 'referenceImages',
						type: 'string',
						default: '',
						description:
							'Optional comma-separated or newline-separated public HTTPS URLs or base64 data URIs for models supporting inline assets',
					},
					{
						displayName: 'Reference Videos',
						name: 'referenceVideos',
						type: 'string',
						default: '',
						description: 'Optional comma-separated or newline-separated public HTTPS reference video URLs',
					},
					{
						displayName: 'Resolution',
						name: 'resolution',
						type: 'options',
						options: [
							{ name: '1080p', value: '1080p' },
							{ name: '2K', value: '2K' },
							{ name: '480p', value: '480p' },
							{ name: '4K', value: '4K' },
							{ name: '720p', value: '720p' },
						],
						default: '720p',
					},
					{
						displayName: 'Wait For Completion',
						name: 'waitForCompletion',
						type: 'boolean',
						default: true,
						description:
							'Whether to poll automatically until completed, failed, or unverified (replaces manual Wait + IF polling loops)',
					},
				],
			},
			{
				displayName: 'Task ID',
				name: 'taskId',
				type: 'string',
				required: true,
				default: '',
				displayOptions: {
					show: {
						resource: ['video'],
						operation: ['getTask'],
					},
				},
				description: 'Existing video task ID returned by Video: Generate',
			},
			{
				displayName: 'Additional Options',
				name: 'additionalOptions',
				type: 'collection',
				placeholder: 'Add Option',
				default: {},
				displayOptions: {
					show: {
						resource: ['video'],
						operation: ['getTask'],
					},
				},
				options: [
					{
						displayName: 'Binary Property Name',
						name: 'binaryPropertyName',
						type: 'string',
						default: 'data',
						description: 'Name of the n8n binary property used when Download Binary is enabled',
					},
					{
						displayName: 'Download Binary',
						name: 'downloadBinary',
						type: 'boolean',
						default: false,
						description: 'Whether to download the completed MP4 into an n8n binary property when ready',
					},
				],
			},

			// ---------------- IMAGE OPERATIONS ----------------
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: {
					show: {
						resource: ['image'],
					},
				},
				options: [
					{
						name: 'Generate',
						value: 'generate',
						action: 'Generate an image',
						description: 'Generate an image from a text prompt',
					},
					{
						name: 'Edit / Fuse',
						value: 'edit',
						action: 'Edit or fuse images',
						description: 'Edit or fuse reference images using HTTPS URLs or n8n binary inputs',
					},
				],
				default: 'generate',
			},
			{
				displayName: 'Model Name or ID',
				name: 'model',
				type: 'options',
				typeOptions: {
					loadOptionsMethod: 'getImageModels',
				},
				required: true,
				default: 'seedream-5.5',
				displayOptions: {
					show: {
						resource: ['image'],
						operation: ['generate', 'edit'],
					},
				},
				description:
					'Choose from the list, or specify an ID using an <a href="https://docs.n8n.io/code/expressions/">expression</a>',
			},
			{
				displayName: 'Prompt',
				name: 'prompt',
				type: 'string',
				typeOptions: { rows: 4 },
				required: true,
				default: '',
				displayOptions: {
					show: {
						resource: ['image'],
						operation: ['generate', 'edit'],
					},
				},
			},
			{
				displayName: 'Additional Options',
				name: 'additionalOptions',
				type: 'collection',
				placeholder: 'Add Option',
				default: {},
				displayOptions: {
					show: {
						resource: ['image'],
						operation: ['generate'],
					},
				},
				options: [
					{
						displayName: 'Binary Property Name',
						name: 'binaryPropertyName',
						type: 'string',
						default: 'data',
						description: 'Name of the n8n binary property used when Download Binary is enabled',
					},
					{
						displayName: 'Download Binary',
						name: 'downloadBinary',
						type: 'boolean',
						default: false,
						description: 'Whether to download or decode the generated image into an n8n binary property',
					},
					{
						displayName: 'Size',
						name: 'size',
						type: 'options',
						options: [
							{ name: '1:1', value: '1:1' },
							{ name: '1024x1024 (Square)', value: '1024x1024' },
							{ name: '1024x1536 (Portrait)', value: '1024x1536' },
							{ name: '1024x1792 (9:16 Vertical)', value: '1024x1792' },
							{ name: '1536x1024 (Landscape)', value: '1536x1024' },
							{ name: '16:9', value: '16:9' },
							{ name: '1792x1024 (16:9 Widescreen)', value: '1792x1024' },
							{ name: '1K', value: '1K' },
							{ name: '2048x2048 (2K Square)', value: '2048x2048' },
							{ name: '21:9', value: '21:9' },
							{ name: '2K', value: '2K' },
							{ name: '3:4', value: '3:4' },
							{ name: '4:3', value: '4:3' },
							{ name: '4K', value: '4K' },
							{ name: '9:16', value: '9:16' },
						],
						default: '1024x1024',
					},
				],
			},
			{
				displayName: 'Additional Options',
				name: 'additionalOptions',
				type: 'collection',
				placeholder: 'Add Option',
				default: {},
				displayOptions: {
					show: {
						resource: ['image'],
						operation: ['edit'],
					},
				},
				options: [
					{
						displayName: 'Binary Property Name',
						name: 'binaryPropertyName',
						type: 'string',
						default: 'data',
						description: 'Name of the n8n binary property used when Download Binary is enabled',
					},
					{
						displayName: 'Download Binary',
						name: 'downloadBinary',
						type: 'boolean',
						default: false,
						description: 'Whether to download or decode the generated image into an n8n binary property',
					},
					{
						displayName: 'Input Binary Properties',
						name: 'inputBinaryProperties',
						type: 'string',
						default: '',
						description:
							'Optional comma-separated n8n binary property names (e.g. data or photo1,photo2) to upload as multipart form-data',
					},
					{
						displayName: 'Size',
						name: 'size',
						type: 'options',
						options: [
							{ name: '1:1', value: '1:1' },
							{ name: '1024x1024 (Square)', value: '1024x1024' },
							{ name: '1024x1536 (Portrait)', value: '1024x1536' },
							{ name: '1024x1792 (9:16 Vertical)', value: '1024x1792' },
							{ name: '1536x1024 (Landscape)', value: '1536x1024' },
							{ name: '16:9', value: '16:9' },
							{ name: '1792x1024 (16:9 Widescreen)', value: '1792x1024' },
							{ name: '1K', value: '1K' },
							{ name: '2048x2048 (2K Square)', value: '2048x2048' },
							{ name: '21:9', value: '21:9' },
							{ name: '2K', value: '2K' },
							{ name: '3:4', value: '3:4' },
							{ name: '4:3', value: '4:3' },
							{ name: '4K', value: '4K' },
							{ name: '9:16', value: '9:16' },
						],
						default: '1024x1024',
					},
					{
						displayName: 'Source Image URLs',
						name: 'sourceImages',
						type: 'string',
						default: '',
						description: 'Comma-separated or newline-separated public HTTPS URLs of source images to edit/fuse',
					},
				],
			},

			// ---------------- AUDIO & MUSIC OPERATIONS ----------------
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: {
					show: {
						resource: ['audio'],
					},
				},
				options: [
					{
						name: 'Generate Speech (TTS)',
						value: 'generateSpeech',
						action: 'Generate speech audio',
						description:
							'Generate voiceover via gemini-3.8-flash-tts (auto PCM-to-WAV), seed-tts-3.0, or seed-audio-1.5',
					},
					{
						name: 'Get Audio Task',
						value: 'getAudioTask',
						action: 'Get audio task status',
						description: 'Check an existing async TTS task (seed-tts-3.0 / seed-audio-1.5) by task ID',
					},
					{
						name: 'Generate Music',
						value: 'generateMusic',
						action: 'Generate music track',
						description:
							'Generate full AI music via suno-v5.5 or minimax-music-3 (synchronous, 600s timeout, zero auto-retry)',
					},
				],
				default: 'generateSpeech',
			},
			{
				displayName: 'Model Name or ID',
				name: 'model',
				type: 'options',
				typeOptions: {
					loadOptionsMethod: 'getAudioModels',
				},
				required: true,
				default: 'gemini-3.8-flash-tts',
				displayOptions: {
					show: {
						resource: ['audio'],
						operation: ['generateSpeech'],
					},
				},
				description:
					'Choose from the list, or specify an ID using an <a href="https://docs.n8n.io/code/expressions/">expression</a>',
			},
			{
				displayName: 'Text',
				name: 'text',
				type: 'string',
				typeOptions: { rows: 4 },
				required: true,
				default: '',
				displayOptions: {
					show: {
						resource: ['audio'],
						operation: ['generateSpeech'],
					},
				},
				description: 'Narration script or dialogue text to synthesize',
			},
			{
				displayName: 'Additional Options',
				name: 'additionalOptions',
				type: 'collection',
				placeholder: 'Add Option',
				default: {},
				displayOptions: {
					show: {
						resource: ['audio'],
						operation: ['generateSpeech'],
					},
				},
				options: [
					{
						displayName: 'Binary Property Name',
						name: 'binaryPropertyName',
						type: 'string',
						default: 'data',
						description: 'Name of the n8n binary property used when Download Binary is enabled',
					},
					{
						displayName: 'Download Binary',
						name: 'downloadBinary',
						type: 'boolean',
						default: false,
						description:
							'Whether to download audio (or wrap gemini-3.8-flash-tts 24kHz PCM as a standard WAV file) into an n8n binary property',
					},
					{
						displayName: 'Max Wait (Seconds)',
						name: 'maxWaitSeconds',
						type: 'number',
						typeOptions: { minValue: 30, maxValue: 900 },
						default: 300,
						description: 'Maximum total seconds to poll when Wait For Completion is enabled',
					},
					{
						displayName: 'Poll Interval (Seconds)',
						name: 'pollIntervalSeconds',
						type: 'number',
						typeOptions: { minValue: 3, maxValue: 60 },
						default: 6,
						description: 'Seconds between status polls when Wait For Completion is enabled',
					},
					{
						displayName: 'Voice ID / Name',
						name: 'voiceId',
						type: 'string',
						default: '',
						description:
							'Optional voice name or ID (e.g. Kore, Puck, Aoede for gemini-3.8-flash-tts; voice_id for seed-tts-3.0)',
					},
					{
						displayName: 'Wait For Completion',
						name: 'waitForCompletion',
						type: 'boolean',
						default: true,
						description: 'Whether to auto-poll async speech tasks (seed-tts-3.0 / seed-audio-1.5)',
					},
				],
			},
			{
				displayName: 'Task ID',
				name: 'taskId',
				type: 'string',
				required: true,
				default: '',
				displayOptions: {
					show: {
						resource: ['audio'],
						operation: ['getAudioTask'],
					},
				},
				description: 'Existing async audio task ID',
			},
			{
				displayName: 'Additional Options',
				name: 'additionalOptions',
				type: 'collection',
				placeholder: 'Add Option',
				default: {},
				displayOptions: {
					show: {
						resource: ['audio'],
						operation: ['getAudioTask'],
					},
				},
				options: [
					{
						displayName: 'Binary Property Name',
						name: 'binaryPropertyName',
						type: 'string',
						default: 'data',
						description: 'Name of the n8n binary property used when Download Binary is enabled',
					},
					{
						displayName: 'Download Binary',
						name: 'downloadBinary',
						type: 'boolean',
						default: false,
						description: 'Whether to download the completed audio file into an n8n binary property',
					},
				],
			},
			{
				displayName: 'Music Model',
				name: 'model',
				type: 'options',
				options: [
					{
						name: 'MiniMax Music 3 ($0.0773 / Request)',
						value: 'minimax-music-3',
						description: 'MiniMax Music 3 synchronous AI music generation',
					},
					{
						name: 'Suno V5.5 ($0.0773 / Request)',
						value: 'suno-v5.5',
						description: 'Suno v5.5 synchronous AI music & BGM generation',
					},
				],
				required: true,
				default: 'suno-v5.5',
				displayOptions: {
					show: {
						resource: ['audio'],
						operation: ['generateMusic'],
					},
				},
			},
			{
				displayName: 'Prompt / Lyrics',
				name: 'prompt',
				type: 'string',
				typeOptions: { rows: 4 },
				required: true,
				default: '',
				displayOptions: {
					show: {
						resource: ['audio'],
						operation: ['generateMusic'],
					},
				},
			},
			{
				displayName: 'Additional Options',
				name: 'additionalOptions',
				type: 'collection',
				placeholder: 'Add Option',
				default: {},
				displayOptions: {
					show: {
						resource: ['audio'],
						operation: ['generateMusic'],
					},
				},
				options: [
					{
						displayName: 'Instrumental',
						name: 'instrumental',
						type: 'boolean',
						default: false,
						description: 'Whether to generate instrumental background music without vocals',
					},
					{
						displayName: 'Tags',
						name: 'tags',
						type: 'string',
						default: '',
						description: 'Optional genre/mood tags for suno-v5.5 (e.g. upbeat lo-fi synthwave)',
					},
					{
						displayName: 'Title',
						name: 'title',
						type: 'string',
						default: '',
						description: 'Optional track title for suno-v5.5',
					},
				],
			},

			// ---------------- CATALOG & PRICING OPERATIONS ----------------
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: {
					show: {
						resource: ['catalog'],
					},
				},
				options: [
					{
						name: 'List Models',
						value: 'listModels',
						action: 'List available models',
						description: 'Query live available models from lxmone.xyz (no API key required)',
					},
					{
						name: 'Get Pricing',
						value: 'getPricing',
						action: 'Get live USD pricing',
						description: 'Query live transparent USD model pricing from lxmone.xyz (no API key required)',
					},
				],
				default: 'listModels',
			},
			{
				displayName: 'Additional Options',
				name: 'additionalOptions',
				type: 'collection',
				placeholder: 'Add Option',
				default: {},
				displayOptions: {
					show: {
						resource: ['catalog'],
						operation: ['listModels'],
					},
				},
				options: [
					{
						displayName: 'Family',
						name: 'family',
						type: 'string',
						default: '',
						description: 'Optional family filter (e.g. seedance, wan, kling, minimax-h3, pixverse, music)',
					},
					{
						displayName: 'Purpose',
						name: 'purpose',
						type: 'options',
						options: [
							{ name: 'All', value: '' },
							{ name: 'Audio & Music', value: 'audio' },
							{ name: 'Image', value: 'image' },
							{ name: 'Language (LLM)', value: 'language' },
							{ name: 'Video', value: 'video' },
						],
						default: '',
					},
				],
			},
			{
				displayName: 'Additional Options',
				name: 'additionalOptions',
				type: 'collection',
				placeholder: 'Add Option',
				default: {},
				displayOptions: {
					show: {
						resource: ['catalog'],
						operation: ['getPricing'],
					},
				},
				options: [
					{
						displayName: 'Family',
						name: 'family',
						type: 'string',
						default: '',
						description: 'Optional family filter (e.g. seedance, wan, kling, minimax-h3, pixverse, music)',
					},
					{
						displayName: 'Model Filter',
						name: 'model',
						type: 'string',
						default: '',
						description: 'Optional exact or substring model name filter (e.g. seedance2.5-720s, wan3.0-fixed)',
					},
					{
						displayName: 'Purpose',
						name: 'purpose',
						type: 'options',
						options: [
							{ name: 'All', value: '' },
							{ name: 'Audio & Music', value: 'audio' },
							{ name: 'Image', value: 'image' },
							{ name: 'Language (LLM)', value: 'language' },
							{ name: 'Video', value: 'video' },
						],
						default: '',
					},
				],
			},
		],
	};

	methods = {
		loadOptions: {
			async getVideoModels(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
				let baseUrl: string | undefined;
				try {
					const creds = await this.getCredentials('lxmoneApi');
					baseUrl = typeof creds?.baseUrl === 'string' ? creds.baseUrl : undefined;
				} catch {
					// Public catalog does not require credentials
				}
				const httpRequest = wrapHttpHelper(this);
				const live = await fetchLiveCatalog(httpRequest, baseUrl);
				const video = live.filter((m) => m.purpose === 'video' && m.available !== false);
				return (video.length > 0 ? video : FALLBACK_VIDEO_MODELS).map(toOptionLabel);
			},

			async getImageModels(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
				let baseUrl: string | undefined;
				try {
					const creds = await this.getCredentials('lxmoneApi');
					baseUrl = typeof creds?.baseUrl === 'string' ? creds.baseUrl : undefined;
				} catch {
					// Public catalog does not require credentials
				}
				const httpRequest = wrapHttpHelper(this);
				const live = await fetchLiveCatalog(httpRequest, baseUrl);
				const images = live.filter((m) => m.purpose === 'image' && m.available !== false);
				return (images.length > 0 ? images : FALLBACK_IMAGE_MODELS).map(toOptionLabel);
			},

			async getAudioModels(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
				let baseUrl: string | undefined;
				try {
					const creds = await this.getCredentials('lxmoneApi');
					baseUrl = typeof creds?.baseUrl === 'string' ? creds.baseUrl : undefined;
				} catch {
					// Public catalog does not require credentials
				}
				const httpRequest = wrapHttpHelper(this);
				const live = await fetchLiveCatalog(httpRequest, baseUrl);
				const speech = live.filter(
					(m) =>
						m.purpose === 'audio' &&
						m.available !== false &&
						m.protocol_id !== 'openai-chat-music',
				);
				return (speech.length > 0 ? speech : FALLBACK_SPEECH_MODELS).map(toOptionLabel);
			},
		},
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const returnData: INodeExecutionData[] = [];
		const httpRequest = wrapHttpHelper(this);

		let cachedCatalog: CatalogModel[] | null = null;

		const getOptionalCreds = async (): Promise<{ apiKey: string; baseUrl: string }> => {
			try {
				const creds = await this.getCredentials('lxmoneApi');
				return {
					apiKey: typeof creds?.apiKey === 'string' ? creds.apiKey.trim() : '',
					baseUrl: typeof creds?.baseUrl === 'string' && creds.baseUrl.trim() ? creds.baseUrl.trim() : 'https://lxmone.xyz',
				};
			} catch {
				return { apiKey: '', baseUrl: 'https://lxmone.xyz' };
			}
		};

		const getRequiredCreds = async (itemIndex: number): Promise<{ apiKey: string; baseUrl: string }> => {
			const creds = await getOptionalCreds();
			if (!creds.apiKey) {
				throw new NodeOperationError(
					this.getNode(),
					'Missing lxmone.xyz API key. Configure the lxmone.xyz API credential (get a key at https://lxmone.xyz/register).',
					{ itemIndex },
				);
			}
			return creds;
		};

		for (let i = 0; i < items.length; i++) {
			try {
				const resource = this.getNodeParameter('resource', i) as string;
				const operation = this.getNodeParameter('operation', i) as string;
				const additionalOptions = this.getNodeParameter('additionalOptions', i, {}) as IDataObject;

				if (resource === 'catalog') {
					const { baseUrl } = await getOptionalCreds();
					const purpose = (getOptionParam<string>(this, additionalOptions, 'purpose', i, '') || '').trim().toLowerCase();
					const family = (getOptionParam<string>(this, additionalOptions, 'family', i, '') || '').trim().toLowerCase();

					if (operation === 'listModels') {
						const live = await fetchLiveCatalog(httpRequest, baseUrl);
						const filtered = live
							.filter((m) => (!purpose || (m.purpose || '').toLowerCase() === purpose))
							.filter((m) => (!family || (m.family || '').toLowerCase().includes(family)))
							.map((m) => ({
								name: m.name,
								purpose: m.purpose,
								family: m.family || '',
								protocol_id: m.protocol_id || '',
								billing_mode: m.billing_mode || '',
								description: sanitizeEnglishDescription(m.description_en, m.description),
								pricing_usd: m.pricing_usd || null,
								capabilities: m.capabilities || {},
							}));

						returnData.push({
							json: {
								source: catalogUrlFromBase(baseUrl),
								count: filtered.length,
								models: filtered,
							} as IDataObject,
							pairedItem: { item: i },
						});
						continue;
					}

					if (operation === 'getPricing') {
						const modelFilter = (getOptionParam<string>(this, additionalOptions, 'model', i, '') || '').trim();
						let pricing = [] as ReturnType<typeof parseCatalogPricing>;
						let source = catalogUrlFromBase(baseUrl);

						try {
							const catalogBody = await httpRequest({
								method: 'GET',
								url: catalogUrlFromBase(baseUrl),
								headers: { Accept: 'application/json' },
								json: true,
								timeout: 10_000,
							});
							const catalogModels = parseCatalogModels(catalogBody);
							pricing = parseCatalogPricing(catalogModels, {
								purpose,
								family,
								model: modelFilter,
							});
						} catch {
							// Fall back to /api/v1/model-plaza
						}

						if (pricing.length === 0) {
							try {
								source = plazaUrlFromBase(baseUrl);
								const plazaBody = await httpRequest({
									method: 'GET',
									url: source,
									headers: { Accept: 'application/json', 'Accept-Language': 'en-US,en;q=0.9' },
									json: true,
									timeout: 10_000,
								});
								pricing = parsePlazaPricing(plazaBody, {
									purpose,
									family,
									model: modelFilter,
								});
							} catch {
								source = 'embedded-fallback';
								pricing = parseCatalogPricing(FALLBACK_ALL_MODELS, {
									purpose,
									family,
									model: modelFilter,
								});
							}
						}

						returnData.push({
							json: {
								currency: 'USD',
								source,
								count: pricing.length,
								models: pricing,
							} as unknown as IDataObject,
							pairedItem: { item: i },
						});
						continue;
					}
				}

				// Authenticated resources: video, image, audio
				const { apiKey, baseUrl } = await getRequiredCreds(i);
				const origin = normalizeOrigin(baseUrl);
				const apiBase = normalizeApiBase(baseUrl);

				if (resource === 'video') {
					if (operation === 'generate') {
						const model = (this.getNodeParameter('model', i) as string).trim();
						const prompt = this.getNodeParameter('prompt', i) as string;
						const aspectRatio = getOptionParam<string>(this, additionalOptions, 'aspectRatio', i, '16:9');
						const resolution = getOptionParam<string>(this, additionalOptions, 'resolution', i, '720p');
						const duration = getOptionParam<number>(this, additionalOptions, 'duration', i, 8);
						const referenceImages = parseStringList(getOptionParam<unknown>(this, additionalOptions, 'referenceImages', i, ''));
						const lastFrameImage = (getOptionParam<string>(this, additionalOptions, 'lastFrameImage', i, '') || '').trim();
						const referenceVideos = parseStringList(getOptionParam<unknown>(this, additionalOptions, 'referenceVideos', i, ''));
						const referenceAudios = parseStringList(getOptionParam<unknown>(this, additionalOptions, 'referenceAudios', i, ''));
						const idempotencyKey = (getOptionParam<string>(this, additionalOptions, 'idempotencyKey', i, '') || '').trim();
						const waitForCompletion = getOptionParam<boolean>(this, additionalOptions, 'waitForCompletion', i, true);

						if (!cachedCatalog) {
							cachedCatalog = await fetchLiveCatalog(httpRequest, baseUrl);
						}
						const catalogEntry = cachedCatalog.find(
							(m) => m.name.toLowerCase() === model.toLowerCase(),
						);

						const built = buildVideoRequestPayload({
							model,
							prompt,
							duration,
							aspectRatio,
							resolution,
							referenceImages,
							referenceVideos,
							referenceAudios,
							lastFrameImage,
							catalogEntry,
						});

						// Single-attempt POST: NEVER auto-retry billable submission
						const created = await submitSingleAttempt(httpRequest, {
							url: `${apiBase}${built.endpoint}`,
							apiKey,
							body: built.payload,
							contentType: 'application/json',
							idempotencyKey,
							timeoutMs: 120_000,
						});
						const taskId = extractTaskId(created);

						if (!waitForCompletion) {
							returnData.push({
								json: {
									task_id: taskId,
									status: String(created.status || 'queued'),
									model,
									endpoint: `${apiBase}${built.endpoint}`,
									safe_to_retry: false,
									note: 'Task submitted. Use Video: Get Task with this task_id to poll without re-submitting.',
									raw: created,
								} as IDataObject,
								pairedItem: { item: i },
							});
							continue;
						}

						const pollIntervalSeconds = getOptionParam<number>(this, additionalOptions, 'pollIntervalSeconds', i, 8);
						const maxWaitSeconds = getOptionParam<number>(this, additionalOptions, 'maxWaitSeconds', i, 600);
						const downloadBinary = getOptionParam<boolean>(this, additionalOptions, 'downloadBinary', i, false);

						const pollResult = await pollAsyncTask({
							httpRequest,
							pollUrl: `${apiBase}/videos/${encodeURIComponent(taskId)}`,
							apiKey,
							taskId,
							pollIntervalSeconds,
							maxWaitSeconds,
						});

						if (pollResult.status !== 'completed') {
							returnData.push({
								json: {
									task_id: taskId,
									model,
									status: pollResult.status,
									polls: pollResult.polls,
									needs_manual_review: Boolean(pollResult.needs_manual_review),
									safe_to_retry: Boolean(pollResult.safe_to_retry),
									do_not_retry_blindly: true,
									note: pollResult.note || '',
									raw: pollResult.raw || null,
								} as IDataObject,
								pairedItem: { item: i },
							});
							continue;
						}

						const rawTask = pollResult.raw || {};
						const downloadEndpoint = `${apiBase}/videos/${encodeURIComponent(taskId)}/content`;
						const videoUrl = extractVideoUrl(rawTask) || downloadEndpoint;

						const outItem: INodeExecutionData = {
							json: {
								task_id: taskId,
								model,
								status: 'completed',
								video_url: videoUrl,
								download_endpoint: downloadEndpoint,
								polls: pollResult.polls,
								safe_to_retry: false,
								raw: rawTask,
							} as IDataObject,
							pairedItem: { item: i },
						};

						if (downloadBinary) {
							const binaryPropertyName = (
								getOptionParam<string>(this, additionalOptions, 'binaryPropertyName', i, 'data')
							).trim() || 'data';
							let downloaded: { buffer: Buffer; mimeType: string; finalUrl: string };
							try {
								downloaded = await downloadBinarySafely({
									httpRequest,
									url: videoUrl,
									allowedOrigin: origin,
									apiKey,
								});
							} catch {
								downloaded = await downloadBinarySafely({
									httpRequest,
									url: `${apiBase}/videos/${encodeURIComponent(taskId)}/content`,
									allowedOrigin: origin,
									apiKey,
								});
							}
							const ext = guessExtensionFromMime(downloaded.mimeType, 'mp4');
							outItem.binary = {
								[binaryPropertyName]: await this.helpers.prepareBinaryData(
									downloaded.buffer,
									`${taskId}.${ext}`,
									downloaded.mimeType === 'application/octet-stream'
										? 'video/mp4'
										: downloaded.mimeType,
								),
							};
						}

						returnData.push(outItem);
						continue;
					}

					if (operation === 'getTask') {
						const taskId = (this.getNodeParameter('taskId', i) as string).trim();
						const downloadBinary = getOptionParam<boolean>(this, additionalOptions, 'downloadBinary', i, false);

						const resp = (await httpRequest({
							method: 'GET',
							url: `${apiBase}/videos/${encodeURIComponent(taskId)}`,
							headers: {
								Authorization: `Bearer ${apiKey}`,
								Accept: 'application/json',
							},
							json: true,
							timeout: 30_000,
						})) as Record<string, unknown>;

						const status = String(resp.status || '').toLowerCase() || 'unknown';
						const videoUrl =
							status === 'completed' || status === 'succeeded'
								? extractVideoUrl(resp) || `${apiBase}/videos/${encodeURIComponent(taskId)}/content`
								: extractVideoUrl(resp);

						const outItem: INodeExecutionData = {
							json: {
								task_id: taskId,
								status: status === 'succeeded' ? 'completed' : status,
								video_url: videoUrl,
								needs_manual_review: status === 'unverified',
								raw: resp,
							} as IDataObject,
							pairedItem: { item: i },
						};

						if (downloadBinary && (status === 'completed' || status === 'succeeded')) {
							const binaryPropertyName = (
								getOptionParam<string>(this, additionalOptions, 'binaryPropertyName', i, 'data')
							).trim() || 'data';
							let downloaded: { buffer: Buffer; mimeType: string; finalUrl: string };
							try {
								downloaded = await downloadBinarySafely({
									httpRequest,
									url: videoUrl,
									allowedOrigin: origin,
									apiKey,
								});
							} catch {
								downloaded = await downloadBinarySafely({
									httpRequest,
									url: `${apiBase}/videos/${encodeURIComponent(taskId)}/content`,
									allowedOrigin: origin,
									apiKey,
								});
							}
							const ext = guessExtensionFromMime(downloaded.mimeType, 'mp4');
							outItem.binary = {
								[binaryPropertyName]: await this.helpers.prepareBinaryData(
									downloaded.buffer,
									`${taskId}.${ext}`,
									downloaded.mimeType === 'application/octet-stream'
										? 'video/mp4'
										: downloaded.mimeType,
								),
							};
						}

						returnData.push(outItem);
						continue;
					}
				}

				if (resource === 'image') {
					const model = (this.getNodeParameter('model', i) as string).trim();
					const prompt = this.getNodeParameter('prompt', i) as string;
					const size = getOptionParam<string>(this, additionalOptions, 'size', i, '1024x1024');
					const downloadBinary = getOptionParam<boolean>(this, additionalOptions, 'downloadBinary', i, false);

					let responseBody: Record<string, unknown>;
					if (operation === 'generate') {
						responseBody = await submitSingleAttempt(httpRequest, {
							url: `${apiBase}/images/generations`,
							apiKey,
							body: {
								model,
								prompt,
								size,
								n: 1,
								response_format: 'url',
							},
							contentType: 'application/json',
							timeoutMs: 180_000,
						});
					} else {
						const sourceUrls = parseStringList(getOptionParam<unknown>(this, additionalOptions, 'sourceImages', i, ''));
						const binaryProps = parseStringList(getOptionParam<unknown>(this, additionalOptions, 'inputBinaryProperties', i, ''));

						if (sourceUrls.length === 0 && binaryProps.length === 0) {
							throw new NodeOperationError(
								this.getNode(),
								'Image: Edit requires at least one URL in sourceImages or one binary property name in inputBinaryProperties.',
								{ itemIndex: i },
							);
						}

						if (binaryProps.length > 0 || model.toLowerCase() === 'gpt-image-2a') {
							const files: MultipartFilePart[] = [];
							const fieldName =
								model.toLowerCase() === 'gpt-image-2a' &&
								binaryProps.length + sourceUrls.length === 1
									? 'image'
									: 'image[]';

							for (let idx = 0; idx < binaryProps.length; idx++) {
								const propName = binaryProps[idx];
								const binMeta = items[i].binary?.[propName];
								const buf = await this.helpers.getBinaryDataBuffer(i, propName);
								files.push({
									fieldName,
									fileName: binMeta?.fileName || `input_${idx + 1}.png`,
									contentType: binMeta?.mimeType || 'image/png',
									data: buf,
								});
							}

							for (let idx = 0; idx < sourceUrls.length; idx++) {
								const dl = await downloadBinarySafely({
									httpRequest,
									url: sourceUrls[idx],
									allowedOrigin: origin,
									apiKey,
								});
								const ext = guessExtensionFromMime(dl.mimeType, 'png');
								files.push({
									fieldName,
									fileName: `source_${idx + 1}.${ext}`,
									contentType: dl.mimeType,
									data: dl.buffer,
								});
							}

							const multipart = buildMultipartFormData(
								{ model, prompt, size, n: '1' },
								files,
							);
							responseBody = await submitSingleAttempt(httpRequest, {
								url: `${apiBase}/images/edits`,
								apiKey,
								body: multipart.body,
								contentType: multipart.contentType,
								json: false,
								timeoutMs: 180_000,
							});
						} else {
							responseBody = await submitSingleAttempt(httpRequest, {
								url: `${apiBase}/images/edits`,
								apiKey,
								body: {
									model,
									prompt,
									size,
									n: 1,
									images: sourceUrls,
								},
								contentType: 'application/json',
								timeoutMs: 180_000,
							});
						}
					}

					const dataArr = Array.isArray(responseBody.data)
						? (responseBody.data as Array<Record<string, unknown>>)
						: [];
					const first = dataArr[0] || {};
					const imageUrl = typeof first.url === 'string' ? first.url : '';
					const b64Json = typeof first.b64_json === 'string' ? first.b64_json : '';

					if (!imageUrl && !b64Json) {
						throw new NodeOperationError(
							this.getNode(),
							`Unexpected image response from lxmone.xyz: ${JSON.stringify(responseBody).slice(0, 400)}`,
							{ itemIndex: i },
						);
					}

					const outItem: INodeExecutionData = {
						json: {
							model,
							operation,
							size,
							image_url: imageUrl,
							has_base64: Boolean(b64Json),
							raw: responseBody,
						} as IDataObject,
						pairedItem: { item: i },
					};

					if (downloadBinary) {
						const binaryPropertyName = (
							getOptionParam<string>(this, additionalOptions, 'binaryPropertyName', i, 'data')
						).trim() || 'data';
						if (b64Json) {
							const buf = Buffer.from(b64Json, 'base64');
							outItem.binary = {
								[binaryPropertyName]: await this.helpers.prepareBinaryData(
									buf,
									`${model}.png`,
									'image/png',
								),
							};
						} else if (imageUrl) {
							const dl = await downloadBinarySafely({
								httpRequest,
								url: imageUrl,
								allowedOrigin: origin,
								apiKey,
							});
							const ext = guessExtensionFromMime(dl.mimeType, 'png');
							outItem.binary = {
								[binaryPropertyName]: await this.helpers.prepareBinaryData(
									dl.buffer,
									`${model}.${ext}`,
									dl.mimeType === 'application/octet-stream' ? 'image/png' : dl.mimeType,
								),
							};
						}
					}

					returnData.push(outItem);
					continue;
				}

				if (resource === 'audio') {
					if (operation === 'generateSpeech') {
						const model = (this.getNodeParameter('model', i) as string).trim();
						const text = this.getNodeParameter('text', i) as string;
						const voiceId = (getOptionParam<string>(this, additionalOptions, 'voiceId', i, '') || '').trim();
						const downloadBinary = getOptionParam<boolean>(this, additionalOptions, 'downloadBinary', i, false);

						const built = buildAudioRequestPayload({ model, text, voiceId });

						if (built.mode === 'gemini_tts') {
							const body = await submitSingleAttempt(httpRequest, {
								url: `${origin}${built.path}`,
								apiKey,
								body: built.payload,
								contentType: 'application/json',
								timeoutMs: 120_000,
							});
							const candidates = Array.isArray(body.candidates)
								? (body.candidates as Array<Record<string, unknown>>)
								: [];
							const content = (candidates[0]?.content as Record<string, unknown> | undefined) || {};
							const parts = Array.isArray(content.parts)
								? (content.parts as Array<Record<string, unknown>>)
								: [];
							const inline = parts.find(
								(p) => p.inlineData && typeof (p.inlineData as Record<string, unknown>).data === 'string',
							)?.inlineData as { mimeType?: string; data: string } | undefined;

							if (!inline?.data) {
								throw new NodeOperationError(
									this.getNode(),
									`Unexpected Gemini TTS response (missing inlineData): ${JSON.stringify(body).slice(0, 400)}`,
									{ itemIndex: i },
								);
							}

							const pcm = Buffer.from(inline.data, 'base64');
							const mime = inline.mimeType || 'audio/l16;rate=24000';
							const rateMatch = mime.match(/rate=(\d+)/i);
							const sampleRate = rateMatch ? Number(rateMatch[1]) : 24000;
							const wavBuffer = pcmL16ToWav(pcm, sampleRate, 1, 16);

							const outItem: INodeExecutionData = {
								json: {
									model,
									status: 'completed',
									source_mime_type: mime,
									output_mime_type: 'audio/wav',
									sample_rate: sampleRate,
									pcm_bytes: pcm.length,
									wav_bytes: wavBuffer.length,
								} as IDataObject,
								pairedItem: { item: i },
							};

							if (downloadBinary) {
								const binaryPropertyName = (
									getOptionParam<string>(this, additionalOptions, 'binaryPropertyName', i, 'data')
								).trim() || 'data';
								outItem.binary = {
									[binaryPropertyName]: await this.helpers.prepareBinaryData(
										wavBuffer,
										'gemini-tts.wav',
										'audio/wav',
									),
								};
							}

							returnData.push(outItem);
							continue;
						}

						// Async speech (seed-tts-3.0 / seed-audio-1.5)
						const created = await submitSingleAttempt(httpRequest, {
							url: `${apiBase}${built.path}`,
							apiKey,
							body: built.payload,
							contentType: 'application/json',
							timeoutMs: 120_000,
						});
						const taskId = extractTaskId(created);
						const waitForCompletion = getOptionParam<boolean>(this, additionalOptions, 'waitForCompletion', i, true);

						if (!waitForCompletion) {
							returnData.push({
								json: {
									task_id: taskId,
									model,
									status: String(created.status || 'queued'),
									note: 'Audio task submitted. Use Audio: Get Audio Task with this task_id to poll.',
									raw: created,
								} as IDataObject,
								pairedItem: { item: i },
							});
							continue;
						}

						const pollIntervalSeconds = getOptionParam<number>(this, additionalOptions, 'pollIntervalSeconds', i, 6);
						const maxWaitSeconds = getOptionParam<number>(this, additionalOptions, 'maxWaitSeconds', i, 300);

						const pollResult = await pollAsyncTask({
							httpRequest,
							pollUrl: `${apiBase}/audio/tasks/${encodeURIComponent(taskId)}`,
							apiKey,
							taskId,
							pollIntervalSeconds,
							maxWaitSeconds,
						});

						if (pollResult.status !== 'completed') {
							returnData.push({
								json: {
									task_id: taskId,
									model,
									status: pollResult.status,
									polls: pollResult.polls,
									needs_manual_review: Boolean(pollResult.needs_manual_review),
									do_not_retry_blindly: true,
									note: pollResult.note || '',
									raw: pollResult.raw || null,
								} as IDataObject,
								pairedItem: { item: i },
							});
							continue;
						}

						const rawTask = pollResult.raw || {};
						const audioUrl =
							extractAudioUrl(rawTask) ||
							`${apiBase}/audio/tasks/${encodeURIComponent(taskId)}/content`;

						const outItem: INodeExecutionData = {
							json: {
								task_id: taskId,
								model,
								status: 'completed',
								audio_url: audioUrl,
								polls: pollResult.polls,
								raw: rawTask,
							} as IDataObject,
							pairedItem: { item: i },
						};

						if (downloadBinary) {
							const binaryPropertyName = (
								getOptionParam<string>(this, additionalOptions, 'binaryPropertyName', i, 'data')
							).trim() || 'data';
							let dl: { buffer: Buffer; mimeType: string; finalUrl: string };
							try {
								dl = await downloadBinarySafely({
									httpRequest,
									url: audioUrl,
									allowedOrigin: origin,
									apiKey,
								});
							} catch {
								dl = await downloadBinarySafely({
									httpRequest,
									url: `${apiBase}/audio/tasks/${encodeURIComponent(taskId)}/content`,
									allowedOrigin: origin,
									apiKey,
								});
							}
							const ext = guessExtensionFromMime(dl.mimeType, 'mp3');
							outItem.binary = {
								[binaryPropertyName]: await this.helpers.prepareBinaryData(
									dl.buffer,
									`${taskId}.${ext}`,
									dl.mimeType === 'application/octet-stream' ? 'audio/mpeg' : dl.mimeType,
								),
							};
						}

						returnData.push(outItem);
						continue;
					}

					if (operation === 'getAudioTask') {
						const taskId = (this.getNodeParameter('taskId', i) as string).trim();
						const downloadBinary = getOptionParam<boolean>(this, additionalOptions, 'downloadBinary', i, false);

						const resp = (await httpRequest({
							method: 'GET',
							url: `${apiBase}/audio/tasks/${encodeURIComponent(taskId)}`,
							headers: {
								Authorization: `Bearer ${apiKey}`,
								Accept: 'application/json',
							},
							json: true,
							timeout: 30_000,
						})) as Record<string, unknown>;

						const status = String(resp.status || '').toLowerCase() || 'unknown';
						const audioUrl =
							status === 'completed' || status === 'succeeded'
								? extractAudioUrl(resp) ||
									`${apiBase}/audio/tasks/${encodeURIComponent(taskId)}/content`
								: extractAudioUrl(resp);

						const outItem: INodeExecutionData = {
							json: {
								task_id: taskId,
								status: status === 'succeeded' ? 'completed' : status,
								audio_url: audioUrl,
								needs_manual_review: status === 'unverified',
								raw: resp,
							} as IDataObject,
							pairedItem: { item: i },
						};

						if (downloadBinary && (status === 'completed' || status === 'succeeded')) {
							const binaryPropertyName = (
								getOptionParam<string>(this, additionalOptions, 'binaryPropertyName', i, 'data')
							).trim() || 'data';
							let dl: { buffer: Buffer; mimeType: string; finalUrl: string };
							try {
								dl = await downloadBinarySafely({
									httpRequest,
									url: audioUrl,
									allowedOrigin: origin,
									apiKey,
								});
							} catch {
								dl = await downloadBinarySafely({
									httpRequest,
									url: `${apiBase}/audio/tasks/${encodeURIComponent(taskId)}/content`,
									allowedOrigin: origin,
									apiKey,
								});
							}
							const ext = guessExtensionFromMime(dl.mimeType, 'mp3');
							outItem.binary = {
								[binaryPropertyName]: await this.helpers.prepareBinaryData(
									dl.buffer,
									`${taskId}.${ext}`,
									dl.mimeType === 'application/octet-stream' ? 'audio/mpeg' : dl.mimeType,
								),
							};
						}

						returnData.push(outItem);
						continue;
					}

					if (operation === 'generateMusic') {
						const model = (this.getNodeParameter('model', i) as string).trim();
						const prompt = this.getNodeParameter('prompt', i) as string;
						const instrumental = getOptionParam<boolean>(this, additionalOptions, 'instrumental', i, false);
						const tags = (getOptionParam<string>(this, additionalOptions, 'tags', i, '') || '').trim();
						const title = (getOptionParam<string>(this, additionalOptions, 'title', i, '') || '').trim();

						const payload = buildMusicRequestPayload({
							model,
							prompt,
							instrumental,
							tags,
							title,
						});

						// Synchronous music generation: 600s timeout, ZERO automatic retry
						const body = await submitSingleAttempt(httpRequest, {
							url: `${apiBase}/chat/completions`,
							apiKey,
							body: payload,
							contentType: 'application/json',
							timeoutMs: 600_000,
						});

						const choices = Array.isArray(body.choices)
							? (body.choices as Array<Record<string, unknown>>)
							: [];
						const message = (choices[0]?.message as Record<string, unknown> | undefined) || {};
						const content = typeof message.content === 'string' ? message.content : '';

						returnData.push({
							json: {
								model,
								status: 'completed',
								content,
								raw: body,
							} as IDataObject,
							pairedItem: { item: i },
						});
						continue;
					}
				}

				throw new NodeOperationError(
					this.getNode(),
					`Unsupported resource/operation: ${resource}/${operation}`,
					{ itemIndex: i },
				);
			} catch (error) {
				if (this.continueOnFail()) {
					returnData.push({
						json: {
							error: error instanceof Error ? error.message : String(error),
						},
						pairedItem: { item: i },
					});
					continue;
				}
				if (error instanceof NodeOperationError) {
					throw new NodeOperationError(this.getNode(), error, { itemIndex: i });
				}
				throw new NodeOperationError(
					this.getNode(),
					error instanceof Error ? error.message : String(error),
					{ itemIndex: i },
				);
			}
		}

		return [returnData];
	}
}
