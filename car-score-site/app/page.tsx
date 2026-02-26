import { prisma } from "@/lib/prisma";

function fmt(n: number) {
  return new Intl.NumberFormat("en-US").format(n);
}

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const region = typeof sp.region === "string" ? sp.region.trim() : "";
  const trim = typeof sp.trim === "string" ? sp.trim() : "";
  const minScore = typeof sp.minScore === "string" ? Number(sp.minScore) : 0;
  const maxPrice = typeof sp.maxPrice === "string" ? Number(sp.maxPrice) : undefined;

  const cars = await prisma.car.findMany({
    where: {
      AND: [
        q ? { OR: [{ trim: { contains: q } }, { region: { contains: q } }, { vin: { contains: q } }] } : {},
        region ? { region: { contains: region } } : {},
        trim ? { trim: { contains: trim } } : {},
        minScore ? { score: { gte: minScore } } : {},
        typeof maxPrice === "number" && !Number.isNaN(maxPrice) ? { price: { lte: maxPrice } } : {},
      ],
    },
    orderBy: [{ score: "desc" }, { createdAt: "desc" }],
    take: 200,
  });

  return (
    <main className="grid">
      <section className="card" style={{ gridColumn: "span 12" }}>
        <h1 style={{ marginTop: 0 }}>Listings</h1>
        <form className="row" action="/" method="get">
          <input name="q" placeholder="Search trim, region, VIN" defaultValue={q} style={{ flex: 1, minWidth: 220 }} />
          <input name="region" placeholder="Region contains…" defaultValue={region} style={{ minWidth: 160 }} />
          <input name="trim" placeholder="Trim contains…" defaultValue={trim} style={{ minWidth: 160 }} />
          <input name="minScore" type="number" min={0} max={100} placeholder="Min score" defaultValue={minScore || ""} style={{ width: 120 }} />
          <input name="maxPrice" type="number" min={0} placeholder="Max price" defaultValue={typeof maxPrice === "number" ? maxPrice : ""} style={{ width: 140 }} />
          <button className="primary" type="submit">Filter</button>
        </form>
        <div className="hr" />
        <div className="row" style={{ justifyContent: "space-between", alignItems: "center" }}>
          <small className="muted">{cars.length} results</small>
          <small className="muted">Scores are stored, but can be recomputed anytime.</small>
        </div>
      </section>

      {cars.map((c) => (
        <a key={c.id} href={`/cars/${c.id}`} className="card" style={{ gridColumn: "span 12" }}>
          <div className="row" style={{ justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <div style={{ fontSize: 18, fontWeight: 700 }}>{c.trim}</div>
              <small className="muted">{c.region}</small>
            </div>
            <div className="badge">Score: {c.score}</div>
          </div>
          <div className="row" style={{ marginTop: 10 }}>
            <div className="badge">Price: ${fmt(c.price)}</div>
            <div className="badge">Mileage: {fmt(c.mileage)}</div>
            <div className="badge">VIN: {c.vin ? "Yes" : "No"}</div>
          </div>
        </a>
      ))}
    </main>
  );
}
