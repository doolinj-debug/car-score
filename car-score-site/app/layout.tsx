import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "CarScore",
  description: "Store only: Price, Mileage, Trim, Region, VIN (optional), Computed Score.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="container">
          <header className="row" style={{ alignItems: "center", justifyContent: "space-between" }}>
            <a href="/" className="row" style={{ alignItems: "center", gap: 10 }}>
              <div className="badge">🚗 CarScore</div>
              <small className="muted">only stores the 5 fields + score</small>
            </a>
            <nav className="row">
              <a className="badge" href="/add">➕ Add</a>
              <a className="badge" href="/upload">📄 CSV Upload</a>
            </nav>
          </header>
          <div className="hr" />
          {children}
          <footer style={{ marginTop: 22 }}>
            <small className="muted">
              Tip: Add several listings per trim/region so the expected market price model gets smarter.
            </small>
          </footer>
        </div>
      </body>
    </html>
  );
}
