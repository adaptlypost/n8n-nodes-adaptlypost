import type { ILoadOptionsFunctions, INodePropertyOptions } from 'n8n-workflow';

import { adaptlyPostApiRequest } from './transport';

export const PLATFORMS = [
	'FACEBOOK',
	'INSTAGRAM',
	'THREADS',
	'TIKTOK',
	'TWITTER',
	'BLUESKY',
	'LINKEDIN',
	'PINTEREST',
	'YOUTUBE',
	'MASTODON',
	'GOOGLE_BUSINESS',
	'TELEGRAM',
	'TUMBLR',
	'WORDPRESS',
	'REDDIT',
	'SNAPCHAT',
	'MANUAL',
] as const;

export type Platform = (typeof PLATFORMS)[number];

export const PLATFORM_LABELS: Record<Platform, string> = {
	FACEBOOK: 'Facebook',
	INSTAGRAM: 'Instagram',
	THREADS: 'Threads',
	TIKTOK: 'TikTok',
	TWITTER: 'X (Twitter)',
	BLUESKY: 'Bluesky',
	LINKEDIN: 'LinkedIn',
	PINTEREST: 'Pinterest',
	YOUTUBE: 'YouTube',
	MASTODON: 'Mastodon',
	GOOGLE_BUSINESS: 'Google Business Profile',
	TELEGRAM: 'Telegram',
	TUMBLR: 'Tumblr',
	WORDPRESS: 'WordPress',
	REDDIT: 'Reddit',
	SNAPCHAT: 'Snapchat',
	MANUAL: 'Manual Channel',
};

export interface SocialAccount {
	id: string;
	platform: Platform;
	displayName: string;
	username?: string;
	status: 'active' | 'unauthorized';
	unauthorizedReason?: string;
	pageId?: string;
	supportsInstagramAudio?: boolean;
	supportsLinkedInFollowerSearch?: boolean;
}

const CONNECTION_ID_FIELD: Record<Exclude<Platform, 'FACEBOOK'>, string> = {
	INSTAGRAM: 'instagramConnectionIds',
	THREADS: 'threadsConnectionIds',
	TIKTOK: 'tiktokConnectionIds',
	TWITTER: 'twitterConnectionIds',
	BLUESKY: 'blueskyConnectionIds',
	LINKEDIN: 'linkedinConnectionIds',
	PINTEREST: 'pinterestConnectionIds',
	YOUTUBE: 'youtubeConnectionIds',
	MASTODON: 'mastodonConnectionIds',
	GOOGLE_BUSINESS: 'googleBusinessConnectionIds',
	TELEGRAM: 'telegramConnectionIds',
	TUMBLR: 'tumblrConnectionIds',
	WORDPRESS: 'wordpressConnectionIds',
	REDDIT: 'redditConnectionIds',
	SNAPCHAT: 'snapchatConnectionIds',
	MANUAL: 'manualChannelIds',
};

export const connectionField = (platform: Platform): string =>
	platform === 'FACEBOOK' ? 'pageIds' : CONNECTION_ID_FIELD[platform];

export interface PostTargets {
	platforms: Platform[];
	[connectionField: string]: string[];
}

export function groupAccountsByPlatform(
	selectedIds: string[],
	accounts: SocialAccount[],
): PostTargets {
	const byId = new Map(accounts.map((account) => [account.id, account]));
	const targets: PostTargets = { platforms: [] };

	for (const id of selectedIds) {
		const account = byId.get(id);
		if (!account) {
			throw new Error(`Account ${id} is not connected to this AdaptlyPost workspace`);
		}
		if (account.status === 'unauthorized') {
			throw new Error(
				`${account.displayName} (${PLATFORM_LABELS[account.platform]}) is disconnected. Reconnect it in AdaptlyPost or remove it from Accounts.`,
			);
		}
		if (!targets.platforms.includes(account.platform)) {
			targets.platforms.push(account.platform);
		}
		const field = connectionField(account.platform);
		targets[field] = [...(targets[field] ?? []), account.id];
	}

	return targets;
}

const disconnectedLast = (account: SocialAccount) => Number(account.status === 'unauthorized');

export async function getAccounts(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
	const { accounts } = await adaptlyPostApiRequest.call(this, 'GET', '/social-accounts');
	return [...(accounts as SocialAccount[])]
		.sort((a, b) => disconnectedLast(a) - disconnectedLast(b))
		.map((account) => {
			const label = `${account.displayName} (${PLATFORM_LABELS[account.platform]})`;
			return account.status === 'unauthorized'
				? {
						name: `${label} - Disconnected`,
						value: account.id,
						description: 'Reconnect this account in AdaptlyPost before posting to it',
					}
				: { name: label, value: account.id };
		});
}

export async function getInstagramAccounts(
	this: ILoadOptionsFunctions,
): Promise<INodePropertyOptions[]> {
	const { accounts } = await adaptlyPostApiRequest.call(this, 'GET', '/social-accounts');
	const audioFirst = (account: SocialAccount) => Number(!account.supportsInstagramAudio);
	return (accounts as SocialAccount[])
		.filter((account) => account.platform === 'INSTAGRAM')
		.sort((a, b) => audioFirst(a) - audioFirst(b) || disconnectedLast(a) - disconnectedLast(b))
		.map((account) => ({
			name: account.displayName,
			value: account.id,
			description: account.supportsInstagramAudio
				? undefined
				: 'Audio search needs an Instagram account connected through Facebook',
		}));
}

export async function getPublishManuallyAccounts(
	this: ILoadOptionsFunctions,
): Promise<INodePropertyOptions[]> {
	const selected = this.getCurrentNodeParameter('accountIds');
	const selectedIds = Array.isArray(selected) ? selected : [];
	const { accounts } = await adaptlyPostApiRequest.call(this, 'GET', '/social-accounts');
	const postable = (accounts as SocialAccount[]).filter((account) => account.platform !== 'MANUAL');
	const chosen = postable.filter((account) => selectedIds.includes(account.id));
	return (chosen.length ? chosen : postable).map((account) => ({
		name: `${account.displayName} (${PLATFORM_LABELS[account.platform]})`,
		value: account.id,
	}));
}

export interface PinterestBoard {
	id: string;
	name: string;
}

export async function getPinterestAccounts(
	this: ILoadOptionsFunctions,
): Promise<INodePropertyOptions[]> {
	const { accounts } = await adaptlyPostApiRequest.call(this, 'GET', '/social-accounts');
	return (accounts as SocialAccount[])
		.filter((account) => account.platform === 'PINTEREST')
		.sort((a, b) => disconnectedLast(a) - disconnectedLast(b))
		.map((account) =>
			account.status === 'unauthorized'
				? {
						name: `${account.displayName} - Disconnected`,
						value: account.id,
						description: 'Reconnect this account in AdaptlyPost before listing its boards',
					}
				: { name: account.displayName, value: account.id },
		);
}

export async function getPinterestBoards(
	this: ILoadOptionsFunctions,
): Promise<INodePropertyOptions[]> {
	const selected = this.getCurrentNodeParameter('accountIds');
	const selectedIds = Array.isArray(selected) ? selected : [];
	const { accounts } = await adaptlyPostApiRequest.call(this, 'GET', '/social-accounts');
	const pinterestAccounts = (accounts as SocialAccount[]).filter(
		(account) => account.platform === 'PINTEREST' && account.status === 'active',
	);
	const chosen = pinterestAccounts.filter((account) => selectedIds.includes(account.id));
	const targets = chosen.length ? chosen : pinterestAccounts;

	const options: INodePropertyOptions[] = [];
	for (const account of targets) {
		const { boards } = await adaptlyPostApiRequest.call(
			this,
			'GET',
			`/social-accounts/${encodeURIComponent(account.id)}/pinterest-boards`,
		);
		for (const board of boards as PinterestBoard[]) {
			options.push({
				name: targets.length > 1 ? `${board.name} (${account.displayName})` : board.name,
				value: board.id,
			});
		}
	}
	return options;
}

export interface YouTubePlaylist {
	id: string;
	title: string;
	privacyStatus?: 'public' | 'unlisted' | 'private';
	itemCount?: number;
}

const PLAYLIST_PRIVACY_LABELS: Record<NonNullable<YouTubePlaylist['privacyStatus']>, string> = {
	public: 'Public',
	unlisted: 'Unlisted',
	private: 'Private',
};

function describePlaylist(playlist: YouTubePlaylist): string | undefined {
	const parts = [
		playlist.privacyStatus && `${PLAYLIST_PRIVACY_LABELS[playlist.privacyStatus]} playlist`,
		playlist.itemCount !== undefined &&
			`${playlist.itemCount} ${playlist.itemCount === 1 ? 'video' : 'videos'}`,
	].filter(Boolean);
	return parts.length ? parts.join(', ') : undefined;
}

export async function getYouTubePlaylists(
	this: ILoadOptionsFunctions,
): Promise<INodePropertyOptions[]> {
	const selected = this.getCurrentNodeParameter('accountIds');
	const selectedIds = Array.isArray(selected) ? selected : [];
	const { accounts } = await adaptlyPostApiRequest.call(this, 'GET', '/social-accounts');
	const channels = (accounts as SocialAccount[]).filter(
		(account) => account.platform === 'YOUTUBE' && account.status === 'active',
	);
	const chosen = channels.filter((account) => selectedIds.includes(account.id));
	const targets = chosen.length ? chosen : channels;

	const options: INodePropertyOptions[] = [];
	for (const channel of targets) {
		const { playlists } = await adaptlyPostApiRequest.call(
			this,
			'GET',
			`/social-accounts/${encodeURIComponent(channel.id)}/youtube-playlists`,
		);
		for (const playlist of playlists as YouTubePlaylist[]) {
			options.push({
				name:
					targets.length > 1 ? `${playlist.title} (${channel.displayName})` : playlist.title,
				value: playlist.id,
				description: describePlaylist(playlist),
			});
		}
	}
	return options;
}

export interface WordPressCategory {
	id: number;
	name: string;
	parentId: number | null;
}

export const wordpressCategoryChoice = (siteId: string, categoryId: number): string =>
	`${siteId}:${categoryId}`;

export async function getLinkedInAccounts(
	this: ILoadOptionsFunctions,
): Promise<INodePropertyOptions[]> {
	const { accounts } = await adaptlyPostApiRequest.call(this, 'GET', '/social-accounts');
	return (accounts as SocialAccount[])
		.filter(
			(account) =>
				account.platform === 'LINKEDIN' && account.supportsLinkedInFollowerSearch === true,
		)
		.sort((a, b) => disconnectedLast(a) - disconnectedLast(b))
		.map((account) =>
			account.status === 'unauthorized'
				? {
						name: `${account.displayName} - Disconnected`,
						value: account.id,
						description: 'Reconnect this page in AdaptlyPost before searching its followers',
					}
				: { name: account.displayName, value: account.id },
		);
}

export async function getWordPressAccounts(
	this: ILoadOptionsFunctions,
): Promise<INodePropertyOptions[]> {
	const { accounts } = await adaptlyPostApiRequest.call(this, 'GET', '/social-accounts');
	return (accounts as SocialAccount[])
		.filter((account) => account.platform === 'WORDPRESS')
		.sort((a, b) => disconnectedLast(a) - disconnectedLast(b))
		.map((account) =>
			account.status === 'unauthorized'
				? {
						name: `${account.displayName} - Disconnected`,
						value: account.id,
						description: 'Reconnect this site in AdaptlyPost before listing its categories',
					}
				: { name: account.displayName, value: account.id },
		);
}

export async function getWordPressCategories(
	this: ILoadOptionsFunctions,
): Promise<INodePropertyOptions[]> {
	const selected = this.getCurrentNodeParameter('accountIds');
	const selectedIds = Array.isArray(selected) ? selected : [];
	const { accounts } = await adaptlyPostApiRequest.call(this, 'GET', '/social-accounts');
	const sites = (accounts as SocialAccount[]).filter(
		(account) => account.platform === 'WORDPRESS' && account.status === 'active',
	);
	const chosen = sites.filter((account) => selectedIds.includes(account.id));
	const targets = chosen.length ? chosen : sites;

	const options: INodePropertyOptions[] = [];
	for (const site of targets) {
		const { categories } = await adaptlyPostApiRequest.call(
			this,
			'GET',
			`/social-accounts/${encodeURIComponent(site.id)}/wordpress-categories`,
		);
		for (const category of categories as WordPressCategory[]) {
			options.push({
				name: targets.length > 1 ? `${category.name} (${site.displayName})` : category.name,
				value: wordpressCategoryChoice(site.id, category.id),
			});
		}
	}
	return options;
}

export interface RedditSubreddit {
	name: string;
	isFlairRequired: boolean | null;
	flairs: { id: string; text: string }[];
}

export const subredditName = (value: unknown): string =>
	String(value ?? '')
		.trim()
		.replace(/^\/?r\//i, '');

async function listRedditSubreddits(this: ILoadOptionsFunctions): Promise<RedditSubreddit[]> {
	const selected = this.getCurrentNodeParameter('accountIds');
	const selectedIds = Array.isArray(selected) ? selected : [];
	const { accounts } = await adaptlyPostApiRequest.call(this, 'GET', '/social-accounts');
	const redditAccounts = (accounts as SocialAccount[]).filter(
		(account) => account.platform === 'REDDIT' && account.status === 'active',
	);
	const chosen = redditAccounts.filter((account) => selectedIds.includes(account.id));

	const byName = new Map<string, RedditSubreddit>();
	for (const account of chosen.length ? chosen : redditAccounts) {
		const { subreddits } = await adaptlyPostApiRequest.call(
			this,
			'GET',
			`/social-accounts/${encodeURIComponent(account.id)}/reddit-subreddits`,
		);
		for (const subreddit of subreddits as RedditSubreddit[]) {
			const key = subreddit.name.toLowerCase();
			if (!byName.has(key)) byName.set(key, subreddit);
		}
	}
	return [...byName.values()];
}

export async function getRedditSubreddits(
	this: ILoadOptionsFunctions,
): Promise<INodePropertyOptions[]> {
	return (await listRedditSubreddits.call(this)).map((subreddit) => ({
		name: `r/${subreddit.name}`,
		value: subreddit.name,
		description: subreddit.isFlairRequired ? 'Needs a flair' : undefined,
	}));
}

export async function getRedditFlairs(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
	const fields = this.getCurrentNodeParameter('additionalFields') as
		| { redditSubreddit?: unknown }
		| undefined;
	const wanted = subredditName(fields?.redditSubreddit).toLowerCase();
	if (!wanted) return [];
	const subreddit = (await listRedditSubreddits.call(this)).find(
		(entry) => entry.name.toLowerCase() === wanted,
	);
	return (subreddit?.flairs ?? []).map((flair) => ({ name: flair.text || flair.id, value: flair.id }));
}
