# Changelog

## 0.42.0

- Sort By on Analytics > Get Post Analytics takes Outbound Clicks, the clicks from a Pinterest pin to its link. Every post comes back with `metrics.outboundClicks`. `metrics.clicks` already includes those clicks, so pin clicks are `clicks` minus `outboundClicks`. It is null on other platforms and when Pinterest did not report it.

## 0.41.0

- LinkedIn Company Page in Account > Search LinkedIn Followers now lists only LinkedIn company pages. It reads `supportsLinkedInFollowerSearch` from GET /social-accounts and leaves out personal profiles, which can't search followers. An ID passed by expression still has to belong to a company page.

## 0.40.0

- The README now says what Create Post, Publish Draft and Bulk Schedule return in a workspace that requires approval: the post is saved as a draft for an Admin or Editor to approve in AdaptlyPost, with `awaitingApproval: true` and `isScheduled: false`, and Wait for Result returns at once with the post still a `DRAFT`. Nothing in the node changed.

## 0.39.0

- New Account > Search LinkedIn Followers finds people who follow a LinkedIn company page, through GET /social-accounts/{id}/linkedin-followers. Pick the page under LinkedIn Company Page and type part of a follower's name (at least 3 letters, no digits) or paste a LinkedIn profile URL. Each person comes out as one item with `mention`, the `@[Full Name](urn:li:person:<id>)` text to put in a LinkedIn caption, which LinkedIn shows as a tag of that person. A profile URL lookup gets no name back, so `mention` is empty there and you write the full name exactly as the profile shows it. Only company pages can search: a personal profile fails with 404, and a page connected before follower search must be reconnected once. The caption help now covers person mentions next to company page mentions.

## 0.38.0

- New Post > Edit Published Post changes the text of a post that is already live, on the platform itself, through PATCH /social-posts/{id}/platforms/{platformId}. It takes the post ID, the Platform Entry ID and, under Fields to Edit, Text, Title or Tags. The edit goes live on the platform right away, and the output is the whole post. Send only the fields listed in the entry's `editableFields`: `TEXT` on YouTube, Facebook Pages text and link posts, LinkedIn, Google Business Profile, Mastodon, Telegram and Pinterest, `TITLE` on YouTube and Pinterest, and `TAGS` on YouTube. Tags go one per line, not comma-separated, or as a list from an expression, up to 20, and replace every stored tag. Other platforms fail with `published_post_edit_unsupported`. AdaptlyPost stores the new text only once the platform accepts it, `platformPostId` stays the same and media never changes. It needs an Editor or Admin key. Get, Get Many and Get Results return `editableFields` on every platform entry, empty until AdaptlyPost has published it.

## 0.37.0

- Create and Validate take Reddit Target under Additional Fields, sent as `redditConfigs[].target` for every selected Reddit account. Subreddit, the default, posts to Reddit Subreddit as before. Profile posts to the connected account's own profile, `u/username`. It needs a title, and Reddit Subreddit and Reddit Flair are hidden and left out. Use it instead of passing `u_` and your username as the subreddit, which Reddit refuses. Whether a profile takes images or video depends on that profile.

## 0.36.0

- Inbox > Get Comment takes Include Post Video. Turned on, it sends `includePostVideo=true` and the comment carries `postVideoUrl`, the video file of the commented Instagram or Facebook post. The URL expires, so download the video soon after the step runs. It is null when the post is not a single video or Meta returns no URL, for example because of copyrighted audio. Every comment from the inbox operations and the New Comment trigger also carries `postPublishedAt`, when the commented post went live. Workflows that leave the switch off get the same answer as before plus `postPublishedAt`.

## 0.35.1

- Search Query on Account > Search Instagram Audio moved into Additional Fields, and Audio Type is now required. The n8n community node review flagged both. A workflow that set Search Query before this release needs it set again under Additional Fields, or the search returns trending audio.

## 0.35.0

- Snapchat accounts can be picked in Accounts on Create and Validate, sent as `snapchatConnectionIds`. Posts go to the account's Snapchat Public Profile. Additional Fields take Snapchat Post Type and Snapchat Story Duration, sent as `snapchatConfigs` for every selected Snapchat account. Snapchat Post Type is Story, the default, or Spotlight. Snapchat Story Duration keeps a story up for one day, the default, or two days, three days or one week, and is ignored for a Spotlight. A Snapchat post is one JPEG or PNG image up to 100 MB or one MP4 video up to 400 MB and 5 seconds to 5 minutes long. A story carries no text. A Spotlight takes only a video, with the text, up to 160 characters, as its description, and Snapchat reviews it before it goes live. A Spotlight on a post without a video fails the item with `SNAPCHAT_SPOTLIGHT_VIDEO_REQUIRED`. Platform Texts, Platform Media and the Get Many platform filter take Snapchat. The platform entry reads `snapchatPostType` and `snapchatStoryDuration`.

## 0.34.1

- Tumblr Source URL says that a link to a private or internal address fails the item with a 400. The API now checks the source link on create and validate, the way it checks Reddit Link.

## 0.34.0

- Additional Fields take Facebook Link and LinkedIn Link on Create and Validate, sent as `facebookConfigs[].link` and `linkedinConfigs[].link` for every selected account of that platform. Each is the URL of a link card on a text post with no media. The caption goes out as written, and the card shows the page's Open Graph image, title and description and opens the URL. UTM parameters are kept. On Facebook the link wins over Facebook Text Background ID, and on LinkedIn it is ignored with LinkedIn Reshare Of. Without a link, the first URL in the text still becomes the card. If the platform refuses the card, or LinkedIn finds no preview, the post goes out as plain text with the URL after the caption. A link on a post with media fails the item with `LINK_CARD_TEXT_ONLY`, and a link to a private or internal address with `LINK_CARD_NOT_PUBLIC`. The platform entry reads `facebookLink` and `linkedinLink`.

## 0.33.0

- Reddit accounts can be picked in Accounts on Create and Validate, sent as `redditConnectionIds`. Additional Fields take Reddit Subreddit (a dropdown of the subreddits the selected accounts can post to, from GET /social-accounts/{id}/reddit-subreddits), Reddit Flair (the chosen subreddit's flairs), Reddit Title, Reddit Link and Reddit NSFW, sent as `redditConfigs` for every selected Reddit account. A post that is not a draft needs a subreddit and a title. Platform Texts, Platform Media and the Get Many platform filter take Reddit.
- Additional Fields take Posting Queue and Queue Position on Create and Validate, and Publish Draft takes them too. The dropdown lists the workspace's queues from GET /posting-queues, and the post goes to the queue's next free time (`NEXT_FREE`) or its first time (`FIRST`) instead of Scheduled At. Queue errors come with an explanation: `posting_queue_not_found`, `posting_queue_has_no_slots`, `posting_queue_full` and `posting_queue_busy`.
- Manual channels can be picked in Accounts, sent as `manualChannelIds`, and Additional Fields take Publish Manually, sent as `publishManuallyAccountIds`, for accounts you post to by hand. New Post > Mark as Posted marks such an entry posted, with an optional link to the live post, through POST /social-posts/{id}/platforms/{platformId}/mark-posted.
- New Account > Move and Account > Move Preview move a connected account to another workspace of the organization, or count what would move first. Both need an organization owner's or admin's key with `accounts.manage`.
- First Comments take Image URLs, one per line, sent as `firstComments[].mediaUrls`: up to 4 images on X, Threads, Bluesky and Mastodon, 1 on Facebook and LinkedIn.
- X Keep Links Clickable works on every plan. A post or reply that keeps a link costs 20 credits. Facebook AI Generated now says it works on image and carousel posts that are not stories, not only videos. Threads first comments and thread replies say that an account connected before November 28, 2026 needs one reconnect, and the X thread reply text no longer singles out lifetime deals.

## 0.32.0

- Additional Fields take Threads Topic, sent as `threadsConfigs[].topicTag` for every selected Threads account. Threads gets it as `topic_tag`, so the topic shows on the post without a hashtag in the text. It takes 1 to 50 characters with no periods or ampersands, one topic per post, and thread replies don't carry it. The platform entry reads `threadsTopicTag`.
- New Label resource with a Create operation, sent as POST /labels. It takes a name of 1 to 40 characters and a `#RRGGBB` color and outputs the label's `id`, `name` and `color`, ready for Labels on Create and Validate. Contributor keys can create labels. A name the workspace already has fails the item with a 409, and a workspace holds up to 100 labels.

## 0.31.0

- AdaptlyPost Trigger takes Post Due for Manual Publishing (`post.manual_due`). It fires when the reminder for a post with channels published by hand goes out at the post's scheduled time, and those channels move to `AWAITING_MANUAL` at the same moment. The output carries `post` in the same shape as Post Published, with its `text`, `title` and `mediaUrls`; the channels to publish by hand have `status: "AWAITING_MANUAL"` and carry their own `mediaUrls` and `accountName`. Use it to forward the post to a channel AdaptlyPost can't publish to, such as WhatsApp, Telegram groups, Slack or email. The event is opt-in: the webhook gets it only when the trigger lists it, and triggers that don't pick it see no change. A retried delivery carries the same `id`.

## 0.30.0

- Additional Fields take Pinterest Board Section ID and Pinterest Board Section Name, sent as `pinterestConfigs[].boardSectionId` and `boardSectionName` for the accounts that own the chosen board, to pin into a section instead of the board itself. A section needs Pinterest Board or Pinterest Board Name, and the node refuses both section fields together. A section name matches exactly first, then ignoring case, and a name that matches no section or several fails the item with a 400. The platform entry reads `pinterestBoardSectionId`.
- Additional Fields take Pinterest AI Generated Person, sent only when on as `pinterestConfigs[].aiGeneratedPerson`. Pinterest gets the `SYNTHETIC_PERFORMER` disclosure, next to `AI_MODIFIED` when Pinterest AI Generated is also on, on image, video and carousel Pins. The platform entry reads `pinterestAiGeneratedPerson`.
- YouTube Schedule on YouTube now says what the API does: the video uploads 48 hours before Scheduled At, or at once when Scheduled At is closer.

## 0.29.0

- Additional Fields take Labels, a dropdown of the workspace's labels loaded with GET /labels, sent as `labelIds` on Create and Validate. Up to 10 labels per post, for example one label per brand. Labels are created in the AdaptlyPost app, stay inside AdaptlyPost and are never sent to a platform. An expression can pass label IDs as a list or one per line, and an ID that is not a label of the workspace fails the item with a 400. Posts read back from the API and from webhooks carry `labels`, each with `id`, `name` and `color`.

## 0.28.0

- Additional Fields take X AI Generated, Pinterest AI Generated and Threads AI Generated, sent only when on as `twitterConfigs[].aiGenerated`, `pinterestConfigs[].aiGenerated` and `threadsConfigs[].aiGenerated` for every selected account of that platform. X sets `made_with_ai` on the post and labels it. Pinterest gets the `AI_MODIFIED` disclosure and shows an "AI modified" label on image, video and carousel Pins. Threads shows its "AI info" label on text, image, video and carousel posts, and thread replies don't carry it. The platform entry reads `twitterAiGenerated`, `pinterestAiGenerated` and `threadsAiGenerated`.

## 0.27.0

- YouTube Playlist Name or ID is now a dropdown of the playlists of the YouTube accounts selected in Accounts, private and unlisted ones included, loaded with GET /social-accounts/{id}/youtube-playlists. Each option shows the playlist title, plus the channel name when several channels are listed, and an expression can still pass a playlist id. The parameter name is unchanged, so existing workflows keep working.

## 0.26.1

- Look Up LinkedIn Company Page outputs no item when LinkedIn has no page with that vanity name, instead of failing with `linkedin_organization_not_found`. The API now answers that case with 200 and `organization: null`.

## 0.26.0

- First Comments take Delay (Minutes), from 0 to 10080 (7 days), sent as `firstComments[].delayMinutes`. The comment posts within about a minute of that time after the platform publishes, and 0 posts it right away. The delay cannot be changed once the post is published, and deleting the post cancels a comment that has not gone out yet. The platform entry carries `firstCommentDelayMinutes` and `firstCommentDueAt`.

## 0.25.0

- Additional Fields take WordPress Status, sent as `wordpressConfigs[].status`. Publish (the default) publishes the post live on the site at its time, Draft leaves a WordPress draft to finish and publish or schedule in WordPress, and Pending Review submits it for review. For Draft and Pending Review the platform's post URL opens the post in the WordPress editor, and the platform reads `wordpressStatus`.

## 0.24.0

- Additional Fields take Platform Media, which gives one platform its own media when the post media doesn't fit it, such as a video too long for TikTok or a carousel with more images than X takes. Each entry names a platform, its media URLs (one per line) and optional alt texts (one line per file, an empty line skips one). The entry must match the Content Type, the other platforms keep the post's Media URLs, and a platform with its own media takes its thumbnail from Video Thumbnails.

## 0.23.0

- Account > Look Up LinkedIn Company Page takes a company page URL, its vanity name or @vanity and returns the page's `id`, `name`, `vanityName`, `urn` and `mention`. Paste `mention` into a LinkedIn post text as is to tag the page. LinkedIn matches the exact vanity name only, and the lookup runs on the workspace's own LinkedIn accounts, so the workspace needs one connected. It needs `accounts.read`.

## 0.22.0

- Additional Fields take YouTube Schedule on YouTube. The video goes to YouTube as soon as the post is scheduled, as a private video that YouTube publishes itself at the scheduled time, so a Test & Compare can be set up in YouTube Studio first. Privacy must be Public and the post must not repeat. While the video waits on YouTube the post can't be updated or unscheduled, and deleting it before its time also deletes the video.

## 0.21.0

- New Inbox resource for comments, mentions, direct messages and Google Business Profile reviews. Get Many Comments, Get Many Mentions, Get Many Conversations and Get Many Reviews filter by accounts, platforms, statuses, Since and search text; comments also by post, and reviews by rating and whether they have a reply. Return All follows `nextCursor` to the last page, and Return Page returns one page with its `nextCursor`.
- Inbox writes: Reply to Comment, Hide Comment, Unhide Comment, Like Comment, Unlike Comment, Delete Comment, Reply to Mention, Send Message, Reply to Review, Delete Review Reply and Set Status (1 to 100 IDs, one per line). Get Comment, Get Conversation, Get Summary and Refresh read the rest. Reading needs `inbox.read`, answering needs `inbox.reply` and an active plan.
- Inbox refusals come with an explanation: `inbox_reconnect_required` asks for a reconnect in AdaptlyPost, `inbox_rate_limited` and `inbox_platform_error` say to try again later, and On Error > Continue returns the `code`.
- AdaptlyPost Trigger fires on New Comment, Comment Replied, New Mention, Message Received and New Review, and on Image Completed and Image Failed. The webhook is registered with the selected events and receives only those, and a changed selection is applied when the workflow is activated again. Inbox events arrive within about 10 minutes of the item appearing.
- First Comments take Threads again, up to 500 characters, posted as a reply.
- Additional Fields take Platform Texts, a Video Thumbnail URL and Video Thumbnail Frame for every platform, TikTok Title, Caption, Allow Comments, Allow Duet, Allow Stitch, Send as Draft, AI Generated, Branded Content, Branded Content Own Brand and Auto Add Music, YouTube Tags, License, Category ID, Playlist ID, Notify Subscribers, Allow Embedding and Made for Kids, X Quote Of, LinkedIn Reshare Of, Pinterest Title and Facebook Video Title.
- Media URLs accept GIF images, which post to Facebook, X, Bluesky, Mastodon, LinkedIn and Tumblr.
- Post > Retry Failed Platforms takes Platforms to Retry, one platform name or entry ID per line. Analytics operations take Accounts. Account > Check asks the platform whether an account still works.

## 0.20.0

- Additional Fields take Thread Replies, sent as `threadReplies`. Each entry picks X, Threads, Bluesky or Mastodon and lists its replies in order, up to 25. The post opens the thread, and each reply goes out from the same account as a reply to the one before. A reply holds up to 280 characters on X (more on X Premium), 500 on Threads, 300 on Bluesky and 500 on Mastodon (or the instance's limit).
- Each reply takes Image URLs, one URL per line, up to 4 JPEG, PNG, GIF or WebP images. The node copies them into AdaptlyPost storage and sends them as `mediaUrls`, parallel to the texts, only when at least one reply has an image. A reply with images may leave its text empty, and a video on a reply is refused.
- A platform with a thread cannot also have a first comment, and AdaptlyPost refuses one the post does not go to.
- A thread that fails never fails the post. Post > Get returns `threadReplies`, `threadReplyMediaUrls`, `threadStatus`, `threadReplyIds`, `threadError` and `threadPublishedAt` on each platform entry.

## 0.19.1

- Facebook AI Generated now works on every Video post, whatever its Facebook Post Type, since Facebook publishes every video as a reel. Photos, carousels and text posts are still refused.

## 0.19.0

- Additional Fields take Facebook AI Generated, sent as `facebookConfigs[].aiGenerated`. Facebook shows its "AI info" label on the post. Facebook takes it only on a video posted as a Reel or a Story, and the story Share to Story adds to a video reel carries it too; any other post is refused with a 400.
- Post > Get returns `facebookAiGenerated` on each Facebook platform entry.

## 0.18.1

- First Comments no longer offer Threads. Meta has not approved replies for the AdaptlyPost Threads app, so a Threads first comment always failed. First comments on LinkedIn, X, Bluesky, Mastodon, YouTube, Facebook and Instagram work as before.

## 0.18.0

- Create and Validate post to WordPress. Self-hosted WordPress sites connected in AdaptlyPost show up in Accounts, one per site, and the selected ones are sent as `wordpressConnectionIds`.
- The text becomes the body of a published blog post, up to 100,000 characters, with up to 20 media items: images up to 20 MB and video up to 500 MB. The first image is the featured image. Image Alt Texts reach WordPress.
- Additional Fields take WordPress Title, WordPress Excerpt, WordPress Categories and WordPress Tags, sent as `wordpressConfigs`. WordPress Categories is a dropdown of the selected sites' categories, and a category picked from it goes only to its own site. WordPress Tags take one tag per line.
- Account > Get WordPress Categories lists a site's categories with their `id`, `name` and `parentId`.
- WordPress takes no first comments, video thumbnails or image shapes, and has no analytics. Post > Get Many filters by WordPress, and Post > Get returns `wordpressTitle`, `wordpressExcerpt`, `wordpressCategoryIds` and `wordpressTags` on each WordPress platform entry.
- Additional Fields take YouTube Audio Language, sent as `youtubeConfigs[].defaultAudioLanguage`: the language spoken in the video's original audio, such as `pt-BR`.
- Video Thumbnails take a video frame on YouTube, Facebook, LinkedIn and Telegram too.

## 0.17.1

- AdaptlyPost and AdaptlyPost Trigger are listed under the Marketing & Content category in n8n. Before, n8n dropped the unrecognised Marketing category.

## 0.17.0

- Post > Publish Draft has a new Publish Now option, sent as `publishNow`. It publishes the draft right away even when the draft has a planned date. Scheduled At is hidden while it is on.
- Publish Draft with Scheduled At empty now schedules a draft for its planned date when that date is still in the future, and publishes any other draft right away. Before, it always published right away.
- Post > Create with Save as Draft on keeps Scheduled At as the draft's planned date. The post stays a draft until Publish Draft.

## 0.16.0

- Create and Validate post to Tumblr. Tumblr blogs connected in AdaptlyPost show up in Accounts, and the selected ones are sent as `tumblrConnectionIds`.
- A Tumblr post is text up to 32768 characters, up to 30 JPEG or PNG images (10 MB each), or one MP4 video up to 500 MB and 10 minutes. Image Alt Texts reach Tumblr.
- Additional Fields take Tumblr Tags, Tumblr Title and Tumblr Source URL, sent as `tumblrConfigs` for every selected Tumblr blog. Tumblr Tags take one tag per line, up to 30, and a line with a comma stops the item.
- Tumblr takes no first comments, video thumbnails or image shapes, and has no analytics.
- Post > Get Many filters by Tumblr, Post > Get returns `tumblrTags`, `tumblrTitle` and `tumblrSourceUrl` on each Tumblr platform entry, and Account > Remove disconnects a Tumblr blog.

## 0.15.0

- Create and Validate post to Telegram. Telegram channels and groups connected in AdaptlyPost show up in Accounts under their chat title, and the selected ones are sent as `telegramConnectionIds`.
- A Telegram post is text up to 4096 characters, with up to 10 JPEG, PNG or WebP images (10 MB each) or one MP4 or MOV video up to 50 MB. A caption over 1024 characters goes out as its own message after the media.
- Video Thumbnails take Telegram, with an image only.
- Telegram takes no first comments or image shapes, has no fields of its own under Additional Fields, and has no analytics.
- Account > Get Many lists Telegram chats, and Account > Remove disconnects one.
- First Comments take Facebook (up to 8000 characters) and Instagram (up to 2200). They work on feed posts and Reels, not on stories. A Facebook Page or Instagram account connected before Facebook and Instagram got first comments needs one reconnect in AdaptlyPost; until then its comment fails and `firstCommentError` says so.

## 0.14.0

- Create and Validate take Instagram User Tags under Additional Fields, sent as `instagramConfigs[].userTags`. Add one row per public account to tag, up to 20, with a username and an optional X and Y from 0 to 1 measured from the top-left corner of the image. A feed image needs X and Y on every tag, a story takes both or neither, and a video ignores them and tags the account on the whole video. Tags work on one image or one video; a carousel or several stories with tags are refused.
- When Instagram refuses a tag because the account is private or does not exist, the post goes out without its tags and `instagramUntaggedUsernames` lists the refused usernames.
- Post responses may carry `instagramUserTags` and `instagramUntaggedUsernames`.
- Workflows that never set it post without tags, as before.

## 0.13.0

- Post > Validate checks a post without creating it. It takes the same fields as Create and sends them to `POST /social-posts/validate`, which runs every check Create runs, plus the ones that usually fail only at publish time: TikTok creator limits and video length, the YouTube upload quota, expired Instagram and Threads tokens, Mastodon attachment limits, Pinterest boards and X credits. Nothing is scheduled or published, and any key that can save drafts may run it.
- The output is the report: `valid` (false when any issue is an `ERROR`), `outcome` (`PUBLISH_NOW`, `SCHEDULED` or `DRAFT`), `accounts` with each account's `status` (`READY`, `WARNING` or `BLOCKED`) and its `issues`, `issues` for the post as a whole, and `notChecked`, what only the platform can decide at publish time. Branch on `valid` with an IF node before Create.
- Media URLs are copied into AdaptlyPost storage first, as Create does, so the server can inspect the files.
- When Create is refused for its content, the error now lists every issue with its account, and On Error > Continue returns them in `issues`. The error message is the same as before.

## 0.12.0

- Create post takes YouTube AI Generated under Additional Fields, sent as `youtubeConfigs[].aiGenerated`. YouTube shows its "Altered or synthetic content" label on the video. Use it for realistic content that was generated or altered, such as an AI voice, an AI avatar or edited footage that looks real. It works on videos and Shorts.
- Post responses may carry `youtubeAiGenerated`.
- Workflows that never set it post without the label, as before.

## 0.11.0

- Account > Remove disconnects an account from the workspace through `DELETE /social-accounts/{id}`, the same as removing it on the Connectors page. It works on disconnected accounts too, so a workflow can drop the account named by the Account Disconnected trigger. It takes an account ID or a Facebook page ID and returns `id`, `platform`, `displayName`, `pageId` and `removed: true`.
- Removing an account needs an Admin token. Other roles get the 403 `permission_denied` error AdaptlyPost returns. An account the workspace does not hold returns 404.

## 0.10.0

- Create post takes Facebook Image Layout and Facebook Carousel Cards under Additional Fields, sent as `facebookConfigs[].imageLayout` and `facebookConfigs[].carouselCards`. Carousel shows 2 to 5 images as swipeable cards, each opening its own link, with an optional title and description. Add one card per image, in the same order as Media URLs. Cards are sent only when the layout is Carousel.
- A carousel needs 2 to 5 images, no videos, Facebook Post Type Feed and one card per image, or AdaptlyPost refuses the post. Facebook shows the card image and title only for links to a website the page owns; for other links the post fails with the error Facebook returns.
- Workflows that never set the layout keep posting a photo grid.

## 0.9.0

- Create post takes Instagram AI Generated under Additional Fields, sent as `instagramConfigs[].aiGenerated`. Instagram shows its "AI info" label on the post. It works on images, carousels, reels and stories, and a story made with Instagram Share to Story carries the label too.
- Post responses may carry `instagramAiGenerated`.

## 0.8.0

- Create post takes Pinterest Board Name under Additional Fields, sent as `pinterestConfigs[].boardName`. It picks the board by name, which helps when the name comes from an earlier node. AdaptlyPost looks the name up among the boards of the Pinterest account when the post is created: an exact match wins, otherwise a single match that ignores case. A name that matches no board, or more than one, fails the item with AdaptlyPost's message. It never falls back to another board.
- With several Pinterest accounts, the name is sent only to the accounts that have a board with that name and the others pin to their AdaptlyPost board. A name that none of them has stops the item with an error.
- Setting both Pinterest Board and Pinterest Board Name stops the item with "Set Pinterest Board or Pinterest Board Name, not both" before anything is uploaded.
- Pinterest Board keeps working as before.

## 0.7.0

- Create post takes Wait for Result under Additional Fields, off by default. When on, the node reads `GET /social-posts/{id}/results` every 5 seconds until the post is `COMPLETED`, `PARTIAL_FAILURE` or `FAILED`, and adds `status` and `results` to the fields Create already returns. Before, the node returned as soon as the post was queued, so a platform error that came later never showed in n8n.
- A post that ends as `FAILED` or `PARTIAL_FAILURE` fails the item with each failed account and its error, for example "Publishing failed on TikTok (radiogyan): TikTok needs a video between 23 and 60 frames per second". With On Error set to Continue, the item is returned with `error`, `status` and `results` instead.
- Wait Timeout (Seconds) sets how long to wait, 300 by default. A post still publishing at the timeout fails the item with its post ID, and Post > Get Results returns the outcome later.
- A draft or a scheduled post returns right away, as before.
- A status the node does not know fails the item instead of passing as a success.

## 0.6.0

- Create post no longer fails with "Pinterest posts need a board ID" when Pinterest Board is empty. The pin goes to a board named AdaptlyPost, which is created on the Pinterest account the first time.
- Pinterest Board is a dropdown of the boards of the Pinterest accounts selected in Accounts. An ID from an expression still works, so saved workflows keep running.
- With several Pinterest accounts selected, the board is sent only to the account that owns it and the others pin to their AdaptlyPost board. A board that none of them owns stops the item with an error.
- Pinterest Link is sent without a board.
- New Account > Get Pinterest Boards operation (`GET /social-accounts/{id}/pinterest-boards`). It returns one item per board with `id`, `name`, `description`, `privacy` and `pinCount`, secret boards included.

## 0.5.0

- Create post takes Google Business Profile locations. The account picker lists them, and Additional Fields > Google Business Profile sets the post type (update, event or offer), a button (Book, Order, Shop, Learn More, Sign Up or Call) with its URL, the event title and dates, and the offer coupon code, redeem URL and terms. It is sent as `googleBusinessConnectionIds` and `googleBusinessConfigs` for every selected location.
- Create post takes First Comments, one per platform, sent as `firstComments`. LinkedIn, X, Threads, Bluesky, Mastodon and YouTube support them.
- Create post takes Video Thumbnails, an image or a video frame per platform, sent as `platformThumbnails`. An image URL is copied into AdaptlyPost storage first, like Media URLs.
- Create post takes Image Shape per platform (Instagram or TikTok) with Crop or Pad, sent as `platformAspectRatios`.
- Create post takes Instagram Share to Story, Instagram Collaborators (one username per line, up to 3) and Instagram Audio, sent in `instagramConfigs`.
- Create post takes Facebook Share to Story and Facebook Text Background ID, sent in `facebookConfigs`.
- Create post takes X Keep Links Clickable, sent as `twitterKeepLinks`. Only AppSumo lifetime deals can use it.
- Repeat takes a Yearly frequency: the post comes back on the same date every year or every N years. A series started on February 29 posts on February 28 in other years.
- New Account > Search Instagram Audio operation (`GET /social-accounts/{id}/instagram-audio`) with Audio Type (music or original sound) and an optional Search Query. It returns one item per track.
- Post Get Many can filter by Google Business Profile and Telegram. The analytics Platforms filter gains Google Business Profile and X.
- Post responses may carry the new platform fields: `firstComment`, `firstCommentStatus`, `firstCommentError`, `thumbnailUrl`, `thumbnailTimestampMs`, `mediaAspectRatio`, `mediaAspectRatioFit`, `instagramCollaborators`, `instagramAudioId`, `facebookTextFormatPresetId`, `twitterKeepLinks` and the `googleBusiness*` settings. Accounts may carry `supportsInstagramAudio`.

## 0.4.0

- Post Get Many and Recurring Post Get Many send Statuses and Platforms as repeated query keys, so the filters work. Before, n8n sent `statuses[0]=`, which the API rejected with a 400, and analytics silently ignored the Platforms filter.
- Analytics Timeseries sends the granularity the API reads (`granularity=DAILY|WEEKLY|MONTHLY`). Before, the setting was ignored and every result came back daily. Saved workflows keep working.
- Post Analytics caps Limit at 100 and gains Return All, which pages until there are no more posts.
- The trigger rejects deliveries that are missing the signature or timestamp header when a signing secret is stored.
- A 403 names the key's role, and says so when the key's creator was demoted and the key holds only that member's permissions.
- The account picker lists disconnected accounts last and marks them, and Create Post refuses them before calling the API.

## 0.3.0

- Create post takes Instagram Trial Reel under Additional Fields, sent as `instagramConfigs[].trialGraduation` for every selected Instagram account. You Share It From the Instagram App sends `MANUAL`, Instagram Shares It If It Performs Well sends `SS_PERFORMANCE`, and No Trial sends nothing. Only a single video posted as a Reel or Feed video can be a trial; a Story, image or carousel is rejected with a 400. Post responses may carry `instagramTrialGraduation` on the Instagram platform entry.

## 0.2.0

- Create post takes a Repeat option group: Frequency (Daily, Weekly, Monthly), Repeat Every (1 to 30), Weekdays for weekly posts, and Ends (Never, On Date with End Date, After Number of Posts with Number of Posts from 2 to 365). It is sent as `recurrence` only when a Frequency is set, with the end date as YYYY-MM-DD. A recurring post needs a future Scheduled At and cannot be a draft or include TikTok. The response carries `recurringPostId`.
- New Recurring Post resource with Get, Get Many (Return All, Limit, Statuses filter), Pause, Resume and Delete.
- Post objects may carry `recurringPostId` and `occurrenceAt`.

## 0.1.5

- Retry Failed Platforms works again: the API now retries every failed platform of the post when the request names none.
- API keys now carry a workspace role (Admin, Editor, Contributor, Viewer). A 403 `permission_denied` response shows the server message, the required permission and the key's role instead of a generic HTTP error, and never asks you to reconnect. With Continue On Fail the output item carries `code`, `requiredPermission` and `role`.
- A 401 `token_issuer_lost_access` response explains that the key was revoked because its creator left the workspace.
- Create post takes the Document content type for LinkedIn document posts: exactly one PDF, PPT, PPTX, DOC or DOCX file (max 100 MB, 300 pages) in Media URLs. Media URLs now accept those file types, and the uploaded file keeps its extension.
- Create post takes LinkedIn Document Title under Additional Fields, sent as `linkedinConfigs[].documentTitle` for every selected LinkedIn account (up to 100 characters, defaults to the file name, ignored for other content types). Post responses may carry `linkedinDocumentTitle` on the LinkedIn platform entry.
- Credential and field text say that scheduling, publishing and retrying need an Editor or Admin key, that a Contributor key can only save drafts, and that the trigger node needs an Editor or Admin key to register its webhook.

## 0.1.4

- Post gains an Unschedule operation that turns a scheduled or dated draft post back into an undated draft.

## 0.1.3

- Create post and the account lists take Mastodon accounts on any server.

## 0.1.2

- Create post takes Image Alt Texts, one line per image, sent to the platforms that support alt text.

## 0.1.1

- First release published from GitHub Actions with npm provenance.

## 0.1.0

- Initial release.
