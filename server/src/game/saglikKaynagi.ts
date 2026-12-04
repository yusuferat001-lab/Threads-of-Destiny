import type { CharacterState, IkiDilMetin, SaglikKaynagi } from "../types";

/**
 * Sağlık kaybı kaynak sayacı: son yıllarda sağlığı hangi kaynakların ne kadar düşürdüğünü tutar
 * (yaşlanma, konut, yaşam, savaş…). Karakter sağlık yüzünden ölünce ölüm nedeni buradan türetilir
 * ("Borç ve yoksulluk" gibi tek bir etiket yerine gerçek ana neden + en çok 2 katkı).
 * Her yıl sonunda değerler yarıya iner → yaklaşık son 2–3 yıl ağırlıklı sayılır.
 */
export const SAGLIK_KAYNAKLARI: readonly SaglikKaynagi[] = [
  "yaslanma",
  "konut",
  "yasam",
  "savas",
  "catisma",
  "gorev",
  "hastalik",
  "veba",
  "durum",
  "olay",
];

/** Yıl sonu sönümü: her yıl değerlerin bu oranı kalır. */
export const SAGLIK_KAYNAK_SONUM = 0.5;
/** Bundan küçük değerler silinir (kayıt şişmesin). */
const SAGLIK_KAYNAK_ESIK = 0.25;
/** Ölüm nedeninde ana nedene ek olarak gösterilen en çok katkı sayısı. */
export const OLUM_KATKI_SAYISI = 2;
/** Bir kaynak toplam kaybın bu oranından azsa katkı olarak listelenmez. */
const KATKI_MIN_PAY = 0.15;

/** Ana neden metinleri ("… bedenini tüketti" tarzı) — iki dilli, oyuncuya sayı yazılmaz. */
const ANA_NEDEN: Record<SaglikKaynagi, IkiDilMetin> = {
  yaslanma: { tr: "Yılların yükü bedenini tüketti.", en: "Worn down by the weight of the years." },
  konut: { tr: "Kötü barınak koşulları bedenini tüketti.", en: "Wrecked by wretched living quarters." },
  yasam: { tr: "Yetersiz beslenme bedenini tüketti.", en: "Worn out by poor nourishment." },
  savas: { tr: "Savaşta aldığı yaralar ve yorgunlukla tükendi.", en: "Wasted away from the wounds and exhaustion of war." },
  catisma: { tr: "Çatışmalarda aldığı yaraları atlatamadı.", en: "Never recovered from the wounds of the clashes." },
  gorev: { tr: "Tehlikeli görevlerin yükü bedenini tüketti.", en: "Worn out by the toll of dangerous duties." },
  hastalik: { tr: "Hastalık bedenini tüketti.", en: "Consumed by illness." },
  veba: { tr: "Veba bedenini tüketti.", en: "Consumed by the plague." },
  durum: { tr: "Üzerindeki ağır dert bedenini tüketti.", en: "Worn down by a lingering affliction." },
  olay: { tr: "Başına gelen talihsizlikler bedenini tüketti.", en: "Worn down by a string of misfortunes." },
};

/** Katkı (ikincil neden) kısa etiketleri. */
const KATKI_ETIKETI: Record<SaglikKaynagi, IkiDilMetin> = {
  yaslanma: { tr: "Yılların yükü", en: "The weight of the years" },
  konut: { tr: "Kötü barınak", en: "Poor housing" },
  yasam: { tr: "Yetersiz beslenme", en: "Poor nourishment" },
  savas: { tr: "Savaş yaraları", en: "War wounds" },
  catisma: { tr: "Çatışma yaraları", en: "Clash wounds" },
  gorev: { tr: "Tehlikeli görevler", en: "Dangerous duties" },
  hastalik: { tr: "Hastalık", en: "Illness" },
  veba: { tr: "Veba", en: "Plague" },
  durum: { tr: "Süregelen dert", en: "A lingering affliction" },
  olay: { tr: "Talihsiz olaylar", en: "Misfortunes" },
};

/** Bir kaynaktan gelen sağlık kaybını (pozitif sayı) kaydeder. */
export function saglikKaybiKaydet(state: CharacterState, kaynak: SaglikKaynagi, miktar: number): void {
  if (!(miktar > 0)) return;
  const k = (state.saglik_kaybi_kaynaklari ??= {});
  k[kaynak] = (k[kaynak] ?? 0) + miktar;
}

/** Sağlık `once` değerinden düştüyse farkı kaydeder (düşüş yoksa bir şey yapmaz). */
export function saglikFarkiKaydet(state: CharacterState, kaynak: SaglikKaynagi, once: number): void {
  saglikKaybiKaydet(state, kaynak, once - state.saglik);
}

/** Yıl sonunda sayaç geçen yıl sayısı kadar yarılanır; çok küçükler silinir. */
export function saglikKaybiSonumle(state: CharacterState, yil = 1): void {
  const k = state.saglik_kaybi_kaynaklari;
  if (!k || !(yil > 0)) return;
  const carpan = Math.pow(SAGLIK_KAYNAK_SONUM, yil);
  for (const kod of SAGLIK_KAYNAKLARI) {
    const v = k[kod];
    if (v === undefined) continue;
    const yeni = v * carpan;
    if (yeni < SAGLIK_KAYNAK_ESIK) delete k[kod];
    else k[kod] = yeni;
  }
}

export interface OlumNedeniSaglik {
  anaKod: SaglikKaynagi;
  ana: IkiDilMetin;
  katkilar: { kod: SaglikKaynagi; tr: string; en: string }[];
}

/** Sayaçtan ana neden + katkılar; sayaç boşsa null (çağıran jenerik nedeni korur). */
export function saglikOlumNedeni(state: CharacterState): OlumNedeniSaglik | null {
  const k = state.saglik_kaybi_kaynaklari;
  if (!k) return null;
  const sirali = SAGLIK_KAYNAKLARI.map((kod) => ({ kod, v: k[kod] ?? 0 }))
    .filter((x) => x.v > 0)
    .sort((a, b) => b.v - a.v);
  if (sirali.length === 0) return null;
  const toplam = sirali.reduce((t, x) => t + x.v, 0);
  const katkilar = sirali
    .slice(1)
    .filter((x) => x.v / toplam >= KATKI_MIN_PAY)
    .slice(0, OLUM_KATKI_SAYISI)
    .map((x) => ({ kod: x.kod, tr: KATKI_ETIKETI[x.kod].tr, en: KATKI_ETIKETI[x.kod].en }));
  return { anaKod: sirali[0].kod, ana: ANA_NEDEN[sirali[0].kod], katkilar };
}
