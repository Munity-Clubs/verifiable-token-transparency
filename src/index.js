export class TransparencySchemaError extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
    this.name = "TransparencySchemaError";
  }
}

export const MUNITY_TRANSPARENCY_ENDPOINTS = Object.freeze({
  dashboard: "https://munity.club/transparency",
  stats: "https://munity.club/api/transparency/stats",
  circulatingSupply: "https://munity.club/api/transparency/circulating-supply",
  totalSupply: "https://munity.club/api/transparency/total-supply",
});

export const MUNITY_HARD_LOCK = Object.freeze({
  lockedAmount: 712_365_100,
  unlocksAt: "2027-05-12T00:00:00Z",
  contractAddress: "G1aV2qRXYpKgC2JKk7T1sijW9JDz2TQujqY65mzG9UXZ",
  holdingTokenAccount: "EGqMvYtaw339hBxsEfFEegwVbWmsGDV4j4vscgdjG2uS",
});

function isObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

export function toNonNegativeNumber(value, fieldName = "value") {
  const n =
    typeof value === "string" ? Number(value.replace(/,/g, "").trim()) : Number(value);
  if (!Number.isFinite(n) || n < 0) {
    throw new TransparencySchemaError(
      "invalid_number",
      `${fieldName} must be a non-negative number`,
    );
  }
  return n;
}

export function roundNumber(value, decimals = 2) {
  const n = toNonNegativeNumber(value);
  const factor = 10 ** decimals;
  return Math.round(n * factor) / factor;
}

export function lockIsActive(unlocksAt, now = Date.now()) {
  const unlockMs = new Date(unlocksAt).getTime();
  if (!Number.isFinite(unlockMs)) {
    throw new TransparencySchemaError(
      "invalid_date",
      "unlocksAt must be a valid date",
    );
  }
  const nowMs = now instanceof Date ? now.getTime() : new Date(now).getTime();
  if (!Number.isFinite(nowMs)) {
    throw new TransparencySchemaError("invalid_date", "now must be a valid date");
  }
  return nowMs < unlockMs;
}

export function activeLockedAmount({
  lockedAmount = 0,
  unlocksAt,
  now = Date.now(),
} = {}) {
  if (!unlocksAt) return 0;
  return lockIsActive(unlocksAt, now)
    ? toNonNegativeNumber(lockedAmount, "lockedAmount")
    : 0;
}

export function computeCirculatingSupply({
  totalSupply,
  lockedAmount = 0,
  unlocksAt,
  now = Date.now(),
} = {}) {
  const total = toNonNegativeNumber(totalSupply, "totalSupply");
  const locked = activeLockedAmount({ lockedAmount, unlocksAt, now });
  return Math.max(roundNumber(total - locked, 6), 0);
}

export function validateSupplyEndpointResponse(response, fieldName) {
  if (!isObject(response)) {
    throw new TransparencySchemaError(
      "invalid_response",
      "Supply response must be an object",
    );
  }
  if (!(fieldName in response)) {
    throw new TransparencySchemaError(
      "missing_field",
      `Supply response missing ${fieldName}`,
    );
  }
  return {
    [fieldName]: toNonNegativeNumber(response[fieldName], fieldName),
  };
}

export function validateTotalSupplyResponse(response) {
  return validateSupplyEndpointResponse(response, "totalSupply");
}

export function validateCirculatingSupplyResponse(response) {
  return validateSupplyEndpointResponse(response, "circulatingSupply");
}

function countBucket(value, path) {
  const obj = isObject(value) ? value : {};
  return {
    total: toNonNegativeNumber(obj.total ?? 0, `${path}.total`),
    eth: toNonNegativeNumber(obj.eth ?? 0, `${path}.eth`),
    solana: toNonNegativeNumber(obj.solana ?? 0, `${path}.solana`),
  };
}

function windowedMetric(value, path) {
  const obj = isObject(value) ? value : {};
  return {
    ...countBucket(obj, path),
    windowStart: obj.windowStart ? String(obj.windowStart) : null,
    windowEnd: obj.windowEnd ? String(obj.windowEnd) : null,
    source: obj.source ? String(obj.source) : null,
  };
}

export function normalizeStatsResponse(response) {
  if (!isObject(response)) {
    throw new TransparencySchemaError(
      "invalid_response",
      "Stats response must be an object",
    );
  }
  if (response.success === false) {
    throw new TransparencySchemaError(
      "upstream_error",
      String(response.error || "Stats endpoint returned success=false"),
    );
  }

  const data = isObject(response.data) ? response.data : response;
  const holders = countBucket(data.holders, "holders");
  const activity = isObject(data.activity) ? data.activity : {};
  const fees = isObject(data.fees) ? data.fees : {};
  const revenue30d = isObject(fees.revenue30d) ? fees.revenue30d : {};

  return {
    holders: {
      ...holders,
      source: data.holders?.source ? String(data.holders.source) : null,
    },
    dailyActiveAddresses: windowedMetric(
      activity.dailyActiveAddresses,
      "activity.dailyActiveAddresses",
    ),
    revenue30d: {
      totalUsd: roundNumber(revenue30d.totalUsd ?? 0, 2),
      breakdown: {
        stripe: roundNumber(revenue30d.breakdown?.stripe ?? 0, 2),
        wert: roundNumber(revenue30d.breakdown?.wert ?? 0, 2),
      },
      windowStart: revenue30d.windowStart ? String(revenue30d.windowStart) : null,
      windowEnd: revenue30d.windowEnd ? String(revenue30d.windowEnd) : null,
      source: revenue30d.source ? String(revenue30d.source) : null,
    },
    lock: {
      lockedAmount: toNonNegativeNumber(data.lockedAmount ?? 0, "lockedAmount"),
      unlocksAt: data.lockUnlockDate ? String(data.lockUnlockDate) : null,
      contractAddress: data.lockContractAddress
        ? String(data.lockContractAddress)
        : null,
      holdingTokenAccount: data.lockHoldingTokenAccount
        ? String(data.lockHoldingTokenAccount)
        : null,
    },
    cachedAt: data.cachedAt ?? null,
  };
}

export function buildTransparencySnapshot({
  stats,
  totalSupply,
  circulatingSupply,
  generatedAt = new Date().toISOString(),
  endpoints,
} = {}) {
  return {
    generatedAt,
    endpoints: endpoints || null,
    totalSupply: validateTotalSupplyResponse({ totalSupply }).totalSupply,
    circulatingSupply: validateCirculatingSupplyResponse({ circulatingSupply })
      .circulatingSupply,
    stats: normalizeStatsResponse(stats),
  };
}
