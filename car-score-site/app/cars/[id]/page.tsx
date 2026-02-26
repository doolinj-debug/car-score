import { prisma } from "@/lib/prisma";

function fmt(n: number) {
  return new Intl.NumberFormat("en-US").format(n);
}

export default async function CarPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const car = await prisma.car.findUnique({ where: { id } });
  if (!car) {
    return (
      <main className="grid">
        <section className="card" style={{ gridColumn: "span 12" }}>
          <h1 style={{ marginTop: 0 }}>Not found</h1>
          <a className="badge" href="/">Back</a>
        </section>
      </main>
    );
  }

  return (
    <main className="grid">
      <section className="card" style={{ gridColumn: "span 12" }}>
        <div className="row" style={{ justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <h1 style={{ margin: 0 }}>{car.trim}</h1>
            <small className="muted">{car.region}</small>
          </div>
          <div className="badge">Score: {car.score}</div>
        </div>

        <div className="hr" />

        <div className="row">
          <div className="badge">Price: ${fmt(car.price)}</div>
          <div className="badge">Mileage: {fmt(car.mileage)}</div>
          <div className="badge">VIN: {car.vin ? car.vin : "Not provided"}</div>
        </div>

        <div className="hr" />
        <CarActions id={car.id} />
        <div className="hr" />
        <small className="muted">
          Note: The score uses only stored fields plus optional *ephemeral* VIN enrichment (e.g., recall count) and does not store extra attributes.
        </small>
      </section>
    </main>
  );
}

import CarActions from "./CarActions";

function CarActions({ id }: { id: string }) {
  // client component injected below
  return (
    <div data-client-component="CarActions">
      {/* rendered by client component */}
    </div>
  );
}
