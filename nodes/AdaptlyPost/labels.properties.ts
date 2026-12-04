import type { INodeProperties } from 'n8n-workflow';

const createLabel = { resource: ['label'], operation: ['create'] };

export const labelProperties: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['label'] } },
		options: [
			{
				name: 'Create',
				value: 'create',
				action: 'Create a label',
				description:
					'Create a label in the workspace. Pass its ID in Labels when you create a post. Needs posts.draft, so Contributor keys can create labels. Names are unique per workspace (409 if taken); up to 100 labels.',
			},
		],
		default: 'create',
	},
	{
		displayName: 'Name',
		name: 'labelName',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'Acme',
		displayOptions: { show: createLabel },
		description:
			'Label name, 1-40 characters, trimmed before it is saved. A name the workspace already has fails the item with a 409; pick that label from Labels instead.',
	},
	{
		displayName: 'Color',
		name: 'labelColor',
		type: 'color',
		required: true,
		default: '#3B82F6',
		displayOptions: { show: createLabel },
		description: 'Hex color in the form #RRGGBB, any case. AdaptlyPost stores it upper-case.',
	},
];
