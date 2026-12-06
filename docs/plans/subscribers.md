# Subscriber list plan

Visitors join an email newsletter from a popup. Email is required. A phone number is optional, and a visitor who gives one can tick a separate box agreeing to texts once texting starts. Version one sends email only. Yazmine sends announcements from Kit. A Neon Postgres database is the single source of truth for every contact and every consent. Kit mirrors the email-subscribed contacts, including the phone number and SMS opt-in as custom fields so Yazmine can see them. Opt-outs that start in Kit come back through a webhook and land in the database. The program enforces one rule. No message goes to a contact whose consent row for that channel is missing or opted out.

PRs in order. SUB-1 builds the contact store. SUB-2 adds the signup popup and the Kit mirror. SUB-3 adds the Kit webhook and the daily repair job. SUB-4, text blasts through Twilio, is deferred past version one and kept at the end of this plan for later.

## How to read this

One box is one unit of work. Every box names the evidence that checks it. A nested box is a sub-step of the box above it. Check a box only when its evidence exists, a file, a log line, a screenshot, a test run, or a SHA. The body is a how-to. The appendices explain and record.

The program runs `skills/poteto-mode/playbooks/autopilot-stack.md` from the installed plugin. The PRs are sequenced and the operator lands them, so every PR stops at stack-ready. The stack bases on `staging`. The operator merges every PR.

Tests alone are not sufficient verification. A PR is verified only when its unit, live, and perf boxes are all checked.

## Program checklist

### Arm the program

- [ ] State the protocol and this plan to the operator, then stop. Start execution only on the operator's explicit go.
- [ ] On the operator's go, write this exact text into the standing orders and restate it in your todolist. "Plan `docs/plans/subscribers.md`. PRs SUB-1, SUB-2, SUB-3 in that order, stacked on `staging`. SUB-4 is deferred and out of scope. A PR is verified only when its unit, live, and perf boxes are all checked. The operator merges every PR. Done when all three PRs are stack-ready with a clean verdict at their head SHA."
- [ ] Read these from the installed plugin at program start. Re-read them at every tick.
  - [ ] `skills/poteto-mode/playbooks/autopilot-stack.md`
  - [ ] `skills/swarm/SKILL.md`
  - [ ] `skills/claude-in-chrome/SKILL.md`, the driver for every browser lane.
  - [ ] `skills/poteto-mode/playbooks/opening-a-pr.md`
  - [ ] `skills/principle-model-the-domain/SKILL.md`
  - [ ] `skills/principle-boundary-discipline/SKILL.md`
  - [ ] `skills/principle-make-operations-idempotent/SKILL.md`
- [ ] Arm the 30-minute audit tick as a real `/loop` in dynamic mode, which schedules its own wake-up rather than blocking on a sleep. Never leave the cadence to memory.
- [ ] Use this tick prompt, verbatim. "Re-read the execution playbook from the installed plugin and the standing objective. Audit the operation against both and fix drift in this tick. Probe every active lane and judge progress by side effects only. Stand down a stuck lane and dispatch its replacement now. Then post a short status message to the operator in chat only when the audit found a tracked change that no earlier status message reported, such as a PR opened, a code-ready head, a round launched or closed, a verdict, a merge, a stuck agent and the action taken, a blocker added or cleared, or a decision only the operator can make. Name every such change and nothing else. Do not repeat a table, the merged list, or an unchanged blocker. If the audit found none, end the turn with no reply text. Either way, log this tick's row in your decision trail. The row names the items reported, or none."
- [ ] On the operator's hold or stand-down, send every owner a zero-writes order at once.

### Operator items outside the stack

These need the operator's accounts.

- [x] Provision Neon Postgres through the Vercel Marketplace on project `lusciousbyyazmine`. Evidence is `DATABASE_URL` in `vercel env ls`. Pull it into `.env.local` with `vercel env pull`.
- [x] Create a Kit account and an API key with write access. Evidence is `KIT_API_KEY` in `vercel env ls`.
- [x] In Kit, create the custom fields `phone` and `sms_opt_in`. Evidence is field IDs 1458857 and 1458858 in `GET /v4/custom_fields`.
- [x] Set `KIT_API_KEY` per environment. Evidence is `KIT_API_KEY` in `vercel env ls` for Development, Preview, and Production.
- [x] Set `CRON_SECRET` in `vercel env` for Production and Preview.
- [ ] After SUB-3 deploys, run `scripts/kit-register-webhook.mjs` and set `KIT_WEBHOOK_SECRET` from its output.

### Spawn owners

- [ ] Spawn one owner per PR with the full lifecycle the execution playbook names.
- [ ] Follow this dependency graph. Base each PR on its parent branch.
  - [ ] SUB-1 is first. It branches from `staging`.
  - [ ] SUB-2 after SUB-1.
  - [ ] SUB-3 after SUB-2.
- [ ] Hold the file boundaries. SUB-1 touches only `db/**`, `api/_db.ts`, `api/_contacts.ts`, `api/_contacts.test.ts`, `scripts/db-migrate.mjs`, `vite.config.ts`, `package.json`, `package-lock.json`, and `.env.example`. SUB-2 touches only `api/subscribe*.ts`, `api/_kit.ts`, `src/signup/**`, `src/components/SignupModal*`, `src/components/Footer.tsx`, and `src/App.tsx`. SUB-3 touches only `api/kit-webhook*.ts`, `api/cron/**`, and `vercel.json`. A PR that needs a line in another PR's file reports it to the root instead.
- [ ] Hold the review gate. SUB-2 changes an interaction. It waits for the operator's review in chat with screenshots and a video before merge.

### PR mechanics, for every PR

- [ ] Resolve the forge once. Default to `gh`; if `command -v origin` succeeds and Origin can resolve the repository, use `origin pr` for every PR operation. Record any fallback to `gh`. Never require `gt`.
- [ ] Open the PR ready, never draft, with `origin pr create --status open --base <base-branch>` or `gh pr create --base <base-branch>` according to the resolved forge. A stack child targets its parent branch.
- [ ] Run `npm run lint`, `npx tsc -b`, and `npm test` once before the PR-facing push. Push with hooks on.
- [ ] Run `/deslop` before each commit and `/no-comments` before review.
- [ ] Triage every review-bot and security-reviewer comment per `../references/bugbot-triage.md`.
- [ ] Before the code-ready report and babysit, and again after merge prep, record the base and head SHAs prepared by the topology owner under the execution playbook.

### Verdict and merge, for every PR

- [ ] At the code-ready head SHA and at each later push that changes the patch, run the swarm per `skills/swarm/SKILL.md`. One gates lane. The ten live lanes from the PR's **Verify, live** block. The perf lane from its **Verify, perf** block. Two or more audit lanes, each with its own focus, that read the diff and the receipts and distrust the PR body. The root audits the receipts in the merge-ready report before the verdict.
- [ ] Clean only when every lane is `PASS`. Findings go back to the owner, including a defect that a lane filed as a note. A new head gets a fresh swarm and a fresh verdict, except for results that stay valid under the patch-id rule in `playbooks/shipping.md`.
- [ ] Append on a clean verdict. The root appends the PR to the `staging` stack and never merges. A verdict carries over a rebase only when the patch-id rule in `playbooks/shipping.md` holds.

### Boot recipe, for every live lane

Each live lane runs in its own worktree at the PR head. Drive through the skill path or exact commands recorded in this boot recipe.

- [ ] `git fetch origin <head-branch> && git checkout <head SHA>`.
- [ ] Copy `.env.local` from the primary checkout. Set `DATABASE_URL` to a Neon branch created for the lane with `neonctl branches create --name swarm-<pr-id>-<n>`, so lanes never share rows. Run `node --env-file=.env.local scripts/db-migrate.mjs`.
- [ ] Run `npm ci && npx vite --port 52<n>0 --strictPort`. Wait for `ready in` in the log.
- [ ] Drive the browser only through the `claude-in-chrome` skill. Drive the API only with `curl` against `http://localhost:52<n>0/api/...`. Read-only diagnostics are the Vite terminal log and `psql "$DATABASE_URL"` `SELECT` queries.
- [ ] Save every screenshot to `/tmp/swarm-<pr-id>/worker-<n>/<slug>.png` and return the paths with the report.

## Build the contact store (SUB-1)

**Depends on.** None.

**Files.**

- [ ] Create `db/schema.sql`.
- [ ] Create `scripts/db-migrate.mjs`.
- [ ] Create `api/_db.ts`.
- [ ] Create `api/_contacts.ts`.
- [ ] Create `api/_contacts.test.ts`.
- [ ] Edit `vite.config.ts`.
- [ ] Edit `package.json`.
- [ ] Edit `.env.example`.

**Build.**

- [ ] Write `db/schema.sql` with the `contacts` table per Appendix E. The `blasts` and `blast_recipients` tables wait for SUB-4. Every statement uses `IF NOT EXISTS` so the migration reruns safely.
- [ ] Write `scripts/db-migrate.mjs`. It applies `db/schema.sql` to `DATABASE_URL` with `@neondatabase/serverless` and prints `schema applied`.
- [ ] Write `api/_db.ts`. It exports one `sql` tagged-template function. Production uses `neon(process.env.DATABASE_URL)`. Tests inject an in-memory `@electric-sql/pglite` instance with the same schema.
- [ ] Write `api/_contacts.ts` around the types in Appendix E. Export `parseSignup(body)`, which returns a `Signup` or a field error, and `recordSignup(signup, meta)`, which upserts per the merge rule in Appendix E. Export `markEmailOptOut(email, at)` and `kitPending()`. The SMS opt-out functions wait for SUB-4.
- [ ] Brand `Email` and `E164Phone` in `parseSignup`. Accept US numbers only and normalize to `+1XXXXXXXXXX`.
- [ ] Teach the `apiRoutes` plugin in `vite.config.ts` to forward the request's real headers and raw body, so the signed Kit webhook in SUB-3 verifies in dev.
- [ ] Add `DATABASE_URL` to `.env.example`.

**You see.**

- [ ] `node --env-file=.env.local scripts/db-migrate.mjs` prints `schema applied` twice in a row without error.
- [ ] `psql "$DATABASE_URL" -c '\d contacts'` lists the check constraint `contacts_has_channel`.

**Verify, unit.** Tests alone are not sufficient verification. A PR is verified only when its unit, live, and perf boxes are all checked.

- [ ] `api/_contacts.test.ts` gains a case per merge rule in Appendix E. An email-only signup, an email and phone signup with SMS consent, a signup that matches an existing email, one that matches an existing phone, one that matches two different rows, and a re-consent after opt-out that clears `*_opted_out_at`. Run `npm test`.
- [ ] `parseSignup` rejects a body with no email, an SMS opt-in without a phone, a non-US phone, and a malformed email. Run `npm test`.
- [ ] A phone given without the SMS box stores the phone with a null `sms_consent_at`. Run `npm test`.

**Verify, live.** Tests alone are not sufficient verification. A PR is verified only when its unit, live, and perf boxes are all checked. Ten lanes on the configured `swarm workers` model at the PR head, per the boot recipe.

- [ ] Lane 1. Regression lane against trunk. Load the site at trunk and at head and book a demo appointment through `/api/book`. Trunk has no contact store, so gate the added migration on head and the unchanged booking flow on both. Save `booking.png`. Pass when both bookings return 200 and the head migration prints `schema applied`.
- [ ] Lane 2. Run the migration three times on a fresh branch. Save `migrate.png` of the terminal. Pass when all three print `schema applied` and `\dt` lists exactly the `contacts` table.
- [ ] Lane 3. Insert a row with neither email nor phone through `psql`. Save `constraint.png`. Pass when Postgres rejects it with `contacts_has_channel`.
- [ ] Lane 4. Call `recordSignup` through a `node --env-file` one-liner with an email-only signup. Save `email-only.png`. Pass when one row exists with `kit_sync_pending = true`.
- [ ] Lane 5. Same as lane 4 with an email, a phone, and SMS consent. Save `email-phone.png`. Pass when one row exists with the phone in E.164 form, `sms_consent_text` set, and `kit_sync_pending = true`.
- [ ] Lane 6. Sign up the same email twice with different first names. Save `dedupe.png`. Pass when one row exists with the second first name.
- [ ] Lane 7. Opt out a phone with `markSmsOptOut`, then sign it up again. Save `reconsent.png`. Pass when `sms_opted_out_at` is null and `sms_consent_at` is the newer timestamp.
- [ ] Lane 8. POST a form-encoded body to a throwaway dev route through the patched `apiRoutes` plugin. Save `raw-body.png`. Pass when the handler echoes the exact raw bytes and the original `Content-Type`.
- [ ] Lane 9. Load the full site in the browser. Save `site.png`. Pass when every existing section renders and the console has no errors.
- [ ] Lane 10. Run `npm run build`. Save `build.png`. Pass when the build exits 0 and `dist/` contains no `@electric-sql/pglite` code.

**Verify, perf.** Tests alone are not sufficient verification. A PR is verified only when its unit, live, and perf boxes are all checked.

- [ ] Metric. Main JS bundle size in bytes at trunk and head. Also the wall time of `recordSignup` against Neon, which only head has.
- [ ] Probe. Run `npm run build` and record the size of `dist/assets/index-*.js`, alternating trunk and head three times. On head, time 20 `recordSignup` calls against the lane's Neon branch.
- [ ] Baseline. Record the trunk bundle size first.
- [ ] Rule. Fail when the head bundle is more than 1 KB larger than trunk. Fail when the `recordSignup` p95 exceeds 300 ms.

**Review gate.** None. SUB-1 is not review-gated.

**Merge.**

- [ ] Root's clean verdict at the exact head SHA.
- [ ] Bugbot triage done.
- [ ] Base and verdict are current under the execution playbook and the patch-id rule in `playbooks/shipping.md`.
- [ ] The root appends SUB-1 to the `staging` stack and the operator lands it bottom-up.

## Add the signup popup and mirror email to Kit (SUB-2)

**Depends on.** SUB-1.

**Files.**

- [ ] Create `api/subscribe.ts`.
- [ ] Create `api/subscribe.test.ts`.
- [ ] Create `api/_kit.ts`.
- [ ] Create `src/signup/promptState.ts`.
- [ ] Create `src/signup/promptState.test.ts`.
- [ ] Create `src/components/SignupModal.tsx`.
- [ ] Create `src/components/SignupModal.module.css`.
- [ ] Edit `src/components/Footer.tsx`.
- [ ] Edit `src/App.tsx`.

**Build.**

- [ ] Write `api/_kit.ts`. `upsertKitSubscriber(contact)` calls `POST https://api.kit.com/v4/subscribers` with the `X-Kit-Api-Key` header and returns the subscriber `id`. It sends `fields.phone` and `fields.sms_opt_in` (`yes` or `no`), so Yazmine sees both in Kit. Outside production it also tags the subscriber `test-signup`, because the development, preview, and production keys all point at the one live Kit account. `isKitConfigured()` returns false without `KIT_API_KEY`, and the module then logs instead of calling, matching the demo mode in `api/_google.ts`.
- [ ] Write `POST` in `api/subscribe.ts`. Parse with `parseSignup`. Reject a filled honeypot field with 200 and no write. Call `recordSignup` with the request IP and the exact consent text. Call `upsertKitSubscriber` and set `kit_subscriber_id`, `kit_synced_at`, and `kit_sync_pending = false`. A Kit failure leaves `kit_sync_pending = true` and still returns 200.
- [ ] Register `/api/subscribe` in `API_ROUTES` in `vite.config.ts` and add `'src/signup/*.test.ts'` to the `test` script in `package.json`. These are the two lines SUB-2 adds outside its boundary, and the root approves them.
- [ ] Write `src/signup/promptState.ts` per the prompt state in Appendix E. `readPromptState()` and `writePromptState()` wrap `localStorage` in try/catch and fall back to memory for the session when storage throws. `shouldPrompt(state, now)` is a pure function. It returns false for `joined`, false for `dismissed` within 30 days, and true otherwise.
- [ ] Build `SignupModal` on a native `<dialog>` opened with `showModal()`, so focus trapping, the backdrop, and Escape come from the browser. Fields are first name, a required email, and an optional phone. The SMS checkbox appears only once the phone field has a value, and its label is the consent text in Appendix E, verbatim. Submitting the form is the email consent, so there is no email checkbox. Mobile-first CSS from `src/styles/tokens.css`, a full-width sheet on phones and a centered card from the first desktop breakpoint. The submit label names the action, "Sign me up". The close button is an X with `aria-label="Close"`.
- [ ] Wire the outcomes. A successful submit writes `joined` and replaces the form with a line naming what they signed up for. The X, Escape, or a backdrop click writes `dismissed` with the current time.
- [ ] In `src/App.tsx`, lazy-load `SignupModal` with `React.lazy` and open it 4 seconds after load when `shouldPrompt` is true. The delay keeps the popup from covering the page before it paints.
- [ ] Add a text link in `src/components/Footer.tsx` that reads "Get texts and emails from Yazmine". It opens the same modal regardless of the stored state, so someone who dismissed it can still join.

**You see.**

- [ ] A first visit shows the popup after 4 seconds. Submitting an email and a phone with the SMS box ticked shows the success line, the Vite log prints `POST /api/subscribe 200`, and the contact appears in Kit's subscriber list with `phone` and `sms_opt_in = yes`.
- [ ] A reload after joining, or after closing with the X, shows no popup.

**Verify, unit.** Tests alone are not sufficient verification. A PR is verified only when its unit, live, and perf boxes are all checked.

- [ ] `src/signup/promptState.test.ts` covers no stored state prompting, `joined` never prompting, `dismissed` 29 days ago not prompting, `dismissed` 31 days ago prompting, corrupt JSON prompting, and a throwing `localStorage` falling back to memory. Run `npm test`.
- [ ] `api/subscribe.test.ts` covers a valid signup, a missing email returning 400, the Kit request carrying `phone` and `sms_opt_in`, a filled honeypot writing no row, and a Kit failure leaving `kit_sync_pending = true` with a 200 response. Kit is stubbed through an injected `fetch`. Run `npm test`.

**Verify, live.** Tests alone are not sufficient verification. A PR is verified only when its unit, live, and perf boxes are all checked. Ten lanes on the configured `swarm workers` model at the PR head, per the boot recipe.

- [ ] Lane 1. Regression lane against trunk. Load the home page in a fresh profile at trunk and at head at 390 px width, and wait 6 seconds. Trunk has no popup, so gate the popup on head and the unchanged page under it on both. Save `first-visit-390.png`. Pass when the page under the popup matches trunk and head shows the popup after about 4 seconds.
- [ ] Lane 2. In a fresh profile, sign up with email only at 390 px, then reload. Save `email-only.png`. Pass when the success line shows, the row has `kit_subscriber_id` set, and the reload shows no popup.
- [ ] Lane 3. In a fresh profile, type a phone, tick the SMS box, and sign up. Save `email-phone.png`. Pass when the success line shows and the Kit subscriber has `phone` set and `sms_opt_in = yes`.
- [ ] Lane 4. In a fresh profile, close the popup with the X, then reload twice. Save `dismissed.png`. Pass when neither reload shows the popup and `localStorage` holds `dismissed` with a timestamp.
- [ ] Lane 5. Set the stored `dismissed` timestamp to 31 days ago and reload. Save `dismiss-expired.png`. Pass when the popup shows again.
- [ ] Lane 6. After dismissing, click the footer link. Save `footer-reopen.png`. Pass when the popup opens and a signup succeeds.
- [ ] Lane 7. Submit with the email empty, then enter `+44 20 7946 0958` as the phone. Save `field-errors.png`. Pass when the email field shows the required error, the SMS box stays hidden until the phone has a value, the phone field shows the US-only error, and no request is sent for either.
- [ ] Lane 8. Set `KIT_API_KEY` to a bad value and sign up by email. Save `kit-down.png`. Pass when the user sees success and the row has `kit_sync_pending = true`.
- [ ] Lane 9. At 1280 px width, use only the keyboard. Tab through every control, then press Escape. Save `keyboard.png`. Pass when focus stays inside the popup, every control is reachable with visible focus, Escape closes it, and focus returns to the page.
- [ ] Lane 10. Open the site in a private window with storage blocked. Save `no-storage.png`. Pass when the popup shows once, closing it keeps it closed for the session, and the console has no uncaught errors. Also fill the honeypot through devtools and submit, and pass when the response is 200 and no row is written.

**Verify, perf.** Tests alone are not sufficient verification. A PR is verified only when its unit, live, and perf boxes are all checked.

- [ ] Metric. Main JS bundle size and Largest Contentful Paint at trunk and head. Also the end-to-end time from submit click to the success line, which only head has.
- [ ] Probe. Build at trunk and head, alternating three times, and record the size of `dist/assets/index-*.js`. Measure LCP with a Lighthouse mobile run at trunk and head, alternating three times. On head, time ten submits in the browser with Kit configured.
- [ ] Baseline. Record the trunk bundle size and LCP first.
- [ ] Rule. Fail when the head main bundle grows more than 2 KB over trunk, since the modal ships as its own lazy chunk. Fail when head LCP is more than 100 ms worse than trunk. Fail when the submit-to-success p95 exceeds 1500 ms.

**Review gate.** The operator reviews before merge.

- [ ] Copy lane 1 and lane 2 screenshots into `docs/plans/media/SUB-2-review-popup.png` and `docs/plans/media/SUB-2-review-success.png`.
- [ ] Record a 30 to 60 second video at phone width of a first visit, the popup appearing, a dismissal, a reload, and a signup from the footer link, in a lane worktree. Save it as `docs/plans/media/SUB-2-review.mp4`.
- [ ] Post the screenshots and the video in chat. Stop at merge-ready. Wait for the operator's click.

**Merge.**

- [ ] Root's clean verdict at the exact head SHA.
- [ ] Bugbot triage done.
- [ ] Base and verdict are current under the execution playbook and the patch-id rule in `playbooks/shipping.md`.
- [ ] The root appends SUB-2 to the `staging` stack and the operator lands it bottom-up.

## Receive Kit opt-outs and repair the mirror daily (SUB-3)

**Depends on.** SUB-2.

**Files.**

- [ ] Create `api/kit-webhook.ts`.
- [ ] Create `api/kit-webhook.test.ts`.
- [ ] Create `api/cron/sync-kit.ts`.
- [ ] Create `vercel.json`.
- [ ] Create `scripts/kit-register-webhook.mjs`.

**Build.**

- [ ] Confirm the event names and the signed content against Kit's verifying-signatures and event-types pages. Record the URLs in the PR body.
- [ ] Write `POST` in `api/kit-webhook.ts`. Verify `X-Kit-Signature` as HMAC-SHA256 of the raw body with `KIT_WEBHOOK_SECRET`, compared with `timingSafeEqual`. Reject a bad signature with 401. For each event, read `data.subscriber.state`. Map `cancelled`, `bounced`, and `complained` to `markEmailOptOut`. Ignore every other state. Return 200 for unknown event types so Kit stops retrying.
- [ ] Write `GET` in `api/cron/sync-kit.ts`. Require `Authorization: Bearer ${CRON_SECRET}`. Upsert every row from `kitPending()` to Kit, clearing the pending flag on success.
- [ ] Write `vercel.json` with `{ "cleanUrls": true, "crons": [{ "path": "/api/cron/sync-kit", "schedule": "0 9 * * *" }] }`.
- [ ] Write `scripts/kit-register-webhook.mjs`. It calls `POST /v4/webhook_endpoints` with the production URL and the four subscriber events, then prints the `whsec_` secret once for `vercel env add KIT_WEBHOOK_SECRET`.

**You see.**

- [ ] Unsubscribing a test address from a Kit email sets `email_opted_out_at` on its row within a minute, and the Vercel log shows `POST /api/kit-webhook 200`.

**Verify, unit.** Tests alone are not sufficient verification. A PR is verified only when its unit, live, and perf boxes are all checked.

- [ ] `api/kit-webhook.test.ts` covers a valid signature with an unsubscribe event, a bad signature returning 401, a bounce, an unknown event type returning 200 with no write, and the same delivery twice leaving one opt-out timestamp. Run `npm test`.
- [ ] The cron handler rejects a missing bearer token and clears the pending flag on success. Run `npm test`.

**Verify, live.** Tests alone are not sufficient verification. A PR is verified only when its unit, live, and perf boxes are all checked. Ten lanes on the configured `swarm workers` model at the PR head, per the boot recipe.

- [ ] Lane 1. Regression lane against trunk. Sign up by email through the popup at head and by direct `curl` to `/api/subscribe` at the SUB-2 trunk. Trunk has no webhook, so gate the opt-out round trip on head and the signup on both. Save `signup.png`. Pass when both signups succeed and head records an opt-out from a signed delivery.
- [ ] Lane 2. POST a correctly signed unsubscribe payload with `curl`. Save `unsub.png`. Pass when the response is 200 and `email_opted_out_at` is set.
- [ ] Lane 3. POST the same payload with one byte changed. Save `bad-sig.png`. Pass when the response is 401 and the row is unchanged.
- [ ] Lane 4. POST a signed `bounced` payload. Save `bounce.png`. Pass when the row is opted out.
- [ ] Lane 5. POST a signed payload with an unknown event type. Save `unknown.png`. Pass when the response is 200 and no row changes.
- [ ] Lane 6. POST one signed delivery twice. Save `replay.png`. Pass when the opt-out timestamp equals the first delivery's.
- [ ] Lane 7. Set three rows to `kit_sync_pending = true` and call the cron route with the secret. Save `cron.png`. Pass when all three clear and Kit lists all three.
- [ ] Lane 8. Call the cron route without the secret. Save `cron-noauth.png`. Pass when the response is 401.
- [ ] Lane 9. Opt out by email, then sign up again through the popup. Save `resubscribe.png`. Pass when the outcome matches the Appendix C finding on Kit reactivation, and the database row shows the new consent.
- [ ] Lane 10. Run `vercel build` and inspect `.vercel/output/config.json`. Save `cron-config.png`. Pass when it lists the cron at `0 9 * * *`.

**Verify, perf.** Tests alone are not sufficient verification. A PR is verified only when its unit, live, and perf boxes are all checked.

- [ ] Metric. Webhook handler response time and cron run time for 500 pending rows. Trunk has neither, so both are absolute budgets.
- [ ] Probe. Time 20 signed webhook POSTs with `curl -w '%{time_total}'`. Seed 500 pending rows on the lane branch with Kit stubbed at 100 ms per call and time one cron run.
- [ ] Baseline. Record that trunk has no webhook or cron route.
- [ ] Rule. Fail when the webhook p95 exceeds 500 ms. Fail when the 500-row cron run exceeds 60 s, which leaves headroom under the 300 s function limit.

**Review gate.** None. SUB-3 is not review-gated.

**Merge.**

- [ ] Root's clean verdict at the exact head SHA.
- [ ] Bugbot triage done.
- [ ] Base and verdict are current under the execution playbook and the patch-id rule in `playbooks/shipping.md`.
- [ ] The root appends SUB-3 to the `staging` stack and the operator lands it bottom-up.

## Later, send text blasts from the admin page (SUB-4)

**Depends on.** SUB-3, and the operator's go after version one ships. Deferred out of the current program. Before starting it, add the operator items it needs, which are a Twilio account and number, a Messaging Service with Advanced Opt-Out on, A2P 10DLC registration, and `ADMIN_PASSWORD`. Add the `blasts` and `blast_recipients` tables from Appendix E, and `markSmsOptOut`, `markSmsOptIn`, and `smsRecipients()` to `api/_contacts.ts`.

**Files.**

- [ ] Create `api/_twilio.ts`.
- [ ] Create `api/sms-webhook.ts`.
- [ ] Create `api/sms-webhook.test.ts`.
- [ ] Create `api/blast.ts`.
- [ ] Create `api/blast.test.ts`.
- [ ] Create `api/admin-stats.ts`.
- [ ] Create `admin.html`.
- [ ] Create `src/admin/main.tsx`.
- [ ] Create `src/admin/Admin.tsx`.
- [ ] Create `src/admin/Admin.module.css`.

**Build.**

- [ ] Write `api/_twilio.ts`. `sendSms(to, body)` posts to the Twilio Messages API with `MessagingServiceSid` and returns the message SID. `verifyTwilioSignature(url, params, header)` implements Twilio's HMAC-SHA1 scheme with `TWILIO_AUTH_TOKEN`.
- [ ] Write `POST` in `api/sms-webhook.ts`. Verify `X-Twilio-Signature` and reject a bad one with 403. Read `OptOutType` from the form body. `STOP` calls `markSmsOptOut`. `START` calls `markSmsOptIn`. Reply with empty TwiML, because Twilio's Advanced Opt-Out already sends the confirmation text.
- [ ] Write `POST` in `api/blast.ts`. Require `Authorization: Bearer ${ADMIN_PASSWORD}` compared with `timingSafeEqual`. Take `{ blastId, body }`, where the client mints `blastId` once per compose. Insert the `blasts` row with `ON CONFLICT DO NOTHING`. Insert one `blast_recipients` row per `smsRecipients()` contact. Send to rows with a null `twilio_sid`, ten at a time, writing each SID as it returns. A retry with the same `blastId` sends only to the rest.
- [ ] Write `GET` in `api/admin-stats.ts` behind the same bearer check. Return SMS and email subscriber counts and the last ten blasts.
- [ ] Add `admin.html` as a second Vite entry in `vite.config.ts`, so `/admin` serves under `cleanUrls` and the admin code stays out of the public bundle. This is the second line outside a boundary, and the root approves it. Add `<meta name="robots" content="noindex">`.
- [ ] Build `Admin`. A password field kept in `sessionStorage`, the subscriber counts, a message box with a character and segment count, and a send button labeled with the count, for example "Text 214 subscribers". The send button asks for a second click to confirm. After sending, show sent and failed counts and the blast history.

**You see.**

- [ ] On the admin page, sending "Test" to a list holding only the operator's phone delivers one text, and the history shows the blast with one recipient.

**Verify, unit.** Tests alone are not sufficient verification. A PR is verified only when its unit, live, and perf boxes are all checked.

- [ ] `api/sms-webhook.test.ts` covers a valid STOP, a valid START, a bad signature returning 403, and a plain inbound message changing nothing. Run `npm test`.
- [ ] `api/blast.test.ts` covers a wrong password returning 401, a blast skipping opted-out contacts, and a retry with the same `blastId` after a mid-run failure sending each recipient exactly once. Twilio is stubbed through an injected `fetch`. Run `npm test`.

**Verify, live.** Tests alone are not sufficient verification. A PR is verified only when its unit, live, and perf boxes are all checked. Ten lanes on the configured `swarm workers` model at the PR head, per the boot recipe. Lanes send through Twilio test credentials and the magic number `+15005550006` unless a lane names the operator's phone.

- [ ] Lane 1. Regression lane against trunk. Load `/` and `/admin` at trunk and at head. Trunk has no admin page, so gate the admin flow on head and the unchanged home page on both. Save `admin-login.png`. Pass when the home page matches on both and head shows the password prompt at `/admin`.
- [ ] Lane 2. Enter a wrong password. Save `wrong-pass.png`. Pass when the page shows an error and no counts.
- [ ] Lane 3. Log in with three SMS subscribers seeded, one opted out. Save `counts.png`. Pass when the page reads two SMS subscribers.
- [ ] Lane 4. Send a blast. Save `sent.png`. Pass when the page reports two sent and `blast_recipients` holds two rows with SIDs.
- [ ] Lane 5. Kill the dev server mid-blast with 50 seeded recipients and Twilio stubbed slow, restart, and resend the same compose. Save `resume.png`. Pass when every recipient has exactly one SID.
- [ ] Lane 6. POST a signed STOP to `/api/sms-webhook`. Save `stop.png`. Pass when the row's `sms_opted_out_at` is set and the admin count drops by one.
- [ ] Lane 7. POST a signed START for the same number. Save `start.png`. Pass when the opt-out clears and the count returns.
- [ ] Lane 8. POST an unsigned STOP. Save `unsigned.png`. Pass when the response is 403 and nothing changes.
- [ ] Lane 9. Use the admin page at 390 px width. Save `admin-390.png`. Pass when every control fits with no horizontal scroll and the segment count updates as the message passes 160 characters.
- [ ] Lane 10. Inspect the built public bundle. Save `bundle.png`. Pass when no file under `dist/assets/` loaded by `index.html` contains `Admin` code or the string `/api/blast`.

**Verify, perf.** Tests alone are not sufficient verification. A PR is verified only when its unit, live, and perf boxes are all checked.

- [ ] Metric. Main JS bundle size at trunk and head. Also the time to send a blast to 1000 recipients, which only head has.
- [ ] Probe. Build at trunk and head, alternating three times, and record the size of `dist/assets/index-*.js`. On head, seed 1000 recipients with Twilio stubbed at 150 ms per call and time one blast.
- [ ] Baseline. Record the trunk bundle size first.
- [ ] Rule. Fail when the public bundle grows at all over trunk. Fail when the 1000-recipient blast exceeds 60 s.

**Review gate.** The operator reviews before merge.

- [ ] Copy lane 3 and lane 4 screenshots into `docs/plans/media/SUB-4-review-counts.png` and `docs/plans/media/SUB-4-review-sent.png`.
- [ ] Record a 30 to 60 second video of logging in and sending a test blast to the operator's phone in a lane worktree. Save it as `docs/plans/media/SUB-4-review.mp4`.
- [ ] Post the screenshots and the video in chat. Stop at merge-ready. Wait for the operator's click.

**Merge.**

- [ ] Root's clean verdict at the exact head SHA.
- [ ] Bugbot triage done.
- [ ] Base and verdict are current under the execution playbook and the patch-id rule in `playbooks/shipping.md`.
- [ ] The root appends SUB-4 to the `staging` stack and the operator lands it bottom-up.

## Close the program

- [ ] Every box above is checked with its evidence.
- [ ] Reply to the operator with the report the execution playbook names.

## Appendix A. Prototype evidence

No prototype branch exists yet. The Kit facts below come from Kit's documentation, read on 2026-10-30, and stay unproven until SUB-2 and SUB-3 run them.

- `POST https://api.kit.com/v4/subscribers` authenticates with `X-Kit-Api-Key`. It creates a new email or updates the first name of an existing one. It does not change a subscriber's state. See [Create a subscriber](https://developers.kit.com/api-reference/subscribers/create-a-subscriber).
- New webhook endpoints are created with `POST /v4/webhook_endpoints`. The `whsec_` secret is returned once. Deliveries carry `X-Kit-Signature` as HMAC-SHA256 and retry 8 times over about 41 hours. Each delivery holds an `events` array whose items include `data.subscriber.state`. See [Create a webhook endpoint](https://developers.kit.com/api-reference/webhooks/create-a-webhook-endpoint) and the [webhooks overview](https://developers.kit.com/webhooks/overview.md).
- Measured on 2026-12-06. The signed `/v4/webhook_endpoints` API returns 401 to API keys on this account, so SUB-3 uses the legacy `/v4/webhooks` API. A real legacy unsubscribe delivery had no signature header, a body of `{"subscriber": {...}}`, and `state: "active"` even though the event was an unsubscribe. SUB-3 therefore registers one webhook per event and puts the event name and a shared token in each target URL, and ignores `state`.

## Appendix B. Alternatives rejected

| Approach | Why it lost |
|---|---|
| Kit as the only store, phone in a custom field | Kit requires an email, so phone-only signups fail. Consent proof and STOP state have no clean home. |
| Kit owns email, the database owns SMS | Two sources of truth. The operator rejected it. |
| Resend instead of Kit | Yazmine would need a custom email editor. Kit's editor is free. |
| A separate backend server | Vercel Functions in `api/` already serve booking. Webhooks are two more functions. |
| A signup section on the page | The operator chose a popup on arrival. |
| A cookie for the popup state | The server never reads it. `localStorage` stays off every request. |
| `/admin` inside the main SPA bundle | Ships admin code to every visitor. A second Vite entry keeps it out. |
| Sending a blast without a recipients table | A function timeout mid-blast would force a choice between double-texting and skipping people. |

## Appendix C. Risks

- **A popup on arrival can hurt search ranking on phones (SUB-2).** Google penalizes popups that cover the main content right after a visitor arrives from search. The 4 second delay and the full-width sheet with a clear X reduce the risk. If Search Console flags it, show the popup after the visitor scrolls past About instead.
- **Browser storage is per device (SUB-2).** Someone who joined on a phone sees the popup once on a laptop. The database dedupes by email and phone, so a second signup does no harm.
- **Kit reactivation (SUB-3).** The create endpoint cannot change state, so a contact who unsubscribed in Kit and signs up again on the site may stay cancelled in Kit. Lane 9 records what Kit does. If Kit stays cancelled, the owner adds a call that resubscribes through a Kit form, or the success line tells the person to confirm by email.
- **Twilio STOP outranks the site (SUB-4).** A number that texted STOP stays blocked by Twilio's Advanced Opt-Out until it texts START, even after re-consenting on the site. The success line for an SMS re-signup says "Text START to <number> to turn texts back on".
- **10DLC approval gates the first text (SUB-4).** Registration takes days to weeks and needs a live opt-in page. Registering while the version-one popup is live means texting is ready when the operator wants it.
- **Test signups land in the live Kit list (SUB-2).** All three Kit keys belong to account 3036944. Non-production signups carry the `test-signup` tag so Yazmine can exclude or delete them. A separate free Kit account for development removes the risk entirely.
- **Phone numbers in Kit tempt manual texting (SUB-2).** Yazmine could text people by hand from Kit's list. Texting is only safe for contacts with `sms_opt_in = yes`.
- **Consent can feel stale by the first text (SUB-4).** Consent does not expire, but people forget they signed up. The first blast says texts are starting and repeats the STOP instructions.
- **The admin password is one shared secret (SUB-4).** It is enough for one stylist. If staff grows, swap it for Sign in with Vercel or a per-user login.
- **Signup spam (SUB-2).** A honeypot stops naive bots. If fake signups show up, add Vercel BotID to `/api/subscribe`.
- **Dev webhook testing (SUB-3, SUB-4).** Kit rejects loopback URLs. Point real deliveries at a preview deploy or a tunnel such as `cloudflared tunnel --url http://localhost:5173`.

## Appendix D. Links and reading list

- Read the Kit [Create a subscriber](https://developers.kit.com/api-reference/subscribers/create-a-subscriber) reference and the [webhooks overview](https://developers.kit.com/webhooks/overview.md).
- Read Twilio's webhook security guide and its Advanced Opt-Out guide before SUB-4.
- Read the Neon serverless driver docs before SUB-1 and the Vercel cron jobs docs before SUB-3.
- Match the existing handler conventions in `api/book.ts`, `api/_google.ts`, and the `apiRoutes` plugin in `vite.config.ts`.
- SUB-1 and SUB-4 get `skills/how/SKILL.md` before editing. SUB-3 and SUB-4 get `skills/interrogate/SKILL.md` before stack-ready, because they verify signatures and send to real phones.
- Each owner keeps a decision trail per `skills/show-me-your-work/SKILL.md`.

## Appendix E. Data shape

One row per person. Each channel carries its own consent and opt-out, so "subscribed" is a derived state, never a stored flag.

```sql
CREATE TABLE IF NOT EXISTS contacts (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  first_name          text,
  email               text UNIQUE,
  phone               text UNIQUE,
  email_consent_at    timestamptz,
  email_opted_out_at  timestamptz,
  kit_subscriber_id   bigint,
  kit_synced_at       timestamptz,
  kit_sync_pending    boolean NOT NULL DEFAULT false,
  sms_consent_at      timestamptz,
  sms_consent_ip      inet,
  sms_consent_text    text,
  sms_opted_out_at    timestamptz,
  created_at          timestamptz NOT NULL DEFAULT now(),
  updated_at          timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT contacts_has_channel CHECK (email IS NOT NULL OR phone IS NOT NULL)
);

-- SUB-4 adds the next two tables.
CREATE TABLE IF NOT EXISTS blasts (
  id          uuid PRIMARY KEY,
  body        text NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS blast_recipients (
  blast_id    uuid NOT NULL REFERENCES blasts(id),
  contact_id  uuid NOT NULL REFERENCES contacts(id),
  twilio_sid  text,
  error       text,
  PRIMARY KEY (blast_id, contact_id)
);
```

```ts
type Email = string & { readonly __brand: 'Email' }
type E164Phone = string & { readonly __brand: 'E164Phone' }

type Signup = {
  firstName: string | null
  email: Email
  phone: { number: E164Phone; smsConsent: boolean } | null
}
```

`Signup` makes "SMS consent without a phone" and "no email" unrepresentable. The `contacts` table still allows a phone-only row so SUB-4 can add phone-only signups later. `parseSignup` is the only code that builds one.

**Subscribed.** Email-subscribed means `email_consent_at IS NOT NULL AND email_opted_out_at IS NULL`. SMS-subscribed means `sms_consent_at IS NOT NULL AND sms_opted_out_at IS NULL`.

**Merge rule for `recordSignup`.** Match an existing row by email first, then by phone. Update the matched row. Attach the other channel only when no other row already holds it. When email and phone match two different rows, update each channel on its own row and merge nothing. A new consent sets that channel's `*_consent_at` to now and clears its `*_opted_out_at`. A new email consent sets `kit_sync_pending = true`.

**Prompt state.** Stored in `localStorage` under `lby.signup`. The browser never sends it to the server.

```ts
type PromptState =
  | { status: 'unseen' }
  | { status: 'dismissed'; at: number }
  | { status: 'joined'; at: number }
```

**SMS consent text.** "Text me announcements from LusciousbyYazmine when texts start. Msg frequency varies. Msg & data rates may apply. Reply STOP to opt out, HELP for help." The exact string shown is stored in `sms_consent_text`.
