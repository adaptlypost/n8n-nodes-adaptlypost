const assert = require('node:assert/strict');
const { describe, it } = require('node:test');

const { AdaptlyPost } = require('../dist/nodes/AdaptlyPost/AdaptlyPost.node.js');

const API_PREFIX = '/post/api/v1';

function createContext(operation) {
	const parameters = {
		resource: 'account',
		operation,
		accountId: 'li 1',
		workspaceId: 'workspace-agency',
	};
	const calls = [];
	return {
		calls,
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
		continueOnFail: () => false,
		helpers: {
			httpRequestWithAuthentication: async (_credential, options) => {
				const url = new URL(options.url);
				calls.push({
					request: `${options.method} ${url.pathname.slice(API_PREFIX.length)}`,
					body: options.body,
					qs: options.qs,
				});
				return { id: 'li 1', platform: 'LINKEDIN', displayName: 'Acme Inc', workspaceId: 'workspace-agency' };
			},
		},
	};
}

const execute = (context) => AdaptlyPost.prototype.execute.call(context);

describe('Account > Move and Move Preview', () => {
	it('previews the move with the target workspace in the query', async () => {
		const context = createContext('movePreview');

		await execute(context);

		assert.deepEqual(context.calls, [
			{
				request: 'GET /social-accounts/li%201/move-preview',
				body: undefined,
				qs: { workspaceId: 'workspace-agency' },
			},
		]);
	});

	it('moves the account with the target workspace in the body', async () => {
		const context = createContext('move');

		await execute(context);

		assert.deepEqual(context.calls, [
			{
				request: 'POST /social-accounts/li%201/move',
				body: { workspaceId: 'workspace-agency' },
				qs: undefined,
			},
		]);
	});
});
