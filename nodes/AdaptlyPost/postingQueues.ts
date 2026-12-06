import type { ILoadOptionsFunctions, INodePropertyOptions } from 'n8n-workflow';

import { adaptlyPostApiRequest } from './transport';

export interface PostingQueue {
	id: string;
	name: string;
	status: 'ACTIVE' | 'PAUSED';
	slots: unknown[];
}

const describeQueue = (queue: PostingQueue): string | undefined => {
	if (queue.status === 'PAUSED') return 'Paused: queued posts wait until it is resumed in AdaptlyPost';
	if (queue.slots.length === 0) return 'No posting times yet: add them in AdaptlyPost';
	return undefined;
};

export async function getPostingQueues(
	this: ILoadOptionsFunctions,
): Promise<INodePropertyOptions[]> {
	const { postingQueues } = await adaptlyPostApiRequest.call(
		this,
		'GET',
		'/posting-queues',
		undefined,
		{ upcomingSlotsLimit: 0 },
	);
	return (postingQueues as PostingQueue[]).map((queue) => ({
		name: queue.name,
		value: queue.id,
		description: describeQueue(queue),
	}));
}
