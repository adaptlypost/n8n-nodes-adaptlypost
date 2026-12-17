# n8n-nodes-adaptlypost

n8n community node for [AdaptlyPost](https://adaptlypost.com). Publish and schedule posts to Instagram, TikTok, YouTube, X, Facebook, LinkedIn, Pinterest, Threads, Bluesky, Mastodon, Google Business Profile, Telegram, Tumblr, WordPress, Reddit and Snapchat from a workflow, plan posts for channels you post to by hand, read and answer comments, mentions, direct messages and Google reviews, and start workflows when a post publishes or fails or when something new reaches the inbox.

[n8n](https://n8n.io/) is a [fair-code licensed](https://docs.n8n.io/sustainable-use-license/) workflow automation platform.

## Installation

Follow the [installation guide](https://docs.n8n.io/integrations/community-nodes/installation/) in the n8n community nodes documentation. The package name is `n8n-nodes-adaptlypost`.

## Nodes

### AdaptlyPost

| Resource | Operations |
| --- | --- |
| Post | Create, Validate, Get, Get Many, Get Results, Edit Published Post, Mark as Posted, Publish Draft, Retry Failed Platforms, Unschedule, Delete |
| Account | Check, Get Many, Get Pinterest Boards, Get WordPress Categories, Look Up LinkedIn Company Page, Move, Move Preview, Remove, Search Instagram Audio, Search LinkedIn Followers |
| Analytics | Get Overview, Get Timeseries, Get Platform Breakdown, Get Post Analytics |
| Inbox | Get Summary, Refresh, Get Many Comments, Get Comment, Reply to Comment, Hide Comment, Unhide Comment, Like Comment, Unlike Comment, Delete Comment, Get Many Mentions, Reply to Mention, Get Many Conversations, Get Conversation, Send Message, Get Many Reviews, Reply to Review, Delete Review Reply, Set Status |
| Label | Create |
| Recurring Post | Get, Get Many, Pause, Resume, Delete |

Create takes the accounts to post from (a multi-select loaded from your workspace), the text, and media URLs. Media is copied from the URL you give into AdaptlyPost storage before the post is created, so any public JPEG, PNG, WebP, GIF, MP4 or QuickTime link works. GIF images post to Facebook, X, Bluesky, Mastodon, LinkedIn and Tumblr; other platforms refuse them. TikTok privacy, title, caption and interaction settings, Pinterest board and title, Instagram and Facebook post type, Facebook video title, YouTube title, privacy, audio language, tags, license, category and playlist, LinkedIn document title, Tumblr tags, title and source URL, and WordPress title, excerpt, categories and tags live under Additional Fields.

Additional Fields also hold the options below. Each one applies to every selected account of its platform.

- Platform Texts: a different text for one platform, one entry per platform. A platform without an entry uses Text.
- First Comments: one comment per platform, posted from the same account within about a minute of the post going out (about two minutes on YouTube). Works on LinkedIn (1250 characters), X (280), Threads (500), Bluesky (300), Mastodon (500), YouTube (10000), Facebook (8000) and Instagram (2200), not on stories. On X, Threads, Bluesky and Mastodon the comment is a reply. Image URLs adds JPEG, PNG, GIF or WebP images to a comment, one URL per line: up to 4 on X, Threads, Bluesky and Mastodon, 1 on Facebook and LinkedIn. Instagram and YouTube take text only. A Threads account connected before November 28, 2026 needs one reconnect for first comments and threads. Delay (Minutes) posts a comment up to 10080 minutes (7 days) after the platform publishes, within about a minute of that time; 0 means no delay. Once the post is published the delay cannot be changed; deleting the post cancels a comment that has not gone out yet. A failed comment never fails the post; the platform entry carries `firstCommentStatus` and `firstCommentError`, plus `firstCommentDelayMinutes` (absent when the comment posts right away) and `firstCommentDueAt` (set once the platform publishes; a `PENDING` comment goes out within about a minute of that time).
- Thread Replies: turns the post into a thread on X, Threads, Bluesky or Mastodon, one entry per platform. The post opens the thread, and each reply goes out from the same account as a reply to the one before, up to 25 replies. A reply holds up to 300 characters on Bluesky, 500 on Threads, 500 on Mastodon (or the instance's limit) and 280 on X (more on X Premium). Each reply takes up to 4 JPEG, PNG, GIF or WebP image URLs, one per line, copied into AdaptlyPost storage like the post's media; a reply with images may leave its text empty. A platform can have a thread or a first comment, not both. A failed thread never fails the post; Post > Get returns `threadReplies`, `threadReplyMediaUrls`, `threadStatus` (`PENDING`, `PUBLISHED` or `FAILED`), `threadReplyIds`, `threadError` and `threadPublishedAt` on each platform entry.
- Video Thumbnail URL and Video Thumbnail Frame (Ms): a thumbnail for the video on every platform that takes one, as an image or a frame. The image wins everywhere except TikTok.
- Video Thumbnails: a thumbnail per platform for a video post, overriding the two fields above. YouTube, Facebook, Instagram, LinkedIn, Pinterest and Telegram take an image or a video frame, and TikTok takes only a video frame.
- Platform Media: different media for one platform, for when the post media does not fit it, such as a video too long for TikTok or a carousel with more images than X takes. Each entry picks a platform and lists its Media URLs one per line, with optional Image Alt Texts one line per file. A platform without an entry uses Media URLs. The entry must match Content Type and is checked against its own platform only. A platform with an entry does not use Video Thumbnail URL or Video Thumbnail Frame, so give it one under Video Thumbnails. Post > Get returns `mediaOverrideUrls` and `mediaOverrideAltTexts` on each platform entry, empty when that platform uses the post media.
- Image Shape: reframes every image of an image or carousel post to square, portrait, vertical or landscape on Instagram or TikTok, by cropping from the center or padding with a blurred copy.
- Instagram Share to Story and Facebook Share to Story: also publish the same media as a story. The story is its own entry in the post's platforms.
- Instagram Collaborators: up to 3 usernames, one per line.
- Instagram User Tags: public accounts to tag, one row per account with a username and an optional X and Y, up to 20. X and Y place the tag on the image from 0 to 1, measured from the top-left corner. A feed image needs both on every tag, a story takes both or neither, and a video ignores them and tags the account on the whole video. A carousel or several stories with tags are refused. The story made by Instagram Share to Story carries no tags.
- Instagram AI Generated: Instagram shows its "AI info" label on the post. Works on images, carousels, reels and stories.
- Pinterest Board: a dropdown of the boards of the selected Pinterest accounts, also available as Account > Get Pinterest Boards. Leave it empty to pin to a board named AdaptlyPost, which is created on the Pinterest account the first time. With several Pinterest accounts, the board is used for the account that owns it.
- Pinterest Board Name: picks the board by name instead, for when the name comes from an earlier node. AdaptlyPost looks it up among the account's boards when the post is created: an exact match wins, otherwise a single match that ignores case. A name that matches no board, or more than one, fails the item. Set Pinterest Board or Pinterest Board Name, not both.
- Instagram Audio: music or an original sound added to a Reel. Get the Audio ID from Account > Search Instagram Audio, which needs an Instagram account connected through Facebook. Leave Search Query empty to get trending audio.
- Threads Topic: the topic of the Threads post, sent as `threadsConfigs[].topicTag`. Unlike a hashtag in the text, the word stays out of the post text. 1 to 50 characters with no periods or ampersands, one topic per post, and thread replies don't carry it. Post > Get returns it as `threadsTopicTag` on each Threads platform entry.
- Facebook Text Background ID: a colored background for a short text post with no media.
- Facebook Link: the URL of a link card on a text post with no media, sent as `facebookConfigs[].link`. The caption goes out as written, and the card shows the page's Open Graph image, title and description and opens the URL. It wins over Facebook Text Background ID. Post > Get returns it as `facebookLink`.
- Facebook Image Layout: Grid (the default) shows the images as a photo grid. Carousel shows them as swipeable cards, each opening its own link, and needs 2 to 5 images, no videos and Facebook Post Type Feed.
- Facebook Carousel Cards: one card per image, in the same order as Media URLs, up to 5, each with a link and an optional title and description. Facebook shows the card image and title only for links to a website the page owns; for other links the post fails with an explanation.
- YouTube AI Generated: YouTube shows its "Altered or synthetic content" label on the video. Use it for realistic content that was generated or altered, such as an AI voice, an AI avatar or edited footage that looks real. Works on videos and Shorts.
- Tumblr Tags: one tag per line, up to 30 tags of up to 140 characters each. A tag can contain spaces but not a comma, and a line with a comma stops the item. AdaptlyPost drops a leading # and keeps a tag once when it repeats with different capitalization.
- Tumblr Title: a heading shown above the media and the text, up to 4096 characters.
- Tumblr Source URL: the link Tumblr shows as the source of the post, up to 2048 characters.
- WordPress Title: up to 300 characters. Left empty, the title is the first line of the text, cut to 100 characters.
- WordPress Excerpt: the summary WordPress shows in post lists and feeds, up to 1000 characters.
- WordPress Categories: a dropdown of the categories of the selected WordPress sites, also available as Account > Get WordPress Categories. A category picked from the list goes only to the site it belongs to. A plain category ID sent from an expression goes to every selected site. Left empty, WordPress uses the site's default category.
- WordPress Tags: tag names, one per line, up to 50 tags of up to 100 characters each. A tag the site does not have yet is created when the WordPress user may manage tags, and skipped otherwise.
- WordPress Status: Publish (the default) publishes the post live on the site, Draft leaves a WordPress draft to finish and publish or schedule in WordPress, and Pending Review submits it for review. The post still has to be scheduled or published in AdaptlyPost to reach the site.
- YouTube Audio Language: the language spoken in the video's original audio, as a BCP-47 tag such as `en`, `pt-BR` or `es-419`, so YouTube does not treat the video as another language. It does not turn off YouTube's automatic dubbing.
- TikTok Title, TikTok Caption, TikTok Allow Comments, TikTok Allow Duet, TikTok Allow Stitch, TikTok Send as Draft, TikTok AI Generated, TikTok Branded Content, TikTok Branded Content Own Brand and TikTok Auto Add Music: sent in `tiktokConfigs`. A switch you do not add is left to AdaptlyPost's default; one you add is sent as set, off included.
- YouTube Tags (one per line, up to 20), YouTube License, YouTube Category ID, YouTube Playlist Name or ID (listed from the selected channel), YouTube Notify Subscribers, YouTube Allow Embedding and YouTube Made for Kids: sent in `youtubeConfigs`.
- X Quote Of: quote one of the account's own X posts, by link or ID, with the text as the commentary.
- LinkedIn Reshare Of: reshare a LinkedIn post by its `urn:li:share:` or `urn:li:ugcPost:` URN or its link, with the text as the commentary.
- LinkedIn Link: the URL of an article card on a text post with no media, sent as `linkedinConfigs[].link`. The caption goes out as written, and LinkedIn builds the card from the page's Open Graph title, description and image. Ignored with LinkedIn Reshare Of. Post > Get returns it as `linkedinLink`.
- Pinterest Title: the pin title, up to 100 characters.
- Facebook Video Title: the title of a Facebook video, up to 255 characters.
- X Keep Links Clickable: works on every plan. By default AdaptlyPost breaks links in X text, because X charges far more for a post with a link. Each X post or reply that keeps a link costs 20 credits. An X post without a kept link is free, or 2 credits on an AppSumo lifetime deal.
- Facebook AI Generated: Facebook shows its "AI info" label on the post. Works on every video, and on image and carousel posts that are not stories. Text posts and photo stories are refused.
- Posting Queue and Queue Position: schedule the post for the next free time of a posting queue instead of Scheduled At. The dropdown lists the workspace's queues from GET /posting-queues; queues and their weekly times are set up in the AdaptlyPost app. Next Free Time (the default) takes the first time no other post of the same accounts holds. First takes the queue's first time and moves the queued posts one time later each. The queue is ignored with Save as Draft or Repeat. A queue with no posting times or no free time left fails the item with a 400. Publish Draft takes the same two fields.
- Publish Manually: accounts of the post that you post to by hand instead of AdaptlyPost, picked from the accounts selected in Accounts. They behave like a manual channel (see below).
- Labels: a dropdown of the workspace's labels, up to 10, sent as `labelIds` on Create and Validate. Use them to group posts, for example one label per brand. Labels stay inside AdaptlyPost and never reach a platform. Create one with Label > Create, which needs a name (1-40 characters, unique in the workspace) and a `#RRGGBB` color and returns its `id`, or in the AdaptlyPost app. GET /labels lists their IDs for an expression. A workspace holds up to 100 labels, and a name it already has fails Label > Create with a 409. An ID that is not a label of the workspace fails the item with a 400. Post > Get, Get Many and the trigger's post events return `labels` with each label's `id`, `name` and `color`.

Google Business Profile locations show up in the account picker. A Google Business Profile post is text or one JPEG or PNG image, up to 1500 characters. Without settings a location gets a standard update. Add Google Business Profile under Additional Fields to post an event or an offer, or to add a button such as Book or Call. Event dates are in the business's local time, written as `2026-10-01` or `2026-10-01T18:00`.

Reddit accounts show up in the account picker. A Reddit post is text up to 30000 characters, JPEG, PNG, WebP or GIF images up to 20 MB each (2 to 10 images as a Carousel make a gallery), or one MP4, MOV or WebM video up to 1 GB and 4 seconds to 15 minutes long. Under Additional Fields, Reddit Target picks where the post goes: Subreddit, the default, or Profile, which posts to the account's own profile (`u/username`) with a title and no subreddit or flair. Whether a profile takes images or video depends on that profile. Reddit Subreddit is a dropdown of the subreddits the selected Reddit accounts can post to, loaded with GET /social-accounts/{id}/reddit-subreddits, and marks the ones that need a flair. Reddit Flair lists the flairs of the chosen subreddit. Reddit Title, Reddit Link and Reddit NSFW complete the post. Every selected Reddit account gets the same settings, sent as `redditConfigs`. A post that is not a draft needs a title, and a subreddit unless Reddit Target is Profile, or it fails with `REDDIT_SUBREDDIT_REQUIRED` or `REDDIT_TITLE_REQUIRED`. A link to a private address fails with `REDDIT_LINK_NOT_PUBLIC`. In an expression, pass the subreddit name without `r/`, and never `u_` with your username.

Snapchat accounts show up in the account picker. Posts go to the account's Snapchat Public Profile, and only a Public Profile can be posted to. A Snapchat post is one JPEG or PNG image up to 100 MB or one MP4 video up to 400 MB and 5 seconds to 5 minutes long. It takes no carousel and no text-only post. Under Additional Fields, Snapchat Post Type is Story, the default, or Spotlight. A Story posts a Public Story and carries no text, since Snapchat drops the caption. A Spotlight posts the video to Spotlight with the text, up to 160 characters, as its description, and Snapchat reviews it before it goes live. Snapchat Story Duration keeps a story up for one day, the default, or two days, three days or one week, and is ignored for a Spotlight. Every selected Snapchat account gets the same settings, sent as `snapchatConfigs`. A Spotlight on a post without a video fails with `SNAPCHAT_SPOTLIGHT_VIDEO_REQUIRED`. Running the node again fails the same way, so switch Snapchat Post Type to Story or attach a video. Snapchat takes no first comments, thread replies or link cards, and has no analytics. Post > Get returns `snapchatPostType` and `snapchatStoryDuration` on each Snapchat platform entry.

Manual channels are places AdaptlyPost can't post to, such as Substack. You create them in the AdaptlyPost app, and they show up in the account picker as Manual Channel. When a post for a manual channel or a Publish Manually account is due, its entry turns `AWAITING_MANUAL`, you get a reminder, and the trigger's Post Due for Manual Publishing event fires with the full post. Post it yourself, then run Post > Mark as Posted with the post ID, the entry ID (`id` in the post's `platforms`, or `platformId` from Get Results) and, if you have it, the link of the live post. It needs an Editor or Admin key. An entry that is not waiting fails with `manual_post_not_awaiting`, and a link that is not a public web address fails with `manual_post_url_refused`.

Telegram channels and groups connected in AdaptlyPost show up in the account picker under their chat title. A Telegram post is text up to 4096 characters, with up to 10 JPEG, PNG or WebP images (10 MB each) or one MP4 or MOV video up to 50 MB. A caption over 1024 characters goes out as its own message after the media. A video can take an image or a video frame as its thumbnail under Video Thumbnails. Telegram takes no first comments or image shapes, has no fields of its own under Additional Fields, and has no analytics. Account > Remove disconnects a Telegram chat like any other account.

Tumblr blogs connected in AdaptlyPost show up in the account picker. A Tumblr post is text up to 32768 characters, up to 30 JPEG or PNG images (10 MB each), or one MP4 video up to 500 MB and 10 minutes. Tumblr refuses WebP. Image Alt Texts reach Tumblr. Tumblr takes no first comments, video thumbnails or image shapes, and has no analytics. Post > Get returns `tumblrTags`, `tumblrTitle` and `tumblrSourceUrl` on each Tumblr platform entry.

Self-hosted WordPress sites (WordPress 5.6 or later, over HTTPS) connected in AdaptlyPost show up in the account picker, one per site. The text becomes the body of a blog post: blank lines start new paragraphs and bare links become clickable. A WordPress post is text up to 100,000 characters with up to 20 media items: images up to 20 MB and video up to 500 MB. The first image is the featured image, and the other images or the video follow the text. Image Alt Texts reach WordPress. WordPress takes no first comments, video thumbnails or image shapes, and has no analytics. Post > Get returns `wordpressTitle`, `wordpressExcerpt`, `wordpressCategoryIds` and `wordpressTags` on each WordPress platform entry. When a site refuses AdaptlyPost, the site needs reconnecting in AdaptlyPost.

Create answers as soon as AdaptlyPost queues the post, and the post publishes afterwards. By default the node succeeds even when a platform rejects the post later. Turn on Wait for Result under Additional Fields to wait for the outcome. The node then reads `GET /social-posts/{id}/results` every 5 seconds until the post is `COMPLETED`, `PARTIAL_FAILURE` or `FAILED`, for up to Wait Timeout (Seconds), which is 300 unless you change it.

- Completed: the output keeps the fields Create returns and gains `status` and `results`, one result per account with `platform`, `accountName`, `status`, `platformPostId`, `errorMessage` and `publishedAt`.
- Failed on one or more accounts: the item fails with each failed account and its error, for example `Publishing failed on TikTok (radiogyan): TikTok needs a video between 23 and 60 frames per second`.
- Still publishing at the timeout: the item fails with the post ID. The post keeps publishing, and Post > Get Results returns the outcome later.
- With On Error set to Continue, a failed or timed out item is returned with `error`, `status` and `results` and the workflow goes on. With Continue (using error output) it goes to the error output.
- A draft or a scheduled post returns right away. Use the AdaptlyPost Trigger to react when a scheduled post publishes or fails.
- In a workspace that requires approval, the post is saved as a draft waiting for an Admin or Editor to approve it in AdaptlyPost, and the output has `awaitingApproval: true`, `isScheduled: false` and `status: "DRAFT"`. Nothing was scheduled or published yet, so don't run the node again for it.

Leave Retry On Fail off when Wait for Result is on. Running the node again creates a second post. Retry the failed accounts of the first one with Post > Retry Failed Platforms. Platforms to Retry narrows the retry to some platforms, one per line, by platform name such as `BLUESKY` or by the entry ID from Get Results.

Post > Edit Published Post changes the text of a post that is already live, on the platform itself. It takes the post ID, the entry ID (`id` in the post's `platforms`, or `platformId` from Get Results) and, under Fields to Edit, any of Text, Title and Tags, sent as `PATCH /social-posts/{id}/platforms/{platformId}`. The edit goes live on the platform right away. Send only the fields listed in the entry's `editableFields`, which Get, Get Many and Get Results return on every entry: `TEXT` (caption, message or description), `TITLE` (YouTube and Pinterest, 1 to 100 characters) and `TAGS` (YouTube, up to 20). Put tags one per line, not comma-separated, or pass a list from an expression. They replace every stored tag. `editableFields` is empty until AdaptlyPost has published the entry, and always empty on platforms whose API cannot edit a published post.

| Platform | Editable fields |
| --- | --- |
| YouTube | Text (description), title, tags |
| Facebook Pages | Text, on text and link posts only (not photo, video, reel or story posts) |
| LinkedIn | Text |
| Google Business Profile | Text |
| Mastodon | Text |
| Telegram | Text (message text, or the caption of a media message) |
| Pinterest | Text (description), title |

Instagram, Threads, TikTok, Snapchat, X, Bluesky, Reddit, Tumblr, WordPress and manual channels fail with `published_post_edit_unsupported`. The platform is asked first, and AdaptlyPost stores the new text only once the platform accepts it, so a refusal leaves the stored post unchanged. `platformPostId` stays the same, so analytics, the inbox and comments keep their link. Media never changes. A YouTube edit spends 51 units of the channel's API quota. The output is the whole post, as Get returns it. It needs an Editor or Admin key, and a key that did not create the post also needs `posts.others`. A field outside `editableFields` fails with `published_post_field_unsupported`, a refusal by the platform with `published_post_edit_refused`, and a used-up rate limit or quota with `published_post_edit_rate_limited`. When the platform does not answer, the item fails with `published_post_edit_unavailable` and the platform may still have applied the edit, so read the post before running the node again.

Validate takes the same fields as Create and creates nothing. It sends the post to `POST /social-posts/validate`, which runs every check Create runs, plus the ones that usually fail only at publish time: TikTok creator limits and video length, the YouTube upload quota, expired Instagram and Threads tokens, Mastodon attachment limits, Pinterest boards and X credits. Media URLs are copied into AdaptlyPost storage first, as Create does, so the server can inspect them. The output is the report:

- `valid` is false when any issue is an `ERROR`, which means Create would refuse the post.
- `outcome` is what Create would do: `PUBLISH_NOW`, `SCHEDULED` or `DRAFT`.
- `accounts` has one entry per selected account with its `status` (`READY`, `WARNING` or `BLOCKED`) and `issues`. A warning lets the post through.
- `issues` holds problems with the post as a whole. Each issue has a `code`, a `severity` and a translated `message`.
- `notChecked` lists what only the platform can decide at publish time, so a valid report is not a guarantee.

Put an IF node on `valid` between Validate and Create to stop a post that would fail. Any key that can save drafts may run Validate. When Create itself refuses a post for its content, the error lists every issue with its account, and On Error > Continue returns them in `issues`.

On LinkedIn, mention a company page in the text with `@[Page Name](urn:li:organization:12345)`, using the page name exactly as LinkedIn shows it.

Account > Look Up LinkedIn Company Page finds that mention for you. Company Page takes the page URL (`https://www.linkedin.com/company/acme/`), its vanity name (`acme`) or `@acme`. LinkedIn matches the exact vanity name only, so `acm` or a name with spaces finds nothing. The item carries `id`, `name`, `vanityName`, `urn` and `mention`; paste `mention` into the text as is. When no page has that vanity name, the node outputs no item. When the post also goes to other platforms, put the mention in a LinkedIn entry of Platform Texts, since other platforms show it as plain text. The lookup needs a key with `accounts.read` and runs through one of the workspace's LinkedIn accounts. It fails with `linkedin_organization_query_invalid` when the value is not a page URL or vanity name and `linkedin_organization_lookup_unavailable` when no LinkedIn account of the workspace could run it; connect or reconnect one, ideally a company page the workspace administers.

A post from a LinkedIn company page can also mention a person with `@[Full Name](urn:li:person:<id>)`, using the full name exactly as their profile shows it. Otherwise LinkedIn posts it as plain text.

Account > Search LinkedIn Followers finds that mention. Pick the company page under LinkedIn Company Page, which lists only company pages, never personal profiles. An ID passed by expression must belong to a company page, or the search fails with 404. Follower takes part of a name (at least 3 characters, no digits, at most one space, and at least 6 characters with a dot or a space) or a profile URL (`https://www.linkedin.com/in/<handle>/`). Each match is one item with `id`, `urn`, `firstName`, `lastName`, `headline` and `mention`; paste `mention` into the LinkedIn text as is. A name search finds only people who follow the page, and the node outputs no item when nobody matches. A profile URL finds the person whether or not they follow, but LinkedIn gives no name for it, so `mention` is null and you write the mention yourself from the `id`. The search needs a key with `accounts.read`. It fails with `linkedin_follower_query_invalid` when the value breaks the rules above, `linkedin_follower_mentions_reconnect_required` when the page was connected before AdaptlyPost asked for follower access (reconnect it once), `linkedin_follower_search_forbidden` when LinkedIn refused, usually because whoever connected the page is no longer its admin (reconnect it as an admin), and `linkedin_follower_search_unavailable` when LinkedIn failed (try again later).

Repeat on Create turns the post into a recurring post. Pick a Frequency (daily, weekly, monthly or yearly), Repeat Every N days, weeks, months or years (1 to 30), Weekdays for a weekly post, and when it Ends: never, on an End Date, or after a Number of Posts (2 to 365). A recurring post needs a future Scheduled At, which becomes the first post and sets the time of day. It cannot be saved as a draft or include a TikTok account. X and LinkedIn reject identical text, so use spintax such as `{Hi|Hello}` to vary each post. The response carries `recurringPostId`, and every post it creates carries `recurringPostId` and `occurrenceAt`.

Only the next post of an active recurring post exists as a scheduled post. Pause stops the series and deletes that upcoming post; Resume continues from the next date after now and skips the dates missed while paused. Delete stops the series and keeps the posts that already went out. Deleting the single upcoming post with Post > Delete skips that date only. A series pauses itself after 3 failed posts in a row, when the subscription lapses, when its creator loses workspace access, when one of its accounts is disconnected, or when a platform rejects the content; `pauseReason` says which.

The Document content type is LinkedIn only: it publishes exactly one PDF, PPT, PPTX, DOC or DOCX file (max 100 MB, 300 pages), given as the single Media URL, as a LinkedIn document post. LinkedIn shows the file name as the title unless you set LinkedIn Document Title.

Each Analytics operation takes Accounts, to report on some accounts only.

#### Inbox

The inbox holds comments on the posts of the connected accounts (Facebook, Instagram, Threads, YouTube, Bluesky, Mastodon, LinkedIn), mentions (Facebook, Instagram, Threads, Bluesky, Mastodon), direct messages (Facebook, Instagram, Bluesky, Mastodon) and Google Business Profile reviews. TikTok and X have no inbox. AdaptlyPost syncs every account every 10 minutes; Refresh asks for a sync now.

- Get Many Comments, Get Many Mentions, Get Many Conversations and Get Many Reviews list items newest first. Filters take Accounts, Platforms, Statuses (Unread, Read, Done), Since, Search and Cursor. Comments also filter by Post ID (an AdaptlyPost post) or Platform Post ID, and reviews by Ratings and Replied. Return All follows `nextCursor` until the last page. Return Page returns one item holding the list, `total`, `hasMore` and `nextCursor` instead of one item per entry; pass `nextCursor` back in Cursor to read the next page.
- Get Comment returns the comment with the comment it answers (`parent`) and its `replies`. Every comment carries `postPublishedAt`, when the commented post went live. Turn on Include Post Video to also get `comment.postVideoUrl`, the video file of the commented Instagram or Facebook post: a URL that expires, or null when the post is not a single video or Meta returns none. Get Conversation returns the conversation with its `messages`.
- Reply to Comment and Reply to Mention follow the platform's comment limit: LinkedIn 1250 characters, Threads 500, Bluesky 300, Mastodon 500, YouTube 10000, Facebook 8000, Instagram 2200.
- Hide Comment, Unhide Comment, Like Comment, Unlike Comment and Delete Comment work where the platform allows them. Each comment carries `capabilities` (`canReply`, `canHide`, `canDelete`, `canLike`). Liking works on Facebook, Bluesky, Mastodon and LinkedIn. Facebook, Instagram and LinkedIn delete any comment on the account's posts; YouTube, Threads, Bluesky and Mastodon delete only the account's own replies.
- Send Message answers a conversation, up to its `maxMessageLength`. On Facebook and Instagram a message can only go out within 24 hours of the other person's last message (`replyWindowEndsAt`).
- Reply to Review posts the one reply Google allows, up to 4096 bytes, replacing an earlier one. Delete Review Reply removes it.
- Set Status marks 1 to 100 comments, mentions, conversations or reviews, one ID per line, as Unread, Read or Done, and returns them with the new unread count.
- Get Summary returns the unread count per channel and, per account, whether each channel is `AVAILABLE`, `RECONNECT_REQUIRED` or `UNSUPPORTED`.

Reading needs a key with `inbox.read` and answering one with `inbox.reply`, plus an active AdaptlyPost plan. Some channels wait on platform review (Messenger and Instagram messages, Threads mentions); an account without the permission shows `RECONNECT_REQUIRED` and an answer is refused with `inbox_reconnect_required`. Other refusals carry `inbox_item_not_found`, `inbox_action_unsupported`, `inbox_reply_invalid` (the message names the limit), `inbox_messaging_window_closed`, `inbox_rate_limited` (try again later) and `inbox_platform_error` (try again later). With On Error set to Continue the item carries the `code`.

### AdaptlyPost Trigger

Registers a webhook with AdaptlyPost and fires on the events you pick:

- Post Published
- Post Partially Failed
- Post Failed
- Post Scheduled
- Post Due for Manual Publishing (`post.manual_due`): a post's channels published by hand are due. The output carries `post` with its text and media URLs, and those channels have `status: "AWAITING_MANUAL"` with their own `mediaUrls` and `accountName`. Use it to forward the post to a channel AdaptlyPost can't publish to, such as WhatsApp, Telegram groups, Slack or email.
- Account Disconnected
- Image Completed and Image Failed
- New Comment (`comment.created`): someone commented on a post of a connected account. The output carries `comment`.
- Comment Replied (`comment.replied`): the account replied to a comment, from AdaptlyPost or from the platform's own app. The output carries the reply as `comment` and `parentCommentId`.
- New Mention (`mention.created`): carries `mention`.
- Message Received (`message.received`): carries `conversation` and `message`.
- New Review (`review.created`): a new Google review, carries `review`.

The webhook is registered with the events you pick and receives only those. Changing the selection updates the webhook the next time the workflow is activated. Inbox events arrive after the next inbox sync, within about 10 minutes, and never for comments, messages or reviews that were already there when the account was connected.

Account > Remove disconnects an account from the workspace, disconnected ones included, and returns `id`, `platform`, `displayName`, `pageId` for Facebook pages and `removed: true`. Feed it the account ID from Account Disconnected to drop accounts nobody will reconnect. Pending and recurring posts stop publishing to the account, and only a workspace Admin token can remove one.

Account > Move moves a connected account to another workspace of the same organization, with its analytics, inbox, drafts and scheduled posts. A post shared with accounts that stay is split, and recurring posts and RSS feeds keep running without the account. Account > Move Preview counts the posts that would move (`movingPostCount`) and split (`splittingPostCount`) without moving anything. Run it first and check the account and Target Workspace ID before you move. Both need a key with `accounts.manage` created by an organization owner or admin; any other key fails with `permission_denied`. Move fails with `workspace_connection_limit_reached` when the target workspace has no free connection, which the preview does not check.

Every delivery is checked against the `x-adaptly-signature` and `x-adaptly-timestamp` headers with the secret AdaptlyPost returned when the webhook was registered. A request with a missing or wrong signature is answered with 401 and does not start the workflow. Each active trigger registers its own webhook, and a workspace can have at most 10.

## Credentials

Create a workspace token at [app.adaptlypost.com/api-tokens](https://app.adaptlypost.com/api-tokens). It starts with `adaptly_` and is scoped to one workspace. Paste it into the AdaptlyPost API credential in n8n. n8n tests the credential with a request to `GET /social-accounts`.

A token carries the role chosen when it was created, and never does more than the member who created it:

| Role | Can |
| --- | --- |
| Admin | Everything, including connecting accounts |
| Editor | Create, schedule, publish, retry and delete posts; manage webhooks |
| Contributor | Create and edit its own drafts, upload media |
| Viewer | Read posts and analytics |

Create takes any key but only an Editor or Admin key can publish or schedule; with a Contributor key turn on Save as Draft. Publish Draft and Retry Failed Platforms need an Editor or Admin key. In a workspace that requires approval, Create and Publish Draft save the post as a draft waiting for an Admin or Editor to approve it instead of scheduling or publishing it, which any key that can save drafts may do, and the output has `awaitingApproval: true` and `isScheduled: false`. Approving schedules the post for its Scheduled At, or publishes it at once when it has none. Approval happens in the AdaptlyPost app. The AdaptlyPost Trigger registers a webhook when the workflow is activated, which needs an Editor or Admin key. When a key lacks a permission the node fails with the server's message, the required permission and the key's role; a new key of the same role or a retry will not change the answer. `GET /me` returns the role and permissions of the key in hand.

## Compatibility

Tested with n8n 1.100 and later.

## Resources

- [AdaptlyPost API reference](https://adaptlypost.com/docs/api-introduction)
- [AdaptlyPost webhooks](https://adaptlypost.com/docs/webhooks)
- [n8n community nodes documentation](https://docs.n8n.io/integrations/#community-nodes)
