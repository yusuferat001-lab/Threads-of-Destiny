import {
  arabaCiz, atCiz, atesCiz, cadirCiz, cokgen, cubukCiz, dumanCiz, golge, kisiCiz, rastgeleUret, sancakCiz, TENLER,
  type Cizer, type Kisi, type Poz,
} from './cizim';

/** Meslek sahnesinin gördüğü durum özeti (oyun durumundan türetilir; sahne hiçbir şeyi değiştirmez). */
export interface MeslekGirdisi {
  meslek: string;
  sanayi: boolean;
  din: string;
  bolge: string;
  /** Müşteri / inanan / er sayısı. */
  kisi: number;
  /** Çalışan (çırak, hizmetli, subay) sayısı. */
  calisan: number;
  /** Depo doluluğu 0–1 (stok yığınları). */
  doluluk: number;
  rutbe: number;
  turler: string[];
  savas: boolean;
  veba: boolean;
}

interface Yolcu { x: number; y: number; hx: number; hy: number; hiz: number; faz: number; kisi: Kisi; asama: 'gel' | 'dur' | 'git'; sure: number; yon: 1 | -1; sira: number }
interface Ucan { x: number; y: number; vx: number; vy: number; t: number; sure: number; tur: 'para' | 'kivilcim' | 'duman' }

const HALK = ['#7a4a3a', '#4f6a5a', '#5a5f86', '#8a6a35', '#6d4a6a', '#97603a', '#58705f'];
const KRALLIK: Record<string, [string, string]> = {
  Fransa: ['#2f4a8f', '#e6c17a'], 'Kutsal Roma': ['#c69a2e', '#1f1a16'], Bizans: ['#6b3a86', '#e6c17a'], Selçuklu: ['#2c6f77', '#f1e6cc'],
  Eyyubiler: ['#c7a433', '#1f1a16'], İngiltere: ['#a92f33', '#f1e6cc'], Osmanlı: ['#2e6a4a', '#f1e6cc'], Rusya: ['#3d6b4a', '#f1e6cc'],
};

export class MeslekMotoru {
  private t = 0;
  private r = rastgeleUret(4127);
  private yolcular: Yolcu[] = [];
  private ucanlar: Ucan[] = [];
  private yer: number;
  private ox: number;
  private dogu: boolean;
  private vurus = 0;
  private g: MeslekGirdisi;
  private W: number;
  private H: number;

  constructor(g: MeslekGirdisi, W: number, H: number) {
    this.g = g;
    this.W = W;
    this.H = H;
    this.yer = H - 14;
    this.ox = W / 2;
    this.dogu = /slam/i.test(g.din);
    if (g.meslek === 'Tüccar') this.kur(this.kalabalik(3, 9), 'musteri');
    else if (g.meslek === 'Din Adamı') this.kur(this.kalabalik(5, 16), 'cemaat');
    else if (g.meslek === 'Zanaatkâr') this.kur(this.kalabalik(1, 4), 'musteri');
  }

  /** Gerçek sayıyı ekrana sığan kalabalığa çevirir (salgında sokak seyrekleşir). */
  private kalabalik(az: number, cok: number): number {
    const n = az + Math.sqrt(Math.max(0, this.g.kisi)) * 0.35;
    return Math.round(Math.max(az, Math.min(this.W < 400 ? cok * 0.65 : cok, n)) * (this.g.veba ? 0.5 : 1));
  }

  private halk(): Kisi {
    const r = this.r;
    const kadin = r() < 0.45;
    const renk = HALK[Math.floor(r() * HALK.length)];
    return {
      giysi: renk, giysi2: r() < 0.5 ? '#d8c69a' : undefined, pantolon: '#43352a', ten: TENLER[Math.floor(r() * TENLER.length)], uzun: kadin || (this.dogu && !this.g.sanayi),
      baslik: kadin ? 'basortu' : this.dogu ? (this.g.sanayi ? 'fes' : 'sarik') : this.g.sanayi ? (r() < 0.5 ? 'fotr' : 'sapka') : r() < 0.4 ? 'yok' : 'sapka',
      baslikRenk: kadin ? (['#d8c69a', '#a8584a', '#5f7f8a'][Math.floor(r() * 3)]) : this.dogu ? undefined : this.g.sanayi ? '#2a2622' : '#5b4630',
      sakal: !kadin && r() < 0.4 ? '#3a2618' : undefined,
    };
  }

  private kur(n: number, tur: 'musteri' | 'cemaat'): void {
    for (let i = 0; i < n; i++) {
      const y = tur === 'cemaat' ? this.yer - 2 - (i % 3) * 13 : this.yer - (i % 3) * 8;
      const k: Yolcu = { x: 0, y, hx: 0, hy: y, hiz: 24 + this.r() * 12, faz: this.r() * 6, kisi: this.halk(), asama: 'gel', sure: 0, yon: 1, sira: i };
      this.hedefle(k, tur);
      // Kalabalık hep sağdan gelir gider: ustanın / vaizin önünü kapatmaz.
      k.x = k.hx + this.r() * (this.W + 25 - k.hx);
      this.yolcular.push(k);
    }
    this.yolcular.sort((a, b) => a.y - b.y);
  }

  private hedefle(k: Yolcu, tur: 'musteri' | 'cemaat'): void {
    const n = Math.max(1, this.yolcular.length);
    const yarim = Math.min(this.W * 0.42, 190);
    k.hx = tur === 'cemaat' ? this.ox + 16 + ((Math.floor(k.sira / 3) + (k.sira % 3) * 0.33) * 23) % Math.max(60, yarim) : this.ox + (this.g.meslek === 'Zanaatkâr' ? 100 : 12) + ((k.sira * 21) % (n * 9 + 40));
    k.hx = Math.min(k.hx, this.W - 12);
  }

  adim(dt: number): void {
    this.t += dt;
    const cemaat = this.g.meslek === 'Din Adamı';
    for (const k of this.yolcular) {
      const hedef = k.asama === 'git' ? this.W + 30 : k.hx;
      if (k.asama === 'dur') {
        k.sure -= dt;
        k.yon = -1;
        if (k.sure <= 0) {
          k.asama = 'git';
          if (!cemaat) {
            k.kisi = { ...k.kisi, yuk: (['cuval', 'sepet', 'sandik'] as const)[k.sira % 3] };
            for (let i = 0; i < 3; i++) this.ucanlar.push({ x: this.ox - 14 + i * 7, y: this.yer - 40, vx: 0, vy: -20 - i * 5, t: 0, sure: 1.1, tur: 'para' });
          }
        }
        continue;
      }
      const m = hedef - k.x;
      if (Math.abs(m) < 2) {
        if (k.asama === 'git') {
          k.asama = 'gel';
          k.x = this.W + 25;
          k.kisi = this.halk();
        } else {
          k.asama = 'dur';
          k.sure = cemaat ? 14 + this.r() * 14 : 2.5 + this.r() * 4;
        }
        continue;
      }
      k.yon = m > 0 ? 1 : -1;
      k.x += Math.sign(m) * Math.min(Math.abs(m), k.hiz * dt);
      k.faz += dt * 7;
    }
    for (const u of this.ucanlar) {
      u.t += dt;
      u.x += u.vx * dt;
      u.y += u.vy * dt;
      if (u.tur === 'kivilcim') u.vy += 190 * dt;
    }
    this.ucanlar = this.ucanlar.filter((u) => u.t < u.sure);
  }

  ciz(c: Cizer): void {
    switch (this.g.meslek) {
      case 'Asker': this.ordugah(c); break;
      case 'Zanaatkâr': this.atolye(c); break;
      case 'Din Adamı': this.ibadet(c); break;
      default: this.dukkan(c);
    }
    for (const u of this.ucanlar) {
      const a = 1 - u.t / u.sure;
      c.globalAlpha = a;
      c.beginPath();
      if (u.tur === 'para') {
        c.ellipse(u.x, u.y, 3.4 * Math.abs(Math.cos(u.t * 9)) + 0.6, 3.6, 0, 0, Math.PI * 2);
        c.fillStyle = '#f0c84e';
        c.fill();
        c.lineWidth = 0.8;
        c.strokeStyle = '#7a5312';
        c.stroke();
      } else {
        c.arc(u.x, u.y, 1.3, 0, Math.PI * 2);
        c.fillStyle = '#ffd873';
        c.fill();
      }
      c.globalAlpha = 1;
    }
  }

  private kisi(c: Cizer, k: Kisi, x: number, y: number, poz: Poz, faz: number, yon: 1 | -1 = 1, boy = 1): void {
    golge(c, x, y, 9 * boy);
    c.save();
    c.translate(x, y);
    c.scale(yon * boy, boy);
    kisiCiz(c, k, poz, faz);
    c.restore();
  }

  private yolcuCiz(c: Cizer, arka: boolean): void {
    for (const k of this.yolcular) {
      if (k.y < this.yer - 12 !== arka) continue;
      const cemaat = this.g.meslek === 'Din Adamı';
      const poz: Poz = k.asama !== 'dur' ? 'yuru' : cemaat ? 'dua' : 'dur';
      this.kisi(c, k.kisi, k.x, k.y, poz, k.asama === 'dur' ? this.t * 0.9 + k.sira * 0.4 : k.faz, k.yon);
    }
  }

  // ── Tüccar: tezgâh, stok yığını, müşteriler, geçen kervan ─────────────────
  private dukkan(c: Cizer): void {
    const { yer, ox, W, t, g } = this;
    // Kervan / yük arabası arkadan geçer; durak yapmadan mal getirir.
    const tur = W + 260;
    const kx = ((t * 26) % (tur + 220)) - 130;
    if (kx < W + 130) {
      const s = 0.8;
      c.save();
      c.translate(kx, yer - 25);
      c.scale(s, s);
      golge(c, 62, 0, 20);
      c.save();
      c.translate(62, 0);
      atCiz(c, { renk: '#7a4a2a', yele: '#2d1c12' }, t * 6, 0.4);
      c.restore();
      cubukCiz(c, 22, -14, 52, -20, 1.6, '#6d4526');
      arabaCiz(c, 0, 0, t * 2.6, g.sanayi ? '#b98a4a' : '#e0d0a8', !g.sanayi);
      c.restore();
    }
    this.yolcuCiz(c, true);
    const x = ox - 42;
    // Arka raf + tente
    golge(c, x, yer - 2, 50);
    cokgen(c, [x - 42, yer - 6, x + 42, yer - 6, x + 42, yer - 66, x - 42, yer - 66], '#6d4526', 1.4);
    for (let s = 0; s < 2; s++) {
      cubukCiz(c, x - 40, yer - 30 - s * 17, x + 40, yer - 30 - s * 17, 1.4, '#a87a42');
      for (let i = 0; i < 7; i++) {
        if ((s * 7 + i) / 14 > Math.max(0.2, g.doluluk)) continue;
        const px = x - 34 + i * 11.4;
        const py = yer - 31 - s * 17;
        if ((i + s) % 3 === 0) cokgen(c, [px - 3, py, px + 3, py, px + 4, py - 6, px, py - 10, px - 4, py - 6], '#b5583c', 0.8);
        else if ((i + s) % 3 === 1) cokgen(c, [px - 4, py, px + 4, py, px + 4, py - 8, px - 4, py - 8], '#d9b36a', 0.8);
        else cokgen(c, [px - 4.5, py, px + 4.5, py, px + 4.5, py - 5, px - 4.5, py - 5], '#5f7f8a', 0.8);
      }
    }
    const satici: Kisi = { giysi: '#82202a', giysi2: '#e6c17a', ten: TENLER[0], baslik: this.dogu ? (g.sanayi ? 'fes' : 'sarik') : g.sanayi ? 'fotr' : 'sapka', baslikRenk: this.dogu ? undefined : '#2f2219', sakal: '#4a3018', uzun: true };
    const cagir = Math.sin(t * 0.7) > 0.3;
    this.kisi(c, satici, x + 4, yer - 5, cagir ? 'dua' : 'dur', t * 5);
    for (let i = 0; i < Math.min(2, g.calisan); i++) {
      const u = Math.sin(t * 0.8 + i * 2);
      this.kisi(c, { giysi: '#a87a42', pantolon: '#43352a', ten: TENLER[1 + i], baslik: 'yok', yuk: 'sandik' }, x - 62 - i * 26 + u * 14, yer - 3 - i * 5, 'yuru', t * 7 + i, Math.cos(t * 0.8 + i * 2) > 0 ? 1 : -1);
    }
    // Tezgâh
    cokgen(c, [x - 46, yer, x + 46, yer, x + 46, yer - 19, x - 46, yer - 19], '#8a5a30', 1.5);
    cokgen(c, [x - 50, yer - 19, x + 50, yer - 19, x + 47, yer - 24, x - 47, yer - 24], '#b98a4a', 1.2);
    for (let i = 0; i < 6; i++) {
      c.beginPath();
      c.arc(x - 36 + i * 12, yer - 26, 3.4, 0, Math.PI * 2);
      c.fillStyle = ['#c0452e', '#d9a83e', '#7a9a3e'][i % 3];
      c.fill();
      c.lineWidth = 0.8;
      c.strokeStyle = '#231811';
      c.stroke();
    }
    // Terazi
    const d = Math.sin(t * 1.7) * 2.2;
    cubukCiz(c, x + 38, yer - 24, x + 38, yer - 40, 1.2, '#c9a24a');
    cubukCiz(c, x + 30, yer - 39 + d, x + 46, yer - 39 - d, 1, '#c9a24a');
    cokgen(c, [x + 26, yer - 33 + d, x + 34, yer - 33 + d, x + 30, yer - 30 + d], '#e6c17a', 0.6);
    cokgen(c, [x + 42, yer - 33 - d, x + 50, yer - 33 - d, x + 46, yer - 30 - d], '#e6c17a', 0.6);
    // Dalgalanan çizgili tente
    cubukCiz(c, x - 48, yer, x - 48, yer - 70, 2.4, '#6d4526');
    cubukCiz(c, x + 48, yer, x + 48, yer - 70, 2.4, '#6d4526');
    for (let i = 0; i < 8; i++) {
      const a = x - 54 + i * 13.5;
      const s = (n: number) => Math.sin(t * 2 + n * 0.7) * 1.4;
      cokgen(c, [a * 0.9 + x * 0.1, yer - 84, (a + 13.5) * 0.9 + x * 0.1, yer - 84, a + 13.5, yer - 64 + s(i + 1), a + 6.7, yer - 58 + s(i + 0.5), a, yer - 64 + s(i)], i % 2 ? '#f1e6cc' : '#82202a', 1.1);
    }
    // Stok: çuval ve sandıklar
    const yigin = Math.round(2 + g.doluluk * 5);
    for (let i = 0; i < yigin; i++) {
      const sx = x - 74 - (i % 3) * 15 + (i > 2 ? 7 : 0);
      const sy = yer + 2 - Math.floor(i / 3) * 12;
      if (sx < 4) continue;
      if (i % 2) cokgen(c, [sx - 7, sy, sx + 7, sy, sx + 7, sy - 12, sx - 7, sy - 12], '#8a5a30', 1.1);
      else {
        c.beginPath();
        c.ellipse(sx, sy - 6, 8, 6.5, 0, 0, Math.PI * 2);
        c.fillStyle = '#c7a66f';
        c.fill();
        c.lineWidth = 1.1;
        c.strokeStyle = '#231811';
        c.stroke();
      }
    }
    this.yolcuCiz(c, false);
  }

  // ── Zanaatkâr: ocak, örs, kıvılcım; Sanayi'de buharlı çark ────────────────
  private atolye(c: Cizer): void {
    const { yer, ox, t, g } = this;
    const x = ox - 34;
    golge(c, x, yer - 4, 92);
    cubukCiz(c, x - 92, yer - 6, x - 92, yer - 78, 3, '#5f3a20');
    cubukCiz(c, x + 86, yer - 6, x + 86, yer - 70, 3, '#5f3a20');
    // Ocak
    const n = 0.5 + 0.5 * Math.sin(t * 2.4);
    dumanCiz(c, x - 62, yer - 116, 60, t);
    cokgen(c, [x - 86, yer - 4, x - 34, yer - 4, x - 40, yer - 52, x - 52, yer - 66, x - 52, yer - 118, x - 72, yer - 118, x - 72, yer - 66, x - 82, yer - 52], '#8d8172', 1.6);
    cokgen(c, [x - 76, yer - 18, x - 44, yer - 18, x - 46, yer - 40, x - 60, yer - 47, x - 74, yer - 40], '#1b120d', 1.2);
    atesCiz(c, x - 60, yer - 18, 20 + n * 9, t);
    const isik = c.createRadialGradient(x - 60, yer - 26, 0, x - 60, yer - 26, 74);
    isik.addColorStop(0, `rgba(255,150,50,${0.3 + n * 0.16})`);
    isik.addColorStop(1, 'rgba(255,120,30,0)');
    c.fillStyle = isik;
    c.fillRect(x - 134, yer - 100, 148, 110);
    // Çatı
    cokgen(c, [x - 104, yer - 74, x - 84, yer - 94, x + 84, yer - 88, x + 100, yer - 66], '#74402c', 1.5);
    cokgen(c, [x - 72, yer - 90, x - 52, yer - 89, x - 52, yer - 118, x - 72, yer - 118], '#8d8172', 1.4);
    // Asılı ürünler
    const tane = Math.round(2 + g.doluluk * 5);
    for (let i = 0; i < tane; i++) {
      const ax = x - 20 + i * 14;
      const ay = yer - 66 + i;
      const s = Math.sin(t * 1.5 + i) * 1.5;
      cubukCiz(c, ax, ay, ax + s, ay + 7, 0.6, '#a87a42');
      if (i % 3 === 0) cokgen(c, [ax + s - 1.6, ay + 7, ax + s + 1.6, ay + 7, ax + s, ay + 23], '#dfe3e6', 0.8);
      else if (i % 3 === 1) { c.beginPath(); c.arc(ax + s, ay + 12, 4.4, 0, Math.PI * 2); c.lineWidth = 2.4; c.strokeStyle = '#7d848c'; c.stroke(); } else cokgen(c, [ax + s - 5, ay + 8, ax + s + 5, ay + 8, ax + s + 3.5, ay + 16, ax + s - 3.5, ay + 16], '#b5743c', 0.8);
    }
    this.yolcuCiz(c, true);
    // Çıraklar: körük çeken, tahta kesen, yük taşıyan
    const cirak = (i: number): Kisi => ({ giysi: ['#a87a42', '#5f7f8a', '#7a9a5e'][i % 3], pantolon: '#43352a', ten: TENLER[(i + 1) % 4], baslik: i % 2 ? 'yok' : 'takke', baslikRenk: '#d8c69a' });
    if (g.calisan > 0) this.kisi(c, cirak(0), x - 88, yer, 'dua', t * 4, 1, 0.92);
    if (g.sanayi) {
      // Buhar makinesi: dönen volan + piston
      const mx = x + 62;
      cokgen(c, [mx - 26, yer - 2, mx + 26, yer - 2, mx + 26, yer - 14, mx - 26, yer - 14], '#4c5257', 1.3);
      const a = t * 4;
      c.beginPath();
      c.arc(mx + 8, yer - 27, 16, 0, Math.PI * 2);
      c.lineWidth = 5.4;
      c.strokeStyle = '#231811';
      c.stroke();
      c.lineWidth = 3.4;
      c.strokeStyle = '#a33a2c';
      c.stroke();
      for (let i = 0; i < 3; i++) cubukCiz(c, mx + 8 - Math.cos(a + i * 1.05) * 15, yer - 27 - Math.sin(a + i * 1.05) * 15, mx + 8 + Math.cos(a + i * 1.05) * 15, yer - 27 + Math.sin(a + i * 1.05) * 15, 1.2, '#a33a2c');
      cubukCiz(c, mx + 8 + Math.cos(a) * 9, yer - 27 + Math.sin(a) * 9, mx - 20 + Math.cos(a) * 5, yer - 25, 2, '#b9bec4');
      cokgen(c, [mx - 32, yer - 14, mx - 18, yer - 14, mx - 18, yer - 36, mx - 32, yer - 36], '#c98a3e', 1.2);
      dumanCiz(c, mx - 25, yer - 36, 34, t * 1.8, '235,232,225');
    } else if (g.calisan > 1) {
      const s = Math.sin(t * 5) * 5;
      cokgen(c, [x + 48, yer - 15, x + 84, yer - 15, x + 84, yer - 19, x + 48, yer - 19], '#b98a4a', 1.1);
      cubukCiz(c, x + 54, yer, x + 52, yer - 15, 2, '#6d4526');
      cubukCiz(c, x + 78, yer, x + 80, yer - 15, 2, '#6d4526');
      this.kisi(c, cirak(1), x + 92, yer - 3, 'dua', t * 5, -1, 0.92);
      cubukCiz(c, x + 64 + s, yer - 24, x + 84 + s, yer - 22, 1.8, '#dfe3e6');
    }
    if (g.calisan > 2) { const u = Math.sin(t * 0.6); this.kisi(c, { ...cirak(2), yuk: 'sandik' }, x + 20 + u * 46, yer - 16, 'yuru', t * 7, Math.cos(t * 0.6) > 0 ? 1 : -1, 0.88); }
    // Örs ve usta
    const ax = x + 16;
    cokgen(c, [ax - 6, yer, ax + 8, yer, ax + 6, yer - 9, ax - 4, yer - 9], '#6d4526', 1.1);
    cokgen(c, [ax - 12, yer - 18, ax + 13, yer - 18, ax + 9, yer - 12, ax + 5, yer - 9, ax - 5, yer - 9, ax - 7, yer - 13], '#4c5257', 1.2);
    cubukCiz(c, ax - 4, yer - 19.5, ax + 11, yer - 19.5, 2.4, `rgb(255,${Math.round(120 + n * 70)},50)`);
    const f = t * 5.2;
    const vurus = Math.floor((f - Math.PI / 2) / (Math.PI * 2));
    if (vurus !== this.vurus) {
      this.vurus = vurus;
      for (let i = 0; i < 12; i++) this.ucanlar.push({ x: ax + 3, y: yer - 20, vx: (this.r() - 0.5) * 120, vy: -30 - this.r() * 70, t: 0, sure: 0.35 + this.r() * 0.35, tur: 'kivilcim' });
    }
    this.kisi(c, { giysi: '#5b4630', giysi2: '#8a5a30', pantolon: '#3d3021', ten: TENLER[1], baslik: this.dogu ? 'sarik' : g.sanayi ? 'sapka' : 'yok', baslikRenk: this.dogu ? undefined : '#3a2618', sakal: '#3a2618', silah: 'cekic' }, ax - 14, yer + 1, 'vur', f, 1, 1.08);
    this.yolcuCiz(c, false);
  }

  // ── Din Adamı: cami ya da kilise, vaaz, cemaat, kandiller, güvercinler ────
  private ibadet(c: Cizer): void {
    const { yer, ox, t, g, dogu } = this;
    const x = ox - 66;
    const b = Math.min(1.12, (this.H - 16) / 128);
    c.save();
    c.translate(x, yer - 22);
    c.scale(b, b);
    golge(c, 0, 0, 66);
    const tas = dogu ? '#d8cdb4' : '#b9ad98';
    if (dogu) {
      for (const m of g.rutbe >= 4 ? [-52, 52] : [-52]) {
        cokgen(c, [m - 5, 0, m + 5, 0, m + 4, -80, m - 4, -80], tas, 1.3);
        cokgen(c, [m - 7, -62, m + 7, -62, m + 7, -66, m - 7, -66], '#a89a7e', 1);
        cokgen(c, [m - 5, -80, m, -100, m + 5, -80], '#4c6a70', 1.2);
      }
      cokgen(c, [-40, 0, 40, 0, 40, -38, -40, -38], tas, 1.5);
      c.beginPath();
      c.arc(0, -38, 29, Math.PI, 0);
      c.closePath();
      c.fillStyle = '#4c6a70';
      c.fill();
      c.lineWidth = 1.5;
      c.strokeStyle = '#231811';
      c.stroke();
      cubukCiz(c, 0, -67, 0, -75, 1.2, '#c9a24a');
      c.beginPath();
      c.arc(0, -78, 3.6, 0.7, 5.6);
      c.lineWidth = 1.7;
      c.strokeStyle = '#e6c17a';
      c.stroke();
    } else {
      cokgen(c, [-20, 0, 46, 0, 46, -34, -20, -34], tas, 1.5);
      cokgen(c, [-24, -34, 50, -34, 38, -58, -14, -58], '#6b4632', 1.5);
      cokgen(c, [-46, 0, -18, 0, -18, -64, -46, -64], tas, 1.5);
      const can = Math.sin(t * 3.2) * 0.45 * Math.max(0, Math.sin(t * 0.35));
      cokgen(c, [-40, -46, -24, -46, -24, -60, -40, -60], '#2a211a', 1);
      c.save();
      c.translate(-32, -60);
      c.rotate(can);
      cokgen(c, [-2, 0, 2, 0, 5, 9, -5, 9], '#d9a83e', 0.9);
      c.restore();
      if (/ortodoks/i.test(g.din)) {
        c.beginPath();
        c.moveTo(-46, -64);
        c.bezierCurveTo(-52, -78, -36, -82, -32, -92);
        c.bezierCurveTo(-28, -82, -12, -78, -18, -64);
        c.closePath();
        c.fillStyle = '#c69a2e';
        c.fill();
        c.stroke();
      } else cokgen(c, [-49, -64, -32, -92, -15, -64], '#6b4632', 1.4);
      cubukCiz(c, -32, -92, -32, -104, 1.6, '#c9a24a');
      cubukCiz(c, -36, -100, -28, -100, 1.6, '#c9a24a');
    }
    // Işıklı pencereler ve kapı
    const isik = 0.6 + 0.25 * Math.sin(t * 2.1);
    for (const w of dogu ? [-28, 28] : [2, 20, 36]) {
      c.beginPath();
      c.moveTo(w - 4, -10);
      c.lineTo(w - 4, -22);
      c.arc(w, -22, 4, Math.PI, 0);
      c.lineTo(w + 4, -10);
      c.closePath();
      c.fillStyle = `rgba(255,205,100,${isik})`;
      c.fill();
      c.lineWidth = 1.1;
      c.strokeStyle = '#231811';
      c.stroke();
    }
    const kp = dogu ? 0 : -32;
    c.beginPath();
    c.moveTo(kp - 8, 0);
    c.lineTo(kp - 8, -18);
    c.arc(kp, -18, 8, Math.PI, 0);
    c.lineTo(kp + 8, 0);
    c.closePath();
    c.fillStyle = '#4a2e18';
    c.fill();
    c.stroke();
    c.restore();
    // Güvercinler
    for (let i = 0; i < 4; i++) {
      const u = (t * 0.05 + i * 0.27) % 1;
      const gx = u * (this.W + 60) - 30;
      const gy = Math.max(14, yer - 118 - i * 9 + Math.sin(t * 1.2 + i * 2) * 8);
      const k = Math.sin(t * 11 + i) * 5;
      c.beginPath();
      c.moveTo(gx - 7, gy - k);
      c.quadraticCurveTo(gx - 2, gy - 2, gx, gy);
      c.quadraticCurveTo(gx + 2, gy - 2, gx + 7, gy - k);
      c.lineWidth = 2;
      c.strokeStyle = '#f4eee0';
      c.stroke();
    }
    this.yolcuCiz(c, true);
    // Kürsü, kandiller ve vaaz veren
    const kx = ox - 26;
    cokgen(c, [kx - 13, yer, kx + 13, yer, kx + 11, yer - 9, kx - 11, yer - 9], '#8a5a30', 1.3);
    for (const o of [-21, 21]) {
      cubukCiz(c, kx + o, yer, kx + o, yer - 24, 1.6, '#c9a24a');
      atesCiz(c, kx + o, yer - 24, 8, t + o);
    }
    const seviye = g.rutbe >= 4;
    const vaiz: Kisi = dogu
      ? { giysi: seviye ? '#2e6a4a' : '#4a4038', giysi2: '#f1e6cc', ten: TENLER[1], baslik: 'sarik', sakal: '#d8d0c0', uzun: true, silah: 'yok' }
      : { giysi: seviye ? '#82202a' : '#3a2f28', giysi2: '#f1e6cc', ten: TENLER[0], baslik: seviye ? 'mitra' : 'kukulete', baslikRenk: seviye ? undefined : '#3a2f28', uzun: true, silah: 'asa' };
    this.kisi(c, vaiz, kx, yer - 8, dogu ? 'dua' : Math.sin(t * 0.6) > 0 ? 'sevinc' : 'dur', t * 1.2, 1, 1.1);
    for (let i = 0; i < Math.min(2, g.calisan); i++) this.kisi(c, { giysi: '#d8cdb4', giysi2: '#82202a', ten: TENLER[2 + i], baslik: dogu ? 'takke' : 'yok', uzun: true }, kx - 40 - i * 20, yer - 3, 'dua', t + i, 1, 0.9);
    this.yolcuCiz(c, false);
  }

  // ── Asker: ordugâh, talim yapan saflar, nişangâh, nöbetçi süvari ──────────
  private ordugah(c: Cizer): void {
    const { yer, ox, W, t, g } = this;
    const [ana, iki] = KRALLIK[g.bolge] ?? KRALLIK.Fransa;
    const er = (i: number, tur = 'piyade'): Kisi => ({
      giysi: ana, giysi2: iki, pantolon: g.sanayi ? '#d8ccb0' : '#46372a', ten: TENLER[i % 4],
      baslik: g.sanayi ? (this.dogu ? 'fes' : 'kepi') : this.dogu ? 'sivri' : 'migfer', baslikRenk: g.sanayi && !this.dogu ? '#2a2622' : undefined,
      silah: g.sanayi ? 'tufek' : tur === 'okcu' ? 'yay' : tur === 'mizrakli' ? 'mizrak' : 'kilic', kalkan: g.sanayi || tur === 'okcu' ? undefined : this.dogu ? 'yuvarlak' : 'uzun', kalkanRenk: ana, zirh: tur === 'zirhli',
    });
    const cadir = Math.min(W < 420 ? 2 : 4, 1 + Math.floor(Math.sqrt(g.kisi) / 5));
    for (let i = 0; i < cadir; i++) cadirCiz(c, Math.max(34, ox - 150) + i * 66 + (i % 2) * 6, yer - 32 + (i % 2) * 5, 60, '#e4d6b2', ana);
    sancakCiz(c, ox + 22, yer - 30, 84, ana, iki, t);
    // Devriye gezen süvari
    if (g.turler.includes('suvari') || g.rutbe >= 3) {
      const u = (t * 0.05) % 2;
      const v = u < 1 ? u : 2 - u;
      const sx = 26 + v * (W - 52);
      golge(c, sx, yer - 21, 17);
      c.save();
      c.translate(sx, yer - 21);
      c.scale((u < 1 ? 1 : -1) * 0.88, 0.88);
      atCiz(c, { renk: '#7a4a2a', yele: '#2d1c12', ortu: ana }, t * 7, 0.5, { kisi: er(1), poz: 'yuru', faz: t * 5 });
      c.restore();
    }
    // Nişangâh
    const hx = Math.min(W - 16, ox + 158);
    if (W > 300) {
      cubukCiz(c, hx - 5, yer - 6, hx, yer - 34, 2, '#6d4526');
      cubukCiz(c, hx + 6, yer - 6, hx, yer - 34, 2, '#6d4526');
      ([['#f1e6cc', 12], ['#a92f33', 8], ['#f1e6cc', 4.6], ['#a92f33', 2]] as const).forEach(([r, b]) => {
        c.beginPath();
        c.ellipse(hx, yer - 30, b * 0.72, b, 0, 0, Math.PI * 2);
        c.fillStyle = r;
        c.fill();
        c.lineWidth = 0.8;
        c.strokeStyle = '#231811';
        c.stroke();
      });
      const p = (t % 2.2) / 2.2;
      const okx = hx - 74;
      this.kisi(c, er(2, 'okcu'), okx, yer - 7, 'nisan', 0);
      if (p > 0.55 && p < 0.72 && !g.sanayi) { const u = (p - 0.55) / 0.17; const px = okx + 12 + (hx - okx - 14) * u; cubukCiz(c, px, yer - 34 - Math.sin(u * 3.14) * 4, px + 12, yer - 34 - Math.sin(u * 3.14) * 4, 0.9, '#e6d7ad'); }
      if (g.sanayi && p > 0.55) { const u = (p - 0.55) / 0.45; c.fillStyle = `rgba(232,226,214,${0.6 * (1 - u)})`; c.beginPath(); c.arc(okx + 40 + u * 10, yer - 34 - u * 10, 5 + u * 9, 0, Math.PI * 2); c.fill(); }
    }
    // Kamp ateşi
    atesCiz(c, ox + 44, yer - 12, 15, t);
    dumanCiz(c, ox + 44, yer - 24, 40, t);
    // Talim: saflar aynı anda adım atar, sonra hamle yapar
    const sayi = Math.max(3, Math.min(W < 420 ? 8 : 18, Math.round(2 + Math.sqrt(g.kisi) * 0.75)));
    const satir = sayi > 6 ? 2 : 1;
    const kol = Math.ceil(sayi / satir);
    const ara = Math.min(24, (ox - 40) / Math.max(3, kol));
    const ev = (t % 8) / 8;
    const poz: Poz = ev < 0.3 ? 'siper' : ev < 0.72 ? 'savas' : 'yuru';
    const kay = ev < 0.72 ? 0 : Math.sin(((ev - 0.72) / 0.28) * Math.PI) * 16;
    for (let i = 0; i < sayi; i++) {
      const s = i % satir;
      const tur = i < g.turler.length * 2 ? g.turler[Math.floor(i / 2)] : 'piyade';
      this.kisi(c, er(i, tur === 'suvari' || tur === 'okcu' ? 'piyade' : tur), ox - 26 - Math.floor(i / satir) * ara - s * 8 + kay, yer - (satir - 1 - s) * 14, poz, poz === 'savas' ? t * 5 : t * 6);
    }
    // Talimi yöneten komutan (rütbeyle pelerin kazanır)
    this.kisi(c, { ...er(0, 'zirhli'), silah: 'kilic', kalkan: undefined, pelerin: g.rutbe >= 2 ? iki : undefined }, ox + 14, yer, poz === 'savas' ? 'sevinc' : 'dur', t * 5, -1, 1.12);
    if (g.savas) for (let i = 0; i < 2; i++) sancakCiz(c, ox - 40 - i * 60, yer - 34, 58, iki, ana, t + i);
  }
}
