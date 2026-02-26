# CarScore (MVP)

A small web app that **stores only**:

- Price
- Mileage
- Trim
- Region
- VIN (optional)
- Computed score (0..100)

Everything else is computed on the fly and **not stored**.

## Quick start

1) Copy env file:
```bash
cp .env.example .env
```

2) Install deps:
```bash
npm install
```

3) Setup DB:
```bash
npm run db:push
npm run db:seed
```

4) Run:
```bash
npm run dev
```

Open http://localhost:3000

## VIN enrichment (optional)

If a VIN is provided, the app may fetch recall count from NHTSA at score time.
This is used only as an input to the score and **not stored**.

To disable external calls:
```bash
DISABLE_EXTERNAL_ENRICHMENT=true
```

## CSV upload

Go to `/upload` and upload a CSV with header:

`price,mileage,trim,region,vin` (vin optional).

## Notes

- The expected market price model is intentionally simple. It improves as you store more comps per trim/region.
- Replace `lib/scoring.ts` with your preferred scoring logic anytime.
