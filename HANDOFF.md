# Handoff — `@munityclubs/verifiable-token-transparency`

> One-page orientation for anyone landing on this repo cold: a new collaborator, a code auditor, a grant reviewer, or future-you after a long context switch.

## What this is

Public transparency endpoint schema + supply math helpers for token projects. The package gives apps the building blocks for a no-auth `/api/transparency/stats`-style endpoint that reviewers, wallets, exchanges, and grant programs can verify without private dashboard access. Supply math (circulating, locked-deductions, decimal handling) is decoupled from where the data comes from.

## Current state (2026-05-24)

- **Version:** `v0.1.0` (npm) — published 2026-05-20
- **License:** MIT
- **Stability:** v0.1 schema is the public contract for any integrator's transparency endpoint. Field names and types are frozen for v0.1.
- **Experimental:** none in v0.1.
- **Open work:** v0.2 ships multi-chain (Solana + EVM L2) supply aggregation, deeper Streamflow-lock helpers, and EVM lock-source adapters. Multi-chain adapter is library-read scope (not contract-deployment scope).

## How it fits the Munity stack

- **Munity webapp** uses the same supply-math at `/api/transparency/stats` and the public [`app.munity.club/transparency`](https://app.munity.club/transparency) page.
- **$MUNITY token transparency:** circulating supply, holder count, 30-day revenue, lock deductions (Streamflow-locked 712,365,100 unlocks 2027-05-11) all flow through this package's helpers in production.
- **Companion endpoint:** `/api/health/program` (planned) — same transparency principle applied to verifiable-build state for the Solana v2 program.

## Where it's deployed

| Surface | Address / URL |
|---|---|
| npm | [`@munityclubs/verifiable-token-transparency@0.1.0`](https://www.npmjs.com/package/@munityclubs/verifiable-token-transparency) |
| Source | [github.com/Munity-Clubs/verifiable-token-transparency](https://github.com/Munity-Clubs/verifiable-token-transparency) |
| Production consumer | [`app.munity.club/api/transparency/stats`](https://app.munity.club/api/transparency/stats) · [`app.munity.club/transparency`](https://app.munity.club/transparency) |
| $MUNITY mint | [`5nxjUeC4GA5m46KLpLThb5QV4cy3186sV2BZsJ64pump`](https://solscan.io/token/5nxjUeC4GA5m46KLpLThb5QV4cy3186sV2BZsJ64pump) |
| Streamflow lock | [`G1aV2qRXYpKgC2JKk7T1sijW9JDz2TQujqY65mzG9UXZ`](https://app.streamflow.finance/contract/G1aV2qRXYpKgC2JKk7T1sijW9JDz2TQujqY65mzG9UXZ) |

## How to verify

```bash
npm view @munityclubs/verifiable-token-transparency dist
git clone https://github.com/Munity-Clubs/verifiable-token-transparency
cd verifiable-token-transparency && npm install && npm test
```

Cross-check live numbers: `curl https://app.munity.club/api/transparency/stats` then verify on-chain via Solscan + Streamflow links above.

## Roadmap pointer

v0.2 multi-chain aggregation scope sits inside the Munity SF Standard / Convertible drafts at [`docs/grants/applications/solana-foundation-{standard,convertible}-draft-*.md`](https://github.com/kidofthenorth/munity-full-stack/tree/final-merge/docs/grants/applications) — Block 3 (chain framing) confirms transparency is library-read scope spanning Solana + EVM L2s, not contract-deployment scope.

## Security + disclosure

- See [`SECURITY.md`](./SECURITY.md) for vulnerability reporting policy and in-scope surface.
- Contact: `security@munity.club`
- RFC 9116: [`munity.club/.well-known/security.txt`](https://munity.club/.well-known/security.txt)
- Sec3 third-party audit engagement letter on file 2026-05-20.