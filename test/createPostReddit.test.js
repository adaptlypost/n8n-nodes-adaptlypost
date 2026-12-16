const assert = require('node:assert/strict');
const { describe, it } = require('node:test');

const { AdaptlyPost } = require('../dist/nodes/AdaptlyPost/AdaptlyPost.node.js');

const API_PREFIX = '/post/api/v1';

const ACCOUNTS = [
	{ id: 'rd-brand', platform: 'REDDIT', displayName: 'u/brand', status: 'active' },
	{ id: 'rd-founder', platform: 'REDDIT', displayName: 'u/founder', status: 'active' },
	{ id: 'rd-old', platform: 'REDDIT', displayName: 'u/old', status: 'unauthorized' },
	{ id: 'x-1', platform: 'TWITTER', displayName: 'Brand on X', status: 'active' },
];

const SUBREDDITS = {
	'rd-brand': [
		{
			name: 'SaaS',
			isFlairRequired: true,
			flairs: [
				{ id: 'flair-launch', text: 'Launch' },
				{ id: 'flair-question', text: '' },
			],
		},
		{ name: 'startups', isFlairRequired: false, flairs: [] },
	],
	'rd-founder': [
		{ name: 'saas', isFlairRequired: true, flairs: [{ id: 'flair-other', text: 'Other' }] },
		{ name: 'Entrepreneur', isFlairRequired: null, flairs: [] },
	],
	'rd-old': [{ name: 'Gone', isFlairRequired: false, flairs: [] }],
};

function createContext({ operation = 'create', accountIds, additionalFields = {} }) {
	const parameters = {
		resource: 'post',
		operation,
		accountIds,
		contentType: 'TEXT',
		text: 'We shipped a thing',
		mediaUrls: '',
		additionalFields,
		recurrence: {},
	};
	const requests = [];
	const bodies = {};
	return {
		requests,
		body: (request) => bodies[request],
		getCurrentNodeParameter: (name) => parameters[name],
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
				requests.push(request);
				if (request === 'GET /social-accounts') return { accounts: ACCOUNTS };
				const subreddits = /^GET \/social-accounts\/([^/]+)\/reddit-subreddits$/.exec(request);
				if (subreddits) return { subreddits: SUBREDDITS[decodeURIComponent(subreddits[1])] };
				if (request === 'POST /social-posts' || request === 'POST /social-posts/validate') {
					bodies[request] = JSON.parse(JSON.stringify(options.body));
					return { postId: 'post-1', isScheduled: false };
				}
				throw new Error(`Unexpected request ${request}`);
			},
		},
	};
}

const loadOptions = (method, context) => new AdaptlyPost().methods.loadOptions[method].call(context);
const execute = (context) => AdaptlyPost.prototype.execute.call(context);

describe('Reddit subreddits and flairs', () => {
	it('lists the subreddits of the selected Reddit accounts once each, marking the ones that need a flair', async () => {
		const context = createContext({ accountIds: ['rd-brand', 'rd-founder', 'x-1'] });

		assert.deepEqual(await loadOptions('getRedditSubreddits', context), [
			{ name: 'r/SaaS', value: 'SaaS', description: 'Needs a flair' },
			{ name: 'r/startups', value: 'startups', description: undefined },
			{ name: 'r/Entrepreneur', value: 'Entrepreneur', description: undefined },
		]);
	});

	it('lists every connected Reddit account when none is selected, skipping disconnected ones', async () => {
		const context = createContext({ accountIds: ['x-1'] });

		await loadOptions('getRedditSubreddits', context);

		assert.ok(context.requests.includes('GET /social-accounts/rd-brand/reddit-subreddits'));
		assert.ok(!context.requests.includes('GET /social-accounts/rd-old/reddit-subreddits'));
	});

	it('lists the flairs of the chosen subreddit, by name with or without r/', async () => {
		const context = createContext({
			accountIds: ['rd-brand'],
			additionalFields: { redditSubreddit: 'r/saas' },
		});

		assert.deepEqual(await loadOptions('getRedditFlairs', context), [
			{ name: 'Launch', value: 'flair-launch' },
			{ name: 'flair-question', value: 'flair-question' },
		]);
	});

	it('lists no flairs before a subreddit is chosen', async () => {
		const context = createContext({ accountIds: ['rd-brand'] });

		assert.deepEqual(await loadOptions('getRedditFlairs', context), []);
		assert.equal(context.requests.length, 0);
	});
});

describe('Post > Create on Reddit', () => {
	it('sends redditConnectionIds and one redditConfigs entry per Reddit account on Create and Validate', async () => {
		for (const [operation, request] of [
			['create', 'POST /social-posts'],
			['validate', 'POST /social-posts/validate'],
		]) {
			const context = createContext({
				operation,
				accountIds: ['rd-brand', 'rd-founder', 'x-1'],
				additionalFields: {
					redditSubreddit: ' r/SaaS ',
					redditTitle: 'We shipped a thing',
					redditFlairId: 'flair-launch',
					redditLink: 'https://example.com/launch',
					redditNsfw: true,
				},
			});

			await execute(context);

			const body = context.body(request);
			assert.deepEqual(body.platforms, ['REDDIT', 'TWITTER']);
			assert.deepEqual(body.redditConnectionIds, ['rd-brand', 'rd-founder']);
			assert.deepEqual(
				body.redditConfigs,
				['rd-brand', 'rd-founder'].map((connectionId) => ({
					connectionId,
					subreddit: 'SaaS',
					title: 'We shipped a thing',
					flairId: 'flair-launch',
					link: 'https://example.com/launch',
					nsfw: true,
				})),
			);
		}
	});

	it('posts to the own profile with a title, leaving out a subreddit and flair set before', async () => {
		const context = createContext({
			accountIds: ['rd-brand'],
			additionalFields: {
				redditTarget: 'PROFILE',
				redditSubreddit: 'SaaS',
				redditFlairId: 'flair-launch',
				redditTitle: 'We shipped a thing',
			},
		});

		await execute(context);

		assert.deepEqual(context.body('POST /social-posts').redditConfigs, [
			{ connectionId: 'rd-brand', target: 'PROFILE', title: 'We shipped a thing' },
		]);
	});

	it('leaves redditConfigs out when no Reddit field is set', async () => {
		const context = createContext({ accountIds: ['rd-brand'] });

		await execute(context);

		assert.equal('redditConfigs' in context.body('POST /social-posts'), false);
	});
});
