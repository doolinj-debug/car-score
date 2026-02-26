import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { CarCreateSchema } from "@/lib/validation";
import { scoreCar } from "@/lib/scoring";

export async function GET() {
  const cars = await prisma.car.findMany({ orderBy: { createdAt: "desc" }, take: 200 });
  return NextResponse.json(cars);
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = CarCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues.map(i => i.message).join(", ") }, { status: 400 });
    }
    const { price, mileage, trim, region, vin } = parsed.data;

    const scored = await scoreCar({ price, mileage, trim, region, vin: vin || null });

    const car = await prisma.car.create({
      data: {
        price,
        mileage,
        trim,
        region,
        vin: vin || null,
        score: scored.score,
      },
    });

    return NextResponse.json({ id: car.id, score: car.score });
  } catch (e: any) {
    return NextResponse.json({ error: "Server error." }, { status: 500 });
  }
}
