"use client";

import { useState } from "react";

export default function AddPage() {
  const [msg, setMsg] = useState<string>("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMsg("");
    setLoading(true);
    const form = e.currentTarget;
    const fd = new FormData(form);
    const payload = {
      price: Number(fd.get("price")),
      mileage: Number(fd.get("mileage")),
      trim: String(fd.get("trim") || "").trim(),
      region: String(fd.get("region") || "").trim(),
      vin: String(fd.get("vin") || "").trim() || undefined,
    };

    const res = await fetch("/api/cars", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await res.json().catch(() => ({}));
    setLoading(false);

    if (!res.ok) {
      setMsg(data?.error || "Failed to add car.");
      return;
    }
    window.location.href = `/cars/${data.id}`;
  }

  return (
    <main className="grid">
      <section className="card" style={{ gridColumn: "span 12" }}>
        <h1 style={{ marginTop: 0 }}>Add a car</h1>
        <small className="muted">
          This app stores only: price, mileage, trim, region, VIN (optional), and the computed score.
        </small>
        <div className="hr" />
        <form onSubmit={onSubmit} className="row">
          <input required name="price" type="number" min={0} placeholder="Price (e.g., 18995)" style={{ width: 200 }} />
          <input required name="mileage" type="number" min={0} placeholder="Mileage (e.g., 78500)" style={{ width: 220 }} />
          <input required name="trim" placeholder="Trim (e.g., Honda Civic EX)" style={{ flex: 1, minWidth: 240 }} />
          <input required name="region" placeholder="Region (e.g., Cincinnati, OH)" style={{ flex: 1, minWidth: 220 }} />
          <input name="vin" placeholder="VIN (optional)" style={{ flex: 1, minWidth: 220 }} />
          <button className="primary" disabled={loading} type="submit">{loading ? "Adding…" : "Add & Score"}</button>
        </form>
        {msg ? <p style={{ marginTop: 12, color: "#ffb4b4" }}>{msg}</p> : null}
      </section>
    </main>
  );
}
