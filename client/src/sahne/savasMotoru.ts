import type { BirlikArazi, BirlikTur, SavasAniGorunumu } from '../types';
import {
  arabaCiz, atCiz, atesCiz, cadirCiz, cokgen, cubukCiz, dumanCiz, evCiz, golge, kaziklarCiz, kisiCiz, kuleCiz, rastgeleUret, sancakCiz, TENLER, uykuCiz,
  type Cizer, type Kisi, type Poz,
} from './cizim';
import { haritaCiz, haritaSec, havaCiz, onPlanCiz, type Harita } from './harita';

/**
 * Savaş sahnesi. Oyun kuralı ya da zar içermez: iki ordunun gücü, birlikleri ve taktik sunucudan gelir; ortada zaman durur,
 * oyuncunun seçimi sunucuya gider ve dönen sonuç (`sonucVer`) canlandırılır. Aynı girdi (tohum) hep aynı sahneyi üretir.
 */
export interface SahneSonucu {
  zafer: boolean;
  /** Düşen (ölü + yaralı) ve düşman ölüsünün ordusuna oranı (0–1). */
  kayip: number;
  dusmanKayip: number;
  anDogru?: boolean;
}
export interface SavasGirdisi {
  tur: 'haydut' | 'sinir' | 'savas' | 'sefer';
  /** Çatışma senaryosu (h_* / s_*): sahne dekorunu belirler. */
  senaryoId?: string | null;
  arazi: BirlikArazi;
  inisiyatif: 'saldiri' | 'savunma';
  baskin: boolean;
  /** Büyük savaşta seçilen yer: öncü önden dalar, yedeğin yarısı sonradan yetişir. */
  rol?: string | null;
  oyuncuGuc: number;
  dusmanGuc: number;
  dusmanTur: string;
  oyuncuTurler: BirlikTur[];
  sanayi: boolean;
  bolge: string;
  /** Harita, düzen ve hareketler buradan çeşitlenir (her savaşta farklı). */
  tohum: number;
  /** Ortada zamanı durduran an; yoksa savaş kesintisiz oynar. */
  an?: SavasAniGorunumu | null;
  /** Önceden bilinen sonuç (sefer, eski kayıt, tekrar izleme) ve tekrar izlerken verilmiş seçim. */
  sonuc?: SahneSonucu;
  anSecim?: number;
}

export type SavasEvresi = 'uyku' | 'dizilis' | 'tahrik' | 'yuruyus' | 'carpisma' | 'an' | 'hamle' | 'bozgun' | 'son';
export type SavasSesi = 'boru' | 'ok' | 'tufek' | 'celik' | 'top' | 'zafer' | 'yenilgi';
/** Saldıranın düzeni: düz hat, kama, kanatlardan sarma, iki dalga. */
export type SavasDuzeni = 'duz' | 'kama' | 'hilal' | 'dalga';

type Tip = 'piyade' | 'okcu' | 'suvari' | 'mizrakli' | 'zirhli';
type Durum = 'saf' | 'carpis' | 'kac' | 'kovala' | 'sevin' | 'dustu';
interface Asker {
  taraf: 0 | 1;
  tip: Tip;
  kisi: Kisi;
  komutan: boolean;
  sancak: boolean;
  x: number;
  y: number;
  sx: number;
  sy: number;
  faz: number;
  hizCarpan: number;
  durum: Durum;
  poz: Poz;
  yon: 1 | -1;
  dusme: number;
  yarali: boolean;
  kacis: number;
  gecik: number;
  hedef: Asker | null;
  hedefT: number;
  atisT: number;
  kacY: number;
  disarda: boolean;
  /** Sınırda öne çıkan küçük kol; ötekiler hattı bekler. */
  oncu: boolean;
  /** Arka saf. */
  arkada: boolean;
  /** Arka saftan emirle ayrılan yedek kol. */
  yedek: boolean;
  /** Baskında uyanma zamanı (0 = zaten ayakta). */
  uyanis: number;
}
interface Ok { x0: number; y0: number; x1: number; y1: number; t: number; sure: number; tas: boolean }
interface Parca { x: number; y: number; vx: number; vy: number; omur: number; sure: number; boy: number; renk: string; tur: 'toz' | 'kivilcim' | 'duman' }
interface Esya { x: number; y: number; aci: number; tur: 'silah' | 'ok' | 'sancak'; taraf?: 0 | 1 }

const OYUNCU_RENK: Record<string, [string, string]> = {
  Fransa: ['#2f4a8f', '#e6c17a'], 'Kutsal Roma': ['#c69a2e', '#1f1a16'], Bizans: ['#6b3a86', '#e6c17a'], Selçuklu: ['#2c6f77', '#f1e6cc'],
  Eyyubiler: ['#c7a433', '#1f1a16'], İngiltere: ['#a92f33', '#f1e6cc'], Osmanlı: ['#2e6a4a', '#f1e6cc'], Rusya: ['#3d6b4a', '#f1e6cc'],
};
const DOGU = new Set(['Selçuklu', 'Eyyubiler', 'Osmanlı']);

const kis = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));

/** Ekrandaki asker sayısı askerî güçle büyür; iki ordunun oranı güçlerinin oranıdır. */
export function askerSayilari(biz: number, onlar: number, tavan: number): [number, number] {
  const buyuk = Math.max(1, biz, onlar);
  const olcek = Math.min(tavan, 2.4 * Math.pow(buyuk, 0.62)) / buyuk;
  return [Math.max(5, Math.round(biz * olcek)), Math.max(5, Math.round(onlar * olcek))];
}

/** Yolda yakalanan kol: uyumuyordu, gece yürüyordu. */
const YOLDA = new Set(['h_erzak', 'h_koyyolu']);
const HAMLE = 1.7;

export class SavasMotoru {
  readonly W: number;
  readonly H: number;
  t = 0;
  evre: SavasEvresi = 'dizilis';
  bitti = false;
  /** Zaman durdu: oyuncunun seçimi bekleniyor. */
  anBekliyor = false;
  secim: number | null = null;
  readonly duzen: SavasDuzeni;
  readonly harita: Harita;
  onSes: ((s: SavasSesi) => void) | null = null;
  private g: SavasGirdisi;
  private r: () => number;
  private askerler: Asker[] = [];
  private oklar: Ok[] = [];
  private parcalar: Parca[] = [];
  private esyalar: Esya[] = [];
  private zemin: HTMLCanvasElement | null = null;
  private on: HTMLCanvasElement | null = null;
  private sarsinti = 0;
  private ufuk: number;
  private yUst: number;
  private yAlt: number;
  private hatX: number;
  private temas = 0;
  private dizilisSon = 0;
  private anT = Infinity;
  private hamleT = Infinity;
  private bozgunT = Infinity;
  private sonT = Infinity;
  private sonuc: SahneSonucu | null = null;
  private gece: boolean;
  readonly uyku: boolean;
  readonly yolda: boolean;
  private sinir: boolean;
  private atesler: [number, number, number][] = [];
  private yanginlar: [number, number, number][] = [];
  private dumanlar: [number, number, number][] = [];
  private sonCelik = 0;
  private yuruyen: number;
  private renkler: [string, string][];
  private saldiran: 0 | 1;
  private tahrikci: 0 | 1;
  private sesler = new Set<string>();
  private moraller: [number, number] = [1, 1];
  private sancakYeri: [number, number] | null = null;
  private nabiz = 0;

  constructor(g: SavasGirdisi, W: number, H: number) {
    this.g = g;
    this.W = W;
    this.H = H;
    this.r = rastgeleUret(g.tohum * 131 + Math.round(g.oyuncuGuc * 7 + g.dusmanGuc * 3));
    this.yolda = g.baskin && YOLDA.has(g.senaryoId ?? '');
    this.uyku = g.baskin && !this.yolda;
    this.sinir = g.tur === 'sinir' && !g.baskin;
    this.gece = g.baskin;
    this.harita = haritaSec(g.bolge, g.arazi, g.tohum, this.gece);
    if (g.senaryoId === 'h_nehir' || g.senaryoId === 's_kopru') this.harita.nehir = false; // nehir alanın ortasından geçer
    // Dikey telefonda gök kısa, savaş alanı uzun; altta düğme/alt yazı payı bırakılır.
    const dikey = H > W;
    this.ufuk = H * (dikey ? 0.25 : 0.31);
    this.yUst = H * (dikey ? 0.35 : 0.46);
    this.yAlt = H * (dikey ? 0.85 : 0.9);
    this.saldiran = g.inisiyatif === 'saldiri' ? 0 : 1;
    this.tahrikci = g.an?.id === 'kiskirtma' ? 1 : this.saldiran;
    this.hatX = this.saldiran === 0 ? W * 0.63 : W * (this.uyku ? 0.42 : 0.37);
    this.yuruyen = W * 0.13;
    this.duzen = (['duz', 'kama', 'hilal', 'dalga'] as const)[Math.floor(this.r() * 4)];
    const oy = OYUNCU_RENK[g.bolge] ?? OYUNCU_RENK.Fransa;
    const dusman: [string, string] = g.tur === 'haydut' ? ['#6b4a30', '#a8895a'] : g.tur === 'sinir' ? ['#74303a', '#d9b36a'] : ['#7d1f2a', '#1f1a16'];
    if (g.bolge === 'İngiltere' && g.tur !== 'haydut') dusman[0] = '#2f3f78';
    this.renkler = [oy, dusman];
    this.ordulariKur();
    if (!g.an && g.sonuc) this.sonucVer(g.sonuc);
  }

  /** Taraf morali (0–1): üstteki çubuklar. Sonuç gelmeden kimin kazanacağını belli etmez. */
  moral(taraf: 0 | 1): number {
    return this.moraller[taraf];
  }

  /** Oyuncunun seçimi: zaman yeniden akar, erler emri uygular. */
  anSec(i: number): void {
    if (!this.anBekliyor) return;
    this.anBekliyor = false;
    this.secim = i;
    this.hamleT = this.t;
    this.ses('boru');
  }

  /** Sunucudan gelen sonuç: bozgun zamanı ve gerçek kayıp oranı kadar düşen er dağıtılır. */
  sonucVer(s: SahneSonucu): void {
    if (this.sonuc) return;
    this.sonuc = s;
    const bas = Math.max(this.t, this.temas);
    this.bozgunT = this.hamleT < Infinity ? Math.max(this.t + 1.2, this.hamleT + HAMLE + 2.4, this.temas + 2.2) : bas + (this.g.tur === 'haydut' ? 3.6 : this.g.tur === 'sinir' ? 4.2 : 5.6);
    this.sonT = this.bozgunT + 4.6;
    this.dususleriDagit(0, s.kayip, !s.zafer, bas);
    this.dususleriDagit(1, s.dusmanKayip, s.zafer, bas);
    for (const a of this.askerler) if ((a.taraf === 0) !== s.zafer && (!this.sinir || a.oncu)) a.kacis = this.bozgunT + (a.komutan ? 0.9 : this.r() * 1.1);
  }

  /** "Geç": karar anına (ya da sona) hızla sarar. */
  sar(): void {
    const ses = this.onSes;
    this.onSes = null;
    for (let i = 0; i < 1800 && !this.anBekliyor && !this.bitti && this.t < this.anT + 0.1; i++) this.adim(1 / 60);
    this.onSes = ses;
  }
  get anGecti(): boolean {
    return this.anT === Infinity || this.secim !== null;
  }

  // ── Kurulum ───────────────────────────────────────────────────────────────
  private asker(taraf: 0 | 1, tip: Tip, komutan = false): Kisi {
    const g = this.g;
    const r = this.r;
    const ten = TENLER[Math.floor(r() * TENLER.length)];
    const [ana, ikinci] = this.renkler[taraf];
    const silah = tip === 'okcu' ? (g.sanayi ? 'tufek' : 'yay') : tip === 'mizrakli' ? (g.sanayi ? 'tufek' : 'mizrak') : g.sanayi && tip === 'piyade' ? 'tufek' : 'kilic';
    if (taraf === 1 && g.tur === 'haydut') {
      const bez = ['#6b4a30', '#7a5a3a', '#55452f', '#6a3f34', '#4f5136'][Math.floor(r() * 5)];
      const alet = tip === 'okcu' || tip === 'mizrakli' ? silah : (['balta', 'sopa', 'kilic'] as const)[Math.floor(r() * 3)];
      return { giysi: bez, giysi2: '#a8895a', pantolon: '#3d3021', ten, baslik: (['kukulete', 'yok', g.sanayi ? 'sapka' : 'kukulete'] as const)[Math.floor(r() * 3)], baslikRenk: r() < 0.5 ? '#3f3224' : '#5a2f28', silah: alet, sakal: r() < 0.6 ? '#2d1e14' : undefined };
    }
    const dogulu = taraf === 0 ? DOGU.has(g.bolge) : g.tur !== 'savas' ? !DOGU.has(g.bolge) && g.tur === 'sefer' && !g.sanayi : false;
    const baslik = g.sanayi
      ? komutan ? 'sako' : dogulu ? 'fes' : tip === 'zirhli' ? 'migfer' : taraf === 0 ? 'kepi' : 'sako'
      : dogulu ? (tip === 'okcu' ? 'sarik' : 'sivri') : tip === 'okcu' ? 'kukulete' : 'migfer';
    const k: Kisi = {
      giysi: ana, giysi2: ikinci, pantolon: g.sanayi ? '#d8ccb0' : '#46372a', ten, baslik, silah,
      baslikRenk: baslik === 'kepi' || baslik === 'sako' || baslik === 'kukulete' ? (baslik === 'kukulete' ? ana : '#2a2622') : undefined,
      zirh: tip === 'zirhli' || (komutan && !g.sanayi),
    };
    if (!g.sanayi && (tip === 'piyade' || tip === 'zirhli' || tip === 'mizrakli') ) {
      k.kalkan = dogulu ? 'yuvarlak' : 'uzun';
      k.kalkanRenk = ana;
    }
    if (komutan) { k.silah = 'kilic'; k.kalkan = undefined; k.pelerin = ikinci; }
    return k;
  }

  private ordulariKur(): void {
    const { g, W, r } = this;
    const [biz, onlar] = askerSayilari(g.oyuncuGuc, g.dusmanGuc, W < 720 ? 52 : 78);
    // Yalnız ordunda olan birlikler çizilir: süvarin yoksa at, okçun yoksa yay görünmez.
    this.kur(0, biz, g.oyuncuTurler.filter((x) => x !== 'kusatma').map((x) => [x as Tip, 0.22]));
    const agir: [Tip, number][] = ['okcu', 'suvari', 'mizrakli', 'zirhli'].includes(g.dusmanTur) ? [[g.dusmanTur as Tip, 0.5]] : [['okcu', 0.22], ['mizrakli', 0.2], ['suvari', 0.14]];
    this.kur(1, onlar, agir);
    if (this.sinir) for (const taraf of [0, 1] as const) {
      // Sınırda ordunun tamamı değil, öne çıkan küçük bir kol çarpışır.
      const l = this.askerler.filter((a) => a.taraf === taraf && !a.sancak && !a.komutan).sort((a, b) => (b.sx - a.sx) * (taraf === 0 ? 1 : -1) + (r() - 0.5) * 30);
      l.slice(0, Math.min(l.length, Math.max(4, Math.round(l.length * 0.34)))).forEach((a) => { a.oncu = true; });
    }
    this.dizilisSon = this.uyku ? 3 : this.yolda ? 2.4 : 2;
    this.temas = this.dizilisSon + (this.uyku ? 2.7 : this.yolda ? 2 : this.sinir ? 5.4 : g.tur === 'haydut' ? 2.6 : 3.4);
    if (g.an) this.anT = g.an.id === 'kiskirtma' ? this.dizilisSon + 2.7 : this.temas + (g.an.id === 'cadir' ? 1.4 : 2.7);
  }

  private kur(taraf: 0 | 1, n: number, ozel: [Tip, number][]): void {
    const { g, W, r } = this;
    const daginik = taraf === 1 && g.tur === 'haydut';
    const yon = taraf === 0 ? 1 : -1;
    const derin = this.yAlt - this.yUst;
    const saldirgan = taraf === this.saldiran;
    // Komutan ve sancaktar sayıya dahildir; komutan yalnız orduda süvari varsa atlıdır.
    const sancakSay = daginik ? 0 : n >= 36 ? 2 : n >= 8 ? 1 : 0;
    const er = Math.max(3, n - 1 - sancakSay);
    const tipler: Tip[] = [];
    for (const [t, p] of ozel) for (let i = 0; i < Math.max(1, Math.round(er * p)); i++) tipler.push(t);
    while (tipler.length < er) tipler.push('piyade');
    tipler.length = er;
    const on = tipler.filter((t) => t !== 'okcu' && t !== 'suvari').sort((a, b) => 'zmp'.indexOf(a[0]) - 'zmp'.indexOf(b[0]));
    const arka = tipler.filter((t) => t === 'okcu');
    const atli = tipler.filter((t) => t === 'suvari');
    // Saf derinliği ekrana göre: yatayda geniş hat, dikey telefonda aşağı doğru uzun saflar.
    const satir = Math.max(3, Math.min(Math.floor(derin / 25), Math.ceil(Math.sqrt((er * derin) / (W * 0.24)))));
    const onX = this.sinir ? (taraf === 0 ? W * 0.27 : W * 0.73)
      : saldirgan ? (taraf === 0 ? this.yuruyen + W * 0.14 : W - this.yuruyen - W * 0.14) : this.hatX - yon * 14;
    const kolon = kis(W * 0.03, 20, 29);
    let kume = 0;
    const ekle = (tip: Tip, x: number, y: number, sutun: number, komutan = false, sancak = false) => {
      const j = daginik ? 16 : tip === 'okcu' ? 9 : 4;
      const rel = kis((y - this.yUst) / derin, 0, 1);
      // Savunan hat bazen hilal biçimindedir: kanatlar öndedir.
      const kavis = !saldirgan && !this.sinir && this.duzen === 'hilal' ? Math.abs(rel - 0.5) * 2 * 26 : 0;
      const sx = x + yon * kavis + (r() - 0.5) * j * 1.6;
      const sy = kis(y + (r() - 0.5) * j, this.yUst + 4, this.yAlt);
      const a: Asker = {
        taraf, tip, kisi: this.asker(taraf, tip, komutan), komutan, sancak, sx, sy, x: sx, y: sy,
        faz: r() * 6, hizCarpan: 0.92 + r() * 0.16, durum: 'saf', poz: 'dur', yon, dusme: Infinity, yarali: r() < 0.45, kacis: Infinity,
        gecik: 0, hedef: null, hedefT: 0, atisT: 0.4 + r() * 1.6, kacY: (r() - 0.5) * (daginik ? 120 : 26), disarda: false,
        oncu: false, arkada: sutun >= 1, yedek: sutun >= 1 && r() < 0.45, uyanis: 0,
      };
      if (this.uyku) {
        if (taraf === 0) {
          // Ateşin ve çadırların çevresinde uyuyorlar; iki nöbetçi ayakta.
          const nobetci = kume < 2 && !komutan;
          a.x = nobetci ? W * (0.36 + kume * 0.05) : W * (0.05 + r() * 0.3);
          a.y = nobetci ? this.yUst + derin * (0.25 + kume * 0.5) : this.yUst + 34 + r() * (derin - 40);
          a.uyanis = nobetci ? 0 : 3 + (komutan ? 0.1 : r() < 0.08 ? 3 : r() * 1.25);
          if (tip === 'suvari' && !komutan) a.x = W * (0.05 + r() * 0.12);
        } else a.x = W + 26 + r() * W * 0.16;
      } else if (this.yolda) {
        // Yürüyüş kolu: iki sıra hâlinde yoldan geçer; haydutlar sağdaki ağaçlıkta bekler.
        a.x = taraf === 0 ? W * 0.3 - kume * 13 : W + 30 + r() * 60;
        if (taraf === 0) a.y = this.yUst + derin * (0.46 + (kume % 2) * 0.12);
      } else a.x -= yon * (saldirgan ? 170 + r() * 40 : 60 + r() * 20);
      if (taraf === 0 && g.rol === 'yedek' && r() < 0.5) a.gecik = 1.7;
      if (saldirgan && !g.baskin && !this.sinir) {
        if (this.duzen === 'kama') a.gecik += Math.abs(rel - 0.5) * 2.2;
        else if (this.duzen === 'hilal') a.gecik += (0.5 - Math.abs(rel - 0.5)) * 2;
        else if (this.duzen === 'dalga' && sutun >= 1) a.gecik += 1.8;
      }
      kume++;
      this.askerler.push(a);
    };
    const satirY = (i: number, top: number) => this.yUst + 12 + ((i + 0.5) / top) * (derin - 18);
    const piyadeSatir = atli.length ? Math.max(3, satir - 2) : satir;
    const kay = atli.length ? derin / (satir + 1) : 0;
    on.forEach((t, i) => {
      const s = i % piyadeSatir;
      const ko = Math.floor(i / piyadeSatir);
      ekle(t, onX - yon * ko * kolon - yon * (s % 2) * 6, this.yUst + 12 + kay * 0.6 + ((s + 0.5) / Math.min(piyadeSatir, on.length)) * (derin - 18 - kay * 1.2), ko);
    });
    const onKolon = Math.max(1, Math.ceil(on.length / piyadeSatir));
    arka.forEach((t, i) => ekle(t, onX - yon * ((onKolon + 0.7 + Math.floor(i / satir)) * kolon + (i % 2) * 13), satirY(i % satir, Math.min(satir, arka.length)), 2));
    // Süvari kanatlarda (üst ve alt).
    atli.forEach((t, i) => ekle(t, onX - yon * (20 + Math.floor(i / 2) * 44), i % 2 === 0 ? this.yUst + 12 : this.yAlt - 6, 0));
    for (let i = 0; i < sancakSay; i++) ekle('piyade', onX - yon * (onKolon * kolon + 6), this.yUst + derin * (i ? 0.74 : 0.36), 1, false, true);
    ekle(atli.length ? 'suvari' : 'zirhli', onX - yon * (g.rol === 'onc' && taraf === 0 ? -34 : onKolon * kolon + 34), this.yUst + derin * 0.52, 1, true);
  }

  /** Gerçek kayıp oranı kadar er düşer; seçimden önce düşenler sayıdan düşülür. Kaybedende bir kısmı kaçarken düşer. */
  private dususleriDagit(taraf: 0 | 1, oran: number, kaybeden: boolean, bas: number): void {
    const r = this.r;
    const hepsi = this.askerler.filter((a) => a.taraf === taraf);
    const dusen = hepsi.filter((a) => a.durum === 'dustu').length;
    const adaylar = hepsi.filter((a) => a.durum !== 'dustu' && !a.komutan && !a.sancak && a.dusme === Infinity && (!this.sinir || a.oncu));
    const n = Math.min(adaylar.length - 2, Math.max(kaybeden ? 2 : 1, Math.round(hepsi.length * kis(oran, 0, 0.45))) - dusen);
    for (let i = 0; i < n; i++) {
      const a = adaylar.splice(Math.floor(r() * adaylar.length), 1)[0];
      a.dusme = kaybeden && r() > 0.7 ? this.bozgunT + 0.8 + r() * 1.4 : bas + 0.4 + r() * Math.max(0.6, this.bozgunT - bas - 0.5);
    }
  }

  // ── Benzetim ──────────────────────────────────────────────────────────────
  private ses(s: SavasSesi, tek?: string): void {
    if (tek) {
      if (this.sesler.has(tek)) return;
      this.sesler.add(tek);
    }
    this.onSes?.(s);
  }

  private toz(x: number, y: number, n: number, boy = 5): void {
    for (let i = 0; i < n && this.parcalar.length < 220; i++) this.parcalar.push({ x: x + (this.r() - 0.5) * 10, y, vx: (this.r() - 0.5) * 26, vy: -6 - this.r() * 14, omur: 0, sure: 0.6 + this.r() * 0.6, boy: boy * (0.7 + this.r()), renk: '196,172,130', tur: 'toz' });
  }

  private git(a: Asker, hx: number, hy: number, hiz: number, dt: number): boolean {
    const dx = hx - a.x;
    const dy = hy - a.y;
    const m = Math.hypot(dx, dy);
    const adim = hiz * a.hizCarpan * dt;
    if (m <= adim || m < 1.5) {
      a.x = hx;
      a.y = hy;
      return true;
    }
    a.x += (dx / m) * adim;
    a.y += (dy / m) * adim;
    if (Math.abs(dx) > 2) a.yon = dx > 0 ? 1 : -1;
    a.faz += dt * (a.tip === 'suvari' ? 9 : 5 + hiz * 0.055);
    return false;
  }

  private menzil(a: Asker, dt: number): void {
    // Okçu/tüfekçi: durup atış yapar.
    a.poz = 'nisan';
    a.yon = a.taraf === 0 ? 1 : -1;
    a.atisT -= dt;
    if (a.atisT > 0) return;
    a.atisT = 1.5 + this.r() * 0.9;
    const rakip = this.askerler.filter((x) => x.taraf !== a.taraf && x.durum !== 'dustu' && !x.disarda && x.x > 0 && x.x < this.W);
    if (!rakip.length) return;
    const h = rakip[Math.floor(this.r() * rakip.length)];
    if (this.g.sanayi) {
      for (let i = 0; i < 3; i++) this.parcalar.push({ x: a.x + a.yon * 34, y: a.y - 26, vx: a.yon * (10 + this.r() * 24), vy: -5 - this.r() * 10, omur: 0, sure: 0.9 + this.r() * 0.7, boy: 6 + this.r() * 4, renk: '226,220,208', tur: 'duman' });
      this.parcalar.push({ x: a.x + a.yon * 32, y: a.y - 26, vx: 0, vy: 0, omur: 0, sure: 0.09, boy: 7, renk: '255,214,110', tur: 'kivilcim' });
      this.ses('tufek');
    } else {
      const m = Math.abs(h.x - a.x);
      this.oklar.push({ x0: a.x + a.yon * 8, y0: a.y - 28, x1: h.x + (this.r() - 0.5) * 26, y1: h.y - (this.r() < 0.4 ? 16 : 0), t: 0, sure: 0.55 + m / 620, tas: false });
      if (this.r() < 0.4) this.ses('ok');
    }
  }

  private moralIsle(dt: number): void {
    const h: [number, number] = [1, 1];
    if (this.t > this.temas) {
      const u = kis((this.t - this.temas) / 6, 0, 1);
      h[0] = h[1] = 0.94 - 0.22 * u;
      if (this.t > this.anT - 1.4) h[0] -= 0.2;
      if (this.sonuc) {
        const kaybeden = this.sonuc.zafer ? 1 : 0;
        if (this.sonuc.anDogru !== undefined) { h[this.sonuc.anDogru ? 0 : 1] += 0.18; h[this.sonuc.anDogru ? 1 : 0] -= 0.1; }
        const v = kis(1 - (this.bozgunT - this.t) / 2, 0, 1);
        h[kaybeden] -= v * 0.35;
        if (this.t > this.bozgunT) h[kaybeden] = 0;
      }
    }
    for (const i of [0, 1] as const) this.moraller[i] += (kis(h[i] + Math.sin(this.t * 1.9 + i * 3) * (h[i] ? 0.02 : 0), 0, 1) - this.moraller[i]) * Math.min(1, dt * 2.6);
  }

  adim(dt: number): void {
    const { g, W } = this;
    if (this.anBekliyor) { this.nabiz += dt; return; }
    this.t += dt;
    const t = this.t;
    if (t >= this.anT && this.secim === null) {
      this.anBekliyor = true;
      this.evre = 'an';
      return;
    }
    this.evre = t < this.dizilisSon ? (this.uyku ? 'uyku' : 'dizilis')
      : t < this.temas ? (this.sinir && t < this.dizilisSon + 4 ? 'tahrik' : 'yuruyus')
        : t < this.hamleT + HAMLE + 0.6 && t > this.hamleT ? 'hamle' : t < this.bozgunT ? 'carpisma' : t < this.sonT ? 'bozgun' : 'son';
    if (t > (g.baskin ? this.dizilisSon : 0.15)) this.ses('boru', 'boru');
    if (t >= this.temas) {
      this.ses('celik', 'temas');
      if (!this.sesler.has('sars')) { this.sesler.add('sars'); this.sarsinti = this.sinir ? 0.4 : 1; }
    }
    if (this.sonuc && t >= this.bozgunT + 0.3) this.ses(this.sonuc.zafer ? 'zafer' : 'yenilgi', 'son');
    if (t >= this.sonT) this.bitti = true;
    this.sarsinti = Math.max(0, this.sarsinti - dt * 2.4);
    this.moralIsle(dt);

    // Mancınık / top yalnız kuşatma birliğin varsa.
    if (this.makineVar && t > 1 && t < this.bozgunT - 0.5) {
      const tur = Math.floor((t - 1) / 1.9);
      if (!this.sesler.has(`top${tur}`)) {
        const y = this.yUst + 30 + this.r() * (this.yAlt - this.yUst - 50);
        const vur = g.tur === 'sefer' ? W * 0.93 : this.hatX + W * 0.17;
        this.oklar.push({ x0: W * 0.05, y0: this.yUst - 6, x1: vur + (this.r() - 0.5) * 60, y1: g.tur === 'sefer' ? this.yUst - 8 - this.r() * 24 : y, t: 0, sure: 1.05, tas: true });
        if (g.sanayi) for (let i = 0; i < 6; i++) this.parcalar.push({ x: W * 0.05 + 22, y: this.yUst - 14, vx: 20 + this.r() * 40, vy: -6 - this.r() * 14, omur: 0, sure: 1.4, boy: 10 + this.r() * 8, renk: '226,220,208', tur: 'duman' });
        this.ses('top', `top${tur}`);
      }
    }
    if (g.an && t > this.anT - 1.5) this.anBaslat();

    for (const a of this.askerler) {
      if (a.durum === 'dustu' || a.disarda) continue;
      if (t >= a.dusme) { this.dusur(a); continue; }
      const yonu: 1 | -1 = a.taraf === 0 ? 1 : -1;
      if (t >= a.kacis) { this.kac(a, dt, yonu); continue; }
      if (t >= this.bozgunT + 0.25) { this.kovala(a, dt, yonu); continue; }
      if (a.uyanis && t < a.uyanis) continue;
      if (t < this.dizilisSon) { this.diz(a, dt, yonu); continue; }
      if (this.anHareketi(a, dt, yonu)) continue;
      if (t < this.temas) {
        if (this.sinir) this.tahrik(a, dt, t - this.dizilisSon, yonu);
        else this.yuru(a, dt, t, yonu);
        continue;
      }
      this.carpis(a, dt, yonu);
      // Sonuç belli olunca hat yavaşça kaybedene doğru kayar.
      if (this.sonuc && t > this.hamleT + HAMLE && a.durum !== 'kac') a.x += (this.sonuc.zafer ? 11 : -11) * dt;
    }
    for (const a of this.askerler) if (t > this.temas && t < this.bozgunT && a.durum !== 'dustu') a.x = kis(a.x, a.taraf ? -60 : 16, W - 16);
    this.ayir();
    this.efektler(dt);
  }

  private get makineVar(): boolean {
    return (this.g.tur === 'savas' || this.g.tur === 'sefer') && !this.g.baskin && this.g.oyuncuTurler.includes('kusatma');
  }

  private dusur(a: Asker): void {
    a.durum = 'dustu';
    a.poz = a.yarali ? 'yarali' : 'olu';
    this.toz(a.x, a.y, 4);
    if (a.sancak) {
      a.sancak = false;
      this.sancakYeri = [a.x, a.y];
      this.esyalar.push({ x: a.x, y: a.y, aci: 0.35, tur: 'sancak', taraf: a.taraf });
    } else this.esyalar.push({ x: a.x + a.yon * 14, y: a.y + 2, aci: this.r() * 3, tur: 'silah' });
  }

  private diz(a: Asker, dt: number, yonu: 1 | -1): void {
    if (this.uyku) {
      if (a.taraf === 0) { a.poz = 'dur'; a.yon = Math.sin(this.t * 1.1 + a.faz) > 0 ? 1 : -1; return; } // nöbetçi
      // Düşman karanlıktan sessizce sokulur.
      a.x -= (30 + a.hizCarpan * 16) * dt;
      a.yon = -1;
      a.faz += dt * 5;
      a.poz = 'yuru';
      return;
    }
    if (this.yolda) {
      if (a.taraf === 0) { a.x += 34 * dt; a.poz = 'yuru'; a.faz += dt * 6; }
      return;
    }
    const vardi = this.git(a, a.sx, a.sy, 105, dt);
    a.poz = vardi ? (a.taraf !== this.saldiran && !this.sinir ? 'siper' : 'dur') : 'yuru';
    if (vardi) a.yon = yonu;
  }

  private yuru(a: Asker, dt: number, t: number, yonu: 1 | -1): void {
    const { g } = this;
    if (a.taraf !== this.saldiran) {
      // Savunan: hattını korur (baskında uyananlar koşarak safa girer); okçular saldıranı ok yağmuruna tutar.
      if (!this.git(a, a.sx, a.sy, g.baskin ? 150 : 105, dt)) { a.poz = g.baskin ? 'kos' : 'yuru'; return; }
      a.yon = yonu;
      if (a.tip === 'okcu') this.menzil(a, dt);
      else a.poz = 'siper';
      return;
    }
    const bas = this.dizilisSon;
    const varis = this.temas + a.gecik;
    if (a.gecik && t < bas + a.gecik * 0.8) { a.poz = 'dur'; a.yon = yonu; return; }
    const onSaf = a.taraf === 0 ? this.yuruyen + this.W * 0.14 : this.W - this.yuruyen - this.W * 0.14;
    if (a.tip === 'okcu') {
      const menzilX = this.hatX - yonu * Math.min(this.W * 0.3, 210) - yonu * Math.abs(a.sx - onSaf) * 0.35;
      if ((menzilX - a.x) * yonu > 4 && !this.git(a, menzilX, a.sy, g.baskin ? 130 : 80, dt)) { a.poz = 'yuru'; return; }
      this.menzil(a, dt);
      return;
    }
    // Hücum: son bölümde koşuya kalkar; hat temas çizgisine tam vaktinde varır.
    const kalan = Math.max(0.05, varis - t);
    const kosu = t > bas + (varis - bas) * (g.baskin ? 0 : g.tur === 'haydut' ? 0.35 : 0.52);
    const hx = this.hatX - yonu * (6 + Math.abs(a.sx - onSaf) * 0.8);
    const mesafe = Math.abs(hx - a.x);
    this.git(a, hx, a.sy, (kosu ? mesafe / kalan : Math.min(mesafe / kalan, 34)) * (a.tip === 'suvari' && kosu ? 1.35 : 1), dt);
    a.poz = kosu ? 'kos' : 'yuru';
    a.yon = yonu;
    if (kosu && this.r() < dt * (a.tip === 'suvari' ? 5 : 1.2)) this.toz(a.x - yonu * 8, a.y, 1, 6);
  }

  /** Sınır: küçük kol öne çıkar, nara atıp kışkırtır, geri çekilir; karşı kol peşine düşünce döner. Kalan ordu hattı bekler. */
  private tahrik(a: Asker, dt: number, u: number, yonu: 1 | -1): void {
    if (!a.oncu) { this.bekle(a, dt, yonu); return; }
    const orta = this.W / 2;
    const ty = kis(this.yUst + (this.yAlt - this.yUst) * 0.52 + (a.sy - (this.yUst + this.yAlt) / 2) * 0.72, this.yUst + 6, this.yAlt);
    const sira = ((a.faz * 10) % 34) - 17;
    const pYon = this.tahrikci === 0 ? 1 : -1;
    if (a.taraf === this.tahrikci) {
      if (u < 1.5) { if (this.git(a, orta + pYon * this.W * 0.07 + sira, ty, 150, dt)) a.poz = 'dur'; else a.poz = 'kos'; return; }
      if (u < 3) { a.yon = yonu; if (a.tip === 'okcu') this.menzil(a, dt); else { a.poz = 'sevinc'; a.faz += dt * 7; } return; }
      if (u < 4.1) { this.git(a, orta - pYon * this.W * 0.13 + sira, ty, 125, dt); a.poz = 'kos'; return; }
    } else if (u < 2.8) { this.bekle(a, dt, yonu); return; }
    this.git(a, orta - pYon * this.W * 0.07 - yonu * 12 + sira * 0.5, ty, a.taraf === this.tahrikci ? 60 : 118, dt);
    a.poz = 'kos';
  }

  private bekle(a: Asker, dt: number, yonu: 1 | -1): void {
    if (!this.git(a, a.sx, a.sy, 70, dt)) { a.poz = 'yuru'; return; }
    a.yon = yonu;
    // Arada bir nara: hepsi aynı anda kıpırdamaz.
    const nara = Math.sin(this.t * 0.9 + a.faz * 3) > 0.86;
    a.poz = nara ? 'sevinc' : a.taraf === this.saldiran ? 'dur' : 'siper';
    if (nara) a.faz += dt * 7;
  }

  private carpis(a: Asker, dt: number, yonu: 1 | -1): void {
    if (this.sinir && !a.oncu) { this.bekle(a, dt, yonu); return; }
    if (a.tip === 'okcu' && !this.sinir) { this.menzil(a, dt); return; }
    if (a.gecik && a.taraf === this.saldiran && this.t < this.temas + a.gecik) { this.yuru(a, dt, this.t, yonu); return; }
    a.hedefT -= dt;
    if (a.hedefT <= 0 || !a.hedef || a.hedef.durum === 'dustu') {
      a.hedefT = 0.5 + this.r() * 0.4;
      let en = Infinity;
      a.hedef = null;
      for (const d of this.askerler) {
        if (d.taraf === a.taraf || d.durum === 'dustu' || d.disarda || (this.sinir && !d.oncu) || (d.tip === 'okcu' && a.tip !== 'suvari' && !this.sinir)) continue;
        const m = Math.abs(d.x - a.x) + Math.abs(d.y - a.y) * 1.8;
        if (m < en) { en = m; a.hedef = d; }
      }
    }
    const h = a.hedef;
    if (!h) { a.poz = 'savas'; a.faz += dt * 8; return; }
    const uz = (a.tip === 'suvari' ? 26 : a.tip === 'mizrakli' ? 25 : 19) + (h.tip === 'suvari' ? 8 : 0);
    const dx = h.x - a.x;
    const yakin = Math.abs(dx) < uz + 5 && Math.abs(h.y - a.y) < 12;
    // Savunma emri: hat bozulmaz, erler yerlerinden pek açılmaz (emir verildikten sonra serbest).
    const savunan = a.taraf !== this.saldiran && a.tip !== 'suvari' && !this.sinir && this.secim === null;
    const cok = savunan && Math.abs(a.x - a.sx) > 26 && this.t < this.anT - 1.5;
    if (!yakin && !cok) {
      this.git(a, h.x - Math.sign(dx || yonu) * uz, h.y, a.tip === 'suvari' ? 120 : savunan ? 34 : 66, dt);
      a.poz = a.tip === 'suvari' ? 'kos' : 'yuru';
      return;
    }
    a.yon = dx === 0 ? yonu : dx > 0 ? 1 : -1;
    a.poz = 'savas';
    const once = Math.sin(a.faz);
    a.faz += dt * (6.5 + a.hizCarpan * 1.5);
    if (yakin && once < 0.6 && Math.sin(a.faz) >= 0.6 && this.r() < 0.35) {
      for (let i = 0; i < 3; i++) this.parcalar.push({ x: a.x + a.yon * 14, y: a.y - 24, vx: (this.r() - 0.5) * 70, vy: -20 - this.r() * 40, omur: 0, sure: 0.22, boy: 1.6, renk: '255,226,150', tur: 'kivilcim' });
      if (this.t - this.sonCelik > 0.16) { this.sonCelik = this.t; this.ses('celik'); }
    }
  }

  // ── Savaş anı: durmadan önceki belirti ve seçimden sonraki manevra ─────────
  private get kanatY(): number {
    if (this.sinir) {
      const l = this.askerler.filter((a) => a.taraf === 0 && a.oncu && a.durum !== 'dustu').map((a) => a.y).sort((a, b) => a - b);
      return l[Math.floor((l.length - 1) * (this.g.an?.yan === 'sag' ? 0.85 : 0.15))] ?? this.yUst + 40;
    }
    return this.yUst + (this.yAlt - this.yUst) * (this.g.an?.yan === 'sag' ? 0.86 : 0.14);
  }
  private kanatta(a: Asker): boolean {
    if (this.sinir) {
      // Yalnız öncüler çarpışıyor: kanat, onların üst ya da alt yarısıdır.
      const l = this.askerler.filter((x) => x.taraf === a.taraf && x.oncu);
      const m = l.reduce((t, x) => t + x.sy, 0) / Math.max(1, l.length);
      return this.g.an?.yan === 'sag' ? a.sy > m : a.sy < m;
    }
    const rel = (a.sy - this.yUst) / (this.yAlt - this.yUst);
    return this.g.an?.yan === 'sag' ? rel > 0.62 : rel < 0.38;
  }

  private anBaslat(): void {
    if (this.sesler.has('an')) return;
    this.sesler.add('an');
    const { W, r } = this;
    const id = this.g.an!.id;
    const biz = this.askerler.filter((a) => a.taraf === 0 && a.durum !== 'dustu');
    if (id === 'kanat') biz.filter((a) => this.kanatta(a) && !a.komutan && !a.sancak && (!this.sinir || a.oncu)).slice(0, biz.length > 24 ? 3 : 1).forEach((a, i) => { a.dusme = this.t + 0.3 + i * 0.4; });
    else if (id === 'sancak') {
      let s = biz.find((a) => a.sancak);
      if (!s || this.sinir) { s = biz.find((a) => !a.komutan && (!this.sinir || a.oncu)); if (s) s.sancak = true; }
      if (s) s.dusme = this.t + 0.5;
    } else if (id === 'takviye') {
      const ornek = this.askerler.filter((a) => a.taraf === 1 && !a.komutan && !a.sancak && a.tip !== 'okcu');
      // Yeni bir ordu değil, var olan düşmandan ayrılıp dolanan kol: oran bozulmaz.
      const n = Math.min(Math.max(2, Math.round(ornek.length * 0.18)), 8);
      ornek.slice(-n).forEach((a, i) => { a.x = -20 - i * 15; a.y = this.yUst + 20 + r() * (this.yAlt - this.yUst - 30); a.hedef = null; a.oncu = true; a.gecik = 0; });
    } else if (id === 'cadir') for (let i = 0; i < 3; i++) this.yanginlar.push([W * 0.05 + i * 62 + (i % 2) * 8, this.yUst - 4 + (i % 2) * 12, 44]);
  }

  /** true: askerin bu karedeki hareketi anın kendisine aittir. */
  private anHareketi(a: Asker, dt: number, yonu: 1 | -1): boolean {
    const an = this.g.an;
    if (!an || (this.sinir && !a.oncu && !(an.id === 'kanat' && a.arkada))) return false;
    const { t } = this;
    const biz = a.taraf === 0;
    const kos = (vx: number, poz: Poz, yon: 1 | -1 = yonu) => { a.x += vx * dt; a.yon = yon; a.poz = poz; a.faz += dt * (poz === 'kos' || poz === 'kac' ? 11 : 6); return true; };
    if (t > this.anT - 1.5 && t < this.hamleT && this.secim === null) {
      if (an.id === 'kanat' && this.kanatta(a)) a.x -= 32 * dt;
      else if (an.id === 'cekilme') { if (!biz) return kos(52, 'yuru'); if (a.tip !== 'okcu') { a.poz = 'siper'; a.yon = 1; return true; } } else if (an.id === 'sancak' && biz && t > this.anT - 0.8 && a.tip !== 'okcu') return kos(-14, 'siper');
      else if (an.id === 'yorgun' && biz && !a.arkada && a.tip !== 'okcu') return kos(-13, 'siper');
      return false;
    }
    const u = t - this.hamleT;
    if (!(u >= 0 && u < HAMLE)) return false;
    const orta = Math.abs((a.sy - this.yUst) / (this.yAlt - this.yUst) - 0.5) < 0.22;
    const ilk = this.secim === 0;
    switch (an.id) {
      case 'kanat':
        if (ilk && biz && a.yedek && !a.komutan && a.tip !== 'okcu') { this.git(a, this.onHat + 6, this.kanatY + (a.faz - 3) * 5, 150, dt); a.poz = 'kos'; a.oncu = true; return true; }
        if (!ilk && orta && u < 1.2 && (biz ? a.tip !== 'okcu' : true)) return kos(biz ? 62 : 48, biz ? 'kos' : 'savas');
        return false;
      case 'cekilme':
        if (ilk) { if (u > 1) return false; if (biz) { if (a.tip === 'okcu') return false; a.poz = 'siper'; return true; } a.poz = 'dur'; return true; }
        return biz ? (a.tip === 'okcu' ? false : kos(a.tip === 'suvari' ? 120 : 96, 'kos')) : u < 1.3 ? kos(48, 'kac', 1) : false;
      case 'sancak': {
        if (!biz || a.tip === 'okcu') return false;
        if (ilk) return u < 1 ? kos(-46, 'yuru') : false;
        const s = this.sancakYeri;
        if (!s || a.sancak || Math.hypot(a.x - s[0], a.y - s[1]) > 90) return false;
        if (this.git(a, s[0], s[1], 95, dt) && u > 0.5) {
          a.sancak = true;
          this.sancakYeri = null;
          this.esyalar = this.esyalar.filter((e) => e.tur !== 'sancak');
        }
        a.poz = 'kos';
        return true;
      }
      case 'yorgun':
        if (ilk) return biz && u < 1.1 && a.tip !== 'okcu' && !a.komutan ? kos(a.arkada ? 58 : -42, a.arkada ? 'kos' : 'yuru') : false;
        return u < 1.1 && a.tip !== 'okcu' ? kos(biz ? 52 : 44, biz ? 'kos' : 'savas') : false;
      case 'takviye':
        if (ilk && biz && a.yedek && a.tip !== 'okcu') {
          const d = this.askerler.find((x) => x.taraf === 1 && x.durum !== 'dustu' && x.x < a.x - 14);
          if (d) { this.git(a, d.x + 18, d.y, 96, dt); a.poz = 'kos'; a.hedef = d; a.hedefT = 1.5; return true; }
        }
        return !ilk && u < 1.2 && a.tip !== 'okcu' && a.x > this.onHat - 60 ? kos(biz ? 54 : 46, biz ? 'kos' : 'savas') : false;
      case 'cadir':
        if (!biz || a.tip === 'okcu') return false;
        if (ilk && a.yedek) {
          const y = this.yanginlar[Math.floor(a.faz) % Math.max(1, this.yanginlar.length)];
          if (y) { this.git(a, y[0] + 26, y[1] + 22, 170, dt); a.poz = 'kos'; if (u > 1.2) this.yanginlar.forEach((b) => { b[2] *= 1 - dt * 3; }); }
          return !!y;
        }
        if (!ilk && u < 1.2) { this.git(a, a.sx, a.sy, 90, dt); a.yon = 1; a.poz = 'siper'; return true; }
        return false;
      case 'kiskirtma':
        if (!biz) return false;
        if (ilk) { a.poz = 'siper'; a.yon = 1; return true; }
        this.git(a, this.W * 0.44 + Math.abs(a.sy - (this.yUst + this.yAlt) / 2) * 0.5, a.sy < (this.yUst + this.yAlt) / 2 ? this.yUst + 14 : this.yAlt - 8, 170, dt);
        a.poz = 'kos';
        return true;
      default:
        return false;
    }
  }

  /** Oyuncu hattının ön ucu. */
  private get onHat(): number {
    const x = this.askerler.filter((a) => a.taraf === 0 && a.durum !== 'dustu' && (!this.sinir || a.oncu)).map((a) => a.x).sort((a, b) => b - a);
    return x[Math.floor(x.length * 0.2)] ?? this.hatX;
  }

  /** Olay yeri ekranın altında mı: seçim penceresi onu kapatmasın diye yukarıda açılır. */
  get anAltta(): boolean {
    return this.anYeri[1] > this.H * 0.56;
  }

  /** Zaman durunca aydınlatılacak yer. */
  private get anYeri(): [number, number, number] {
    const id = this.g.an?.id;
    const b = Math.min(this.W, (this.yAlt - this.yUst) * 1.5) * 0.24;
    const ort = (l: Asker[]): [number, number] => (l.length ? [l.reduce((s, a) => s + a.x, 0) / l.length, l.reduce((s, a) => s + a.y, 0) / l.length] : [this.hatX, (this.yUst + this.yAlt) / 2]);
    const canli = this.askerler.filter((a) => a.durum !== 'dustu' && a.x > 0 && a.x < this.W && (!this.sinir || a.oncu));
    if (id === 'kanat') {
      const l = canli.filter((a) => a.taraf === 0 && this.kanatta(a) && (this.sinir || !a.arkada) && a.tip !== 'okcu');
      return [ort(l.length ? l : canli.filter((a) => a.taraf === 0 && a.tip !== 'okcu'))[0], this.kanatY - 12, b];
    }
    if (id === 'cadir') return [this.W * 0.05 + 62, this.yUst, b * 1.2];
    if (id === 'takviye') { const [x, y] = ort(canli.filter((a) => a.taraf === 1 && a.x < this.W * 0.3)); return [x, y - 14, b]; }
    if (id === 'sancak' && this.sancakYeri) return [this.sancakYeri[0], this.sancakYeri[1] - 10, b * 0.8];
    const [x, y] = ort(canli.filter((a) => a.taraf === (id === 'yorgun' ? 0 : 1) && !a.arkada));
    return [x, y - 14, b * 1.25];
  }

  private kac(a: Asker, dt: number, yonu: 1 | -1): void {
    if (a.durum !== 'kac') {
      a.durum = 'kac';
      if (a.sancak) this.esyalar.push({ x: a.x, y: a.y, aci: yonu * 1.4, tur: 'sancak', taraf: a.taraf });
      else if (!a.komutan && this.r() < 0.6) {
        this.esyalar.push({ x: a.x + yonu * 8, y: a.y + 2, aci: this.r() * 3, tur: 'silah' });
        a.kisi = { ...a.kisi, silah: 'yok', kalkan: undefined };
      }
      a.sancak = false;
    }
    a.poz = 'kac';
    a.x -= yonu * (a.tip === 'suvari' ? 190 : 118) * a.hizCarpan * dt;
    a.y = kis(a.y + a.kacY * dt * 0.7, this.yUst - 4, this.yAlt);
    a.yon = yonu === 1 ? -1 : 1;
    a.faz += dt * 13;
    if (this.r() < dt * 2.5) this.toz(a.x, a.y, 1, 5);
    if (a.x < -50 || a.x > this.W + 50) a.disarda = true;
  }

  private kovala(a: Asker, dt: number, yonu: 1 | -1): void {
    const gecen = this.t - this.bozgunT;
    if (this.sinir && !a.oncu) {
      // Bekleyen ordu: kaybeden taraf hattını toplayıp sınırdan çekilir, kazanan yerinde bağırır.
      if ((a.taraf === 0) !== this.sonuc!.zafer) {
        if (gecen < 0.7 + a.faz * 0.12) { a.poz = 'dur'; return; }
        a.x -= yonu * 62 * a.hizCarpan * dt;
        a.yon = yonu === 1 ? -1 : 1;
        a.poz = 'yuru';
        a.faz += dt * 8;
        if (a.x < -50 || a.x > this.W + 50) a.disarda = true;
        return;
      }
    } else {
      const saldirgan = a.taraf === this.saldiran;
      // Savunan kazandıysa kısa kovalar, hattında sevinir; saldıran kaçanın peşine düşer. Süvari daha uzağa gider.
      const sure = (saldirgan ? 1.7 : 0.9) + (a.tip === 'suvari' ? 0.7 : 0) - (a.tip === 'okcu' ? 1.4 : 0);
      if (gecen < sure && a.x > 40 && a.x < this.W - 40) {
        a.durum = 'kovala';
        a.x += yonu * (a.tip === 'suvari' ? 140 : 78) * a.hizCarpan * dt;
        a.yon = yonu;
        a.poz = 'kos';
        a.faz += dt * 11;
        return;
      }
    }
    a.durum = 'sevin';
    a.poz = 'sevinc';
    a.yon = yonu;
    a.faz += dt * (5 + a.hizCarpan);
  }

  /** Aynı saftakiler üst üste binmesin. */
  private ayir(): void {
    if (this.t < this.temas && !(this.sinir && this.t > this.dizilisSon)) return;
    const l = this.askerler.filter((a) => a.durum !== 'dustu' && !a.disarda && (!this.sinir || a.oncu));
    for (let i = 0; i < l.length; i++) {
      const a = l[i];
      for (let j = i + 1; j < l.length; j++) {
        const b = l[j];
        if (b.taraf !== a.taraf) continue;
        const dx = b.x - a.x;
        const dy = (b.y - a.y) * 1.6;
        const sinir = a.tip === 'suvari' || b.tip === 'suvari' ? 31 : 19;
        const m = Math.hypot(dx, dy);
        if (m >= sinir) continue;
        const it = (sinir - m) * 0.16;
        const ux = m > 0.1 ? dx / m : i % 2 ? 1 : -1;
        const uy = m > 0.1 ? dy / m : 0.4;
        a.x -= ux * it;
        b.x += ux * it;
        a.y = kis(a.y - uy * it, this.yUst - 4, this.yAlt);
        b.y = kis(b.y + uy * it, this.yUst - 4, this.yAlt);
      }
    }
  }

  private efektler(dt: number): void {
    for (const o of this.oklar) {
      o.t += dt;
      if (o.t < o.sure) continue;
      if (o.tas) {
        this.sarsinti = Math.max(this.sarsinti, 0.7);
        this.toz(o.x1, o.y1, 14, 9);
      } else if (this.esyalar.length < 120) this.esyalar.push({ x: o.x1, y: o.y1 < this.yUst ? o.y1 + 16 : o.y1, aci: o.x1 > o.x0 ? 0.9 : 2.2, tur: 'ok' });
    }
    this.oklar = this.oklar.filter((o) => o.t < o.sure);
    for (const p of this.parcalar) {
      p.omur += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.tur === 'kivilcim') p.vy += 160 * dt;
    }
    this.parcalar = this.parcalar.filter((p) => p.omur < p.sure);
  }

  // ── Çizim ─────────────────────────────────────────────────────────────────
  private katmanCiz(olcek: number, boya: (c: Cizer) => void): HTMLCanvasElement {
    const k = document.createElement('canvas');
    k.width = Math.ceil(this.W * olcek);
    k.height = Math.ceil(this.H * olcek);
    const c = k.getContext('2d')!;
    c.scale(olcek, olcek);
    boya(c);
    return k;
  }

  /** Senaryoya özgü dekor: mağara, kervan, han, nehir geçidi, köprü, karakol, köy, kuşatılan kale… */
  private dekor(c: Cizer, r: () => number): void {
    const { g, W, H, ufuk, yUst } = this;
    const id = g.senaryoId ?? '';
    const nehir = (kopru: boolean) => {
      const x = W * 0.5;
      const su = this.gece ? '#2b4560' : '#5f93a8';
      cokgen(c, [x - 6, ufuk, x + 16, ufuk, x + 52, H, x - 46, H], su, 0);
      c.strokeStyle = 'rgba(235,245,245,.5)';
      c.lineWidth = 1.2;
      for (let i = 0; i < 26; i++) { const y = ufuk + 8 + r() * (H - ufuk); const u = (y - ufuk) / (H - ufuk); const xx = x + (r() - 0.5) * (20 + u * 70); c.beginPath(); c.moveTo(xx - 6, y); c.lineTo(xx + 6, y); c.stroke(); }
      if (kopru) {
        const y0 = yUst + (this.yAlt - yUst) * 0.12;
        const y1 = yUst + (this.yAlt - yUst) * 0.95;
        cokgen(c, [x - 46, y0, x + 48, y0, x + 72, y1, x - 74, y1], '#a48b63', 1.4);
        for (let i = 1; i < 9; i++) cubukCiz(c, x - 46 + i * 10.5, y0, x - 74 + i * 16.2, y1, 0.5, '#7d6440');
      } else {
        c.fillStyle = 'rgba(226,212,160,.42)';
        c.beginPath();
        c.ellipse(x + 6, (yUst + this.yAlt) / 2, 62, (this.yAlt - yUst) * 0.42, 0, 0, Math.PI * 2);
        c.fill();
      }
    };
    const ordugah = (x0: number, n: number, renk: string, serit: string) => {
      for (let i = 0; i < n; i++) cadirCiz(c, x0 + i * 62 + (i % 2) * 8, yUst + 4 + (i % 2) * 12, 54, renk, serit);
      this.atesler.push([x0 + n * 62 - 14, yUst + 28, 17]);
    };
    const [ana] = this.renkler[0];
    const [dAna] = this.renkler[1];
    if (id === 'h_magara') {
      cokgen(c, [W * 0.72, yUst + 10, W * 0.78, ufuk - 40, W * 0.88, ufuk - 78, W, ufuk - 50, W + 4, yUst + 16], '#75695b', 1.6);
      c.beginPath();
      c.ellipse(W * 0.89, yUst + 8, 30, 42, 0, Math.PI, 0);
      c.fillStyle = '#1b130e';
      c.fill();
      this.atesler.push([W * 0.82, yUst + 16, 15]);
    } else if (id === 'h_kervan' || id === 'h_erzak') {
      const x = id === 'h_erzak' ? W * 0.13 : W * 0.56;
      arabaCiz(c, x, yUst + 8, 0.4, '#d9c7a0');
      arabaCiz(c, x + 74, yUst + 20, 0.9, '#c9b286');
      if (id === 'h_erzak') { cokgen(c, [0, yUst - 4, 0, ufuk - 70, W * 0.14, ufuk - 46, W * 0.24, yUst - 10], '#7c7160', 1.5); cokgen(c, [W, yUst - 4, W, ufuk - 84, W * 0.86, ufuk - 58, W * 0.74, yUst - 10], '#7c7160', 1.5); }
    } else if (id === 'h_han') {
      evCiz(c, W * 0.8, yUst + 6, 118);
      evCiz(c, W * 0.95, yUst + 2, 72, '#cbb58c', '#74402c');
      this.dumanlar.push([W * 0.76, yUst - 108, 52]);
    } else if (id === 'h_nehir' || id === 's_kopru') nehir(id === 's_kopru');
    else if (id === 'h_koyyolu') { evCiz(c, W * 0.08, yUst + 4, 80); evCiz(c, W * 0.2, yUst - 4, 58, '#cbb58c', '#74402c'); } else if (id === 's_koyyagma') {
      [0.42, 0.6, 0.78].forEach((o, i) => {
        evCiz(c, W * o, yUst - 6 + (i % 2) * 8, 74 + i * 6);
        this.atesler.push([W * o - 8, yUst - 46 + (i % 2) * 8, 34]);
        this.dumanlar.push([W * o, yUst - 74, 110]);
      });
    } else if (id === 's_dagkarakol') { kuleCiz(c, W * 0.86, yUst + 8, 120, true); kuleCiz(c, W * 0.73, yUst - 4, 78); }
    if (g.baskin && id !== 'h_erzak' && id !== 'h_koyyolu' && id !== 's_karakolkusatma') ordugah(W * 0.05, W < 720 ? 2 : 4, '#e4d6b2', ana);
    if (g.tur === 'sinir') {
      // Sınır: gözetleme kulesi, sınır taşları ve (hat senaryosunda) kazık barikatı.
      if (id !== 's_dagkarakol' && id !== 's_koyyagma') kuleCiz(c, W * (id === 's_karakolkusatma' ? 0.16 : 0.3), yUst - 4, id === 's_karakolkusatma' ? 128 : 92, id === 's_karakolkusatma');
      for (let i = 0; i < 5; i++) { const x = W * 0.5 + i * 9 - 18; const y = ufuk + 14 + (i * (H - ufuk - 20)) / 5; if (id !== 's_kopru') cokgen(c, [x - 4, y, x - 3, y - 13, x + 3, y - 13, x + 4, y], '#c8bda4', 1); }
    }
    if (g.tur === 'savas') {
      // İki ordunun uzaktaki karargâhı.
      for (let i = 0; i < 3; i++) { cadirCiz(c, W * 0.05 + i * 40, ufuk + 12 + (i % 2) * 5, 36, '#e4d6b2', ana); cadirCiz(c, W * 0.95 - i * 40, ufuk + 12 + (i % 2) * 5, 36, '#d6c49c', dAna); }
    }
    if (g.tur === 'sefer') {
      const y = yUst + 10;
      const x0 = W * 0.8;
      cokgen(c, [x0, y, W + 6, y + 10, W + 6, y - 96, x0, y - 84], '#a59a88', 1.6);
      for (let i = 0; i < 9; i++) cokgen(c, [x0 + i * 26, y - 84 - i, x0 + i * 26 + 15, y - 84 - i, x0 + i * 26 + 15, y - 97 - i, x0 + i * 26, y - 97 - i], '#a59a88', 1.1);
      c.strokeStyle = 'rgba(60,45,30,.25)';
      for (let i = 1; i < 7; i++) { c.beginPath(); c.moveTo(x0, y - i * 13); c.lineTo(W, y - i * 13 + 6); c.stroke(); }
      kuleCiz(c, x0 + 6, y + 6, 126, true);
      cokgen(c, [W * 0.92 - 15, y + 5, W * 0.92 - 15, y - 34, W * 0.92, y - 46, W * 0.92 + 15, y - 34, W * 0.92 + 15, y + 6], '#4a2e18', 1.5);
      this.dumanlar.push([W * 0.88, y - 96, 100]);
    }
    // Savunan taraf (baskın değilse) önüne sivri kazık çakar.
    if (this.saldiran === 1 && !g.baskin && g.tur !== 'sinir' && id !== 'h_nehir' && id !== 's_kopru') kaziklarCiz(c, this.hatX + 24, yUst + 16, this.yAlt + 4, 1);
    if (id === 's_hat' || (this.uyku && g.tur === 'savas')) kaziklarCiz(c, this.hatX + 24, yUst + 16, this.yAlt + 4, 1);
    if (this.saldiran === 0 && g.tur !== 'haydut' && g.tur !== 'sinir' && id !== 's_kopru') kaziklarCiz(c, this.hatX - 20, yUst + 22, yUst + 60, -1);
  }

  private makineCiz(c: Cizer): void {
    // Büyük savaşta geride mancınık / top.
    const { W, g } = this;
    const y = this.yUst + 2;
    const u = ((this.t - 1) % 1.9) / 1.9;
    const x = W * 0.05;
    golge(c, x, y, 24);
    if (g.sanayi) {
      const tep = u < 0.12 && this.t > 1 && this.t < this.bozgunT ? 5 : 0;
      cubukCiz(c, x - 14 - tep, y - 3, x + 4 - tep, y - 12, 3.4, '#6d4526');
      cubukCiz(c, x - 4 - tep, y - 14, x + 24 - tep, y - 18, 6.5, '#4c5257');
      c.beginPath();
      c.arc(x - tep, y - 8, 8, 0, Math.PI * 2);
      c.lineWidth = 2.6;
      c.strokeStyle = '#6d4526';
      c.stroke();
    } else {
      cubukCiz(c, x - 18, y - 2, x + 18, y - 2, 4, '#6d4526');
      cubukCiz(c, x - 9, y - 2, x, y - 24, 3, '#80542f');
      cubukCiz(c, x + 9, y - 2, x, y - 24, 3, '#80542f');
      const a = this.t < 1 || this.t > this.bozgunT ? 2.6 : u < 0.1 ? 2.6 + (4.1 - 2.6) * (u / 0.1) : 4.1 - 1.5 * u;
      cubukCiz(c, x, y - 24, x + Math.cos(a) * 30, y - 24 + Math.sin(a) * 30, 3, '#80542f');
    }
  }

  ciz(c: Cizer, olcek: number): void {
    const { W, H } = this;
    if (!this.zemin) {
      const o = Math.min(olcek, 2.5);
      this.zemin = this.katmanCiz(o, (z) => { haritaCiz(z, this.harita, W, H, this.ufuk, this.yUst); this.dekor(z, rastgeleUret(this.g.tohum + 91)); });
      this.on = this.katmanCiz(o, (z) => onPlanCiz(z, this.harita, W, H));
    }
    c.save();
    if (this.sarsinti > 0) c.translate(Math.sin(this.t * 70) * 3 * this.sarsinti, Math.cos(this.t * 63) * 2 * this.sarsinti);
    c.drawImage(this.zemin, 0, 0, W, H);
    for (const [x, y, b] of this.dumanlar) dumanCiz(c, x, y, b, this.t);
    for (const [x, y, b] of this.atesler) atesCiz(c, x, y, b, this.t);
    for (const [x, y, b] of this.yanginlar) if (b > 4) { atesCiz(c, x, y, b, this.t); dumanCiz(c, x, y - b * 0.7, b * 2, this.t); }
    if (this.makineVar) this.makineCiz(c);
    if (this.g.tur === 'sefer') sancakCiz(c, W * 0.86, this.yUst - 76, 34, this.renkler[1][0], this.renkler[1][1], this.t);

    for (const e of this.esyalar) {
      c.save();
      c.translate(e.x, e.y);
      if (e.tur === 'ok') { cubukCiz(c, 0, 0, -Math.cos(e.aci) * 11, -Math.sin(e.aci) * 11, 0.9, '#d8c69a'); } else {
        c.rotate(e.aci);
        cubukCiz(c, -9, 0, e.tur === 'sancak' ? 30 : 9, 0, 1.6, e.tur === 'sancak' ? '#6d4526' : '#b9bec4');
        if (e.tur === 'sancak') cokgen(c, [10, 0, 30, 0, 31, 15, 11, 12], this.renkler[e.taraf ?? 0][0], 0.9);
      }
      c.restore();
    }
    const sirali = this.askerler.filter((a) => !a.disarda).sort((a, b) => (a.durum === 'dustu' ? 0 : 1) - (b.durum === 'dustu' ? 0 : 1) || a.y - b.y);
    for (const a of sirali) this.askerCiz(c, a);

    for (const o of this.oklar) {
      const u = o.t / o.sure;
      const kemer = o.tas ? 130 : 26 + Math.abs(o.x1 - o.x0) * 0.17;
      const nokta = (v: number): [number, number] => [o.x0 + (o.x1 - o.x0) * v, o.y0 + (o.y1 - o.y0) * v - Math.sin(v * Math.PI) * kemer];
      const [x, y] = nokta(u);
      if (o.tas) {
        c.beginPath();
        c.arc(x, y, this.g.sanayi ? 3.6 : 6, 0, Math.PI * 2);
        c.fillStyle = this.g.sanayi ? '#2a2622' : '#7b7266';
        c.fill();
        c.stroke();
      } else {
        const [px, py] = nokta(Math.max(0, u - 0.035));
        const m = Math.hypot(x - px, y - py) || 1;
        cubukCiz(c, x, y, x - ((x - px) / m) * 13, y - ((y - py) / m) * 13, 0.9, '#e6d7ad');
      }
    }
    for (const p of this.parcalar) {
      const u = p.omur / p.sure;
      c.fillStyle = `rgba(${p.renk},${(p.tur === 'kivilcim' ? 1 : 0.34) * (1 - u)})`;
      c.beginPath();
      c.arc(p.x, p.y, p.boy * (p.tur === 'kivilcim' ? 1 : 0.6 + u), 0, Math.PI * 2);
      c.fill();
    }
    havaCiz(c, this.harita, W, H, this.t);
    if (this.on) c.drawImage(this.on, 0, 0, W, H);
    if (this.gece) {
      c.fillStyle = 'rgba(10,18,52,.16)';
      c.fillRect(-6, -6, W + 12, H + 12);
      c.globalCompositeOperation = 'lighter';
      for (const [x, y, b] of [...this.atesler, ...this.yanginlar]) {
        if (b < 4) continue;
        const cap = Math.min(150, b * 7) * (1 + Math.sin(this.t * 7 + x) * 0.05);
        const i = c.createRadialGradient(x, y - b * 0.4, 0, x, y - b * 0.4, cap);
        i.addColorStop(0, `rgba(255,150,50,${b > 30 ? 0.24 : 0.4})`);
        i.addColorStop(1, 'rgba(255,120,30,0)');
        c.fillStyle = i;
        c.fillRect(x - cap, y - cap, cap * 2, cap * 2);
      }
      c.globalCompositeOperation = 'source-over';
    }
    if (this.anBekliyor) {
      // Zaman durdu: olay yeri açık kalır, gerisi kararır.
      const [x, y, b] = this.anYeri;
      const n = Math.sin(this.nabiz * 4);
      c.fillStyle = 'rgba(18,9,4,.5)';
      c.beginPath();
      c.rect(-6, -6, W + 12, H + 12);
      c.arc(x, y, b, 0, Math.PI * 2, true);
      c.fill('evenodd');
      c.strokeStyle = '#fff2cf';
      c.lineWidth = 2.4 + n * 0.8;
      c.beginPath();
      c.arc(x, y, b + 2 + n * 3, 0, Math.PI * 2);
      c.stroke();
    }
    c.restore();
  }

  private askerCiz(c: Cizer, a: Asker): void {
    const o = 0.82 + 0.34 * ((a.y - this.yUst) / (this.yAlt - this.yUst));
    const atli = a.tip === 'suvari';
    if (a.durum !== 'dustu') golge(c, a.x, a.y, (atli ? 20 : 9) * o);
    c.save();
    c.translate(a.x, a.y);
    c.scale(o * a.yon, o);
    if (a.uyanis > this.t && a.durum !== 'dustu') { uykuCiz(c, a.kisi, this.t, a.faz); c.restore(); return; }
    if (a.durum === 'dustu') c.globalAlpha = 0.92;
    if (atli && a.durum !== 'dustu') {
      const kosu = a.poz === 'kos' || a.poz === 'kac' ? 1 : a.poz === 'yuru' ? 0.45 : a.poz === 'savas' ? 0.15 : 0;
      const at = a.taraf === 0 ? { renk: a.komutan ? '#ded5c4' : '#7a4a2a', yele: a.komutan ? '#a59a88' : '#2d1c12' } : { renk: '#4a3529', yele: '#1d140e' };
      atCiz(c, { ...at, ortu: this.g.tur === 'haydut' && a.taraf === 1 ? undefined : this.renkler[a.taraf][0] }, a.faz, kosu, { kisi: a.kisi, poz: a.poz, faz: a.faz });
    } else {
      kisiCiz(c, a.kisi, a.poz, a.faz);
    }
    c.restore();
    if (a.sancak && a.durum !== 'dustu') sancakCiz(c, a.x - a.yon * 3 * o, a.y - 8 * o, 62 * o, this.renkler[a.taraf][0], this.renkler[a.taraf][1], this.t + a.y);
  }
}
