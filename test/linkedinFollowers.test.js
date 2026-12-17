const assert = require('node:assert/strict');
const { describe, it } = require('node:test');

const { AdaptlyPost } = require('../dist/nodes/AdaptlyPost/AdaptlyPost.node.js');
const { describeApiError } = require('../dist/nodes/AdaptlyPost/transport.js');

const API_PREFIX = '/post/api/v1';

const FOLLOWER = {
	id: 'aBc_12-xY',
	urn: 'urn:li:person:aBc_12-xY',
	firstName: 'Bry',
	lastName: 'Bernabe',
	headline: 'Growth at Example',
	mention: '@[Bry Bernabe](urn:li:person:aBc_12-xY)',
};

class ApiError extends Error {
	constructor(statusCode, body) {
		super(`Request failed with status code ${statusCode}`);
		this.response = { status: statusCode, data: body };
	}
}

function createContext(followerQuery, respond, { continueOnFail = false } = {}) {
	const parameters = {
		resource: 'account',
		operation: 'searchLinkedInFollowers',
		linkedinAccountId: 'li page/1',
		followerQuery,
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
		getExecutionCancelSignal: () => undefined,
		continueOnFail: () => continueOnFail,
		helpers: {
			httpRequestWithAuthentication: async (_credential, options) => {
				const call = {
					request: `${options.method} ${new URL(options.url).pathname.slice(API_PREFIX.length)}`,
					qs: options.qs,
				};
				calls.push(call);
				return respond(call);
			},
		},
	};
}

const execute = (context) => AdaptlyPost.prototype.execute.call(context);

describe('Account > Search LinkedIn Followers', () => {
	it('sends the query to the page and returns one item per follower', async () => {
		const profileOnly = {
			id: 'zZ9',
			urn: 'urn:li:person:zZ9',
			firstName: null,
			lastName: null,
			headline: null,
			mention: null,
		};
		const context = createContext('Bry', () => ({ followers: [FOLLOWER, profileOnly] }));

		const [items] = await execute(context);

		assert.deepEqual(context.calls, [
			{
				request: 'GET /social-accounts/li%20page%2F1/linkedin-followers',
				qs: { query: 'Bry' },
			},
		]);
		assert.deepEqual(
			items.map((item) => item.json),
			[FOLLOWER, profileOnly],
		);
	});

	it('outputs no item when nobody matches', async () => {
		const context = createContext('Zyx', () => ({ followers: [] }));

		const [items] = await execute(context);

		assert.deepEqual(items, []);
	});

	it('returns the code when the search is refused and On Error is Continue', async () => {
		const refusal = {
			statusCode: 403,
			error: 'Forbidden',
			code: 'linkedin_follower_mentions_reconnect_required',
			message: 'Reconnect the LinkedIn page to search its followers',
		};
		const context = createContext(
			'Bry',
			() => {
				throw new ApiError(403, refusal);
			},
			{ continueOnFail: true },
		);

		const [[item]] = await execute(context);

		assert.equal(item.json.error, refusal.message);
		assert.equal(item.json.code, 'linkedin_follower_mentions_reconnect_required');
		assert.match(describeApiError(refusal), /Reconnect the page once/);
	});

	it('explains a query LinkedIn would refuse', () => {
		assert.match(
			describeApiError({
				statusCode: 400,
				code: 'linkedin_follower_query_invalid',
				message: 'The query is not a name or a profile URL',
			}),
			/linkedin\.com\/in\//,
		);
	});
});
