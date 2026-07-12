// Yeni tır girişi səhifəsi — firma/sürücü siyahısını gətirib formanı göstərir.
import { prisma } from "@/lib/db";
import { getTarif } from "@/lib/tarif-db";
import { YeniTirForm } from "@/components/YeniTirForm";

export const dynamic = "force-dynamic";

const NAVY = "#0b1f33";

export default async function YeniTirPage() {
  const [firmalar, brokerlar, tarif] = await Promise.all([
    prisma.firma.findMany({ orderBy: { ad: "asc" }, select: { id: true, ad: true } }),
    prisma.broker.findMany({ where: { tesdiqlenib: true }, orderBy: { ad: "asc" }, select: { id: true, ad: true } }),
    getTarif(),
  ]);

  return (
    <main style={{ fontFamily: "ui-sans-serif, system-ui, 'Segoe UI', sans-serif", background: "#f4f6f8", minHeight: "100vh", color: NAVY }}>
      <div style={{ maxWidth: 900, margin: "0 auto", padding: "clamp(20px,4vw,44px)" }}>
        <header style={{ background: `linear-gradient(135deg, ${NAVY}, #10293f)`, color: "#eaf1f6", borderRadius: 16, padding: "clamp(22px,3.5vw,30px)", marginBottom: 26 }}>
          <p style={{ margin: 0, color: "#2fd0c6", fontSize: 12, letterSpacing: ".18em", textTransform: "uppercase", fontWeight: 700 }}>ASCO · Xəzər bərə limanı</p>
          <h1 style={{ margin: "10px 0 0", fontSize: "clamp(22px,3.5vw,30px)", fontWeight: 800, letterSpacing: "-.02em" }}>Yeni giriş</h1>
          <p style={{ margin: "8px 0 0", color: "#b7cad8" }}>Tırı növbəyə əlavə et — körpü pulu sağda canlı hesablanır.</p>
        </header>
        <YeniTirForm firmalar={firmalar} brokerlar={brokerlar} tarif={tarif} />
      </div>
    </main>
  );
}
