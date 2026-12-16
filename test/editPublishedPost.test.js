const assert = require('node:assert/strict');
const { describe, it } = require('node:test');

const { AdaptlyPost } = require('../dist/nodes/AdaptlyPost/AdaptlyPost.node.js');

const API_PREFIX = '/post/api/v1';

const EDITED_POST = {
	id: 'post-7',
	platforms: [{ id: 'platform-3', platform: 'YOUTUBE', editableFields: ['TEXT', 'TITLE', 'TAGS'] }],
};

function createContext(editFields) {
	const parameters = {
		resource: 'post',
		operation: 'editPublished',
		postId: 'post-7',
		platformId: 'platform-3',
		editFields,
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
				const request = `${options.method} ${new URL(options.url).pathname.slice(API_PREFIX.length)}`;
				calls.push({ request, body: JSON.parse(JSON.stringify(options.body)) });
				return EDITED_POST;
			},
		},
	};
}

const execute = (context) => AdaptlyPost.prototype.execute.call(context);

describe('Post > Edit Published Post', () => {
	it('sends the new text, title and tags to the platform entry and returns the post as is', async () => {
		const context = createContext({
			text: 'New description',
			title: 'New title',
			tags: 'launch, spring\n tutorial \n\n',
		});

		const [items] = await execute(context);

		assert.deepEqual(context.calls, [
			{
				request: 'PATCH /social-posts/post-7/platforms/platform-3',
				body: {
					text: 'New description',
					title: 'New title',
					tags: ['launch, spring', 'tutorial'],
				},
			},
		]);
		assert.deepEqual(items[0].json, EDITED_POST);
	});

	it('takes tags as a list from an expression', async () => {
		const context = createContext({ tags: ['launch', ' spring '] });

		await execute(context);

		assert.deepEqual(context.calls[0].body, { tags: ['launch', 'spring'] });
	});

	it('leaves out the fields that were not added or left empty', async () => {
		const context = createContext({ text: 'Only the text', title: '', tags: '' });

		await execute(context);

		assert.deepEqual(context.calls[0].body, { text: 'Only the text' });
	});
});
