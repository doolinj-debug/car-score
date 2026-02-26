import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { scoreCar } from "@/lib/scoring";

function parseCSV(text: string) {
  const lines = text.split(/\r?\n/).filter(Boolean);
  if (lines.length < 2) return [];
  const header = lines[0].split(",").map(h => h.trim().toLowerCase());
  const idx = (name: string) => header.indexOf(name);

  const ip = idx("price"), im = idx("mileage"), it = idx("trim"), ir = idx("region"), iv = idx("vin");

  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const raw = lines[i];
    // naive CSV parsing with quoted region support
    const cols: string[] = [];
    let cur = "", inQ = false;
    for (let j = 0; j < raw.length; j++) {
      const ch = raw[j];
      if (ch === '"') { inQ = !inQ; continue; }
      if (ch === "," && !inQ) { cols.push(cur); cur = ""; continue; }
      cur += ch;
    }
    cols.push(cur);

    const price = Number(cols[ip] ?? "");
    const mileage = Number(cols[im] ?? "");
    const trim = String(cols[it] ?? "").trim();
    const region = String(cols[ir] ?? "").trim();
    const vin = iv >= 0 ? String(cols[iv] ?? "").trim() : "";

    rows.push({ price, mileage, trim, region, vin: vin || null });
  }
  return rows;
}

export async function POST(req: Request) {
  try {
    const text = await req.text();
    const rows = parseCSV(text);

    let imported = 0;
    let skipped = 0;

    for (const r of rows) {
      if (!Number.isFinite(r.price) || !Number.isFinite(r.mileage) || !r.trim || !r.region) {
        skipped++;
        continue;
      }
      const scored = await scoreCar(r);
      await prisma.car.create({
        data: {
          price: Math.round(r.price),
          mileage: Math.round(r.mileage),
          trim: r.trim.slice(0, 120),
          region: r.region.slice(0, 120),
          vin: r.vin ? r.vin.slice(0, 25) : null,
          score: scored.score,
        },
      });
      imported++;
    }

    return NextResponse.json({ imported, skipped });
  } catch {
    return NextResponse.json({ error: "Upload failed." }, { status: 500 });
  }
}
