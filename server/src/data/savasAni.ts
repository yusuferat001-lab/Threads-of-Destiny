/**
 * Savaş anı: savaşın ortasında zaman durur, oyuncu iki seçenekten birini seçer (haydut, sınır, büyük savaş).
 * Doğru seçenek zar değil DURUMDAN okunur: her anın iki ipucu metni vardır, `ipucu` numarası doğru seçeneğin numarasıdır.
 */
export interface Metin2 { tr: string; en: string }
export type SavasAniYan = "sol" | "sag";
export interface SavasAni {
  id: string;
  /** Hangi ipucu göründü (0/1) = hangi seçenek doğru. */
  ipucu: 0 | 1;
  yan: SavasAniYan;
}
export interface SavasAniTanimi {
  id: string;
  /** Hangi savaşlarda çıkar. */
  uygun: (k: { tur: "haydut" | "sinir" | "savas"; baskin: boolean }) => boolean;
  baslik: Record<SavasAniYan, Metin2>;
  ipuclari: [Metin2, Metin2];
  /** Seçenek i, ipucu i göründüğünde doğrudur. */
  secenekler: Record<SavasAniYan, [Metin2, Metin2]>;
}

/** Doğru seçim ordunun o savaştaki gücünü bu kadar artırır, yanlış seçim bu kadar azaltır (kullanıcı kararı: "çok etkilesin"). */
export const SAVAS_ANI_ETKI = 0.08;

const ayni = <T>(x: T): Record<SavasAniYan, T> => ({ sol: x, sag: x });

export const SAVAS_ANLARI: SavasAniTanimi[] = [
  {
    id: "kanat",
    uygun: () => true,
    baslik: { sol: { tr: "Sol kanat çöküyor!", en: "The left flank is collapsing!" }, sag: { tr: "Sağ kanat çöküyor!", en: "The right flank is collapsing!" } },
    ipuclari: [
      { tr: "Düşman kanadı aşmış, arkanıza dolanıyor.", en: "The enemy has broken past it and is circling behind you." },
      { tr: "Düşman oraya yığılmış, ortası bomboş kalmış.", en: "The enemy has massed there and left the centre empty." },
    ],
    secenekler: {
      sol: [{ tr: "Yedekleri sola kaydır", en: "Send the reserves left" }, { tr: "Ortadan yüklen", en: "Strike the centre" }],
      sag: [{ tr: "Yedekleri sağa kaydır", en: "Send the reserves right" }, { tr: "Ortadan yüklen", en: "Strike the centre" }],
    },
  },
  {
    id: "cekilme",
    uygun: () => true,
    baslik: ayni({ tr: "Düşman birden geri çekiliyor!", en: "The enemy suddenly falls back!" }),
    ipuclari: [
      { tr: "Safları düzgün, göz ucuyla seni kolluyorlar.", en: "Their ranks are tidy and they keep glancing at you." },
      { tr: "Silahlarını atıyor, birbirlerini eziyorlar.", en: "They drop their weapons and trample each other." },
    ],
    secenekler: ayni([{ tr: "Yerinde kal, saf bozma", en: "Hold, keep the line" }, { tr: "Peşlerine düş", en: "Chase them" }]),
  },
  {
    id: "sancak",
    uygun: () => true,
    baslik: ayni({ tr: "Sancak düştü, erler duraksadı!", en: "The banner fell and the men falter!" }),
    ipuclari: [
      { tr: "Düşman kalabalığı sancağın üstüne çullandı.", en: "A crowd of enemies has swarmed over the banner." },
      { tr: "Sancağın başında birkaç yorgun düşman var.", en: "Only a few weary enemies stand over the banner." },
    ],
    secenekler: ayni([{ tr: "Safları geride topla", en: "Regroup behind" }, { tr: "Sancağı geri al", en: "Take the banner back" }]),
  },
  {
    id: "yorgun",
    uygun: () => true,
    baslik: ayni({ tr: "Ön safın kolu kalkmıyor!", en: "Your front rank is spent!" }),
    ipuclari: [
      { tr: "Düşman öne dinlenmiş adamlarını sürüyor.", en: "The enemy is sending rested men forward." },
      { tr: "Karşıdakiler de nefes nefese, geri basıyorlar.", en: "The other side is gasping too and giving ground." },
    ],
    secenekler: ayni([{ tr: "Ön safı değiştir", en: "Swap the front rank" }, { tr: "Son bir hamle yap", en: "One last push" }]),
  },
  {
    id: "takviye",
    uygun: () => true,
    baslik: ayni({ tr: "Arkadan yeni düşman geliyor!", en: "More enemies are coming from behind!" }),
    ipuclari: [
      { tr: "Kalabalıklar ve hızla yaklaşıyorlar.", en: "There are many of them, closing fast." },
      { tr: "Bir avuç adam, gürültüleri boylarından büyük.", en: "A handful of men, louder than they are many." },
    ],
    secenekler: ayni([{ tr: "Arka safı onlara çevir", en: "Turn the rear rank" }, { tr: "Önündekini bitir", en: "Finish those in front" }]),
  },
  {
    id: "cadir",
    uygun: (k) => k.baskin,
    baslik: ayni({ tr: "Çadırlar tutuştu!", en: "The tents are on fire!" }),
    ipuclari: [
      { tr: "Uykudaki erler alevlerin içinde kaldı.", en: "Sleeping men are trapped in the flames." },
      { tr: "Çadırlar boş, düşman dumanın ardında toplanıyor.", en: "The tents are empty; the enemy gathers behind the smoke." },
    ],
    secenekler: ayni([{ tr: "Önce erleri kurtar", en: "Save the men first" }, { tr: "Dumana karşı saf tut", en: "Form up facing the smoke" }]),
  },
  {
    id: "kiskirtma",
    uygun: (k) => k.tur === "sinir" && !k.baskin,
    baslik: ayni({ tr: "Birkaç düşman önünüzde naralar atıyor!", en: "A few enemies are jeering right in front of you!" }),
    ipuclari: [
      { tr: "Arkalarındaki çalılar kıpır kıpır.", en: "The bushes behind them keep stirring." },
      { tr: "Fazla açılmışlar, arkaları bomboş.", en: "They strayed too far; nobody is behind them." },
    ],
    secenekler: ayni([{ tr: "Kışkırtmaya gelme", en: "Ignore the bait" }, { tr: "Etraflarını sar", en: "Surround them" }]),
  },
];

export const savasAniGetir = (id: string | undefined): SavasAniTanimi | undefined => SAVAS_ANLARI.find((a) => a.id === id);

export function savasAniCek(k: { tur: "haydut" | "sinir" | "savas"; baskin: boolean }, sonId?: string): SavasAni {
  // Aynı an arka arkaya gelmez.
  const havuz = SAVAS_ANLARI.filter((a) => a.uygun(k) && a.id !== sonId);
  return {
    id: havuz[Math.min(havuz.length - 1, Math.floor(Math.random() * havuz.length))].id,
    ipucu: Math.random() < 0.5 ? 0 : 1,
    yan: Math.random() < 0.5 ? "sol" : "sag",
  };
}

/** Seçimin güç çarpanı; an yoksa ya da seçim verilmediyse (eski kayıt, otomatik çözüm) nötr. */
export function savasAniCarpani(an: SavasAni | null | undefined, secim: number | null | undefined): number {
  if (!an || (secim !== 0 && secim !== 1)) return 1;
  return secim === an.ipucu ? 1 + SAVAS_ANI_ETKI : 1 - SAVAS_ANI_ETKI;
}

export interface SavasAniGorunumu {
  id: string;
  yan: SavasAniYan;
  baslik: Metin2;
  ipucu: Metin2;
  secenekler: [Metin2, Metin2];
}
/** İstemciye giden hâli: doğru seçenek yazılmaz, yalnız ipucu metni gider. */
export function savasAniGorunumu(an: SavasAni | null | undefined): SavasAniGorunumu | null {
  const t = an ? savasAniGetir(an.id) : undefined;
  if (!an || !t) return null;
  return { id: an.id, yan: an.yan, baslik: t.baslik[an.yan], ipucu: t.ipuclari[an.ipucu], secenekler: t.secenekler[an.yan] };
}
