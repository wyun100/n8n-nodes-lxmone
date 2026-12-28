import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { LxmoneApi } from '../dist/credentials/LxmoneApi.credentials.js';
import { Lxmone } from '../dist/nodes/Lxmone/Lxmone.node.js';
import {
	assertSafeDownloadUrl,
	buildAudioRequestPayload,
	buildMultipartFormData,
	buildMusicRequestPayload,
	buildVideoRequestPayload,
	downloadBinarySafely,
	FALLBACK_ALL_MODELS,
	parseCatalogPricing,
	parsePlazaPricing,
	pcmL16ToWav,
	pollAsyncTask,
} from '../dist/nodes/Lxmone/lxmoneHelpers.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

function createMockExecuteContext({
	params,
	credentials = { apiKey: 'sk-test-key-123', baseUrl: 'https://lxmone.xyz' },
	httpHandler,
	items = [{ json: {} }],
}) {
	const requests = [];
	const node = new Lxmone();
	const ctx = {
		getInputData: () => items,
		getNode: () => ({ name: 'lxmone.xyz', type: 'n8n-nodes-lxmone.lxmone', typeVersion: 1 }),
		getCredentials: async (name) => {
			if (name !== 'lxmoneApi' || !credentials) {
				throw new Error('Credentials not configured');
			}
			return credentials;
		},
		getNodeParameter: (name, _itemIndex, fallback) => {
			if (Object.prototype.hasOwnProperty.call(params, name)) {
				return params[name];
			}
			return fallback;
		},
		continueOnFail: () => false,
		helpers: {
			httpRequest: async (opts) => {
				requests.push(opts);
				return httpHandler(opts, requests.length);
			},
			prepareBinaryData: async (buffer, fileName, mimeType) => ({
				data: buffer.toString('base64'),
				fileName,
				mimeType,
				byteLength: buffer.length,
			}),
			getBinaryDataBuffer: async (itemIndex, propertyName) => {
				const bin = items[itemIndex]?.binary?.[propertyName];
				if (!bin) throw new Error(`Missing binary property ${propertyName}`);
				return Buffer.from(bin.data, 'base64');
			},
		},
	};
	return { node, ctx, requests };
}

test('package.json satisfies n8n Cloud Verified Community Node constraints', () => {
	const pkg = JSON.parse(readFileSync(path.join(rootDir, 'package.json'), 'utf8'));
	assert.equal(pkg.name, 'n8n-nodes-lxmone');
	assert.deepEqual(pkg.dependencies, {});
	assert.ok(pkg.keywords.includes('n8n-community-node-package'));
	assert.equal(pkg.n8n.n8nNodesApiVersion, 1);
	assert.deepEqual(pkg.n8n.credentials, ['dist/credentials/LxmoneApi.credentials.js']);
	assert.deepEqual(pkg.n8n.nodes, ['dist/nodes/Lxmone/Lxmone.node.js']);
	assert.equal(pkg.peerDependencies['n8n-workflow'], '*');
});

test('node description enables usableAsTool and contains zero offline/retired model IDs', () => {
	const node = new Lxmone();
	assert.equal(node.description.name, 'lxmone');
	assert.equal(node.description.displayName, 'lxmone.xyz');
	assert.equal(node.description.usableAsTool, true);
	assert.equal(node.description.version, 1);
	assert.deepEqual(node.description.icon, {
		light: 'file:lxmone.svg',
		dark: 'file:lxmone.dark.svg',
	});

	const creds = new LxmoneApi();
	assert.equal(creds.name, 'lxmoneApi');
	assert.equal(creds.displayName, 'lxmone.xyz API');
	assert.equal(creds.documentationUrl, 'https://lxmone.xyz/docs/');
	assert.deepEqual(creds.icon, {
		light: 'file:../nodes/Lxmone/lxmone.svg',
		dark: 'file:../nodes/Lxmone/lxmone.dark.svg',
	});
	assert.equal(creds.test.request.url, '/v1/models');

	const bannedExactIds = new Set([
		'happywan-fixed',
		'kling-4.0',
		'kling-4.5',
		'minimax-h3',
		'claude-3.0',
		'claude 3.0',
	]);
	for (const m of FALLBACK_ALL_MODELS) {
		assert.ok(!bannedExactIds.has(m.name.toLowerCase()), `Banned offline model found: ${m.name}`);
	}

	const serializedNode = JSON.stringify(node.description);
	assert.ok(!/Claude 3\.0/i.test(serializedNode));
	assert.ok(!/[¥￥]/.test(serializedNode));
	assert.ok(!/\b1\.5x\b|multiplier/i.test(serializedNode));

	// Enforce n8n verified community node rule: every non-resource/operation top-level field
	// must either be required: true or be a collection (e.g. additionalOptions)
	for (const prop of node.description.properties) {
		if (prop.name === 'resource' || prop.name === 'operation') continue;
		assert.ok(
			prop.required === true || prop.type === 'collection',
			`Top-level property "${prop.name}" must be required: true or inside a collection`,
		);
		if (prop.type === 'collection' && Array.isArray(prop.options)) {
			const names = prop.options.map((o) => String(o.displayName || o.name));
			const sorted = [...names].sort((a, b) => a.localeCompare(b));
			assert.deepEqual(names, sorted, `Collection "${prop.name}" options must be alphabetically sorted`);
		}
	}
});

test('buildVideoRequestPayload: Seedance 2.5 native assets + auto @image1 injection', () => {
	const built = buildVideoRequestPayload({
		model: 'seedance2.5-720s',
		prompt: 'slow cinematic dolly push in with ambient rain',
		duration: 5,
		aspectRatio: '9:16',
		referenceImages: ['https://cdn.example.com/product.jpg', 'data:image/png;base64,aGVsbG8='],
	});
	assert.equal(built.endpoint, '/videos');
	assert.equal(built.payload.model, 'seedance2.5-720s');
	assert.equal(built.payload.size, '9:16');
	assert.equal(built.payload.duration, 5);
	assert.match(String(built.payload.prompt), /@image1/);
	assert.match(String(built.payload.prompt), /@image2/);
	assert.deepEqual(built.payload.assets, [
		{ category: 'image', data_base64: 'aGVsbG8=' },
		{ category: 'image', url: 'https://cdn.example.com/product.jpg' },
	]);

	// Missing reference image/video should throw clear error
	assert.throws(
		() =>
			buildVideoRequestPayload({
				model: 'seedance2.5-720s',
				prompt: 'a sunset over mountains',
			}),
		/requires at least 1 reference image or video/i,
	);
});

test('buildVideoRequestPayload: Seedance 2.6 family uses seconds key and enforces URL-only on flash-t', () => {
	const s26Ids = ['seedance-2.6', 'seedance-2.6-flash', 'seedance-2.6-flash-t', 'seedance-2.6-g', 'seedance-2.6-t'];
	for (const id of s26Ids) {
		assert.ok(
			FALLBACK_ALL_MODELS.some((m) => m.name === id),
			`Expected ${id} in FALLBACK_ALL_MODELS`,
		);
	}

	const s26 = buildVideoRequestPayload({
		model: 'seedance-2.6',
		prompt: '4K aerial tracking shot across misty fjords',
		duration: 10,
		aspectRatio: '16:9',
		resolution: '4K',
	});
	assert.equal(s26.endpoint, '/videos');
	assert.equal(s26.payload.seconds, 10);
	assert.equal(s26.payload.duration, undefined);
	assert.equal(s26.payload.resolution, '4K');

	const s26FlashT = buildVideoRequestPayload({
		model: 'seedance-2.6-flash-t',
		prompt: 'flat-rate vertical product showcase',
		duration: 15,
		aspectRatio: '9:16',
		resolution: '720p',
		referenceImages: ['https://cdn.example.com/product.png'],
	});
	assert.equal(s26FlashT.payload.seconds, 15);
	assert.deepEqual(s26FlashT.payload.reference_images, ['https://cdn.example.com/product.png']);

	assert.throws(
		() =>
			buildVideoRequestPayload({
				model: 'seedance-2.6-flash-t',
				prompt: 'test',
				duration: 5,
				referenceImages: ['data:image/png;base64,AAAA'],
			}),
		/only accepts public HTTPS image URLs/i,
	);
});

test('buildVideoRequestPayload: happywan and minimax-h3-30s use seconds key; minimax-h3-8s maps first/last frame', () => {
	const hw = buildVideoRequestPayload({
		model: 'happywan',
		prompt: 'cinematic pan across neon Tokyo alley',
		duration: 12,
		aspectRatio: '16:9',
		resolution: '720p',
		referenceImages: ['https://cdn.example.com/char.png'],
	});
	assert.equal(hw.endpoint, '/videos');
	assert.equal(hw.payload.seconds, 12);
	assert.equal(hw.payload.duration, undefined);

	const h3 = buildVideoRequestPayload({
		model: 'minimax-h3-8s',
		prompt: 'smooth morph from day to night',
		duration: 8,
		referenceImages: ['https://cdn.example.com/start.png'],
		lastFrameImage: 'https://cdn.example.com/end.png',
	});
	assert.equal(h3.payload.seconds, 8);
	assert.equal(h3.payload.first_frame, 'https://cdn.example.com/start.png');
	assert.equal(h3.payload.last_frame, 'https://cdn.example.com/end.png');
});

test('buildVideoRequestPayload: kling-4.5-preview enforces public HTTPS URLs only and max 2 frames', () => {
	assert.throws(
		() =>
			buildVideoRequestPayload({
				model: 'kling-4.5-preview',
				prompt: 'test',
				duration: 10,
				referenceImages: ['data:image/png;base64,AAAA'],
			}),
		/only accepts public HTTPS image URLs/i,
	);

	assert.throws(
		() =>
			buildVideoRequestPayload({
				model: 'kling-4.5-preview',
				prompt: 'test',
				duration: 10,
				referenceImages: ['http://insecure.example.com/a.jpg'],
			}),
		/requires public HTTPS URLs/i,
	);

	assert.throws(
		() =>
			buildVideoRequestPayload({
				model: 'kling-4.5-preview',
				prompt: 'test',
				duration: 10,
				referenceImages: [
					'https://cdn.example.com/1.jpg',
					'https://cdn.example.com/2.jpg',
					'https://cdn.example.com/3.jpg',
				],
			}),
		/at most 2 public HTTPS reference images/i,
	);

	const ok = buildVideoRequestPayload({
		model: 'kling-4.5-preview',
		prompt: 'camera orbits subject',
		duration: 10,
		resolution: '1080p',
		referenceImages: ['https://cdn.example.com/start.jpg'],
		lastFrameImage: 'https://cdn.example.com/end.jpg',
	});
	assert.equal(ok.endpoint, '/videos');
	assert.deepEqual(ok.payload.reference_images, [
		'https://cdn.example.com/start.jpg',
		'https://cdn.example.com/end.jpg',
	]);
});

test('buildVideoRequestPayload: Protocol B routing (/videos/generations)', () => {
	const grok = buildVideoRequestPayload({
		model: 'grok-imagine-video-1.5-fast',
		prompt: 'a cyberpunk drone flying through clouds',
		duration: 10,
		aspectRatio: '9:16',
		referenceImages: ['https://cdn.example.com/ref.png'],
	});
	assert.equal(grok.endpoint, '/videos/generations');
	assert.equal(grok.payload.size, '720x1280');

	const genericB = buildVideoRequestPayload({
		model: 'custom-proto-b',
		prompt: 'test',
		duration: 6,
		catalogEntry: {
			name: 'custom-proto-b',
			purpose: 'video',
			protocol_id: 'async-video-generations',
		},
	});
	assert.equal(genericB.endpoint, '/videos/generations');
	assert.equal(genericB.payload.duration_seconds, 6);
});

test('pollAsyncTask handles queued -> 429 -> 409 -> running -> completed with backoff and zero resubmit', async () => {
	const sleeps = [];
	const responses = [
		{ statusCode: 200, body: { id: 'vid_1', status: 'queued' } },
		{ statusCode: 429, headers: { 'retry-after': '12' }, body: { error: 'rate limited' } },
		{ statusCode: 409, body: { error: 'processing lock' } },
		{ statusCode: 200, body: { id: 'vid_1', status: 'running' } },
		{
			statusCode: 200,
			body: {
				id: 'vid_1',
				status: 'completed',
				metadata: { direct_url: 'https://cdn.example.com/out.mp4' },
			},
		},
	];
	let idx = 0;
	const result = await pollAsyncTask({
		httpRequest: async (opts) => {
			assert.equal(opts.method, 'GET');
			return responses[idx++];
		},
		pollUrl: 'https://lxmone.xyz/v1/videos/vid_1',
		apiKey: 'sk-test',
		taskId: 'vid_1',
		pollIntervalSeconds: 8,
		maxWaitSeconds: 600,
		sleepFn: async (ms) => {
			sleeps.push(ms);
		},
	});

	assert.equal(result.status, 'completed');
	assert.equal(result.polls, 5);
	assert.deepEqual(sleeps, [8000, 12000, 8000, 8000]);
});

test('video.generate halts cleanly on unverified and failed with ZERO re-submission', async () => {
	for (const terminalStatus of ['unverified', 'failed']) {
		let postCount = 0;
		const { node, ctx } = createMockExecuteContext({
			params: {
				resource: 'video',
				operation: 'generate',
				model: 'minimax-h3-30s',
				prompt: 'Segment 1\n---\nSegment 2',
				duration: 30,
				aspectRatio: '9:16',
				resolution: '720p',
				idempotencyKey: 'shorts-exec-42',
				waitForCompletion: true,
				pollIntervalSeconds: 3,
				maxWaitSeconds: 60,
				downloadBinary: false,
			},
			httpHandler: async (opts) => {
				if (opts.url.includes('/api/v1/docs/model-catalog')) {
					return { code: 0, data: { models: FALLBACK_ALL_MODELS } };
				}
				if (opts.method === 'POST') {
					postCount += 1;
					assert.equal(opts.headers['Idempotency-Key'], 'shorts-exec-42');
					return { statusCode: 200, body: { id: 'vid_safe_1', status: 'queued' } };
				}
				return { statusCode: 200, body: { id: 'vid_safe_1', status: terminalStatus } };
			},
		});

		const [out] = await node.execute.call(ctx);
		assert.equal(postCount, 1, `POST must execute exactly once for ${terminalStatus}`);
		assert.equal(out[0].json.status, terminalStatus);
		assert.equal(out[0].json.task_id, 'vid_safe_1');
		assert.equal(out[0].json.do_not_retry_blindly, true);
		assert.equal(out[0].json.needs_manual_review, terminalStatus === 'unverified');
		assert.equal(out[0].json.safe_to_retry, terminalStatus === 'failed');
	}
});

test('video.generate downloads binary MP4 and video.getTask retrieves existing task', async () => {
	const mp4Bytes = Buffer.from('00000018667479706d703432', 'hex');
	const { node, ctx } = createMockExecuteContext({
		params: {
			resource: 'video',
			operation: 'generate',
			model: 'wan3.0-fixed',
			prompt: 'A quiet Japanese garden in autumn rain',
			duration: 30,
			aspectRatio: '16:9',
			resolution: '720p',
			waitForCompletion: true,
			downloadBinary: true,
			binaryPropertyName: 'video',
		},
		httpHandler: async (opts) => {
			if (opts.url.includes('/api/v1/docs/model-catalog')) {
				return { code: 0, data: { models: FALLBACK_ALL_MODELS } };
			}
			if (opts.method === 'POST') {
				return { statusCode: 200, body: { id: 'vid_wan_99', status: 'queued' } };
			}
			if (opts.url.endsWith('/v1/videos/vid_wan_99')) {
				return {
					statusCode: 200,
					body: {
						id: 'vid_wan_99',
						status: 'completed',
						video_url: 'https://cdn.example.com/vid_wan_99.mp4',
					},
				};
			}
			if (opts.url === 'https://cdn.example.com/vid_wan_99.mp4') {
				// Must NOT leak Bearer token to third-party CDN
				assert.equal(opts.headers?.Authorization, undefined);
				return {
					statusCode: 200,
					headers: { 'content-type': 'video/mp4' },
					body: mp4Bytes,
				};
			}
			throw new Error(`Unexpected request: ${opts.method} ${opts.url}`);
		},
	});

	const [out] = await node.execute.call(ctx);
	assert.equal(out[0].json.status, 'completed');
	assert.equal(out[0].json.video_url, 'https://cdn.example.com/vid_wan_99.mp4');
	assert.equal(out[0].binary.video.mimeType, 'video/mp4');
	assert.equal(out[0].binary.video.byteLength, mp4Bytes.length);

	// Test video.getTask
	const getTaskRun = createMockExecuteContext({
		params: {
			resource: 'video',
			operation: 'getTask',
			taskId: 'vid_wan_99',
			downloadBinary: false,
		},
		httpHandler: async (opts) => {
			assert.equal(opts.method, 'GET');
			assert.equal(opts.url, 'https://lxmone.xyz/v1/videos/vid_wan_99');
			return { id: 'vid_wan_99', status: 'completed', video_url: 'https://cdn.example.com/vid_wan_99.mp4' };
		},
	});
	const [taskOut] = await getTaskRun.node.execute.call(getTaskRun.ctx);
	assert.equal(taskOut[0].json.task_id, 'vid_wan_99');
	assert.equal(taskOut[0].json.status, 'completed');
});

test('image.generate and image.edit (JSON URL mode + zero-dep multipart binary mode)', async () => {
	const pngBytes = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

	// 1. image.generate
	const genRun = createMockExecuteContext({
		params: {
			resource: 'image',
			operation: 'generate',
			model: 'seedream-5.5',
			prompt: 'Character turnaround sheet, studio lighting',
			size: '16:9',
			downloadBinary: true,
			binaryPropertyName: 'sheet',
		},
		httpHandler: async (opts) => {
			if (opts.method === 'POST') {
				assert.equal(opts.url, 'https://lxmone.xyz/v1/images/generations');
				assert.equal(opts.body.model, 'seedream-5.5');
				return { statusCode: 200, body: { data: [{ url: 'https://cdn.example.com/sheet.png' }] } };
			}
			return { statusCode: 200, headers: { 'content-type': 'image/png' }, body: pngBytes };
		},
	});
	const [genOut] = await genRun.node.execute.call(genRun.ctx);
	assert.equal(genOut[0].json.image_url, 'https://cdn.example.com/sheet.png');
	assert.equal(genOut[0].binary.sheet.mimeType, 'image/png');

	// 2. image.edit URL mode
	const editUrlRun = createMockExecuteContext({
		params: {
			resource: 'image',
			operation: 'edit',
			model: 'gpt-image-2.6',
			prompt: 'Place bottle on sunlit marble kitchen counter',
			size: '9:16',
			sourceImages: 'https://cdn.example.com/product.png',
			downloadBinary: false,
		},
		httpHandler: async (opts) => {
			assert.equal(opts.url, 'https://lxmone.xyz/v1/images/edits');
			assert.deepEqual(opts.body.images, ['https://cdn.example.com/product.png']);
			return { statusCode: 200, body: { data: [{ url: 'https://cdn.example.com/edited.png' }] } };
		},
	});
	const [editUrlOut] = await editUrlRun.node.execute.call(editUrlRun.ctx);
	assert.equal(editUrlOut[0].json.image_url, 'https://cdn.example.com/edited.png');

	// 3. image.edit binary multipart mode
	const editBinRun = createMockExecuteContext({
		params: {
			resource: 'image',
			operation: 'edit',
			model: 'seedream-5.5',
			prompt: 'Merge subject into neon cyberpunk street',
			size: '1024x1792',
			inputBinaryProperties: 'photo',
			downloadBinary: false,
		},
		items: [
			{
				json: {},
				binary: {
					photo: {
						data: pngBytes.toString('base64'),
						fileName: 'hero.png',
						mimeType: 'image/png',
					},
				},
			},
		],
		httpHandler: async (opts) => {
			assert.equal(opts.url, 'https://lxmone.xyz/v1/images/edits');
			assert.match(opts.headers['Content-Type'], /^multipart\/form-data; boundary=/);
			assert.ok(Buffer.isBuffer(opts.body));
			assert.ok(opts.body.includes(Buffer.from('filename="hero.png"')));
			return { statusCode: 200, body: { data: [{ url: 'https://cdn.example.com/fused.png' }] } };
		},
	});
	const [editBinOut] = await editBinRun.node.execute.call(editBinRun.ctx);
	assert.equal(editBinOut[0].json.image_url, 'https://cdn.example.com/fused.png');
});

test('pcmL16ToWav and gemini-3.8-flash-tts wrap 24kHz PCM into valid 44-byte RIFF/WAV binary', async () => {
	const rawPcm = Buffer.alloc(4800, 0x11);
	const wav = pcmL16ToWav(rawPcm, 24000, 1, 16);
	assert.equal(wav.length, 44 + rawPcm.length);
	assert.equal(wav.toString('ascii', 0, 4), 'RIFF');
	assert.equal(wav.readUInt32LE(4), 36 + rawPcm.length);
	assert.equal(wav.toString('ascii', 8, 12), 'WAVE');
	assert.equal(wav.toString('ascii', 12, 16), 'fmt ');
	assert.equal(wav.readUInt16LE(20), 1); // PCM
	assert.equal(wav.readUInt16LE(22), 1); // mono
	assert.equal(wav.readUInt32LE(24), 24000); // 24kHz
	assert.equal(wav.readUInt16LE(34), 16); // 16-bit
	assert.equal(wav.toString('ascii', 36, 40), 'data');
	assert.equal(wav.readUInt32LE(40), rawPcm.length);

	const ttsRun = createMockExecuteContext({
		params: {
			resource: 'audio',
			operation: 'generateSpeech',
			model: 'gemini-3.8-flash-tts',
			text: 'Welcome to lxmone.xyz!',
			voiceId: 'Kore',
			downloadBinary: true,
			binaryPropertyName: 'voiceover',
		},
		httpHandler: async (opts) => {
			assert.equal(opts.url, 'https://lxmone.xyz/v1beta/models/gemini-3.8-flash-tts:generateContent');
			assert.equal(
				opts.body.generationConfig.speechConfig.voiceConfig.prebuiltVoiceConfig.voiceName,
				'Kore',
			);
			return {
				statusCode: 200,
				body: {
					candidates: [
						{
							content: {
								parts: [
									{
										inlineData: {
											mimeType: 'audio/l16;rate=24000',
											data: rawPcm.toString('base64'),
										},
									},
								],
							},
						},
					],
				},
			};
		},
	});
	const [out] = await ttsRun.node.execute.call(ttsRun.ctx);
	assert.equal(out[0].json.status, 'completed');
	assert.equal(out[0].json.output_mime_type, 'audio/wav');
	assert.equal(out[0].json.wav_bytes, 44 + rawPcm.length);
	assert.equal(out[0].binary.voiceover.mimeType, 'audio/wav');
	const decodedWav = Buffer.from(out[0].binary.voiceover.data, 'base64');
	assert.equal(decodedWav.toString('ascii', 0, 4), 'RIFF');
});

test('audio.generateSpeech (seed-tts-3.0 async), audio.getAudioTask, and audio.generateMusic (suno-v5.5 / minimax-music-3)', async () => {
	// Async seed-tts-3.0
	const seedRun = createMockExecuteContext({
		params: {
			resource: 'audio',
			operation: 'generateSpeech',
			model: 'seed-tts-3.0',
			text: 'Narration line for short video.',
			voiceId: '1001',
			waitForCompletion: true,
			downloadBinary: false,
		},
		httpHandler: async (opts) => {
			if (opts.method === 'POST') {
				assert.equal(opts.url, 'https://lxmone.xyz/v1/audio/generations');
				assert.equal(opts.body.model, 'seed-tts-3.0');
				return { statusCode: 200, body: { id: 'audio_ph_77', status: 'queued' } };
			}
			assert.equal(opts.url, 'https://lxmone.xyz/v1/audio/tasks/audio_ph_77');
			return {
				statusCode: 200,
				body: {
					id: 'audio_ph_77',
					status: 'completed',
					audio_url: 'https://cdn.example.com/audio_ph_77.mp3',
				},
			};
		},
	});
	const [seedOut] = await seedRun.node.execute.call(seedRun.ctx);
	assert.equal(seedOut[0].json.status, 'completed');
	assert.equal(seedOut[0].json.audio_url, 'https://cdn.example.com/audio_ph_77.mp3');

	// audio.getAudioTask
	const getAudRun = createMockExecuteContext({
		params: {
			resource: 'audio',
			operation: 'getAudioTask',
			taskId: 'audio_ph_77',
			downloadBinary: false,
		},
		httpHandler: async (opts) => {
			assert.equal(opts.url, 'https://lxmone.xyz/v1/audio/tasks/audio_ph_77');
			return { id: 'audio_ph_77', status: 'completed', audio_url: 'https://cdn.example.com/audio_ph_77.mp3' };
		},
	});
	const [getAudOut] = await getAudRun.node.execute.call(getAudRun.ctx);
	assert.equal(getAudOut[0].json.task_id, 'audio_ph_77');

	// audio.generateMusic suno-v5.5
	let sunoPosts = 0;
	const musicRun = createMockExecuteContext({
		params: {
			resource: 'audio',
			operation: 'generateMusic',
			model: 'suno-v5.5',
			prompt: 'Upbeat futuristic synthwave instrumental for 30s tech reel',
			instrumental: true,
			tags: 'synthwave, upbeat',
			title: 'Neon Sprint',
		},
		httpHandler: async (opts) => {
			sunoPosts += 1;
			assert.equal(opts.url, 'https://lxmone.xyz/v1/chat/completions');
			assert.equal(opts.timeout, 600_000);
			assert.equal(opts.body.make_instrumental, true);
			assert.equal(opts.body.tags, 'synthwave, upbeat');
			assert.equal(opts.body.title, 'Neon Sprint');
			return {
				statusCode: 200,
				body: {
					choices: [{ message: { content: 'Track ready: https://cdn.example.com/neon-sprint.mp3' } }],
				},
			};
		},
	});
	const [musicOut] = await musicRun.node.execute.call(musicRun.ctx);
	assert.equal(sunoPosts, 1);
	assert.equal(musicOut[0].json.status, 'completed');
	assert.match(String(musicOut[0].json.content), /neon-sprint\.mp3/);

	// Verify minimax-music-3 payload shape
	const mmPayload = buildMusicRequestPayload({
		model: 'minimax-music-3',
		prompt: 'Calm piano underscore',
		instrumental: true,
	});
	assert.equal(mmPayload.instrumental, true);
	assert.equal(mmPayload.make_instrumental, undefined);
});

test('catalog.listModels & catalog.getPricing work zero-auth and output clean USD with zero yen or multiplier terms', async () => {
	const catalogRun = createMockExecuteContext({
		credentials: null, // ZERO-AUTH!
		params: {
			resource: 'catalog',
			operation: 'getPricing',
			purpose: 'video',
			family: 'minimax-h3',
			model: 'minimax-h3-30s',
		},
		httpHandler: async (opts) => {
			assert.equal(opts.url, 'https://lxmone.xyz/api/v1/docs/model-catalog?lang=en');
			return { code: 0, data: { models: FALLBACK_ALL_MODELS } };
		},
	});
	const [priceOut] = await catalogRun.node.execute.call(catalogRun.ctx);
	assert.equal(priceOut[0].json.currency, 'USD');
	assert.equal(priceOut[0].json.count, 1);
	assert.equal(priceOut[0].json.models[0].model, 'minimax-h3-30s');
	assert.equal(priceOut[0].json.models[0].per_request_usd, 0.1323);

	const rawJson = JSON.stringify(priceOut[0].json);
	assert.ok(!/[¥￥]/.test(rawJson));
	assert.ok(!/\b1\.5x\b|multiplier/i.test(rawJson));

	// Also verify fallback /api/v1/model-plaza parser emits clean USD with zero yen/multiplier
	const plazaSample = {
		code: 0,
		data: {
			['international_rate_' + 'multiplier']: 1.5,
			groups: [
				{
					models: [
						{
							name: 'wan3.0-fixed',
							vendor: 'wan',
							purposes: ['video'],
							description: '中文描述 ¥5.5',
							description_en: 'Wan 3.0 flat-rate video',
							pricing: { billing_mode: 'per_request', per_request_price: 0.8088 },
						},
					],
				},
			],
		},
	};
	const parsedPlaza = parsePlazaPricing(plazaSample, { model: 'wan3.0-fixed' });
	assert.equal(parsedPlaza.length, 1);
	assert.equal(parsedPlaza[0].per_request_usd, 1.2132);
	const plazaStr = JSON.stringify(parsedPlaza);
	assert.ok(!/[¥￥\u4e00-\u9fff]/.test(plazaStr));
	assert.ok(!/\b1\.5x\b|multiplier/i.test(plazaStr));

	// Verify listModels zero-auth
	const listRun = createMockExecuteContext({
		credentials: null,
		params: {
			resource: 'catalog',
			operation: 'listModels',
			purpose: 'image',
			family: '',
		},
		httpHandler: async () => ({ code: 0, data: { models: FALLBACK_ALL_MODELS } }),
	});
	const [listOut] = await listRun.node.execute.call(listRun.ctx);
	assert.ok(listOut[0].json.count >= 4);
	assert.ok(listOut[0].json.models.some((m) => m.name === 'seedream-5.5'));
});

test('SSRF / safe redirect guard blocks private/metadata hosts and strips auth on third-party redirects', async () => {
	assert.throws(() => assertSafeDownloadUrl('http://169.254.169.254/latest/meta-data'), /Blocked/i);
	assert.throws(() => assertSafeDownloadUrl('https://127.0.0.1/secret'), /Blocked/i);
	assert.throws(() => assertSafeDownloadUrl('https://10.0.0.5/internal'), /Blocked/i);
	assert.throws(() => assertSafeDownloadUrl('file:///etc/passwd'), /Blocked/i);
	assert.throws(() => assertSafeDownloadUrl('http://cdn.example.com/video.mp4', 'https://lxmone.xyz'), /Blocked/i);

	// Safe redirect from lxmone.xyz -> public HTTPS CDN must strip Authorization header
	const seenAuth = [];
	const dl = await downloadBinarySafely({
		url: 'https://lxmone.xyz/v1/videos/vid_1/content',
		allowedOrigin: 'https://lxmone.xyz',
		apiKey: 'sk-secret-key',
		httpRequest: async (opts) => {
			seenAuth.push({ url: opts.url, auth: opts.headers?.Authorization });
			if (opts.url.startsWith('https://lxmone.xyz/')) {
				return {
					statusCode: 302,
					headers: { location: 'https://storage.example.com/signed/vid_1.mp4' },
					body: Buffer.alloc(0),
				};
			}
			return {
				statusCode: 200,
				headers: { 'content-type': 'video/mp4' },
				body: Buffer.from('MP4DATA'),
			};
		},
	});
	assert.equal(dl.finalUrl, 'https://storage.example.com/signed/vid_1.mp4');
	assert.equal(seenAuth[0].auth, 'Bearer sk-secret-key');
	assert.equal(seenAuth[1].auth, undefined);

	// Redirect to cloud metadata IP must be blocked
	await assert.rejects(
		() =>
			downloadBinarySafely({
				url: 'https://lxmone.xyz/v1/videos/vid_evil/content',
				allowedOrigin: 'https://lxmone.xyz',
				apiKey: 'sk-secret',
				httpRequest: async () => ({
					statusCode: 302,
					headers: { location: 'https://169.254.169.254/latest/meta-data/' },
					body: Buffer.alloc(0),
				}),
			}),
		/Blocked private or loopback/i,
	);
});

test('loadOptions returns verified live video, image, and speech models', async () => {
	const node = new Lxmone();
	const mockLoadCtx = {
		getCredentials: async () => {
			throw new Error('no creds');
		},
		helpers: {
			httpRequest: async () => ({ code: 0, data: { models: FALLBACK_ALL_MODELS } }),
		},
	};
	const videoOpts = await node.methods.loadOptions.getVideoModels.call(mockLoadCtx);
	const imageOpts = await node.methods.loadOptions.getImageModels.call(mockLoadCtx);
	const audioOpts = await node.methods.loadOptions.getAudioModels.call(mockLoadCtx);

	assert.ok(videoOpts.some((o) => o.value === 'seedance2.5-720s'));
	assert.ok(videoOpts.some((o) => o.value === 'minimax-h3-30s'));
	assert.ok(videoOpts.some((o) => o.value === 'wan3.0-fixed'));
	assert.ok(imageOpts.some((o) => o.value === 'seedream-5.5'));
	assert.ok(imageOpts.some((o) => o.value === 'gpt-image-2.6'));
	assert.ok(audioOpts.some((o) => o.value === 'gemini-3.8-flash-tts'));
	assert.ok(audioOpts.some((o) => o.value === 'seed-tts-3.0'));
	assert.ok(!audioOpts.some((o) => o.value === 'suno-v5.5')); // music stays in generateMusic
});

test('buildAudioRequestPayload and buildMultipartFormData produce valid specs', () => {
	const gem = buildAudioRequestPayload({ model: 'gemini-3.8-flash-tts', text: 'Hello', voiceId: 'Puck' });
	assert.equal(gem.mode, 'gemini_tts');
	assert.equal(gem.path, '/v1beta/models/gemini-3.8-flash-tts:generateContent');

	const seed = buildAudioRequestPayload({ model: 'seed-tts-3.0', text: 'Hello', voiceId: '2001' });
	assert.equal(seed.mode, 'async');
	assert.equal(seed.path, '/audio/generations');

	const mp = buildMultipartFormData(
		{ model: 'seedream-5.5', prompt: 'test' },
		[{ fieldName: 'image[]', fileName: 'a.png', contentType: 'image/png', data: Buffer.from('PNG') }],
	);
	assert.match(mp.contentType, /^multipart\/form-data; boundary=----n8nLxmoneBoundary/);
	assert.ok(mp.body.includes(Buffer.from('name="model"')));
	assert.ok(mp.body.includes(Buffer.from('name="image[]"; filename="a.png"')));

	const parsedPricing = parseCatalogPricing(FALLBACK_ALL_MODELS, { purpose: 'image' });
	assert.ok(parsedPricing.every((p) => p.currency === 'USD'));
});

test('additionalOptions collection works across video, image, audio, and catalog operations', async () => {
	// Video generate with canonical v0.1.4 additionalOptions
	const vidRun = createMockExecuteContext({
		params: {
			resource: 'video',
			operation: 'generate',
			model: 'seedance-2.6',
			prompt: '4K aerial dolly across snowy ridge',
			additionalOptions: {
				aspectRatio: '16:9',
				resolution: '4K',
				duration: 10,
				idempotencyKey: 'v014-test-key',
				waitForCompletion: false,
			},
		},
		httpHandler: async (opts) => {
			if (opts.url.includes('/api/v1/docs/model-catalog')) {
				return { code: 0, data: { models: FALLBACK_ALL_MODELS } };
			}
			assert.equal(opts.headers['Idempotency-Key'], 'v014-test-key');
			assert.equal(opts.body.seconds, 10);
			assert.equal(opts.body.resolution, '4K');
			assert.equal(opts.body.aspect_ratio, '16:9');
			return { statusCode: 200, body: { id: 'vid_v014', status: 'queued' } };
		},
	});
	const [vidOut] = await vidRun.node.execute.call(vidRun.ctx);
	assert.equal(vidOut[0].json.task_id, 'vid_v014');

	// Catalog getPricing with canonical v0.1.4 additionalOptions
	const catRun = createMockExecuteContext({
		credentials: null,
		params: {
			resource: 'catalog',
			operation: 'getPricing',
			additionalOptions: {
				purpose: 'video',
				family: 'minimax-h3',
				model: 'minimax-h3-30s',
			},
		},
		httpHandler: async () => ({ code: 0, data: { models: FALLBACK_ALL_MODELS } }),
	});
	const [catOut] = await catRun.node.execute.call(catRun.ctx);
	assert.equal(catOut[0].json.count, 1);
	assert.equal(catOut[0].json.models[0].model, 'minimax-h3-30s');
});
