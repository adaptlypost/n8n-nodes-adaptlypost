const assert = require('node:assert/strict');
const { describe, it } = require('node:test');

const { AdaptlyPost } = require('../dist/nodes/AdaptlyPost/AdaptlyPost.node.js');

const API_PREFIX = '/post/api/v1';

const ACCOUNTS = [{ id: 'x-1', platform: 'TWITTER', displayName: 'acme', status: 'active' }];

const QUEUES = [
	{ id: 'queue-weekdays', name: 'Weekdays', status: 'ACTIVE', slots: [{ weekday: 'MONDAY', minuteOfDay: 540 }] },
	{ id: 'queue-paused', name: 'Holiday', status: 'PAUSED', slots: [{ weekday: 'FRIDAY', minuteOfDay: 600 }] },
	{ id: 'queue-empty', name: 'New queue', status: 'ACTIVE', slots: [] },
];

function createContext({ operation = 'create', additionalFields = {}, ...rest } = {}) {
	const parameters = {
		resource: 'post',
		operation,
		accountIds: ['x-1'],
		contentType: 'TEXT',
		text: 'Queued',
		mediaUrls: '',
		additionalFields,
		recurrence: {},
		...rest,
	};
	const calls = [];
	return {
		calls,
		bodyOf: (request) => calls.find((call) => call.request === request)?.body,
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
				calls.push({ request, body: options.body, qs: options.qs });
				if (request === 'GET /social-accounts') return { accounts: ACCOUNTS };
				if (request === 'GET /posting-queues') return { postingQueues: QUEUES };
				return { postId: 'post-1', isScheduled: true };
			},
		},
	};
}

const execute = (context) => AdaptlyPost.prototype.execute.call(context);

describe('Posting queues', () => {
	it('lists the queues by name and says which ones cannot take a post yet', async () => {
		const context = createContext();

		const options = await new AdaptlyPost().methods.loadOptions.getPostingQueues.call(context);

		assert.deepEqual(options, [
			{ name: 'Weekdays', value: 'queue-weekdays', description: undefined },
			{
				name: 'Holiday',
				value: 'queue-paused',
				description: 'Paused: queued posts wait until it is resumed in AdaptlyPost',
			},
			{ name: 'New queue', value: 'queue-empty', description: 'No posting times yet: add them in AdaptlyPost' },
		]);
		assert.deepEqual(context.calls[0].qs, { upcomingSlotsLimit: 0 });
	});

	it('sends queueId and queuePosition on Create and Validate, defaulting the position to NEXT_FREE', async () => {
		for (const [operation, request, queuePosition] of [
			['create', 'POST /social-posts', 'FIRST'],
			['validate', 'POST /social-posts/validate', undefined],
		]) {
			const context = createContext({
				operation,
				additionalFields: { queueId: 'queue-weekdays', queuePosition },
			});

			await execute(context);

			const body = context.bodyOf(request);
			assert.equal(body.queueId, 'queue-weekdays');
			assert.equal(body.queuePosition, queuePosition ?? 'NEXT_FREE');
		}
	});

	it('leaves Scheduled At out when the queue schedules the post, and keeps it for a draft', async () => {
		for (const [saveAsDraft, scheduledAt] of [
			[false, undefined],
			[true, '2026-12-24T10:00:00Z'],
		]) {
			const context = createContext({
				additionalFields: {
					queueId: 'queue-weekdays',
					scheduledAt: '2026-12-24T10:00:00Z',
					saveAsDraft,
				},
			});

			await execute(context);

			assert.equal(context.bodyOf('POST /social-posts').scheduledAt, scheduledAt);
		}
	});

	it('sends no queue fields without a queue', async () => {
		const context = createContext({ additionalFields: { queuePosition: 'FIRST' } });

		await execute(context);

		const body = context.bodyOf('POST /social-posts');
		assert.equal('queueId' in body, false);
		assert.equal('queuePosition' in body, false);
	});

	it('schedules a draft into a queue on Publish Draft without sending Scheduled At', async () => {
		const context = createContext({
			operation: 'publishDraft',
			postId: 'post-9',
			scheduledAt: '2026-12-24T10:00:00Z',
			queueId: 'queue-weekdays',
			queuePosition: 'FIRST',
		});

		await execute(context);

		assert.deepEqual(context.bodyOf('POST /social-posts/post-9/publish'), {
			scheduledAt: undefined,
			timezone: 'UTC',
			queueId: 'queue-weekdays',
			queuePosition: 'FIRST',
		});
	});

	it('ignores the queue on Publish Draft when Publish Now is on', async () => {
		const context = createContext({
			operation: 'publishDraft',
			postId: 'post-9',
			publishNow: true,
			queueId: 'queue-weekdays',
		});

		await execute(context);

		assert.deepEqual(context.bodyOf('POST /social-posts/post-9/publish'), {
			scheduledAt: undefined,
			timezone: 'UTC',
			publishNow: true,
		});
	});
});
