"use client";

import { useEffect, useState } from "react";

export default function CarActions({ id }: { id: string }) {
  const [info, setInfo] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  async function recompute() {
    setLoading(true);
    setErr("");
    const res = await fetch(`/api/cars/${id}/recompute`, { method: "POST" });
    const data = await res.json().catch(() => ({}));
    setLoading(false);
    if (!res.ok) {
      setErr(data?.error || "Failed to recompute");
      return;
    }
    setInfo(data);
    // refresh page to show new stored score
    window.location.reload();
  }

  async function remove() {
    if (!confirm("Delete this car?")) return;
    setLoading(true);
    setErr("");
    const res = await fetch(`/api/cars/${id}`, { method: "DELETE" });
    setLoading(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setErr(data?.error || "Delete failed");
      return;
    }
    window.location.href = "/";
  }

  useEffect(() => {
    // fetch debug score info (not stored) on load
    (async () => {
      const res = await fetch(`/api/cars/${id}/scoreinfo`);
      const data = await res.json().catch(() => null);
      if (res.ok) setInfo(data);
    })();
  }, [id]);

  return (
    <div className="row" style={{ alignItems: "center", justifyContent: "space-between" }}>
      <div className="row" style={{ alignItems: "center" }}>
        <button className="primary" onClick={recompute} disabled={loading}>
          {loading ? "Working…" : "Recompute score"}
        </button>
        <button className="danger" onClick={remove} disabled={loading}>
          Delete
        </button>
        {err ? <span style={{ color: "#ffb4b4" }}>{err}</span> : null}
      </div>

      {info ? (
        <div className="row" style={{ justifyContent: "flex-end" }}>
          <div className="badge">{info.label ?? "—"}</div>
          {typeof info.expectedMarketPrice === "number" ? (
            <div className="badge">Expected: ${info.expectedMarketPrice.toLocaleString()}</div>
          ) : (
            <div className="badge">Expected: n/a</div>
          )}
          <div className="badge">Recalls: {info.recallCount ?? "n/a"}</div>
          <div className="badge">Remaining: {info.remainingMiles?.toLocaleString?.() ?? "n/a"} mi</div>
        </div>
      ) : (
        <small className="muted">Loading score details…</small>
      )}
    </div>
  );
}
