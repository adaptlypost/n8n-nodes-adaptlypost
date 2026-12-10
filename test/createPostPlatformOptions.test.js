const assert = require('node:assert/strict');
const { describe, it } = require('node:test');

const { AdaptlyPost } = require('../dist/nodes/AdaptlyPost/AdaptlyPost.node.js');

const API_PREFIX = '/post/api/v1';

const ACCOUNTS = [
	{ id: 'th-1', platform: 'THREADS', displayName: 'acme', status: 'active' },
	{ id: 'th-2', platform: 'THREADS', displayName: 'acme.shop', status: 'active' },
	{ id: 'pin-1', platform: 'PINTEREST', displayName: 'Acme', status: 'active' },
	{ id: 'x-2', platform: 'TWITTER', displayName: 'acmeshop', status: 'active' },
	{ id: 'tt-1', platform: 'TIKTOK', displayName: 'acme.tt', status: 'active' },
	{ id: 'yt-1', platform: 'YOUTUBE', displayName: 'Acme TV', status: 'active' },
	{ id: 'x-1', platform: 'TWITTER', displayName: 'acme', status: 'active' },
	{ id: 'li-1', platform: 'LINKEDIN', displayName: 'Acme Inc', status: 'active' },
	{ id: 'fb-1', platform: 'FACEBOOK', displayName: 'Acme', pageId: 'page-1', status: 'active' },
];

const COVER = 'data:image/png;base64,iVBORw0KGgo=';

function createContext({ accountIds, contentType = 'TEXT', additionalFields = {}, operation = 'create' }) {
	const parameters = {
		resource: 'post',
		operation,
		accountIds,
		contentType,
		text: 'Launch day',
		mediaUrls: '',
		additionalFields,
		recurrence: {},
		postId: 'post-1',
	};
	const calls = [];
	return {
		calls,
		postBody: () => calls.find((call) => call.request === 'POST /social-posts')?.body,
		getInputData: () => [{ json: {} }],
		getNode: () => ({
			id: 'node-1',
			name: 'AdaptlyPost',
			type: 'n8n-nodes-adaptlypost.adaptlyPost',
			typeVersion: 1,
			position: [0, 0],
			parameters: {},
		}),
		getNodeParameter: (name, _itemIndex, fallback) =>
			name in parameters ? parameters[name] : fallback,
		getExecutionCancelSignal: () => undefined,
		continueOnFail: () => false,
		helpers: {
			httpRequestWithAuthentication: async (_credential, options) => {
				const request = `${options.method} ${new URL(options.url).pathname.slice(API_PREFIX.length)}`;
				calls.push({ request, body: options.body === undefined ? undefined : JSON.parse(JSON.stringify(options.body)) });
				if (request === 'GET /social-accounts') return { accounts: ACCOUNTS };
				return { postId: 'post-1', isScheduled: false };
			},
		},
	};
}

const execute = (context) => AdaptlyPost.prototype.execute.call(context);

describe('Post > Create platform options', () => {
	it('sends a Threads first comment and platform texts', async () => {
		const context = createContext({
			accountIds: ['th-1', 'x-1'],
			additionalFields: {
				firstComments: { comment: [{ platform: 'THREADS', text: 'Link in the replies' }] },
				platformTexts: { text: [{ platform: 'TWITTER', text: 'Short version' }] },
			},
		});

		await execute(context);

		assert.deepEqual(context.postBody().firstComments, [{ platform: 'THREADS', text: 'Link in the replies' }]);
		assert.deepEqual(context.postBody().platformTexts, [{ platform: 'TWITTER', text: 'Short version' }]);
	});

	it('sends a first comment delay only when it is above 0', async () => {
		const context = createContext({
			accountIds: ['th-1', 'x-1'],
			additionalFields: {
				firstComments: {
					comment: [
						{ platform: 'THREADS', text: 'Later', delayMinutes: 90 },
						{ platform: 'TWITTER', text: 'Now', delayMinutes: 0 },
					],
				},
			},
		});

		await execute(context);

		assert.deepEqual(context.postBody().firstComments, [
			{ platform: 'THREADS', text: 'Later', delayMinutes: 90 },
			{ platform: 'TWITTER', text: 'Now' },
		]);
	});

	it('sends every TikTok option that was added, false included', async () => {
		const context = createContext({
			accountIds: ['tt-1'],
			contentType: 'VIDEO',
			additionalFields: {
				tiktokPrivacyLevel: 'SELF_ONLY',
				tiktokTitle: 'Behind the scenes',
				tiktokCaption: 'How we built it',
				tiktokAllowComments: false,
				tiktokAllowDuet: true,
				tiktokSendAsDraft: true,
				tiktokAiGenerated: true,
				tiktokBrandedContent: true,
				tiktokBrandedContentOwnBrand: true,
			},
		});

		await execute(context);

		assert.deepEqual(context.postBody().tiktokConfigs, [
			{
				connectionId: 'tt-1',
				privacyLevel: 'SELF_ONLY',
				title: 'Behind the scenes',
				caption: 'How we built it',
				allowComments: false,
				allowDuet: true,
				sendAsDraft: true,
				aiGenerated: true,
				brandedContent: true,
				brandedContentOwnBrand: true,
			},
		]);
	});

	it('sends the YouTube options, the X quote, the LinkedIn reshare and the Facebook video title', async () => {
		const context = createContext({
			accountIds: ['yt-1', 'x-1', 'li-1', 'fb-1'],
			contentType: 'VIDEO',
			additionalFields: {
				youtubeTags: 'launch\n\nproduct \n',
				youtubeLicense: 'creativeCommon',
				youtubeMadeForKids: false,
				youtubeScheduleOnYouTube: true,
				youtubeNotifySubscribers: false,
				youtubeAllowEmbedding: true,
				youtubeCategoryId: '28',
				youtubePlaylistId: 'PL123',
				twitterQuoteOf: 'https://x.com/acme/status/1',
				linkedinReshareOf: 'urn:li:share:7',
				facebookVideoTitle: 'Launch',
				thumbnailUrl: COVER,
				thumbnailTimestampMs: 1500,
			},
		});

		await execute(context);

		const body = context.postBody();
		assert.deepEqual(body.youtubeConfigs, [
			{
				connectionId: 'yt-1',
				tags: ['launch', 'product'],
				license: 'creativeCommon',
				notifySubscribers: false,
				allowEmbedding: true,
				madeForKids: false,
				scheduleOnYouTube: true,
				categoryId: '28',
				playlistId: 'PL123',
			},
		]);
		assert.deepEqual(body.twitterConfigs, [{ connectionId: 'x-1', quoteOf: 'https://x.com/acme/status/1' }]);
		assert.deepEqual(body.linkedinConfigs, [{ connectionId: 'li-1', reshareOf: 'urn:li:share:7' }]);
		assert.deepEqual(body.facebookConfigs, [{ pageId: 'fb-1', videoTitle: 'Launch' }]);
		assert.equal(body.thumbnailUrl, COVER);
		assert.equal(body.thumbnailTimestampMs, 1500);
	});

	it('labels the post as AI-generated on every selected X, Pinterest and Threads account', async () => {
		const context = createContext({
			accountIds: ['x-1', 'x-2', 'pin-1', 'th-1', 'th-2', 'li-1'],
			contentType: 'IMAGE',
			additionalFields: {
				twitterAiGenerated: true,
				twitterQuoteOf: 'https://x.com/acme/status/1',
				pinterestAiGenerated: true,
				threadsAiGenerated: true,
			},
		});

		await execute(context);

		const body = context.postBody();
		assert.deepEqual(body.twitterConfigs, [
			{ connectionId: 'x-1', quoteOf: 'https://x.com/acme/status/1', aiGenerated: true },
			{ connectionId: 'x-2', quoteOf: 'https://x.com/acme/status/1', aiGenerated: true },
		]);
		assert.deepEqual(body.pinterestConfigs, [{ connectionId: 'pin-1', aiGenerated: true }]);
		assert.deepEqual(body.threadsConfigs, [
			{ connectionId: 'th-1', aiGenerated: true },
			{ connectionId: 'th-2', aiGenerated: true },
		]);
		assert.equal(body.linkedinConfigs, undefined);
	});

	it('sends a Facebook and a LinkedIn link card URL, trimmed', async () => {
		const context = createContext({
			accountIds: ['fb-1', 'li-1', 'x-1'],
			additionalFields: {
				facebookLink: ' https://example.com/fb?utm_source=n8n ',
				linkedinLink: 'https://example.com/li',
			},
		});

		await execute(context);

		const body = context.postBody();
		assert.deepEqual(body.facebookConfigs, [{ pageId: 'fb-1', link: 'https://example.com/fb?utm_source=n8n' }]);
		assert.deepEqual(body.linkedinConfigs, [{ connectionId: 'li-1', link: 'https://example.com/li' }]);
	});

	it('sends no Facebook or LinkedIn config for a blank link', async () => {
		const context = createContext({
			accountIds: ['fb-1', 'li-1'],
			additionalFields: { facebookLink: '  ', linkedinLink: '' },
		});

		await execute(context);

		assert.equal(context.postBody().facebookConfigs, undefined);
		assert.equal(context.postBody().linkedinConfigs, undefined);
	});

	it('sends Threads Topic as topicTag on every selected Threads account', async () => {
		const context = createContext({
			accountIds: ['th-1', 'th-2', 'x-1'],
			additionalFields: { threadsTopicTag: '  Product launches  ' },
		});

		await execute(context);

		const body = context.postBody();
		assert.deepEqual(body.threadsConfigs, [
			{ connectionId: 'th-1', topicTag: 'Product launches' },
			{ connectionId: 'th-2', topicTag: 'Product launches' },
		]);
		assert.equal(body.twitterConfigs, undefined);
	});

	it('sends Threads Topic next to Threads AI Generated', async () => {
		const context = createContext({
			accountIds: ['th-1'],
			additionalFields: { threadsAiGenerated: true, threadsTopicTag: 'AI' },
		});

		await execute(context);

		assert.deepEqual(context.postBody().threadsConfigs, [
			{ connectionId: 'th-1', aiGenerated: true, topicTag: 'AI' },
		]);
	});

	it('discloses an AI-generated person on every selected Pinterest account', async () => {
		const context = createContext({
			accountIds: ['pin-1'],
			contentType: 'IMAGE',
			additionalFields: { pinterestAiGenerated: true, pinterestAiGeneratedPerson: true },
		});

		await execute(context);

		assert.deepEqual(context.postBody().pinterestConfigs, [
			{ connectionId: 'pin-1', aiGenerated: true, aiGeneratedPerson: true },
		]);
	});

	it('sends no X, Pinterest or Threads configs when AI-Generated is off', async () => {
		const context = createContext({
			accountIds: ['x-1', 'pin-1', 'th-1'],
			additionalFields: {
				twitterAiGenerated: false,
				pinterestAiGenerated: false,
				threadsAiGenerated: false,
				threadsTopicTag: '   ',
			},
		});

		await execute(context);

		const body = context.postBody();
		assert.equal(body.twitterConfigs, undefined);
		assert.equal(body.pinterestConfigs, undefined);
		assert.equal(body.threadsConfigs, undefined);
	});

	it('keeps the X quote without an AI label when only X Quote Of is set', async () => {
		const context = createContext({
			accountIds: ['x-1'],
			additionalFields: { twitterQuoteOf: 'https://x.com/acme/status/1' },
		});

		await execute(context);

		assert.deepEqual(context.postBody().twitterConfigs, [
			{ connectionId: 'x-1', quoteOf: 'https://x.com/acme/status/1' },
		]);
	});
});

describe('Post > Retry Failed Platforms', () => {
	it('sends the listed platforms as platformIds', async () => {
		const context = createContext({ operation: 'retry', accountIds: [] });
		context.getNodeParameter = (name, _itemIndex, fallback) =>
			({ resource: 'post', operation: 'retry', postId: 'post-1', retryPlatformIds: 'BLUESKY\n pp-2 \n' })[name] ??
			fallback;

		await execute(context);

		assert.deepEqual(context.calls, [
			{ request: 'POST /social-posts/post-1/retry', body: { platformIds: ['BLUESKY', 'pp-2'] } },
		]);
	});

	it('sends an empty body when no platform is listed', async () => {
		const context = createContext({ operation: 'retry', accountIds: [] });

		await execute(context);

		assert.deepEqual(context.calls, [{ request: 'POST /social-posts/post-1/retry', body: {} }]);
	});
});
