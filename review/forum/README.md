# JOBBDAX members' board — staging review only

**Do not merge or deploy this directory as a public feature, and never apply the SQL to the live Supabase project yet.** The review branch is separate from editorial magazine changes. No current login, saved jobs, applications, or public pages are modified. There is no navigation link and no active backend. The HTML defaults to an explicit disabled state with no network calls. It contains no production Supabase key. Browser noindex is defense in depth, not access control.

## Implemented
- New private schema `jd_forum_private` for posts, verified member aliases, moderators, reports, blocks and rate events; RLS enabled on all six tables, no client table grants or policies. Client-facing RPCs only; anon execution revoked.
- Verified accounts via auth.uid() + confirmed email checked from auth.users on each RPC. Generated alias only, author/reporter UUID and addresses not exposed in read result. No own page content exposed to clients other than its owner. No fake member accounts.
- New top-level post defaults to private; unchecked sharing box. Owner may choose to submit to community moderation at creation or later. Community members may read only approved content, and replies are also pending moderation. Public anonymous read never enabled.
- Reporting, block/unblock by alias, rate limits serialized per actor, moderation queue with reason categories, approve/reject/remove/lock/dismiss reports. UI escapes member text via textContent. No file uploads. User can remove their own text. Deleted accounts cascade through forum data; this also currently deletes threads/replies linked to that user's removed top-level post; decide whether that retention behavior should be revised before launch.
- No changes to existing JOBBDAX account deletion/export. Before launch, integrate forum data export/account deletion behavior and update privacy/terms, retention, dispute/report process and actual moderator ownership. Review legal and product handling with site owner.

## Safe staging activation
1. Establish a separate staging Supabase project or isolated local database with temporary verified test accounts A, B and moderator M. Do not copy production personal data. Apply 001_review_only.sql only to staging after independently reviewing SQL and role grants. Seed the moderator table with M's staging UUID via approved restricted admin action, not self-service.
2. Stage-specific test HTML must load existing official Supabase v2 SDK and a staging-only config before the inline application script:
   - `window.JD_FORUM_STAGING_CONFIG={ enabled:true,url:'<separate staging project URL>',publishableKey:'<staging publishable key>',loginUrl:'<staging sign-in page>' }`
   - use a separate staging login page and domain; never use live JOBBDAX personal accounts or keys for testing. Do not configure production or expose service role/secret keys. The shipped guard refuses canonical jobbdax.pages.dev and currently known production Supabase project.
3. Run all acceptance checks below, including real SQL calls as authenticated/anon roles. Explicitly verify no production RPC calls occurred. Only after owner approves privacy policy, staffing moderation and successfully completed security tests should a separate launch change link the forum in existing account menu and configure it for production.

## Local validation, 24 Dec 2026

The complete migration was executed successfully against ephemeral PostgreSQL/WASM (PGlite) with synthetic auth.users fixtures and explicit anon/authenticated DB roles. 17 checks passed: private owner access; nonowner private visibility and share denial; moderator private denial; unauthorized moderation denial; pending hidden; moderator queue; pseudonymized approval; pending reply hidden; locked reply denied; block hides; block list; unblock restores; report reasons available to moderator; removal hidden; unverified and anonymous denied. Frontend JS parsed successfully. Supabase REST/staging and real member authentication remain untested. No production DB reads/writes or data copies.

## Acceptance checks (NOT yet run against staging DB)
- No config, malformed config, or production hostname/config: disabled review card; zero Supabase factory calls. Signed-out and unverified users denied. Anonymous cannot call public RPCs or read private tables.
- A saves private post; A can see it via own read, B and M cannot see it in feed nor queue; B cannot share/delete A's post by guessing UUID. Own author identity is never returned beyond generated alias/mine flag.
- A submits private post for review; state pending, still no feed result. B cannot moderate. M approves, B sees post with pseudonymous alias; M cannot see A's still-private notes. A posts further private note which remains invisible.
- B submits reply to approved thread; B sees pending reply in own view; A cannot see it in thread until M approves. M locks thread; all future replies rejected. M can remove approved post and reports; removed parent and replies become invisible to community.
- B reports approved A post, moderator sees reason only, never email/reporter UUID. B blocks A; mutual feed visibility blocked, B can unblock through list. Neither can block own post. Repeated reporting is idempotent and grants no moderation.
- Confirm rate limit after 8 actions/10 min or 30/day, concurrency (parallel requests cannot bypass per-user transaction lock), anonymous/private/auth tests, input max lengths. HTML entered as text does not execute.
- Export/erase policy and UI audit: confirm private contents not leaked, no history exposed to moderator other than pending/approved, no browser/local cache of private post bodies, mobile and keyboard navigation. Clarify report retention, community rules, how to appeal and who actually responds. No automatic public publishing.

## Future images (not activated)

Text only in this MVP. Before images can be posted, use a separate site-specific private storage bucket, server-side magic-byte validation and small size/type limits, server-side decode/re-encode to strip EXIF, per-user quotas, owner access while private, moderator review and restricted-member signed URLs only after approval. Include owner deletion, parent removal, report handling and retention cleanup. Never use public buckets or automatic publication. No upload control is included in this branch.
