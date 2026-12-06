const assert = require('node:assert/strict');
const { describe, it } = require('node:test');

const { AdaptlyPost } = require('../dist/nodes/AdaptlyPost/AdaptlyPost.node.js');

const API_PREFIX = '/post/api/v1';

const ACCOUNTS = [
	{ id: 'x-1', platform: 'TWITTER', displayName: 'acme', status: 'active' },
	{ id: 'li-1', platform: 'LINKEDIN', displayName: 'Acme Inc', status: 'active' },
	{
		id: 'manual-substack',
		platform: 'MANUAL',
		displayName: 'Substack',
		status: 'active',
		postingUrl: 'https://acme.substack.com/publish',
	},
];

function createContext({ operation = 'create', accountIds = ['x-1'], additionalFields = {}, ...rest } = {}) {
	const parameters = {
		resource: 'post',
		operation,
		accountIds,
		contentType: 'TEXT',
		text: 'Weekly notes',
		mediaUrls: '',
		additionalFields,
		recurrence: {},
		...rest,
	};
	const calls = [];
	return {
		calls,
		bodyOf: (request) => calls.find((call) => call.request === request)?.body,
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
				calls.push({ request, body: options.body });
				if (request === 'GET /social-accounts') return { accounts: ACCOUNTS };
				return { postId: 'post-1', isScheduled: true };
			},
		},
	};
}

const execute = (context) => AdaptlyPost.prototype.execute.call(context);

describe('Manual channels and Publish Manually accounts', () => {
	it('sends a manual channel picked in Accounts as manualChannelIds with the MANUAL platform', async () => {
		const context = createContext({ accountIds: ['x-1', 'manual-substack'] });

		await execute(context);

		const body = context.bodyOf('POST /social-posts');
		assert.deepEqual(body.platforms, ['TWITTER', 'MANUAL']);
		assert.deepEqual(body.manualChannelIds, ['manual-substack']);
		assert.deepEqual(body.twitterConnectionIds, ['x-1']);
	});

	it('sends Publish Manually accounts as publishManuallyAccountIds, from a list or one per line', async () => {
		for (const publishManuallyAccountIds of [['li-1'], 'li-1\n']) {
			const context = createContext({
				operation: 'validate',
				accountIds: ['x-1', 'li-1'],
				additionalFields: { publishManuallyAccountIds },
			});

			await execute(context);

			assert.deepEqual(
				context.bodyOf('POST /social-posts/validate').publishManuallyAccountIds,
				['li-1'],
			);
		}
	});

	it('leaves publishManuallyAccountIds out when none is picked', async () => {
		const context = createContext();

		await execute(context);

		assert.equal('publishManuallyAccountIds' in context.bodyOf('POST /social-posts'), false);
	});

	it('offers the selected accounts other than manual channels for Publish Manually', async () => {
		const context = createContext({ accountIds: ['li-1', 'manual-substack'] });

		const options = await new AdaptlyPost().methods.loadOptions.getPublishManuallyAccounts.call(
			context,
		);

		assert.deepEqual(options, [{ name: 'Acme Inc (LinkedIn)', value: 'li-1' }]);
	});
});

describe('Post > Mark as Posted', () => {
	it('marks the platform entry as posted with the live post URL', async () => {
		const context = createContext({
			operation: 'markPosted',
			postId: 'post-7',
			platformId: 'platform-3',
			postUrl: ' https://acme.substack.com/p/weekly-notes ',
		});

		await execute(context);

		assert.deepEqual(context.calls, [
			{
				request: 'POST /social-posts/post-7/platforms/platform-3/mark-posted',
				body: { postUrl: 'https://acme.substack.com/p/weekly-notes' },
			},
		]);
	});

	it('sends an empty body without a post URL', async () => {
		const context = createContext({
			operation: 'markPosted',
			postId: 'post-7',
			platformId: 'platform-3',
			postUrl: '',
		});

		await execute(context);

		assert.deepEqual(context.calls[0].body, {});
	});
});
