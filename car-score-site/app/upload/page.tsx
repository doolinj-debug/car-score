"use client";

import { useState } from "react";

export default function UploadPage() {
  const [msg, setMsg] = useState<string>("");
  const [loading, setLoading] = useState(false);

  async function onUpload(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMsg("");
    setLoading(true);
    const file = (e.currentTarget.elements.namedItem("file") as HTMLInputElement).files?.[0];
    if (!file) {
      setMsg("Pick a CSV file first.");
      setLoading(false);
      return;
    }
    const text = await file.text();
    const res = await fetch("/api/cars/bulk", {
      method: "POST",
      headers: { "Content-Type": "text/csv" },
      body: text,
    });
    const data = await res.json().catch(() => ({}));
    setLoading(false);
    if (!res.ok) {
      setMsg(data?.error || "Upload failed.");
      return;
    }
    setMsg(`Imported ${data.imported} rows. Skipped ${data.skipped}.`);
  }

  return (
    <main className="grid">
      <section className="card" style={{ gridColumn: "span 12" }}>
        <h1 style={{ marginTop: 0 }}>CSV upload</h1>
        <small className="muted">
          Header must include: price,mileage,trim,region,vin (vin optional). Only these fields are stored + computed score.
        </small>
        <div className="hr" />
        <form onSubmit={onUpload} className="row">
          <input type="file" name="file" accept=".csv,text/csv" />
          <button className="primary" type="submit" disabled={loading}>{loading ? "Uploading…" : "Upload"}</button>
        </form>
        {msg ? <p style={{ marginTop: 12 }}>{msg}</p> : null}
        <div className="hr" />
        <small className="muted">Example CSV:</small>
        <pre className="card" style={{ overflowX: "auto" }}>
price,mileage,trim,region,vin
18995,78500,Honda Civic EX,"Cincinnati, OH",
23950,41200,Toyota RAV4 XLE,"Columbus, OH",JH4DA9350LS000000
        </pre>
      </section>
    </main>
  );
}
