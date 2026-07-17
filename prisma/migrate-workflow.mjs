// Trek 2 migrasiyası: StatusLog audit sütunları + Tir.parkYeri + ceki doldurma.
// Prisma migrate pooler-də P1017 verdiyi üçün ALTER-ləri birbaşa pg ilə icra edirik (idempotent).
import "dotenv/config";
import pg from "pg";

const c = new pg.Client({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });
await c.connect();

const exec = async (sql, label) => {
  await c.query(sql);
  console.log("✓", label);
};

// 1) StatusLog audit sütunları
await exec(`ALTER TABLE "StatusLog" ADD COLUMN IF NOT EXISTS "oncekiMerhele" TEXT`, "StatusLog.oncekiMerhele");
await exec(`ALTER TABLE "StatusLog" ADD COLUMN IF NOT EXISTS "userId" TEXT`, "StatusLog.userId");
await exec(`ALTER TABLE "StatusLog" ADD COLUMN IF NOT EXISTS "userEmail" TEXT`, "StatusLog.userEmail");
await exec(`ALTER TABLE "StatusLog" ADD COLUMN IF NOT EXISTS "rol" TEXT`, "StatusLog.rol");
await exec(`CREATE INDEX IF NOT EXISTS "StatusLog_tirId_idx" ON "StatusLog" ("tirId")`, "StatusLog index");

// 2) Tir.parkYeri
await exec(`ALTER TABLE "Tir" ADD COLUMN IF NOT EXISTS "parkYeri" TEXT`, "Tir.parkYeri");

// 3) ceki doldurma: mebleg = ümumi çəki (KG) → ceki (TON) = mebleg/1000
const r = await c.query(`
  UPDATE "Tir"
  SET "ceki" = round(("mebleg" / 1000.0)::numeric, 3)
  WHERE "mebleg" IS NOT NULL AND "mebleg" > 0 AND "ceki" IS NULL`);
console.log(`✓ ceki dolduruldu: ${r.rowCount} tır (mebleg/1000 → ton)`);

const yoxla = await c.query(`SELECT count("ceki") AS ceki_dolu, round(avg("ceki")::numeric,2) AS ort_ton, max("ceki") AS max_ton FROM "Tir"`);
console.log("Yoxlama:", yoxla.rows[0]);

await c.end();
console.log("\nMigrasiya tamamlandı.");
