# Typography and BotID review

Based on production commit `94e77ee28d5b1fa6dc1b2a68cc7f9d3089edcbf9` and the nine fixes in `f93097d`. Production is unchanged.

## Typography

`public/assets/site-typography.css` owns font families, role-based sizes, weights, leading and letter spacing. All 234 HTML pages load it through the shared responsive stylesheet. Headings use Arial Black/Arial, matching the previous review, and body copy uses the site's self-hosted Nunito Sans.

Shared sizes: body and controls 16px; small text 14px; labels 12px; H1 34–72px; H2 28–40px; H3 22–26px; H4 20px; H5 18px; H6 16px. Card headings use 22px and FAQ questions 18px. Desktop navigation uses 11px, expanded navigation 16px. Heading descendants inherit their heading's size.

All 233 indexed routes were inspected in a browser at desktop and phone widths. The separate site-index page also loads the shared styles. Checks found one actual remaining template override, the Power Centre headline; its priority-layer override has been removed. The final phone recheck passed all 233 indexed routes with no headline-size exceptions or horizontal overflow. The corrected Power Centre headline also matches the 72px desktop scale. Manufacturer drawings and PDFs retain their source typography.

## BotID

Pinned `botid@1.5.15`; framework-free client SDK and official `checkBotId` server verifier. Run `npm run prepare:botid` when updating the package; the prepared browser module and package license are checked in. No Next.js wrappers or manual BotID rewrites are needed.

Protected POST routes, including trailing-slash variants:

- `/api/zoho/engineering-review`
- `/api/zoho/intake` (newsletter, quote and legacy pilot submissions)
- `/api/zoho/event`
- `/api/pilot-email`

Each page initializes the client before form handlers. Submissions wait for it. Bots, verified crawlers, malformed results and verification outages are stopped before CRM, webhook or email delivery. Form entries remain available for retry or direct contact. Headers are supplied explicitly for the plain Node handlers. Preview and production cannot inherit the development bypass when NODE_ENV is absent. Current deployment URL is permitted for engineering-review and intake origin checks.

Client and server use Basic analysis. Deep Analysis, billable-plan changes and firewall changes have not been enabled. The privacy notice identifies browser verification by Vercel.

## Validation and release

`npm run build:review` prepares the BotID browser asset and verifies industry layouts and local references. It does not run the legacy tracking installer blocked by automatic approval review. Existing full-build and Vercel settings are unchanged. The index generator derives its head from the glossary page, which already contains the BotID loader.

All 27 automated tests pass, including 10 BotID tests. Verification and delivery providers are mocked: no CRM records or emails are created. Checked cases cover blocked bots, verified crawlers, unavailable/malformed verification, human passage to existing delivery logic, matching protected paths and absence of deployed development bypass.

Localhost follows the SDK's documented development mode. Before production promotion, verify challenges from a browser on a Vercel preview and confirm runtime OIDC availability. Verification failures return 403; verifier outages return 503; neither may forward a submission. Use a controlled test or mock delivery provider for a successful submission, without creating a production enquiry record. Live deployment verification remains outstanding because local Vercel authentication fails. No production release has been made.

References:
- https://vercel.com/docs/botid/get-started
- https://vercel.com/docs/botid/advanced-configuration
