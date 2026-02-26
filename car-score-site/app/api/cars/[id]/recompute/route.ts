import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { scoreCar } from "@/lib/scoring";

export async function POST(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const car = await prisma.car.findUnique({ where: { id } });
  if (!car) return NextResponse.json({ error: "Not found." }, { status: 404 });

  const scored = await scoreCar({
    price: car.price,
    mileage: car.mileage,
    trim: car.trim,
    region: car.region,
    vin: car.vin,
  });

  await prisma.car.update({ where: { id }, data: { score: scored.score } });

  return NextResponse.json(scored);
}
