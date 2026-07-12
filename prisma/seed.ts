// ASCO seed — real ölçüdə nümunə data. Körpü pulu tarif.ts mühərriki ilə hesablanır.
// İşə salmaq:  npx tsx prisma/seed.ts
import "dotenv/config";
import { prisma } from "../src/lib/db";
import { tirinKorpuPulu } from "../src/lib/korpu-adapter";
import { yukTesnifati, type Tesnifat } from "../src/lib/domain";
import { firmaOnboardingStatus } from "../src/lib/onboarding";
import { tarifSeedEt } from "../src/lib/tarif-db";

async function main() {
  // İdempotent: əvvəlcə təmizlə (FK ardıcıllığı ilə)
  await prisma.statusLog.deleteMany();
  await prisma.odenis.deleteMany();
  await prisma.tir.deleteMany();
  await prisma.surucu.deleteMany();
  await prisma.reys.deleteMany();
  await prisma.firma.deleteMany();
  await prisma.broker.deleteMany();
  await prisma.user.deleteMany();

  // --- Tarif (DEFAULT_TARIF → baza) ---
  await tarifSeedEt();

  // --- İstifadəçilər (RBAC — 5 rol) ---
  await prisma.user.createMany({
    data: [
      { email: "admin@liman.az", ad: "Sistem Administratoru", rol: "ADMIN" },
      { email: "operator@liman.az", ad: "Növbə Operatoru", rol: "OPERATOR" },
      { email: "maliyye@liman.az", ad: "Maliyyə Məsulu", rol: "FINANCE" },
      { email: "agent@liman.az", ad: "Qeydiyyat Agenti", rol: "AGENT" },
      { email: "qapi@liman.az", ad: "Qapı Nəzarətçisi", rol: "GATE" },
    ],
  });

  // --- Gömrük brokerləri (onboarding statusu qarışıq) ---
  await prisma.broker.createMany({
    data: [
      { ad: "Gömrük Broker A", vesiqe: "BR-2026-001", telefon: "+994 50 111 22 33", tesdiqlenib: true },
      { ad: "Gömrük Broker B", vesiqe: "BR-2026-014", telefon: "+994 55 444 55 66", tesdiqlenib: false }, // sənəd təsdiqi gözləyir
      { ad: "Gömrük Broker C", vesiqe: null, telefon: "+994 70 777 88 99", tesdiqlenib: false }, // vəsiqə yoxdur
    ],
  });

  // --- Firmalar (bəziləri sənədləri tam, bəziləri natamam — onboarding nümayişi) ---
  const firmaData = [
    { ad: "Bakı Logistika MMC", voen: "1400123456", elaqe: "Elçin Məmmədov", telefon: "+994 50 234 12 34", balans: -8600, lisenziya: "L-1400", ticaretPalatasi: "TP-1400" },
    { ad: "Xəzər Trans MMC", voen: "1500987654", elaqe: "Rəşad Quliyev", telefon: "+994 55 611 45 67", balans: 0, lisenziya: "L-1500", ticaretPalatasi: "TP-1500" },
    { ad: "Aran Nəqliyyat", voen: "1300456789", elaqe: "Samir Əliyev", telefon: "+994 51 305 78 90", balans: -3200, lisenziya: "L-1300" }, // ticarət palatası çatışmır
    { ad: "Silk Way Cargo", voen: "1600321987", elaqe: "Tural Həsənov", telefon: "+994 70 200 33 22", balans: 1500, lisenziya: "L-1600", ticaretPalatasi: "TP-1600" },
    { ad: "Turan Logistics", voen: "1700741852", elaqe: "Kənan İsmayılov", telefon: "+994 77 415 09 63", balans: -1200 }, // lisenziya + palata çatışmır
  ];
  const firmalar = [];
  for (const f of firmaData) firmalar.push(await prisma.firma.create({ data: f }));

  // --- Reyslər ---
  const reysData = [
    { gemi: "Balakən", marsrut: "Ələt → Türkmənbaşı", istiqamet: "GEDEN", cixisTarixi: new Date("2026-07-14T14:00:00"), tutum: 50, status: "YUKLENIR" },
    { gemi: "Barda", marsrut: "Ələt → Aktau", istiqamet: "GEDEN", cixisTarixi: new Date("2026-07-14T20:30:00"), tutum: 45, status: "YUKLENIR" },
    { gemi: "Şəhriyar", marsrut: "Ələt → Quryq", istiqamet: "GEDEN", cixisTarixi: new Date("2026-07-15T09:00:00"), tutum: 48, status: "PLANLASDIRILIB" },
    { gemi: "Azərbaycan", marsrut: "Aktau → Ələt", istiqamet: "GELEN", cixisTarixi: new Date("2026-07-13T08:00:00"), tutum: 45, status: "YOLDA" },
  ];
  const reysler = [];
  for (const r of reysData) reysler.push(await prisma.reys.create({ data: r }));

  // --- Sürücülər (hər firmaya 1) ---
  const surucuAdlari = ["İlqar Səfərov", "Ramil Nağıyev", "Vüqar Əhmədov", "Anar Bağırov", "Elvin Cəfərov"];
  const surucular = [];
  for (let i = 0; i < firmalar.length; i++) {
    surucular.push(
      await prisma.surucu.create({
        data: {
          ad: surucuAdlari[i],
          firmaId: firmalar[i].id,
          telefon: "+994 50 000 00 0" + i,
          tehlukesizlikTelimi: i % 2 === 0,
          sosialSigorta: true,
        },
      }),
    );
  }

  // --- Tırlar (müxtəlif körpü növləri ilə) ---
  // Hər sətir bir nəqliyyat vasitəsi + onun körpü girişləridir.
  const tirData: Array<{
    nisan: string; firmaIdx: number; yuk: string; teyinat: string;
    korpuNovu: string; texnikaNovu?: string; qosqu?: boolean; ikiQatDartma?: boolean;
    ikiQatSurucu?: boolean; dolu?: boolean; ton?: number; m2?: number;
    bizimLowbed?: boolean; idxal?: boolean; aciqYuk?: boolean;
    novbeYeri: number | null; reysIdx: number | null; vip?: boolean;
  }> = [
    { nisan: "90-AB-123", firmaIdx: 0, yuk: "Tekstil məhsulları", teyinat: "Türkmənbaşı", korpuNovu: "tir", idxal: true, novbeYeri: 1, reysIdx: 0 }, // sürücülü tır (özü gedir)
    { nisan: "10-CD-456", firmaIdx: 1, yuk: "Soyudulmuş ət (+4°C)", teyinat: "Aktau", korpuNovu: "tir", qosqu: true, novbeYeri: 2, reysIdx: 1 }, // dartıcısız qoşqu
    { nisan: "77-EF-789", firmaIdx: 2, yuk: "Tikinti texnikası (traktor)", teyinat: "Quryq", korpuNovu: "texnika", texnikaNovu: "avtobus_traktor", idxal: true, novbeYeri: 3, reysIdx: null },
    { nisan: "50-GH-234", firmaIdx: 3, yuk: "Sənaye avadanlığı (low bed)", teyinat: "Türkmənbaşı", korpuNovu: "lowbed", dolu: true, ton: 180, aciqYuk: true, novbeYeri: 4, reysIdx: 0 },
    { nisan: "90-IJ-567", firmaIdx: 4, yuk: "Minik avtomobili", teyinat: "Aktau", korpuNovu: "texnika", texnikaNovu: "minik", idxal: true, novbeYeri: 5, reysIdx: 1 },
    { nisan: "10-KL-890", firmaIdx: 1, yuk: "Təhlükəli yük (kimyəvi)", teyinat: "Türkmənbaşı", korpuNovu: "texnika", texnikaNovu: "cen_tehlukeli", novbeYeri: 6, reysIdx: null, vip: true },
    { nisan: "60-MN-345", firmaIdx: 0, yuk: "Yer yükü (metal konstruksiya)", teyinat: "Quryq", korpuNovu: "yer_yuku", m2: 12, bizimLowbed: true, novbeYeri: 7, reysIdx: null },
    { nisan: "10-QR-901", firmaIdx: 3, yuk: "Canlı heyvan", teyinat: "Türkmənbaşı", korpuNovu: "texnika", texnikaNovu: "heyvan_masini", novbeYeri: null, reysIdx: 0 },
  ];

  for (const t of tirData) {
    const netice = tirinKorpuPulu(t);
    const tesnifat: Tesnifat = t.vip ? "VIP" : yukTesnifati(t.yuk);
    const firma = firmalar[t.firmaIdx];
    const surucu = surucular[t.firmaIdx];
    const reys = t.reysIdx !== null ? reysler[t.reysIdx] : null;

    const tir = await prisma.tir.create({
      data: {
        nisan: t.nisan,
        firmaId: firma.id,
        surucuId: surucu.id,
        yuk: t.yuk,
        teyinat: t.teyinat,
        tesnifat,
        merhele: t.novbeYeri !== null ? "NOVBEDE" : "TERMINAL",
        novbeYeri: t.novbeYeri,
        gelisVaxti: new Date(),
        reysId: reys?.id ?? null,
        korpuNovu: t.korpuNovu,
        texnikaNovu: t.texnikaNovu ?? null,
        qosqu: !!t.qosqu,
        ikiQatDartma: !!t.ikiQatDartma,
        ikiQatSurucu: !!t.ikiQatSurucu,
        dolu: t.dolu ?? null,
        ton: t.ton ?? null,
        m2: t.m2 ?? null,
        bizimLowbed: !!t.bizimLowbed,
        idxal: !!t.idxal,
        aciqYuk: !!t.aciqYuk,
        vip: !!t.vip,
        korpuPulu: netice.cem,
      },
    });

    // Körpü ödənişi (yeganə tarifi təsdiqlənmiş ödəniş — tarif.ts ilə hesablanır).
    // Digər 3 ödəniş növü (TEXNIKA/GEMI_DASIMA/BILET) tarifləri müəyyənləşəndə əlavə olunacaq.
    await prisma.odenis.create({
      data: {
        tirId: tir.id,
        firmaId: firma.id,
        novu: "KORPU",
        mebleg: netice.cem,
        valyuta: "USD",
        status: t.novbeYeri === 1 ? "ODENILIB" : "ODENILMEYIB",
        qaimeNo: `QN-${tir.nisan}`,
      },
    });

    // Status jurnalı (Track & Trace bazası)
    await prisma.statusLog.create({
      data: { tirId: tir.id, merhele: tir.merhele, qeyd: "Seed ilə yaradıldı" },
    });
  }

  const say = {
    user: await prisma.user.count(),
    firma: await prisma.firma.count(),
    broker: await prisma.broker.count(),
    surucu: await prisma.surucu.count(),
    reys: await prisma.reys.count(),
    tir: await prisma.tir.count(),
    odenis: await prisma.odenis.count(),
  };
  console.log("✔ Seed tamamlandı:", say);

  // Onboarding hazırlıq xülasəsi
  const firmalarHamisi = await prisma.firma.findMany();
  const hazirFirma = firmalarHamisi.filter((f) => firmaOnboardingStatus(f).hazir).length;
  console.log(`   Onboarding: ${hazirFirma}/${firmalarHamisi.length} firma sənədləri tam`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
