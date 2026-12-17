import type {
	IDataObject,
	IExecuteFunctions,
	IHookFunctions,
	IHttpRequestMethods,
	IHttpRequestOptions,
	ILoadOptionsFunctions,
	IWebhookFunctions,
} from 'n8n-workflow';

export const API_BASE_URL = 'https://post.adaptlypost.com/post/api/v1';

export const CREDENTIAL_NAME = 'adaptlyPostApi';

export const TOKENS_URL = 'https://app.adaptlypost.com/api-tokens';

type ApiContext = IExecuteFunctions | IHookFunctions | ILoadOptionsFunctions | IWebhookFunctions;

export async function adaptlyPostApiRequest(
	this: ApiContext,
	method: IHttpRequestMethods,
	path: string,
	body?: IDataObject,
	qs?: IDataObject,
): Promise<IDataObject> {
	const options: IHttpRequestOptions = {
		method,
		url: `${API_BASE_URL}${path}`,
		qs,
		arrayFormat: 'repeat',
		body,
		json: true,
	};
	return (await this.helpers.httpRequestWithAuthentication.call(
		this,
		CREDENTIAL_NAME,
		options,
	)) as IDataObject;
}

export interface ApiErrorBody {
	statusCode: number;
	code: string;
	message: string;
	requiredPermission?: string;
	role?: string;
	keyRole?: string;
	issuerRole?: string;
	tokenType?: string;
	issues?: IDataObject[];
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
	typeof value === 'object' && value !== null && !Array.isArray(value);

const bodyCandidates = (error: unknown): unknown[] => {
	if (!isRecord(error)) return [];
	const response = error.response;
	const cause = error.cause;
	return [
		isRecord(response) ? response.data : undefined,
		isRecord(response) ? response.body : undefined,
		isRecord(cause) && isRecord(cause.response) ? cause.response.data : undefined,
		error.errorResponse,
	];
};

const optionalString = (value: unknown): string | undefined =>
	typeof value === 'string' && value ? value : undefined;

export function readApiErrorBody(error: unknown): ApiErrorBody | undefined {
	for (const candidate of bodyCandidates(error)) {
		if (!isRecord(candidate)) continue;
		const { statusCode, code, message } = candidate;
		if (typeof statusCode !== 'number' || typeof code !== 'string') continue;
		return {
			statusCode,
			code,
			message: Array.isArray(message) ? message.join('; ') : String(message ?? ''),
			requiredPermission: optionalString(candidate.requiredPermission),
			role: optionalString(candidate.role),
			keyRole: optionalString(candidate.keyRole),
			issuerRole: optionalString(candidate.issuerRole),
			tokenType: optionalString(candidate.tokenType),
			issues: Array.isArray(candidate.issues) ? (candidate.issues as IDataObject[]) : undefined,
		};
	}
	return undefined;
}

const roleLabel = (role: string): string => role.charAt(0).toUpperCase() + role.slice(1);

const narrowingIssuerRole = (body: ApiErrorBody): string | undefined =>
	body.keyRole && body.issuerRole && body.keyRole !== body.issuerRole && body.role === body.issuerRole
		? body.issuerRole
		: undefined;

function describeDeniedRole(body: ApiErrorBody): string | undefined {
	const issuerRole = narrowingIssuerRole(body);
	if (issuerRole && body.keyRole) {
		return `This key carries the ${roleLabel(body.keyRole)} role, but the member who created it is now a ${roleLabel(issuerRole)}, so the key holds only that member's permissions.`;
	}
	if (body.tokenType === 'api_token' && body.keyRole) {
		return `This key has the ${roleLabel(body.keyRole)} role.`;
	}
	return undefined;
}

export function describeApiError(body: ApiErrorBody): string {
	switch (body.code) {
		case 'permission_denied':
			return [
				body.requiredPermission ? `Required permission: ${body.requiredPermission}.` : undefined,
				describeDeniedRole(body),
				narrowingIssuerRole(body)
					? `Retrying will not help. Ask a workspace admin to restore that member's role, or to create a key with the Editor or Admin role (${TOKENS_URL}).`
					: `Retrying will not help. Use a key created with the Editor or Admin role (${TOKENS_URL}), or ask a workspace admin for one.`,
			]
				.filter(Boolean)
				.join(' ');
		case 'token_issuer_lost_access':
			return `The member who created this key no longer has access to the workspace, so the key is revoked. Ask a workspace admin for a new key (${TOKENS_URL}).`;
		case 'post_validation_failed':
			return [
				...(body.issues ?? []).map((issue) => {
					const where = [issue.platform, issue.connectionId].filter(Boolean).join(' ');
					return `${String(issue.severity)} ${String(issue.code)}${where ? ` (${where})` : ''}: ${String(issue.message)}`;
				}),
				'Nothing was created. Fix these and run the node again; Post > Validate shows the status of every account without creating anything.',
			].join('\n');
		case 'inbox_item_not_found':
			return 'No inbox item with this ID in the workspace. It may belong to another workspace or have been deleted.';
		case 'inbox_action_unsupported':
			return 'The platform does not allow this action on this item. The capabilities field of the item says which actions apply.';
		case 'inbox_reconnect_required':
			return 'The account needs to be reconnected in AdaptlyPost before it can do this. Retrying will not help.';
		case 'inbox_reply_invalid':
			return 'Fix the text and run the node again.';
		case 'inbox_messaging_window_closed':
			return 'Facebook and Instagram only allow a reply within 24 hours of the last message from the other person.';
		case 'inbox_rate_limited':
			return 'The platform is rate limiting the account. Try again in a while.';
		case 'inbox_platform_error':
			return 'The platform failed to answer. Try again later.';
		case 'linkedin_organization_query_invalid':
			return 'Use a LinkedIn company page URL such as https://www.linkedin.com/company/acme/, its vanity name (acme) or @acme.';
		case 'linkedin_organization_lookup_unavailable':
			return 'No LinkedIn account of the workspace could run the lookup. Connect or reconnect one in AdaptlyPost, ideally a company page the workspace administers.';
		case 'linkedin_follower_query_invalid':
			return 'Use part of a name (at least 3 characters, no digits, at most one space, and at least 6 characters with a dot or a space) or a profile URL such as https://www.linkedin.com/in/handle/.';
		case 'linkedin_follower_mentions_reconnect_required':
			return 'The page was connected before AdaptlyPost asked LinkedIn for follower access. Reconnect the page once in AdaptlyPost, then run the node again.';
		case 'linkedin_follower_search_forbidden':
			return 'LinkedIn refused the search, usually because the member who connected the page is no longer one of its admins. Reconnect the page in AdaptlyPost as an admin.';
		case 'linkedin_follower_search_unavailable':
			return 'LinkedIn failed to answer. Try again later.';
		case 'posting_queue_not_found':
			return 'No posting queue with this ID in the workspace. Pick one from the Posting Queue list.';
		case 'posting_queue_has_no_slots':
			return 'The posting queue has no posting times. Add them to the queue in the AdaptlyPost app.';
		case 'posting_queue_full':
			return 'The posting queue has no free time left. Free a time in the queue or use another queue.';
		case 'posting_queue_busy':
			return 'Another change to the posting queues was saving. Run the node again.';
		case 'manual_post_not_found':
			return 'The post has no platform entry with this ID. Check the Post ID and the Platform Entry ID from Get Results.';
		case 'manual_post_not_awaiting':
			return 'The entry is not waiting to be posted by hand, for example because it is already marked as posted. Nothing to do.';
		case 'manual_post_url_refused':
			return 'Post URL must be a public http or https link to the live post, or empty.';
		case 'published_post_not_found':
			return 'The post has no platform entry with this ID. Check the Post ID and the Platform Entry ID from Get Results.';
		case 'published_post_not_published':
			return 'The entry is not published by AdaptlyPost, so there is nothing live to edit.';
		case 'published_post_edit_unsupported':
			return "The platform's API cannot edit this published post. Retrying will not help.";
		case 'published_post_field_unsupported':
			return "Remove the fields that are not in the entry's editableFields and run the node again.";
		case 'published_post_edit_empty':
			return 'Add at least one field under Fields to Edit.';
		case 'published_post_account_disconnected':
		case 'published_post_edit_reconnect_required':
			return 'Reconnect the account in AdaptlyPost, then run the node again.';
		case 'published_post_gone':
			return 'The post no longer exists on the platform. Nothing to edit.';
		case 'published_post_edit_rate_limited':
			return "The platform's rate limit or quota is used up. Try again later.";
		case 'published_post_edit_refused':
			return 'The platform refused the new text. Fix it and run the node again.';
		case 'published_post_edit_unavailable':
			return 'The platform did not answer, and it may still have applied the edit. Read the post with Get before running the node again.';
		case 'workspace_connection_limit_reached':
			return 'The target workspace has used its connection limit. Free a connection there and run the node again.';
		case 'subscription_required':
			return 'The workspace plan does not allow this. Update the subscription in the AdaptlyPost app.';
		default:
			return '';
	}
}
