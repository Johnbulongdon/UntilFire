# UntilFire project memory

This repository is the single maintained home for public-safe UntilFire project
knowledge. Start here and read the relevant decision before changing direction.
The old Obsidian vault is historical evidence, not a second instruction source.

## One owner per question

| Question | Owner |
| --- | --- |
| How should agents work, verify and publish? | [AGENTS.md](../AGENTS.md) |
| What is the product's core direction? | [CONTEXT.md](CONTEXT.md) |
| Why did we choose this, and what superseded it? | [DECISIONS.md](DECISIONS.md) |
| What must the experience do? | [PRD.md](PRD.md) |
| What should we work on now, next and later? | [Current priorities](ROADMAP.md#current-priorities), one shared queue for every agent |
| What exists and what remains? | [ROADMAP.md](ROADMAP.md), checked against code and tests |
| What changed in the implementation? | [CHANGELOG.md](../CHANGELOG.md) |
| Where does a feature belong? | [App structure](design/app-structure.md) |
| What visual rules apply? | [Design system](design/design-system.md) |
| Where are feature contracts and code entry points? | [Feature map](features.md) |
| What launch evidence and conditions matter? | [Launch context](planning/launch-context.md) |
| What was reconciled from the vault? | [Reconciliation record](history/vault-reconciliation.md) |

## Preserve the reasoning with the change

Before a material product, design, architecture, or workflow change, read the
relevant active decision and its rationale. If the request overturns it, explain
the conflict and record the authorized replacement. Do not restart an old debate
just because a new agent or session did not see its history.

A decision entry records date, status (active/proposed/superseded/historical),
decision, why, rejected alternatives/trade-offs, source/evidence, and conditions
for revisiting it. Link both ways when superseding a decision. A proposal is not
approval. If the historical reason is unknown, say so rather than inventing it.

In the same PR, update the current contract, decision log when a meaningful
choice changes, changelog for implementation, and roadmap status when relevant.
Routine fixes do not need a new decision essay. Report what was verified and
what remains unknown. Keep one maintained explanation per topic; link to it.

## Historical material and privacy

Older sprint plans, audits, market research, personas, launch copy and module
snapshots preserve context. Their original checkboxes, prices, feature lists,
and approval labels are not current requirements or permission to execute.
Use the owners above when they conflict. Historical design proposals are marked
at their entry points; do not restore Monte Carlo, streaks (D-73 counts days instead), old palettes,
or old navigation from them.

The app repository is public. Keep raw feedback, respondent portfolios, contact
lists, private analytics/account details, credentials, and personal notes out of
it. Preserve safe conclusions with source dates and limitations. Retaining such
source material privately does not make it a second operational instruction set.
No routine vault reading or dual writing is required.

## Source home

GitHub (Johnbulongdon/UntilFire) is the home again from 6 December 2026: Vercel
deploys from GitHub main and GitHub Actions run the checks. GitLab
(ngjohn101/untilfire-personal-deploy) is a backup only, copied from GitHub main by
`.github/workflows/mirror-gitlab.yml`. Do not merge or push on GitLab. Earlier
"MR !N" links in the roadmap are history from the GitLab period (19 Nov to 6 Dec 2026).
