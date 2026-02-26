import { prisma } from "@/lib/prisma";

type Enrichment = {
  recallCount?: number;
};

function clamp(n: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, n));
}

function median(nums: number[]) {
  if (nums.length === 0) return null;
  const a = [...nums].sort((x, y) => x - y);
  const mid = Math.floor(a.length / 2);
  return a.length % 2 ? a[mid] : Math.round((a[mid - 1] + a[mid]) / 2);
}

/**
 * Optional: lightweight enrichment that DOES NOT store extra fields.
 * - NHTSA recalls endpoint supports VIN queries.
 * We only return recallCount as an input into the score.
 */
export async function enrichVin(vin: string): Promise<Enrichment> {
  if (process.env.DISABLE_EXTERNAL_ENRICHMENT === "true") return {};
  const v = vin.trim();
  if (v.length < 11) return {};

  // NHTSA recall API for VIN
  // Docs/endpoint patterns may evolve; handle errors gracefully.
  try {
    const url = `https://api.nhtsa.gov/recalls/recallsByVehicle?vin=${encodeURIComponent(v)}`;
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) return {};
    const data = await res.json() as any;
    const results = Array.isArray(data?.results) ? data.results : Array.isArray(data?.Results) ? data.Results : [];
    return { recallCount: results.length };
  } catch {
    return {};
  }
}

/**
 * Compute expected market price using local comps.
 * We only have trim+region+mileage+price, so we do a robust heuristic:
 * - Use comps with same trim+region (fallback: same trim)
 * - Estimate a mileage-normalized median price curve with an exponent.
 */
export async function expectedMarketPrice(trim: string, region: string, mileage: number): Promise<number | null> {
  const comps = await prisma.car.findMany({
    where: {
      trim,
      OR: [{ region }, { region: { contains: region.split(",")[0] ?? region } }],
    },
    select: { price: true, mileage: true },
    take: 2000,
  });

  const use = comps.length >= 6 ? comps : await prisma.car.findMany({
    where: { trim },
    select: { price: true, mileage: true },
    take: 2000,
  });

  if (use.length < 3) return null;

  const mileages = use.map(x => x.mileage);
  const medianMiles = median(mileages) ?? 60000;

  // Normalize prices to a common mileage using a diminishing value curve.
  // exponent ~0.15 means higher mileage reduces expected price mildly; tweakable.
  const exp = 0.15;
  const normalized = use.map(x => {
    const ratio = (x.mileage + 5000) / (medianMiles + 5000);
    const adj = Math.pow(ratio, exp);
    return Math.round(x.price / adj);
  });

  const base = median(normalized);
  if (!base) return null;

  // Re-apply adjustment to target mileage
  const targetRatio = (mileage + 5000) / (medianMiles + 5000);
  const targetAdj = Math.pow(targetRatio, exp);
  return Math.round(base * targetAdj);
}

/**
 * Score model (0..100) using ONLY allowed stored inputs + ephemeral enrichment.
 * - Deal component (0..60): how far below/above expected market price
 * - Reliability proxy (0..40): recall penalty + mileage penalty
 * - Lifetime estimate returned (not stored): remaining miles (rough)
 */
export async function scoreCar(input: {
  price: number;
  mileage: number;
  trim: string;
  region: string;
  vin?: string | null;
}) {
  const { price, mileage, trim, region } = input;

  const emp = await expectedMarketPrice(trim, region, mileage); // expected market price
  const enrichment = input.vin ? await enrichVin(input.vin) : {};

  // Deal score
  let deal = 30; // neutral baseline
  if (emp && emp > 0) {
    const diff = (price - emp) / emp; // + means overpriced
    // Map: -20% => +30 points, +20% => -30 points (cap)
    deal = 30 - clamp(diff, -0.25, 0.25) * 120; // 0..60-ish
  }
  deal = clamp(deal, 0, 60);

  // Reliability proxy
  const recallCount = enrichment.recallCount ?? 0;
  const recallPenalty = clamp(recallCount * 2.5, 0, 20); // up to 20 points off
  const mileagePenalty = clamp((mileage / 200000) * 25, 0, 25); // up to 25 points off
  let reliability = 40 - (recallPenalty * 0.8 + mileagePenalty * 0.8);
  reliability = clamp(reliability, 0, 40);

  // Lifetime (very rough), returned for UI but NOT stored
  const baseEnd = 200000; // miles
  const remainingMiles = Math.max(0, Math.round((baseEnd - mileage) * (1 - recallCount * 0.02)));
  const remainingYears = Math.max(0, Math.round(remainingMiles / 12000)); // assumes 12k/yr

  const score = Math.round(clamp(deal + reliability, 0, 100));

  const label = score >= 75 ? "Good deal" : score >= 55 ? "Decent deal" : "Bad deal";

  return { score, label, expectedMarketPrice: emp, recallCount, remainingMiles, remainingYears };
}
