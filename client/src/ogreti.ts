import type { CharacterState } from './types';

/** Yanıtlanmayı bekleyen otorite talebi (bağış / sadakat / açıklama) var mı? (sunucudaki talepBekliyorMu'nun aynası) */
export function talepBekliyor(k: CharacterState | null): boolean {
  return !!k && k.aktif && !!k.yonetim_talep;
}

/** Din Adamı'nın seçilmeyi bekleyen bir öğretisi var mı? (sunucudaki ogretiBekliyorMu'nun aynası) */
export function ogretiBekliyor(k: CharacterState | null): boolean {
  if (!k || !k.aktif || k.meslek !== 'Din Adamı') return false;
  const cm = (k.isletme as { cemaat?: { ogretiler?: string[] } } | null)?.cemaat;
  return !!cm && (cm.ogretiler?.length ?? 0) < (k.rutbe_seviye ?? 1);
}

/** Asker'in seçilmeyi bekleyen bir doktrini var mı? (sunucudaki doktrinBekliyorMu'nun aynası) */
export function doktrinBekliyor(k: CharacterState | null): boolean {
  if (!k || !k.aktif || k.meslek !== 'Asker') return false;
  const b = (k.isletme as { birlik?: { doktrinler?: string[] } } | null)?.birlik;
  return !!b && (b.doktrinler?.length ?? 0) < (k.rutbe_seviye ?? 1);
}

/** Asker'in büyük savaş sonrası esir kararı bekliyor mu? (sunucudaki esirSavasBekliyorMu'nun aynası) */
export function esirBekliyor(k: CharacterState | null): number {
  if (!k || !k.aktif || k.meslek !== 'Asker') return 0;
  return (k.isletme as { birlik?: { esir_bekleyen?: number } } | null)?.birlik?.esir_bekleyen ?? 0;
}

/** Asker savaştayken savaş kararı penceresi gerekebilir (karar sunucudan sorgulanır). */
export function savasKarariOlasi(k: CharacterState | null): boolean {
  return !!k && k.aktif && k.meslek === 'Asker' && !!k.ulke?.savasta && !!(k.isletme as { birlik?: unknown } | null)?.birlik;
}

/** Asker'in barış çatışması (haydut/sınır) kararı bekliyor mu? (sunucudaki catismaBekliyorMu'nun aynası) */
export function catismaBekliyor(k: CharacterState | null): boolean {
  if (!k || !k.aktif || k.meslek !== 'Asker' || k.ulke?.savasta) return false;
  const b = (k.isletme as { birlik?: { catisma_bekleyen?: unknown } } | null)?.birlik;
  return !!b?.catisma_bekleyen && !k.etiketler.includes('hapiste') && !k.etiketler.includes('yolculukta');
}

/** Büyük Girişim: karar bekleyen ulak (mühürlü haber) var mı? (sunucudaki girisimUlakBekliyorMu'nun aynası) */
export function girisimUlakBekliyor(k: CharacterState | null): boolean {
  return !!k && k.aktif && !!k.girisim?.aktif?.bekleyen_ulak;
}
