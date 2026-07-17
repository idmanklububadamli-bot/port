"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { tirYarat } from "@/lib/tir-service";
import { telebIcaze } from "@/lib/auth-guard";

export async function yeniTirElaveEt(formData: FormData) {
  const s = (k: string) => ((formData.get(k) as string | null) ?? "").trim();
  const b = (k: string) => formData.get(k) === "on";
  const n = (k: string) => {
    const v = s(k);
    return v ? Number(v) : undefined;
  };

  const user = await telebIcaze("tir:qeydiyyat");

  await tirYarat({
    // nəqliyyat
    nisan: s("nisan"),
    qosquNisan: s("qosquNisan") || null,
    firmaId: s("firmaId"),
    korpuNovu: s("korpuNovu"),
    texnikaNovu: s("texnikaNovu") || null,
    uzunluq: n("uzunluq"),
    // sürücü
    surucuAd: s("surucuAd") || null,
    passport: s("passport") || null,
    surucuOlke: s("surucuOlke") || null,
    // yük / sənəd
    yuk: s("yuk"),
    teyinat: s("teyinat"),
    menseOlke: s("menseOlke") || null,
    teyinatOlke: s("teyinatOlke") || null,
    senedFormasi: s("senedFormasi") || null,
    // broker / ödəniş
    brokerId: s("brokerId") || null,
    odenisFormasi: s("odenisFormasi") || null,
    // körpü seçimləri
    qosqu: b("qosqu"),
    ikiQatDartma: b("ikiQatDartma"),
    ikiQatSurucu: b("ikiQatSurucu"),
    dolu: b("dolu"),
    ton: n("ton"),
    m2: n("m2"),
    bizimLowbed: b("bizimLowbed"),
    idxal: b("idxal"),
    aciqYuk: b("aciqYuk"),
    vip: b("vip"),
    // çəki (kg) — gəmi tutumu üçün
    cekiKg: n("cekiKg"),
  }, user);

  revalidatePath("/emeliyyat");
  revalidatePath("/novbe");
  redirect("/emeliyyat");
}
