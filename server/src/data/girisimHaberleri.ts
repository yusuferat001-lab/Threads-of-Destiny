/**
 * Büyük Girişim proje haberleri (v86): her projenin HER EVRESİ (başı / ortası / sonu) için projeye özgü bir haber metni ve tema.
 * Metin projeye ve evreye özeldir; şıklar temaya bağlıdır (`GIRISIM_HABER_TEMALARI`). Kısa Din Adamı projelerinde 2 aşama olduğundan
 * "ortası" yoktur (null). Girişimin ulakları AYRI evrelerden seçilir, bu yüzden bir projede aynı haber iki kez çıkmaz.
 *
 * Satır: [tema kodu, trMetin, enMetin]. Tema kodları: h haydut/yol, v hava/doğa, r resmî (gümrük/ruhsat/izin), k rakip,
 * t tedarik/malzeme, e ekip/usta, f finans/bağış, d talep/pazar, s salgın, w savaş/siyaset, i itibar/otorite, z kaza/arıza.
 * Sıra (her ülke × meslek): [kısa A, kısa B, uzun A, uzun B] — `girisimProjeleri.ts` ile aynı.
 */
import type { GirisimEvre, GirisimHaberTemasi, GirisimTuru } from "./girisim";
import { HABER_ORTA_CAG } from "./girisimHaberleriOC";
import { HABER_SANAYI } from "./girisimHaberleriSD";

export type HaberSatiri = [string, string, string];
/** [başı, ortası (kısa Din Adamı'nda null), sonu] */
export type HaberUclusu = [HaberSatiri, HaberSatiri | null, HaberSatiri];
export type HaberDortlusu = [HaberUclusu, HaberUclusu, HaberUclusu, HaberUclusu];
export type HaberAgaci = Record<string, Record<"Tüccar" | "Zanaatkâr" | "Din Adamı", HaberDortlusu>>;

const TEMA: Record<string, GirisimHaberTemasi> = {
  h: "haydut", v: "hava", r: "resmi", k: "rakip", t: "tedarik", e: "ekip",
  f: "finans", d: "talep", s: "salgin", w: "savas", i: "itibar", z: "kaza",
};

export const GIRISIM_HABERLERI: HaberAgaci = { ...HABER_ORTA_CAG, ...HABER_SANAYI };

/** Projenin evre haberi: [tema, tr, en]; yoksa null (çağıran genel haberi kullanır). */
export function girisimProjeHaberi(tur: GirisimTuru, evre: GirisimEvre): [GirisimHaberTemasi, string, string] | null {
  if (!tur.cag || !tur.bolge) return null;
  const uclu = GIRISIM_HABERLERI[`${tur.cag}|${tur.bolge}`]?.[tur.meslek]?.[(tur.seviye - 1) * 2 + tur.proje];
  const h = uclu?.[evre === "basi" ? 0 : evre === "orta" ? 1 : 2];
  if (!h) return null;
  return [TEMA[h[0]] ?? "haydut", h[1], h[2]];
}
