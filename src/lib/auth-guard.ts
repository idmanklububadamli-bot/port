// Server action-ları üçün RBAC qapısı + audit jurnalı köməkçiləri.
// Hər hərəkət-edən action ƏVVƏLCƏ `telebIcaze()`-ni çağırmalıdır (audit #1: RBAC heç yerdə tətbiq olunmurdu).
import { prisma } from "./db";
import { getSessionUser, type SessionUser } from "./auth-user";
import { icaze, type Icaze } from "./rbac";

/** Səlahiyyət icazəsi olmayanı istisna ilə saxlayır (server action mühafizəsi). */
export class IcazeXetasi extends Error {
  constructor(msg: string) {
    super(msg);
    this.name = "IcazeXetasi";
  }
}

/**
 * Cari istifadəçini yığır və `action` icazəsi yoxdursa istisna atır.
 * Uğurlu olduqda audit üçün istifadəçini qaytarır.
 */
export async function telebIcaze(action: Icaze): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) throw new IcazeXetasi("Giriş edilməyib.");
  if (!icaze(user.rol, action)) {
    throw new IcazeXetasi(`Səlahiyyətiniz yoxdur: ${action} (rol: ${user.rol}).`);
  }
  return user;
}

type PrismaLike = Pick<typeof prisma, "statusLog">;

/**
 * Audit jurnalına mərhələ keçidini yazır (kim / hansı rol / hansı keçid / nə vaxt).
 * `client` verilə bilər (transaction daxilində `tx`), yoxsa qlobal prisma işlədilir.
 */
export async function statusYaz(
  o: { tirId: string; merhele: string; onceki?: string | null; user: SessionUser; qeyd?: string },
  client: PrismaLike = prisma,
) {
  await client.statusLog.create({
    data: {
      tirId: o.tirId,
      merhele: o.merhele,
      oncekiMerhele: o.onceki ?? null,
      userId: o.user.id,
      userEmail: o.user.email,
      rol: o.user.rol,
      qeyd: o.qeyd ?? null,
    },
  });
}
