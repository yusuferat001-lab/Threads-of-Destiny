/**
 * Otorite talebi yardımcıları. (v72: kralın/yöneticinin "ekstra vergi" isteği tüm mesleklerde kaldırıldı;
 * yüzdelik vergi artık yalnız Kazanç üzerinden, her meslekte aynı kademeli tablodan alınır — bkz. data/vergi.ts.)
 */

/** Yanıtlanmayı bekleyen otorite talebi (bağış / sadakat / açıklama) var mı? (zorunlu pencere; zaman ilerleten yollar bu iken reddedilir.) */
export function talepBekliyorMu(state: { yonetim_talep?: { tur: string } | null }): boolean {
  return !!state.yonetim_talep;
}
