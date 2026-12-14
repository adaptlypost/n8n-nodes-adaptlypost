const assert = require('node:assert/strict');
const { describe, it } = require('node:test');

const { AdaptlyPost } = require('../dist/nodes/AdaptlyPost/AdaptlyPost.node.js');

const API_PREFIX = '/post/api/v1';

const ACCOUNTS = [
	{ id: 'sc-brand', platform: 'SNAPCHAT', displayName: 'acme', status: 'active' },
	{ id: 'sc-founder', platform: 'SNAPCHAT', displayName: 'jane.acme', status: 'active' },
	{ id: 'x-1', platform: 'TWITTER', displayName: 'Brand on X', status: 'active' },
];

function createContext({
	operation = 'create',
	accountIds,
	contentType = 'VIDEO',
	additionalFields = {},
}) {
	const parameters = {
		resource: 'post',
		operation,
		accountIds,
		contentType,
		text: 'Behind the scenes of launch day',
		mediaUrls: '',
		additionalFields,
		recurrence: {},
	};
	const bodies = {};
	return {
		body: (request) => bodies[request],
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
				if (request === 'GET /social-accounts') return { accounts: ACCOUNTS };
				if (request === 'POST /social-posts' || request === 'POST /social-posts/validate') {
					bodies[request] = JSON.parse(JSON.stringify(options.body));
					return { postId: 'post-1', isScheduled: false };
				}
				throw new Error(`Unexpected request ${request}`);
			},
		},
	};
}

const execute = (context) => AdaptlyPost.prototype.execute.call(context);

describe('Post > Create on Snapchat', () => {
	it('sends a Snapchat Story with its duration for every Snapchat account on Create and Validate', async () => {
		for (const [operation, request] of [
			['create', 'POST /social-posts'],
			['validate', 'POST /social-posts/validate'],
		]) {
			const context = createContext({
				operation,
				contentType: 'IMAGE',
				accountIds: ['sc-brand', 'sc-founder', 'x-1'],
				additionalFields: { snapchatPostType: 'STORY', snapchatStoryDuration: 'ONE_WEEK' },
			});

			await execute(context);

			const body = context.body(request);
			assert.deepEqual(body.platforms, ['SNAPCHAT', 'TWITTER']);
			assert.deepEqual(body.snapchatConnectionIds, ['sc-brand', 'sc-founder']);
			assert.deepEqual(body.twitterConnectionIds, ['x-1']);
			assert.deepEqual(body.snapchatConfigs, [
				{ connectionId: 'sc-brand', postType: 'STORY', storyDuration: 'ONE_WEEK' },
				{ connectionId: 'sc-founder', postType: 'STORY', storyDuration: 'ONE_WEEK' },
			]);
		}
	});

	it('sends a Snapchat Spotlight without a story duration', async () => {
		const context = createContext({
			accountIds: ['sc-brand'],
			additionalFields: { snapchatPostType: 'SPOTLIGHT', snapchatStoryDuration: 'THREE_DAYS' },
		});

		await execute(context);

		const body = context.body('POST /social-posts');
		assert.deepEqual(body.snapchatConnectionIds, ['sc-brand']);
		assert.deepEqual(body.snapchatConfigs, [{ connectionId: 'sc-brand', postType: 'SPOTLIGHT' }]);
	});

	it('leaves snapchatConfigs out when no Snapchat field is set, so each account posts a one-day story', async () => {
		const context = createContext({ accountIds: ['sc-brand'] });

		await execute(context);

		const body = context.body('POST /social-posts');
		assert.deepEqual(body.snapchatConnectionIds, ['sc-brand']);
		assert.equal('snapchatConfigs' in body, false);
	});

	it('sends no Snapchat fields when no Snapchat account is picked', async () => {
		const context = createContext({
			accountIds: ['x-1'],
			additionalFields: { snapchatPostType: 'SPOTLIGHT' },
		});

		await execute(context);

		const body = context.body('POST /social-posts');
		assert.equal('snapchatConnectionIds' in body, false);
		assert.equal('snapchatConfigs' in body, false);
	});
});
