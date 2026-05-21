import { describe, expect, it } from "vitest";

import {
  MUNITY_HARD_LOCK,
  MUNITY_TRANSPARENCY_ENDPOINTS,
  TransparencySchemaError,
  buildTransparencySnapshot,
  computeCirculatingSupply,
  lockIsActive,
  normalizeStatsResponse,
  validateCirculatingSupplyResponse,
  validateTotalSupplyResponse,
} from "../index.js";

const BEFORE_UNLOCK = "2026-05-18T00:00:00.000Z";
const AFTER_UNLOCK = "2027-05-13T00:00:00.000Z";

function statsFixture() {
  return {
    success: true,
    data: {
      holders: {
        total: 120,
        eth: 40,
        solana: 80,
        source: "snapshot rows",
      },
      activity: {
        dailyActiveAddresses: {
          total: 12,
          eth: 5,
          solana: 7,
          windowStart: "2026-05-17T00:00:00.000Z",
          windowEnd: "2026-05-18T00:00:00.000Z",
          source: "transfer events",
        },
      },
      fees: {
        revenue30d: {
          totalUsd: 1234.567,
          breakdown: { stripe: 1000.123, wert: 234.444 },
          windowStart: "2026-04-18T00:00:00.000Z",
          windowEnd: "2026-05-18T00:00:00.000Z",
          source: "revenue ledger",
        },
      },
      lockedAmount: MUNITY_HARD_LOCK.lockedAmount,
      lockUnlockDate: MUNITY_HARD_LOCK.unlocksAt,
      lockContractAddress: MUNITY_HARD_LOCK.contractAddress,
      lockHoldingTokenAccount: MUNITY_HARD_LOCK.holdingTokenAccount,
      cachedAt: 1779120000000,
    },
  };
}

describe("@munityclubs/verifiable-token-transparency", () => {
  it("computes circulating supply with an active hard lock", () => {
    expect(
      computeCirculatingSupply({
        totalSupply: 1_000_000_000,
        lockedAmount: MUNITY_HARD_LOCK.lockedAmount,
        unlocksAt: MUNITY_HARD_LOCK.unlocksAt,
        now: BEFORE_UNLOCK,
      }),
    ).toBe(287_634_900);
  });

  it("drops the locked amount after unlock", () => {
    expect(lockIsActive(MUNITY_HARD_LOCK.unlocksAt, BEFORE_UNLOCK)).toBe(true);
    expect(lockIsActive(MUNITY_HARD_LOCK.unlocksAt, AFTER_UNLOCK)).toBe(false);
    expect(
      computeCirculatingSupply({
        totalSupply: 1_000_000_000,
        lockedAmount: MUNITY_HARD_LOCK.lockedAmount,
        unlocksAt: MUNITY_HARD_LOCK.unlocksAt,
        now: AFTER_UNLOCK,
      }),
    ).toBe(1_000_000_000);
  });

  it("validates exchange-friendly bare supply endpoint responses", () => {
    expect(validateTotalSupplyResponse({ totalSupply: "1,000,000,000" })).toEqual({
      totalSupply: 1_000_000_000,
    });
    expect(
      validateCirculatingSupplyResponse({ circulatingSupply: 287_634_900 }),
    ).toEqual({ circulatingSupply: 287_634_900 });
  });

  it("normalizes Munity-style transparency stats envelopes", () => {
    const normalized = normalizeStatsResponse(statsFixture());

    expect(normalized).toMatchObject({
      holders: { total: 120, eth: 40, solana: 80, source: "snapshot rows" },
      dailyActiveAddresses: {
        total: 12,
        eth: 5,
        solana: 7,
        source: "transfer events",
      },
      revenue30d: {
        totalUsd: 1234.57,
        breakdown: { stripe: 1000.12, wert: 234.44 },
        source: "revenue ledger",
      },
      lock: {
        lockedAmount: 712_365_100,
        unlocksAt: "2027-05-12T00:00:00Z",
        contractAddress: MUNITY_HARD_LOCK.contractAddress,
      },
    });
  });

  it("builds a portable transparency snapshot", () => {
    const snapshot = buildTransparencySnapshot({
      stats: statsFixture(),
      totalSupply: 1_000_000_000,
      circulatingSupply: 287_634_900,
      endpoints: MUNITY_TRANSPARENCY_ENDPOINTS,
      generatedAt: "2026-05-18T00:00:00.000Z",
    });

    expect(snapshot).toMatchObject({
      generatedAt: "2026-05-18T00:00:00.000Z",
      totalSupply: 1_000_000_000,
      circulatingSupply: 287_634_900,
      endpoints: {
        dashboard: "https://munity.club/transparency",
      },
      stats: {
        holders: { total: 120 },
      },
    });
  });

  it("throws stable schema errors for unsafe inputs", () => {
    expect(() => validateTotalSupplyResponse({})).toThrow(
      TransparencySchemaError,
    );
    expect(() =>
      validateCirculatingSupplyResponse({ circulatingSupply: -1 }),
    ).toThrow(/non-negative/);
    expect(() => normalizeStatsResponse({ success: false, error: "nope" }))
      .toThrow(TransparencySchemaError);
  });
});
