const assert = require('node:assert/strict');
const { describe, it } = require('node:test');

const { AdaptlyPost } = require('../dist/nodes/AdaptlyPost/AdaptlyPost.node.js');

const API_PREFIX = '/post/api/v1';

const ACCOUNTS = [
	{ id: 'th-1', platform: 'THREADS', displayName: 'Brand on Threads', status: 'active' },
	{ id: 'li-1', platform: 'LINKEDIN', displayName: 'Acme Inc', status: 'active' },
];

const SOURCE_TYPES = {
	'https://example.com/chart.png': 'image/png',
	'https://example.com/photo.webp': 'image/webp',
	'https://example.com/clip.mp4': 'video/mp4',
};

function createContext({ operation = 'create', firstComments }) {
	const parameters = {
		resource: 'post',
		operation,
		accountIds: ['th-1', 'li-1'],
		contentType: 'TEXT',
		text: 'Results are in',
		mediaUrls: '',
		additionalFields: { firstComments },
		recurrence: {},
	};
	const bodies = {};
	const uploads = [];
	return {
		body: (request) => bodies[request],
		uploads,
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
			httpRequest: async (options) => {
				if (options.method === 'PUT') return {};
				return {
					headers: { 'content-type': SOURCE_TYPES[options.url] },
					body: new ArrayBuffer(4),
				};
			},
			httpRequestWithAuthentication: async (_credential, options) => {
				const request = `${options.method} ${new URL(options.url).pathname.slice(API_PREFIX.length)}`;
				if (request === 'GET /social-accounts') return { accounts: ACCOUNTS };
				if (request === 'POST /upload-urls') {
					const [file] = options.body.files;
					uploads.push(file);
					return {
						urls: [
							{
								uploadUrl: `https://upload.example.com/${file.fileName}`,
								publicUrl: `https://cdn.adaptlypost.com/${file.fileName}`,
							},
						],
					};
				}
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

describe('Post > Create with First Comment images', () => {
	it('uploads each comment image, one URL per line, and sends them as mediaUrls of that comment', async () => {
		const context = createContext({
			operation: 'validate',
			firstComments: {
				comment: [
					{
						platform: 'THREADS',
						text: 'The chart',
						imageUrls: ' https://example.com/chart.png \n\nhttps://example.com/photo.webp\n',
					},
					{ platform: 'LINKEDIN', text: 'Full report in the comments', imageUrls: '' },
				],
			},
		});

		await execute(context);

		assert.deepEqual(context.body('POST /social-posts/validate').firstComments, [
			{
				platform: 'THREADS',
				text: 'The chart',
				mediaUrls: ['https://cdn.adaptlypost.com/chart.png', 'https://cdn.adaptlypost.com/photo.webp'],
			},
			{ platform: 'LINKEDIN', text: 'Full report in the comments' },
		]);
		assert.deepEqual(context.uploads, [
			{ fileName: 'chart.png', mimeType: 'image/png' },
			{ fileName: 'photo.webp', mimeType: 'image/webp' },
		]);
	});

	it('refuses a video on a first comment before creating the post', async () => {
		const context = createContext({
			firstComments: {
				comment: [{ platform: 'THREADS', text: 'Watch', imageUrls: 'https://example.com/clip.mp4' }],
			},
		});

		await assert.rejects(execute(context), /A first comment takes JPEG, PNG, GIF or WebP images/);
		assert.equal(context.body('POST /social-posts'), undefined);
	});
});
