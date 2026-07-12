"use client";

export function CapButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="no-print"
      style={{ background: "#0e8c86", color: "#fff", border: "none", borderRadius: 9, padding: "9px 16px", fontSize: 14, fontWeight: 700, cursor: "pointer" }}
    >
      🖨 Çap / PDF
    </button>
  );
}
