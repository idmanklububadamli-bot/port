"use client";

import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";

const NAVY = "#0b1f33";
const TEAL = "#0e8c86";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [parol, setParol] = useState("");
  const [xeta, setXeta] = useState<string | null>(null);
  const [gozle, setGozle] = useState(false);

  async function girish(e: React.FormEvent) {
    e.preventDefault();
    setXeta(null);
    setGozle(true);
    const supabase = supabaseBrowser();
    const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password: parol });
    if (error) {
      setXeta("Email və ya parol yanlışdır.");
      setGozle(false);
      return;
    }
    const rol = (data.user?.app_metadata as { rol?: string })?.rol;
    // Tam reload — middleware sessiyanı görsün
    window.location.href = rol === "ADMIN" ? "/admin" : "/novbe";
  }

  return (
    <main style={{ fontFamily: "ui-sans-serif, system-ui, 'Segoe UI', sans-serif", background: "#f4f6f8", minHeight: "100vh", display: "grid", placeItems: "center", color: NAVY, padding: 20 }}>
      <form onSubmit={girish} style={{ width: "100%", maxWidth: 380, background: "#fff", border: "1px solid #dbe3ea", borderRadius: 16, padding: 28, boxShadow: "0 10px 30px rgba(11,31,51,.08)" }}>
        <p style={{ margin: 0, color: TEAL, fontSize: 12, letterSpacing: ".18em", textTransform: "uppercase", fontWeight: 700 }}>ASCO · Xəzər bərə limanı</p>
        <h1 style={{ margin: "8px 0 20px", fontSize: 24, fontWeight: 800, letterSpacing: "-.02em" }}>Giriş</h1>

        <label style={{ fontSize: 12.5, fontWeight: 600, color: "#4a5b6b", display: "block", marginBottom: 5 }}>Email</label>
        <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username"
          placeholder="operator@liman.az"
          style={{ width: "100%", padding: "10px 12px", border: "1px solid #cfd9e2", borderRadius: 9, fontSize: 14, marginBottom: 14, color: NAVY }} />

        <label style={{ fontSize: 12.5, fontWeight: 600, color: "#4a5b6b", display: "block", marginBottom: 5 }}>Parol</label>
        <input type="password" required value={parol} onChange={(e) => setParol(e.target.value)} autoComplete="current-password"
          style={{ width: "100%", padding: "10px 12px", border: "1px solid #cfd9e2", borderRadius: 9, fontSize: 14, marginBottom: 18, color: NAVY }} />

        {xeta && <p style={{ margin: "0 0 14px", color: "#c23a2b", fontSize: 13 }}>{xeta}</p>}

        <button type="submit" disabled={gozle}
          style={{ width: "100%", padding: "11px 14px", background: TEAL, color: "#fff", border: "none", borderRadius: 9, fontSize: 15, fontWeight: 700, cursor: gozle ? "default" : "pointer", opacity: gozle ? 0.7 : 1 }}>
          {gozle ? "Giriş edilir…" : "Daxil ol"}
        </button>
      </form>
    </main>
  );
}
