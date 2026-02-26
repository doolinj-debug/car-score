const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function main() {
  const demo = [
    { price: 18995, mileage: 78500, trim: "Honda Civic EX", region: "Cincinnati, OH", vin: null },
    { price: 16450, mileage: 102000, trim: "Honda Civic EX", region: "Cincinnati, OH", vin: null },
    { price: 23950, mileage: 41200, trim: "Toyota RAV4 XLE", region: "Columbus, OH", vin: null },
    { price: 21900, mileage: 65500, trim: "Toyota RAV4 XLE", region: "Columbus, OH", vin: null },
    { price: 12995, mileage: 118000, trim: "Ford Focus SE", region: "Dayton, OH", vin: null },
    { price: 32500, mileage: 28500, trim: "Subaru Outback Limited", region: "Pittsburgh, PA", vin: null },
  ];

  // basic starting score so UI has something; real score computed via API
  for (const c of demo) {
    await prisma.car.create({ data: { ...c, score: 50 } });
  }
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
