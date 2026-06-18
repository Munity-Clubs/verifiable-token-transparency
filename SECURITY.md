# Security Policy

## Reporting a Vulnerability

If you believe you have found a security vulnerability in `@munityclubs/verifiable-token-transparency`, please report it privately by emailing **`security@munity.club`**.

Please do **not** open public GitHub issues for suspected security vulnerabilities. The maintainers monitor `security@munity.club` and will route reports to the engineering owner.

## Response Targets

- **First acknowledgment**: within 48 hours of receipt
- **Substantive response with triage outcome**: within 5 business days
- **Coordinated-disclosure default window**: 90 days from report to public disclosure or first patch release, whichever is sooner. Adjusted case-by-case with the reporter.

## In-Scope Surface

- Supply math helpers (`computeCirculatingSupply`, `applyLockedDeductions`) against integer-overflow, double-counting, or under-counting paths
- Transparency-endpoint schema validation against malformed input payloads
- Lock-deduction correctness when an address is double-listed across lock categories (Streamflow, deployer, treasury)
- Decimal-precision handling across Solana SPL (decimals 0-9) and EVM (typically 18) supply representations
- Public-output stability: documented schema fields must not silently break across patch releases
- Time-anchored helpers (unlock countdowns, vesting cliff calculations) against clock-drift, timezone, or DST edge cases

## Out of Scope

- Integrator-side caching or stale-data exposure
- Underlying chain-RPC provider correctness or availability
- The accuracy of source-of-truth on-chain data (the package surfaces what the chain reports)
- Transitive-dependency issues with published advisories
- Network-level attacks (DNS, BGP, TLS downgrade)
- Phishing or social engineering against end users

## Supported Versions

The latest published minor version on the `main` branch is supported. Previous minor versions receive security patches for **90 days** after a new minor ships. Patch releases are tagged and announced in `CHANGELOG.md`.

## Public Audit Status

A third-party security audit (Sec3 engagement letter on file 2026-05-20) of v0.2 is planned (target ship: September 2026) contingent on grant funding. Audit findings will be published in the `audits/` directory of this repository before v0.2 is released to npm.

## Disclosure Acknowledgments

Researchers who report valid vulnerabilities under this policy are credited in the corresponding release notes and, with their permission, in this `SECURITY.md` after disclosure.

## Contact

**`security@munity.club`**

Munity maintains `security@munity.club` as the dedicated channel for vulnerability reports across all `@munityclubs/*` packages. See also: [munity.club/.well-known/security.txt](https://munity.club/.well-known/security.txt) (RFC 9116). PGP key publication is on the v0.2 roadmap.