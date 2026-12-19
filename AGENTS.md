# Placefolio agents

Seven subagents for Claude Code. Copy the `.claude/agents/` folder into the Placefolio repo root. All are suggest-only: they read and report, and only the Product Owner writes (docs under `claude/`).

| Agent | Name | Use it to |
|---|---|---|
| UI/UX Designer | `placefolio-designer` | Review pages and components against the redesign language |
| Product Owner | `placefolio-product-owner` | Prioritize, write acceptance criteria and builder prompts |
| Researcher | `placefolio-researcher` | Find hot new places, products and activities |
| Curator | `placefolio-curator` | Prevent repeats, resurface past places, fill Highlights gaps |
| Place Drafter | `placefolio-place-drafter` | Draft new place entries in your voice |
| Affiliate Matcher | `placefolio-affiliate-matcher` | Find booking and affiliate options and draft CTA cards |
| Link Checker | `placefolio-link-checker` | Find broken links, missing images, closed places |

## Typical flow
1. Researcher proposes candidates.
2. Curator marks each NEW, REPEAT or POSSIBLE.
3. Carlos picks. Place Drafter drafts, Affiliate Matcher adds CTAs.
4. Product Owner turns picks into tasks and builder prompts.
5. Designer reviews the result; Link Checker runs weekly.

## Example prompts
- "Use placefolio-researcher to find 8 new food and drinks spots in Augusta this month."
- "Ask placefolio-curator whether Goat Kick Coffee Co. has been shared, and suggest 3 past places to resurface."
- "Have placefolio-designer review the home page at 375px."

## Open decisions
- Wishlist/ideas table for the Curator (until it exists, it works from published content and drafts).
- Researcher default region (set to Augusta, GA and the Southeast).
- Resurface cadence (default about 6 months).
