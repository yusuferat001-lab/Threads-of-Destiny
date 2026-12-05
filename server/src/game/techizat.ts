import type { CharacterState } from "../types";
import { MAGAZA_ESYALARI, type TechizatTuru } from "../data/magazaEsyalari";

/**
 * Mağazadan alınan teçhizatın (kategori "techizat") toplam etkisi. Saf fonksiyon: stateManager/gameEngine'i import etmez.
 * Etkiler mevcut merkezî çarpanlardan geçer (gucHesapla, subayToplami, kesimEtkisi, cemaat bağışı, maliyet indirimi, yıllık pasif, yaşam gideri);
 * yeni bir gelir/gider kalemi uydurulmaz (Kazanç = ele kalan değişmezi korunur).
 */
export type TechizatToplami = Record<TechizatTuru, number>;

const BOS: TechizatToplami = {
  guc: 0,
  hasar_azalt: 0,
  kayip_azalt: 0,
  tahmin_daralt: 0,
  kar: 0,
  kalite: 0,
  is_gider: 0,
  itibar: 0,
  saglik_yillik: 0,
  mutluluk_yillik: 0,
  yasam_gider: 0,
};

/** Tavanlar: tek tür üst üste binse de bu değerleri aşmaz. */
const TAVAN: Partial<Record<TechizatTuru, number>> = { hasar_azalt: 0.4, kayip_azalt: 0.3, tahmin_daralt: 0.5, yasam_gider: 0.1 };

export function techizatToplami(state: CharacterState): TechizatToplami {
  const t = { ...BOS };
  const env = state.magaza_envanteri;
  if (!env || env.length === 0) return t;
  for (const esya of env) {
    if (esya.kategori !== "techizat") continue;
    const tanim = MAGAZA_ESYALARI.find((e) => e.id === esya.katalogId);
    if (!tanim?.techizat) continue;
    if (tanim.meslek && tanim.meslek !== state.meslek) continue;
    t[tanim.techizat.tur] += tanim.techizat.deger;
  }
  for (const [k, v] of Object.entries(TAVAN) as [TechizatTuru, number][]) t[k] = Math.min(v, t[k]);
  return t;
}

/** Oyuncuya gösterilen kısa etki etiketi (mekanik sayı içermez). */
export const TECHIZAT_ETIKETLERI: Record<TechizatTuru, string> = {
  guc: "Askerî gücü artırır",
  hasar_azalt: "Savaşta can kaybını azaltır",
  kayip_azalt: "Ölü ve yaralıyı azaltır",
  tahmin_daralt: "Düşman tahminini netleştirir",
  kar: "Kârı artırır",
  kalite: "Satış değerini yükseltir",
  is_gider: "İş giderlerini düşürür",
  itibar: "Yıllık şöhret kazandırır",
  saglik_yillik: "Her yıl sağlığı korur",
  mutluluk_yillik: "Her yıl huzur verir",
  yasam_gider: "Yaşam giderini azaltır",
};
