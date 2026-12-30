import type { BirlikArazi, BirlikTur } from '../types';
import {
  agacCiz, arabaCiz, atCiz, atesCiz, cadirCiz, cokgen, cubukCiz, dumanCiz, evCiz, golge, kaziklarCiz, kisiCiz, kuleCiz, rastgeleUret, sancakCiz, TENLER,
  type Cizer, type Kisi, type Poz,
} from './cizim';

/**
 * Savaş sahnesi: sunucunun ÇÖZDÜĞÜ sonucu canlandırır (kazanan, kayıp oranı, taktik, arazi, düşman birliği);
 * hiçbir oyun kuralı ya da zar içermez. Aynı girdi her zaman aynı sahneyi üretir.
 */
export interface SavasGirdisi {
  tur: 'haydut' | 'sinir' | 'savas' | 'sefer';
  /** Çatışma senaryosu (h_* / s_*): sahne dekorunu ve gece/gündüzü belirler. */
  senaryoId?: string | null;
  arazi: BirlikArazi;
  inisiyatif: 'saldiri' | 'savunma';
  baskin: boolean;
  /** Büyük savaşta seçilen yer: öncü önden dalar, yedeğin yarısı sonradan yetişir. */
  rol?: string | null;
  zafer: boolean;
  oyuncuGuc: number;
  dusmanGuc: number;
  /** Savaştan önceki er sayısı ve kayıplar (düşenlerin oranı buradan). */
  er: number;
  dusen: number;
  dusmanOlu: number;
  dusmanTur: string;
  oyuncuTurler: BirlikTur[];
  sanayi: boolean;
  bolge: string;
}

export type SavasEvresi = 'dizilis' | 'yuruyus' | 'carpisma' | 'bozgun' | 'son';
export type SavasSesi = 'boru' | 'ok' | 'tufek' | 'celik' | 'top' | 'zafer' | 'yenilgi';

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
}
interface Ok { x0: number; y0: number; x1: number; y1: number; t: number; sure: number; tas: boolean }
interface Parca { x: number; y: number; vx: number; vy: number; omur: number; sure: number; boy: number; renk: string; tur: 'toz' | 'kivilcim' | 'duman' }
interface Esya { x: number; y: number; aci: number; tur: 'silah' | 'ok' | 'sancak' }

const GECE = new Set(['h_gece', 's_gece']);
const AKSAM = new Set(['h_erzak', 's_koyyagma', 's_karakolkusatma']);

const OYUNCU_RENK: Record<string, [string, string]> = {
  Fransa: ['#2f4a8f', '#e6c17a'], 'Kutsal Roma': ['#c69a2e', '#1f1a16'], Bizans: ['#6b3a86', '#e6c17a'], Selçuklu: ['#2c6f77', '#f1e6cc'],
  Eyyubiler: ['#c7a433', '#1f1a16'], İngiltere: ['#a92f33', '#f1e6cc'], Osmanlı: ['#2e6a4a', '#f1e6cc'], Rusya: ['#3d6b4a', '#f1e6cc'],
};
const DOGU = new Set(['Selçuklu', 'Eyyubiler', 'Osmanlı']);

const kis = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));

export class SavasMotoru {
  readonly W: number;
  readonly H: number;
  t = 0;
  evre: SavasEvresi = 'dizilis';
  bitti = false;
  onSes: ((s: SavasSesi) => void) | null = null;
  private g: SavasGirdisi;
  private r: () => number;
  private askerler: Asker[] = [];
  private oklar: Ok[] = [];
  private parcalar: Parca[] = [];
  private esyalar: Esya[] = [];
  private zemin: HTMLCanvasElement | null = null;
  private sarsinti = 0;
  private ufuk: number;
  private yUst: number;
  private yAlt: number;
  private hatX: number;
  private temas = 0;
  private bozgunT = 0;
  private sonT = 0;
  private gece: boolean;
  private aksam: boolean;
  private atesler: [number, number, number][] = [];
  private dumanlar: [number, number, number][] = [];
  private sonCelik = 0;
  private yuruyen: number;
  private renkler: [string, string][];
  private saldiran: 0 | 1;
  private sesler = new Set<string>();

  constructor(g: SavasGirdisi, W: number, H: number) {
    this.g = g;
    this.W = W;
    this.H = H;
    this.r = rastgeleUret(Math.round(g.oyuncuGuc * 131 + g.dusmanGuc * 17 + g.er * 7 + g.dusen * 3 + (g.zafer ? 1 : 0)));
    // Dikey telefonda gök kısa, savaş alanı uzun; altta düğme/alt yazı payı bırakılır.
    const dikey = H > W;
    this.ufuk = H * (dikey ? 0.27 : 0.34);
    this.yUst = H * (dikey ? 0.34 : 0.44);
    this.yAlt = H * (dikey ? 0.85 : 0.9);
    this.gece = !!g.senaryoId && GECE.has(g.senaryoId);
    this.aksam = !!g.senaryoId && AKSAM.has(g.senaryoId);
    this.saldiran = g.inisiyatif === 'saldiri' ? 0 : 1;
    this.hatX = this.saldiran === 0 ? W * 0.63 : W * 0.37;
    this.yuruyen = W * 0.13;
    const oy = OYUNCU_RENK[g.bolge] ?? OYUNCU_RENK.Fransa;
    const dusman: [string, string] = g.tur === 'haydut' ? ['#6b4a30', '#a8895a'] : g.tur === 'sinir' ? ['#74303a', '#d9b36a'] : ['#7d1f2a', '#1f1a16'];
    if (g.bolge === 'İngiltere') { dusman[0] = g.tur === 'haydut' ? dusman[0] : '#2f3f78'; }
    this.renkler = [oy, dusman];
    this.ordulariKur();
  }

  /** Taraf morali (0–1): üstteki çubuklar. Kaybeden bozgunda sıfırlanır; ondan önce sonuç belli edilmez. */
  moral(taraf: 0 | 1): number {
    const kazanan = this.g.zafer ? 0 : 1;
    if (!this.temas) return 1;
    const sure = Math.max(0.1, this.bozgunT - this.temas);
    const u = kis((this.t - this.temas) / sure, 0, 1);
    const dalga = Math.sin(this.t * 1.9 + taraf * 3) * 0.05 * (1 - u);
    if (taraf === kazanan) return kis(1 - 0.42 * u + dalga, 0.05, 1);
    const son = this.t > this.bozgunT ? 0 : 1;
    return kis(1 - 0.5 * u - (u > 0.75 ? (u - 0.75) * 1.4 : 0) + dalga, son ? 0.06 : 0, 1) * (son || kis(1 - (this.t - this.bozgunT) * 1.5, 0, 1));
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
    const dar = W < 720;
    const tavan = dar ? 32 : 46;
    const taban = g.tur === 'haydut' ? 8 : g.tur === 'sinir' ? 11 : 18;
    const kat = g.tur === 'haydut' ? 1.1 : g.tur === 'sinir' ? 1.45 : 1.9;
    const biz = Math.round(kis(taban + Math.sqrt(Math.max(1, g.er)) * kat, 10, tavan));
    const onlar = Math.round(kis(biz * kis(g.dusmanGuc / Math.max(1, g.oyuncuGuc), 0.7, 1.45), 8, tavan + 4));
    this.kur(0, biz, g.oyuncuTurler.filter((x) => x !== 'kusatma').map((x) => [x as Tip, 0.2]));
    const agir: [Tip, number][] = g.dusmanTur in { okcu: 1, suvari: 1, mizrakli: 1, zirhli: 1 } ? [[g.dusmanTur as Tip, 0.5]] : [['okcu', 0.22], ['mizrakli', 0.2], ['suvari', g.tur === 'haydut' ? 0.1 : 0.16]];
    this.kur(1, onlar, agir);

    // Evre süreleri: hücum mesafesi hıza bölünür; büyük savaş uzun, haydut kısa sürer.
    const dizilis = g.baskin ? 0.9 : 2;
    const yuruyus = g.baskin ? 2 : g.tur === 'haydut' ? 2.6 : 3.4;
    this.temas = dizilis + yuruyus;
    this.bozgunT = this.temas + (g.tur === 'haydut' ? 3.4 : g.tur === 'sinir' ? 4.2 : 5.4);
    this.sonT = this.bozgunT + 4.6;
    this.dususleriDagit(0, g.er > 0 ? g.dusen / g.er : 0.1, !g.zafer);
    this.dususleriDagit(1, g.dusmanGuc > 0 ? (g.dusmanOlu * 2) / g.dusmanGuc : 0.1, g.zafer);
    for (const a of this.askerler) {
      const kaybeden = (a.taraf === 0) !== g.zafer;
      if (kaybeden) a.kacis = this.bozgunT + (a.komutan ? 0.9 : r() * 1.1);
    }
  }

  private kur(taraf: 0 | 1, n: number, ozel: [Tip, number][]): void {
    const { g, W, r } = this;
    const daginik = taraf === 1 && g.tur === 'haydut';
    const tipler: Tip[] = [];
    for (const [t, p] of ozel) for (let i = 0; i < Math.max(1, Math.round(n * p)); i++) tipler.push(t);
    while (tipler.length < n) tipler.push('piyade');
    tipler.length = n;
    const on = tipler.filter((t) => t === 'zirhli' || t === 'mizrakli' || t === 'piyade').sort((a, b) => 'zmp'.indexOf(a[0]) - 'zmp'.indexOf(b[0]));
    const arka = tipler.filter((t) => t === 'okcu');
    const atli = tipler.filter((t) => t === 'suvari');
    const yon = taraf === 0 ? 1 : -1;
    const derin = this.yAlt - this.yUst;
    // Saf derinliği ekrana göre: yatayda geniş hat, dikey telefonda aşağı doğru uzun saflar.
    const satir = Math.max(5, Math.min(Math.floor(derin / 25), Math.ceil(Math.sqrt((n * derin) / (W * 0.28)))));
    const saldirgan = taraf === this.saldiran;
    // Savunan hattın ön safı temas çizgisinde; saldıran geride dizilir.
    const onX = saldirgan ? (taraf === 0 ? this.yuruyen + W * 0.14 : W - this.yuruyen - W * 0.14) : this.hatX - yon * 14;
    const kolon = kis(W * 0.03, 21, 29);
    const ekle = (tip: Tip, x: number, y: number, komutan = false, sancak = false) => {
      const j = daginik ? 16 : 2.5;
      const sx = x + (r() - 0.5) * j * 1.6;
      const sy = kis(y + (r() - 0.5) * j, this.yUst + 4, this.yAlt);
      this.askerler.push({
        taraf, tip, kisi: this.asker(taraf, tip, komutan), komutan, sancak, sx, sy,
        x: sx - yon * (g.baskin && taraf === 0 ? (r() - 0.3) * 90 : saldirgan ? 170 + r() * 40 : 60 + r() * 20),
        y: g.baskin && taraf === 0 ? this.yUst + 10 + r() * (derin - 20) : sy,
        faz: r() * 6, hizCarpan: 0.92 + r() * 0.16, durum: 'saf', poz: 'dur', yon, dusme: Infinity, yarali: false, kacis: Infinity,
        gecik: taraf === 0 && g.rol === 'yedek' && r() < 0.5 ? 1.7 : 0, hedef: null, hedefT: 0, atisT: 0.4 + r() * 1.6, kacY: (r() - 0.5) * (daginik ? 120 : 26), disarda: false,
      });
    };
    const satirY = (i: number, top: number) => this.yUst + 12 + ((i + 0.5) / top) * (derin - 18);
    const piyadeSatir = atli.length ? Math.max(4, satir - 2) : satir;
    const kay = atli.length ? derin / (satir + 1) : 0;
    on.forEach((t, i) => {
      const s = i % piyadeSatir;
      const ko = Math.floor(i / piyadeSatir);
      ekle(t, onX - yon * ko * kolon - yon * (s % 2) * 6, this.yUst + 12 + kay * 0.6 + ((s + 0.5) / piyadeSatir) * (derin - 18 - kay * 1.2));
    });
    const onKolon = Math.ceil(on.length / piyadeSatir);
    arka.forEach((t, i) => ekle(t, onX - yon * (onKolon + 0.7 + Math.floor(i / satir)) * kolon, satirY(i % satir, Math.min(satir, arka.length))));
    // Süvari kanatlarda (üst ve alt).
    atli.forEach((t, i) => ekle(t, onX - yon * (20 + Math.floor(i / 2) * 44), i % 2 === 0 ? this.yUst + 12 : this.yAlt - 6));
    if (!daginik) {
      ekle('piyade', onX - yon * (onKolon * kolon + 6), this.yUst + derin * 0.36, false, true);
      if (g.tur === 'savas' || g.tur === 'sefer') ekle('piyade', onX - yon * (onKolon * kolon + 6), this.yUst + derin * 0.74, false, true);
    }
    ekle(taraf === 0 || g.tur !== 'haydut' ? 'suvari' : 'zirhli', onX - yon * (g.rol === 'onc' && taraf === 0 ? -34 : onKolon * kolon + 34), this.yUst + derin * 0.52, true);
  }

  /** Gerçek kayıp oranı kadar er düşer: bir kısmı ok/tüfek ateşinde, çoğu çarpışmada, kaybedende bir kısmı kaçarken. */
  private dususleriDagit(taraf: 0 | 1, oran: number, kaybeden: boolean): void {
    const r = this.r;
    const adaylar = this.askerler.filter((a) => a.taraf === taraf && !a.komutan && !a.sancak);
    const n = Math.min(adaylar.length - 3, Math.max(kaybeden ? 3 : 1, Math.round(adaylar.length * kis(oran, 0, 0.45))));
    for (let i = 0; i < n; i++) {
      const a = adaylar.splice(Math.floor(r() * adaylar.length), 1)[0];
      const z = r();
      const sure = this.bozgunT - this.temas;
      if (z < 0.25 && a.tip !== 'okcu') a.dusme = this.temas - 1.3 + r() * 1.1;
      else if (kaybeden && z > 0.72) a.dusme = this.bozgunT + 0.8 + r() * 1.4;
      else a.dusme = this.temas + 0.6 + r() * (sure - 0.7);
      a.yarali = r() < 0.45;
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
    const rakip = this.askerler.filter((x) => x.taraf !== a.taraf && x.durum !== 'dustu' && !x.disarda);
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

  adim(dt: number): void {
    const { g, W } = this;
    this.t += dt;
    const t = this.t;
    const dizilisSon = this.temas - (g.baskin ? 2 : g.tur === 'haydut' ? 2.6 : 3.4);
    this.evre = t < dizilisSon ? 'dizilis' : t < this.temas ? 'yuruyus' : t < this.bozgunT ? 'carpisma' : t < this.sonT ? 'bozgun' : 'son';
    if (t > 0.15) this.ses('boru', 'boru');
    if (t >= this.temas) {
      this.ses('celik', 'temas');
      if (!this.sesler.has('sars')) { this.sesler.add('sars'); this.sarsinti = 1; }
    }
    if (t >= this.bozgunT + 0.3) this.ses(g.zafer ? 'zafer' : 'yenilgi', 'son');
    if (t >= this.sonT) this.bitti = true;
    this.sarsinti = Math.max(0, this.sarsinti - dt * 2.4);

    // Mancınık / top (büyük savaş ve kuşatma).
    if ((g.tur === 'savas' || g.tur === 'sefer') && t > 1 && t < this.bozgunT - 0.5) {
      const tur = Math.floor((t - 1) / 1.9);
      if (!this.sesler.has(`top${tur}`)) {
        const y = this.yUst + 30 + this.r() * (this.yAlt - this.yUst - 50);
        const vur = g.tur === 'sefer' ? W * 0.93 : this.hatX + W * 0.17;
        this.oklar.push({ x0: W * 0.05, y0: this.yUst - 6, x1: vur + (this.r() - 0.5) * 60, y1: g.tur === 'sefer' ? this.yUst - 8 - this.r() * 24 : y, t: 0, sure: 1.05, tas: true });
        if (g.sanayi) for (let i = 0; i < 6; i++) this.parcalar.push({ x: W * 0.05 + 22, y: this.yUst - 14, vx: 20 + this.r() * 40, vy: -6 - this.r() * 14, omur: 0, sure: 1.4, boy: 10 + this.r() * 8, renk: '226,220,208', tur: 'duman' });
        this.ses('top', `top${tur}`);
      }
    }

    for (const a of this.askerler) {
      if (a.durum === 'dustu' || a.disarda) continue;
      if (t >= a.dusme) {
        a.durum = 'dustu';
        a.poz = a.yarali ? 'yarali' : 'olu';
        this.toz(a.x, a.y, 4);
        this.esyalar.push({ x: a.x + a.yon * 14, y: a.y + 2, aci: this.r() * 3, tur: 'silah' });
        continue;
      }
      const yonu: 1 | -1 = a.taraf === 0 ? 1 : -1;
      if (t >= a.kacis) {
        this.kac(a, dt, yonu);
        continue;
      }
      if (t >= this.bozgunT + 0.25) {
        this.kovala(a, dt, yonu);
        continue;
      }
      if (t < dizilisSon) {
        const vardi = this.git(a, a.sx, a.sy, g.baskin ? 120 : 105, dt);
        a.poz = vardi ? (a.taraf !== this.saldiran ? 'siper' : 'dur') : 'yuru';
        if (vardi) a.yon = yonu;
        continue;
      }
      if (t < this.temas) {
        this.yuru(a, dt, t, dizilisSon, yonu);
        continue;
      }
      this.carpis(a, dt, yonu);
    }
    this.ayir();
    this.efektler(dt);
  }

  private yuru(a: Asker, dt: number, t: number, bas: number, yonu: 1 | -1): void {
    const { g } = this;
    if (a.taraf !== this.saldiran) {
      // Savunan: hattını korur; okçular saldıranı ok yağmuruna tutar.
      if (!this.git(a, a.sx, a.sy, 105, dt)) { a.poz = 'yuru'; return; }
      a.yon = yonu;
      if (a.tip === 'okcu') this.menzil(a, dt);
      else a.poz = 'siper';
      return;
    }
    if (a.gecik) { if (this.git(a, a.sx, a.sy, 60, dt)) a.poz = 'dur'; a.yon = yonu; return; }
    if (a.tip === 'okcu') {
      const menzilX = this.hatX - yonu * Math.min(this.W * 0.3, 210) - yonu * Math.abs(a.sx - (a.taraf === 0 ? this.yuruyen + this.W * 0.14 : this.W - this.yuruyen - this.W * 0.14)) * 0.35;
      if ((menzilX - a.x) * yonu > 4 && !this.git(a, menzilX, a.sy, 80, dt)) { a.poz = 'yuru'; return; }
      this.menzil(a, dt);
      return;
    }
    // Hücum: son bölümde koşuya kalkar; hat temas çizgisine tam evre sonunda varır.
    const kalan = Math.max(0.05, this.temas - t);
    const kosu = t > bas + (this.temas - bas) * (g.baskin ? 0.1 : g.tur === 'haydut' ? 0.35 : 0.52);
    const onSaf = a.taraf === 0 ? this.yuruyen + this.W * 0.14 : this.W - this.yuruyen - this.W * 0.14;
    const hx = this.hatX - yonu * (6 + Math.abs(a.sx - onSaf) * 0.8);
    const mesafe = Math.abs(hx - a.x);
    const hiz = kosu ? mesafe / kalan : Math.min(mesafe / kalan, 34) ;
    this.git(a, hx, a.sy, hiz * (a.tip === 'suvari' && kosu ? 1.35 : 1), dt);
    a.poz = kosu ? 'kos' : 'yuru';
    a.yon = yonu;
    if (kosu && this.r() < dt * (a.tip === 'suvari' ? 5 : 1.2)) this.toz(a.x - yonu * 8, a.y, 1, 6);
  }

  private carpis(a: Asker, dt: number, yonu: 1 | -1): void {
    if (a.tip === 'okcu' && this.t < this.bozgunT) {
      this.menzil(a, dt);
      return;
    }
    if (a.gecik && this.t < this.temas + a.gecik) { a.poz = 'dur'; return; }
    a.hedefT -= dt;
    if (a.hedefT <= 0 || !a.hedef || a.hedef.durum === 'dustu') {
      a.hedefT = 0.5 + this.r() * 0.4;
      let en = Infinity;
      a.hedef = null;
      for (const d of this.askerler) {
        if (d.taraf === a.taraf || d.durum === 'dustu' || d.disarda || (d.tip === 'okcu' && a.tip !== 'suvari')) continue;
        const m = Math.abs(d.x - a.x) + Math.abs(d.y - a.y) * 1.8;
        if (m < en) { en = m; a.hedef = d; }
      }
    }
    const h = a.hedef;
    if (!h) { a.poz = 'savas'; a.faz += dt * 8; return; }
    const uz = (a.tip === 'suvari' ? 26 : a.tip === 'mizrakli' ? 25 : 19) + (h.tip === 'suvari' ? 8 : 0);
    const dx = h.x - a.x;
    const yakin = Math.abs(dx) < uz + 5 && Math.abs(h.y - a.y) < 12;
    // Savunma emri: hat bozulmaz, erler yerlerinden pek açılmaz.
    const savunan = a.taraf !== this.saldiran && a.tip !== 'suvari';
    const cok = savunan && Math.abs(a.x - a.sx) > 26;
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

  private kac(a: Asker, dt: number, yonu: 1 | -1): void {
    if (a.durum !== 'kac') {
      a.durum = 'kac';
      if (a.sancak) this.esyalar.push({ x: a.x, y: a.y, aci: yonu * 1.4, tur: 'sancak' });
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
    a.durum = 'sevin';
    a.poz = 'sevinc';
    a.yon = yonu;
    a.faz += dt * (5 + a.hizCarpan);
  }

  /** Aynı saftakiler üst üste binmesin. */
  private ayir(): void {
    const l = this.askerler;
    for (let i = 0; i < l.length; i++) {
      const a = l[i];
      if (a.durum === 'dustu' || a.disarda || a.durum === 'saf' && this.t < this.temas) continue;
      for (let j = i + 1; j < l.length; j++) {
        const b = l[j];
        if (b.taraf !== a.taraf || b.durum === 'dustu' || b.disarda) continue;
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
  private zeminCiz(olcek: number): HTMLCanvasElement {
    const { g, W, H, ufuk } = this;
    const k = document.createElement('canvas');
    k.width = Math.ceil(W * olcek);
    k.height = Math.ceil(H * olcek);
    const c = k.getContext('2d')!;
    c.scale(olcek, olcek);
    const r = rastgeleUret(g.arazi.length * 977 + (g.senaryoId ?? g.tur).length * 53);
    const gok = c.createLinearGradient(0, 0, 0, ufuk + 10);
    const [g1, g2] = this.gece ? ['#101a35', '#2c3a5c'] : this.aksam ? ['#6d4a63', '#eda05a'] : g.arazi === 'orman' ? ['#8fb0bf', '#dfe3c8'] : ['#7fa9cc', '#eadfbe'];
    gok.addColorStop(0, g1);
    gok.addColorStop(1, g2);
    c.fillStyle = gok;
    c.fillRect(0, 0, W, ufuk + 12);
    if (this.gece) {
      c.fillStyle = '#f3ead0';
      for (let i = 0; i < 46; i++) c.fillRect(r() * W, r() * ufuk * 0.8, 1.3, 1.3);
      c.beginPath();
      c.arc(W * 0.78, ufuk * 0.3, 15, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = g1;
      c.beginPath();
      c.arc(W * 0.78 + 7, ufuk * 0.3 - 4, 13, 0, Math.PI * 2);
      c.fill();
    } else {
      c.fillStyle = 'rgba(255,250,236,.55)';
      for (let i = 0; i < 6; i++) {
        const x = r() * W;
        const y = 16 + r() * ufuk * 0.4;
        for (let j = 0; j < 4; j++) { c.beginPath(); c.ellipse(x + j * 16, y + (j % 2) * 4, 19, 7, 0, 0, Math.PI * 2); c.fill(); }
      }
    }
    // Dağlar / tepeler
    const sira = (renk: string, yuk: number, adim: number, sivri: boolean) => {
      c.fillStyle = renk;
      c.beginPath();
      c.moveTo(0, ufuk + 14);
      let x = -adim * r();
      c.lineTo(x, ufuk);
      while (x < W + adim) {
        const h = yuk * (0.5 + r() * 0.5);
        if (sivri) { c.lineTo(x + adim / 2, ufuk - h); c.lineTo(x + adim, ufuk - h * 0.25); } else c.quadraticCurveTo(x + adim / 2, ufuk - h, x + adim, ufuk);
        x += adim;
      }
      c.lineTo(W, ufuk + 14);
      c.fill();
    };
    const dag = g.arazi === 'dag';
    sira(this.gece ? '#26314a' : dag ? '#8c93a0' : '#9fb0a6', ufuk * (dag ? 0.82 : 0.36), dag ? 130 : 230, dag);
    sira(this.gece ? '#1c2638' : dag ? '#6b6c70' : '#7f9676', ufuk * (dag ? 0.5 : 0.2), dag ? 95 : 180, dag);
    // Yer
    const yer = c.createLinearGradient(0, ufuk, 0, H);
    const [y1, y2] = dag ? ['#8f8468', '#6f6249'] : g.arazi === 'orman' ? ['#74844f', '#4f6137'] : ['#a2a05a', '#7d8044'];
    yer.addColorStop(0, y1);
    yer.addColorStop(1, y2);
    c.fillStyle = yer;
    c.fillRect(0, ufuk, W, H - ufuk);
    for (let i = 0; i < 90; i++) {
      const y = ufuk + 8 + r() * (H - ufuk - 8);
      c.fillStyle = r() < 0.5 ? 'rgba(60,50,25,.13)' : 'rgba(240,225,160,.12)';
      c.beginPath();
      c.ellipse(r() * W, y, 14 + r() * 40, 2 + r() * 5, 0, 0, Math.PI * 2);
      c.fill();
    }
    // Uzak ağaç sırası
    const agacRenk = this.gece ? '#22301f' : g.arazi === 'orman' ? '#3f5a30' : '#5d7440';
    const agacSay = g.arazi === 'orman' ? 34 : g.arazi === 'ova' ? 9 : 7;
    for (let i = 0; i < agacSay; i++) agacCiz(c, (i + r() * 0.9) * (W / agacSay), ufuk + 6 + r() * 12, (g.arazi === 'orman' ? 72 : 42) + r() * 26, agacRenk, dag || r() < 0.4);
    this.dekor(c, r, agacRenk);
    // Kaya ve ot
    for (let i = 0; i < (dag ? 22 : 10); i++) {
      const x = r() * W;
      const y = this.yUst + r() * (H - this.yUst);
      const b = 3 + r() * (dag ? 9 : 4);
      cokgen(c, [x - b, y, x - b * 0.5, y - b * 0.9, x + b * 0.5, y - b * 0.7, x + b, y], dag ? '#857b6d' : '#8d8572', 0.8);
    }
    c.strokeStyle = this.gece ? 'rgba(40,60,30,.7)' : 'rgba(70,90,35,.55)';
    c.lineWidth = 1;
    for (let i = 0; i < 120; i++) {
      const x = r() * W;
      const y = this.yUst + r() * (H - this.yUst);
      c.beginPath();
      c.moveTo(x, y); c.lineTo(x - 2, y - 5); c.moveTo(x, y); c.lineTo(x + 1, y - 6); c.moveTo(x, y); c.lineTo(x + 3, y - 4);
      c.stroke();
    }
    return k;
  }

  /** Senaryoya özgü dekor: mağara, kervan, han, nehir geçidi, köprü, karakol, köy, kuşatılan kale… */
  private dekor(c: Cizer, r: () => number, agacRenk: string): void {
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
    const [ana, iki] = this.renkler[0];
    const [dAna, dIki] = this.renkler[1];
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
    if (g.baskin && id !== 'h_erzak' && id !== 'h_koyyolu' && id !== 's_koyyagma' && id !== 's_hat' && id !== 's_karakolkusatma') ordugah(W * 0.05, W < 720 ? 2 : 3, '#e4d6b2', ana);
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
    if (g.arazi === 'orman') for (let i = 0; i < 5; i++) agacCiz(c, (i % 2 ? W * 0.93 : W * 0.02) + r() * 26, yUst + 6 + r() * 14, 100 + r() * 26, agacRenk, i % 3 === 0);
    // Savunan taraf (baskın değilse) önüne sivri kazık çakar.
    if (this.saldiran === 1 && !g.baskin && id !== 'h_nehir' && id !== 's_kopru') kaziklarCiz(c, this.hatX + 24, yUst + 16, this.yAlt + 4, 1);
    if (id === 's_hat') kaziklarCiz(c, this.hatX + 24, yUst + 16, this.yAlt + 4, 1);
    if (this.saldiran === 0 && g.tur !== 'haydut' && id !== 's_kopru') kaziklarCiz(c, this.hatX - 20, yUst + 22, yUst + 60, -1);
    void dIki; void iki;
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
    if (!this.zemin) this.zemin = this.zeminCiz(Math.min(olcek, 2.5));
    c.save();
    if (this.sarsinti > 0) c.translate(Math.sin(this.t * 70) * 3 * this.sarsinti, Math.cos(this.t * 63) * 2 * this.sarsinti);
    c.drawImage(this.zemin, 0, 0, W, H);
    for (const [x, y, b] of this.dumanlar) dumanCiz(c, x, y, b, this.t);
    for (const [x, y, b] of this.atesler) atesCiz(c, x, y, b, this.t);
    if (this.g.tur === 'savas' || this.g.tur === 'sefer') this.makineCiz(c);
    if (this.g.tur === 'sefer') sancakCiz(c, W * 0.86, this.yUst - 76, 34, this.renkler[1][0], this.renkler[1][1], this.t);

    for (const e of this.esyalar) {
      c.save();
      c.translate(e.x, e.y);
      if (e.tur === 'ok') { cubukCiz(c, 0, 0, -Math.cos(e.aci) * 11, -Math.sin(e.aci) * 11, 0.9, '#d8c69a'); } else {
        c.rotate(e.aci);
        cubukCiz(c, -9, 0, e.tur === 'sancak' ? 26 : 9, 0, 1.6, e.tur === 'sancak' ? '#6d4526' : '#b9bec4');
        if (e.tur === 'sancak') cokgen(c, [10, 0, 26, 0, 27, 12, 11, 10], this.renkler[this.g.zafer ? 1 : 0][0], 0.9);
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
    if (this.gece || this.aksam) {
      c.fillStyle = this.gece ? 'rgba(10,18,52,.27)' : 'rgba(90,30,20,.16)';
      c.fillRect(-6, -6, W + 12, H + 12);
      c.globalCompositeOperation = 'lighter';
      for (const [x, y, b] of this.atesler) {
        const cap = b * (6.5 + Math.sin(this.t * 7 + x) * 0.4);
        const i = c.createRadialGradient(x, y - b * 0.4, 0, x, y - b * 0.4, cap);
        i.addColorStop(0, 'rgba(255,150,50,.42)');
        i.addColorStop(1, 'rgba(255,120,30,0)');
        c.fillStyle = i;
        c.fillRect(x - cap, y - cap, cap * 2, cap * 2);
      }
      c.globalCompositeOperation = 'source-over';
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
