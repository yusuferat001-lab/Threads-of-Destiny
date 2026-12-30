import type { BirlikArazi } from '../types';
import { rastgeleUret, type Cizer } from './cizim';

/**
 * Savaş haritaları: ülke iklimi × arazi × mevsim × tohum. Aynı savaş hep aynı haritada, her yeni savaş başka haritada oynar.
 * Zemin bir kez çizilip saklanır; yağış her karede üstüne eklenir. Kural içermez.
 */
export type Iklim = 'iliman' | 'sonbahar' | 'kar' | 'col' | 'bozkir' | 'akdeniz';
export type Hava = 'acik' | 'yagmur' | 'kar' | 'sis' | 'toz';
export type Vakit = 'gunduz' | 'safak' | 'aksam' | 'gece';
export interface Harita {
  iklim: Iklim;
  arazi: BirlikArazi;
  hava: Hava;
  vakit: Vakit;
  /** Ağaç yoğunluğu (0–1). */
  orman: number;
  /** Savaş alanının gerisinden kıvrılan nehir. */
  nehir: boolean;
  tohum: number;
}

const IKLIMLER: Record<string, [Iklim, number][]> = {
  Fransa: [['iliman', 5], ['sonbahar', 3], ['kar', 2]],
  'Kutsal Roma': [['iliman', 4], ['sonbahar', 3], ['kar', 3]],
  İngiltere: [['iliman', 6], ['sonbahar', 3], ['kar', 1]],
  Bizans: [['akdeniz', 7], ['iliman', 2], ['kar', 1]],
  Selçuklu: [['bozkir', 6], ['kar', 3], ['akdeniz', 1]],
  Eyyubiler: [['col', 8], ['akdeniz', 2]],
  Osmanlı: [['akdeniz', 5], ['bozkir', 3], ['kar', 2]],
  Rusya: [['kar', 6], ['sonbahar', 2], ['iliman', 2]],
};

export function haritaSec(bolge: string, arazi: BirlikArazi, tohum: number, gece: boolean): Harita {
  const r = rastgeleUret(tohum * 7 + 13);
  const l = IKLIMLER[bolge] ?? IKLIMLER.Fransa;
  let z = r() * l.reduce((t, x) => t + x[1], 0);
  const iklim = (l.find((x) => (z -= x[1]) <= 0) ?? l[0])[0];
  const h = r();
  const hava: Hava = iklim === 'kar' ? (h < 0.55 ? 'kar' : h < 0.7 ? 'sis' : 'acik')
    : iklim === 'col' || iklim === 'bozkir' ? (h < 0.35 ? 'toz' : 'acik')
      : h < (bolge === 'İngiltere' ? 0.4 : 0.22) ? 'yagmur' : h < (bolge === 'İngiltere' ? 0.6 : 0.36) ? 'sis' : 'acik';
  const v = r();
  const taban = arazi === 'orman' ? 0.75 : arazi === 'dag' ? 0.28 : 0.16;
  return {
    iklim, arazi, hava, tohum,
    vakit: gece ? 'gece' : v < 0.6 ? 'gunduz' : v < 0.8 ? 'safak' : 'aksam',
    orman: Math.min(1, taban * (0.75 + r() * 0.65)) * (iklim === 'col' && arazi !== 'orman' ? 0.4 : 1),
    nehir: r() < (iklim === 'col' ? 0.15 : 0.38),
  };
}

type Renk = [number, number, number];
const hex = (h: string): Renk => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const yaz = (r: Renk, a = 1) => `rgba(${r[0] | 0},${r[1] | 0},${r[2] | 0},${a})`;
const kar = (a: Renk, b: Renk, u: number): Renk => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];

interface Palet { yer: [string, string]; leke: string; ot: string; dag: string; agac: string[]; }
const PALET: Record<Iklim, Palet> = {
  iliman: { yer: ['#9aa862', '#5f7a3a'], leke: '#c3bd72', ot: '#47622b', dag: '#5f7d80', agac: ['#3f6b35', '#548040', '#33582f'] },
  sonbahar: { yer: ['#b5a05c', '#7d6a34'], leke: '#d0a24e', ot: '#6e5a26', dag: '#7a7485', agac: ['#b5622a', '#cf8a34', '#8c3f26'] },
  kar: { yer: ['#e3e9ef', '#bfcbd8'], leke: '#f7fafc', ot: '#8f8f80', dag: '#8a9ab2', agac: ['#3c5a50', '#4b6b5d', '#2f4a44'] },
  col: { yer: ['#e6c78c', '#c79a57'], leke: '#f3dcab', ot: '#9a7a40', dag: '#c08d5c', agac: ['#5c7a3a', '#6f8c44', '#4a6631'] },
  bozkir: { yer: ['#cdb872', '#9c8548'], leke: '#dfcf92', ot: '#84702f', dag: '#a18a72', agac: ['#76803f', '#87904a', '#5f6a36'] },
  akdeniz: { yer: ['#bfae6c', '#8a8445'], leke: '#d9c88a', ot: '#6c7034', dag: '#8797a5', agac: ['#4c6a40', '#64804c', '#3a5636'] },
};
const GOK: Record<Vakit, [string, string, string]> = {
  gunduz: ['#5f96c6', '#a9cbdc', '#f1e6c8'],
  safak: ['#6a83b0', '#e2b3a0', '#fbe0b0'],
  aksam: ['#4c4a7c', '#d07a5a', '#f9c078'],
  gece: ['#0a1230', '#1a2950', '#3a4a70'],
};

export function haritaCiz(c: Cizer, h: Harita, W: number, H: number, ufuk: number, alanUst: number): void {
  const r = rastgeleUret(h.tohum * 31 + 5);
  const p = PALET[h.iklim];
  const gece = h.vakit === 'gece';
  const kapali = h.hava === 'yagmur' || h.hava === 'kar' || h.hava === 'sis';
  const gri = hex(gece ? '#1b2440' : '#b9c2c8');
  const gok = GOK[h.vakit].map((x) => kar(hex(x), gri, kapali ? 0.55 : 0)) as [Renk, Renk, Renk];
  // Işık rengi: gece ve akşam tüm renkleri kendine çeker.
  const isik = gece ? hex('#152040') : h.vakit === 'aksam' ? hex('#b0603a') : h.vakit === 'safak' ? hex('#e0a080') : hex('#fff0d0');
  const guc = gece ? 0.6 : h.vakit === 'aksam' ? 0.2 : h.vakit === 'safak' ? 0.12 : 0.03;
  const t = (x: string | Renk, pus = 0): Renk => kar(kar(typeof x === 'string' ? hex(x) : x, isik, guc), gok[2], pus);

  // ── Gök ──
  const g = c.createLinearGradient(0, 0, 0, ufuk + 6);
  g.addColorStop(0, yaz(gok[0]));
  g.addColorStop(0.6, yaz(gok[1]));
  g.addColorStop(1, yaz(gok[2]));
  c.fillStyle = g;
  c.fillRect(0, 0, W, ufuk + 8);
  const gx = W * (0.2 + r() * 0.6);
  const gy = ufuk * (gece ? 0.3 : h.vakit === 'gunduz' ? 0.32 : 0.78);
  if (gece) {
    for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(243,234,208,${0.25 + r() * 0.7})`; const b = 0.5 + r() * 0.9; c.fillRect(r() * W, r() * ufuk * 0.85, b, b); }
  }
  if (!kapali || gece) {
    const capi = Math.max(W, ufuk) * (gece ? 0.22 : 0.45);
    const hale = c.createRadialGradient(gx, gy, 0, gx, gy, capi);
    hale.addColorStop(0, gece ? 'rgba(200,215,255,.35)' : 'rgba(255,240,195,.85)');
    hale.addColorStop(1, 'rgba(255,230,180,0)');
    c.fillStyle = hale;
    c.fillRect(0, 0, W, ufuk + 8);
    c.fillStyle = gece ? '#eef0e4' : '#fff6da';
    c.beginPath();
    c.arc(gx, gy, gece ? 12 : 14, 0, Math.PI * 2);
    c.fill();
    if (gece) { c.fillStyle = yaz(gok[0]); c.beginPath(); c.arc(gx + 6, gy - 3, 10.5, 0, Math.PI * 2); c.fill(); }
  }
  bulutlar(c, r, W, ufuk, gok, kapali ? 11 : h.iklim === 'col' ? 2 : 6, gece);

  // ── Dağ / tepe katmanları: uzaktakiler pusa karışır ──
  const dag = h.arazi === 'dag';
  const katman = dag ? 4 : 3;
  for (let k = 0; k < katman; k++) {
    const u = k / (katman - 1);
    const yuk = ufuk * (dag ? 0.78 - u * 0.44 : (h.iklim === 'bozkir' || h.iklim === 'col' ? 0.3 : 0.4) - u * 0.2);
    const renk = t(kar(hex(p.dag), hex(p.yer[1]), u * 0.55), 0.62 - u * 0.42);
    sirt(c, r, W, ufuk + 6 + k * 3, yuk, renk, dag ? 0.95 : h.iklim === 'col' ? 0.12 : 0.4, dag || h.iklim === 'kar' ? (h.iklim === 'col' ? 0 : dag ? 1 - u * 0.75 : 0.35) : 0, t('#ffffff', 0.25), t('#1c2436', 0.35));
  }

  // ── Yer ──
  const yer = c.createLinearGradient(0, ufuk, 0, H);
  yer.addColorStop(0, yaz(t(p.yer[0], 0.35)));
  yer.addColorStop(0.18, yaz(t(p.yer[0], 0.08)));
  yer.addColorStop(1, yaz(t(p.yer[1])));
  c.fillStyle = yer;
  c.fillRect(0, ufuk + 4, W, H - ufuk);
  const der = (y: number) => 0.35 + 0.65 * ((y - ufuk) / (H - ufuk));
  for (let i = 0; i < 70; i++) {
    const y = ufuk + 8 + Math.pow(r(), 1.3) * (H - ufuk);
    const b = (40 + r() * 110) * der(y);
    const x = r() * W;
    const l = c.createRadialGradient(0, 0, 0, 0, 0, b);
    const ton = r() < 0.55 ? t(p.leke) : t(p.ot);
    l.addColorStop(0, yaz(ton, 0.24));
    l.addColorStop(1, yaz(ton, 0));
    c.save();
    c.translate(x, y);
    c.scale(1, 0.26);
    c.fillStyle = l;
    c.fillRect(-b, -b, b * 2, b * 2);
    c.restore();
  }
  if (h.iklim === 'col') kumDalgasi(c, r, W, H, ufuk, t);
  if (h.iklim !== 'col' && h.iklim !== 'kar' && h.arazi === 'ova' && r() < 0.6) tarla(c, r, W, ufuk, alanUst, t, p);
  yol(c, r, W, H, ufuk, t, h.iklim);
  // Uzak ağaç kütlesi: ufukta sık şerit.
  const uzak = Math.round(W / 9 * (0.25 + h.orman * 1.1));
  for (let i = 0; i < uzak; i++) agac(c, r, r() * W, ufuk + 6 + r() * 7, 13 + r() * 15, h, t, p, 0.42);
  if (h.nehir) nehirCiz(c, r, W, ufuk + (alanUst - ufuk) * 0.42, (alanUst - ufuk) * 0.36, t, h.iklim);
  // Orta ağaçlar: alanın üst kenarında, uzaktan yakına.
  const orta = Math.round((W / 26) * h.orman * 1.5) + 2;
  const yer2 = Array.from({ length: orta }, () => [r() * W, ufuk + 12 + r() * Math.max(6, alanUst - ufuk - 14)] as const).sort((a, b) => a[1] - b[1]);
  for (const [x, y] of yer2) {
    if (h.nehir && Math.abs(y - (ufuk + (alanUst - ufuk) * 0.42)) < (alanUst - ufuk) * 0.3) continue;
    agac(c, r, x, y, (38 + r() * 26) * (0.7 + 0.6 * ((y - ufuk) / Math.max(1, alanUst - ufuk))), h, t, p, 0.12);
  }
  // Sık orman savaş alanının iki yanından da içeri sokulur.
  if (h.orman > 0.45) {
    const yan = Array.from({ length: Math.round(h.orman * 14) }, (_, i) => [(i % 2 ? 1 : 0) * W + (i % 2 ? -1 : 1) * (r() * r() * W * 0.09 - 6), alanUst + r() * (H - alanUst) * 0.85] as const).sort((a, b) => a[1] - b[1]);
    for (const [x, y] of yan) agac(c, r, x, y, (74 + r() * 34) * (0.8 + 0.5 * der(y)), h, t, p, 0);
  }
  // Kaya, ot, çiçek
  const kaya = dag ? 34 : h.iklim === 'akdeniz' || h.iklim === 'bozkir' ? 16 : 8;
  for (let i = 0; i < kaya; i++) { const y = alanUst + r() * (H - alanUst); kayaCiz(c, r, r() * W, y, (3 + r() * (dag ? 11 : 6)) * der(y), t, h.iklim === 'kar'); }
  const ot = h.iklim === 'col' ? 40 : h.iklim === 'kar' ? 90 : 520;
  c.lineCap = 'round';
  for (let i = 0; i < ot; i++) {
    const y = ufuk + 16 + Math.pow(r(), 0.85) * (H - ufuk - 14);
    const x = r() * W;
    const b = (3 + r() * 5) * der(y);
    c.strokeStyle = yaz(t(r() < 0.6 ? p.ot : p.leke), 0.55);
    c.lineWidth = 0.9;
    c.beginPath();
    for (const e of [-0.5, 0.05, 0.55]) { c.moveTo(x, y); c.quadraticCurveTo(x + e * b * 0.4, y - b * 0.7, x + e * b, y - b); }
    c.stroke();
    if (h.iklim === 'iliman' && i % 13 === 0) { c.fillStyle = yaz(t(['#f4e9b0', '#d8536a', '#f7f4ea', '#8a78c0'][i % 4])); c.beginPath(); c.arc(x, y - b, 1.2, 0, Math.PI * 2); c.fill(); }
  }
  // Ufuk pusu
  const pus = c.createLinearGradient(0, ufuk - 14, 0, ufuk + (alanUst - ufuk) * 0.9);
  const pk = h.hava === 'sis' ? 0.75 : h.hava === 'toz' ? 0.45 : 0.22;
  pus.addColorStop(0, yaz(gok[2], 0));
  pus.addColorStop(0.3, yaz(h.hava === 'toz' ? t('#e0bd82') : gok[2], pk));
  pus.addColorStop(1, yaz(gok[2], 0));
  c.fillStyle = pus;
  c.fillRect(0, ufuk - 14, W, alanUst - ufuk + 14);
}

/** Ön plan: alt kenarda koyu bitki/kar kümesi ve kenar kararması (askerlerin üstüne biner). */
export function onPlanCiz(c: Cizer, h: Harita, W: number, H: number): void {
  const r = rastgeleUret(h.tohum * 17 + 3);
  const p = PALET[h.iklim];
  const koyu = kar(hex(h.iklim === 'kar' ? '#a9b8c8' : h.iklim === 'col' ? '#8a6434' : p.ot), hex('#10141c'), h.vakit === 'gece' ? 0.7 : 0.38);
  c.strokeStyle = yaz(koyu, 0.9);
  c.lineCap = 'round';
  if (h.iklim !== 'col') for (let i = 0; i < W / 5; i++) {
    const x = r() * W;
    const kenar = Math.abs(x / W - 0.5) * 2;
    const b = 5 + r() * 9 + kenar * kenar * 15;
    c.lineWidth = 1.6;
    c.beginPath();
    c.moveTo(x, H + 2);
    c.quadraticCurveTo(x + (r() - 0.5) * 6, H - b * 0.6, x + (r() - 0.5) * 14, H - b);
    c.stroke();
  }
  const v = c.createRadialGradient(W / 2, H * 0.55, Math.min(W, H) * 0.45, W / 2, H * 0.55, Math.hypot(W, H) * 0.6);
  v.addColorStop(0, 'rgba(20,10,5,0)');
  v.addColorStop(1, 'rgba(20,10,5,.42)');
  c.fillStyle = v;
  c.fillRect(0, 0, W, H);
}

/** Yağmur, kar, sis ve toz: her karede. */
export function havaCiz(c: Cizer, h: Harita, W: number, H: number, t: number): void {
  const k = (n: number) => n - Math.floor(n);
  if (h.hava === 'yagmur') {
    c.strokeStyle = 'rgba(214,228,240,.42)';
    c.lineWidth = 0.9;
    c.beginPath();
    for (let i = 0; i < 110; i++) {
      const x = k(i * 0.618 - t * 0.22) * (W + 40) - 20;
      const y = k(i * 0.377 + t * (1.5 + (i % 5) * 0.12)) * H;
      c.moveTo(x, y);
      c.lineTo(x - 3.5, y + 13);
    }
    c.stroke();
  } else if (h.hava === 'kar') {
    c.fillStyle = 'rgba(255,255,255,.88)';
    for (let i = 0; i < 120; i++) {
      const x = k(i * 0.618 + Math.sin(t * 0.7 + i) * 0.012 - t * 0.015) * W;
      const y = k(i * 0.377 + t * (0.07 + (i % 6) * 0.014)) * H;
      const b = 0.8 + (i % 4) * 0.5;
      c.beginPath();
      c.arc(x, y, b, 0, Math.PI * 2);
      c.fill();
    }
  } else if (h.hava === 'sis' || h.hava === 'toz') {
    const renk = h.hava === 'sis' ? (h.vakit === 'gece' ? '120,135,165' : '226,230,228') : '222,184,122';
    for (let i = 0; i < 7; i++) {
      const b = W * (0.24 + (i % 3) * 0.07);
      const x = k(i * 0.41 + t * (h.hava === 'toz' ? 0.05 : 0.012)) * (W + b * 2) - b;
      const y = H * (0.36 + k(i * 0.618) * 0.6);
      c.save();
      c.translate(x, y);
      c.scale(1, 0.24);
      const g = c.createRadialGradient(0, 0, 0, 0, 0, b);
      g.addColorStop(0, `rgba(${renk},.3)`);
      g.addColorStop(1, `rgba(${renk},0)`);
      c.fillStyle = g;
      c.fillRect(-b, -b, b * 2, b * 2);
      c.restore();
    }
  }
}

// ── Parçalar ────────────────────────────────────────────────────────────────
type Ton = (x: string | Renk, pus?: number) => Renk;

function bulutlar(c: Cizer, r: () => number, W: number, ufuk: number, gok: [Renk, Renk, Renk], n: number, gece: boolean): void {
  for (let i = 0; i < n; i++) {
    const x = r() * W;
    const y = ufuk * (0.08 + r() * 0.55);
    const b = 24 + r() * 38;
    const a = gece ? 0.1 : 0.2;
    for (let j = 0; j < 14; j++) {
      const u = (j / 13 - 0.5) * 2;
      const cap = b * (0.28 + (1 - u * u) * 0.34) * (0.7 + r() * 0.5);
      const px = x + u * b * 1.7;
      const py = y - r() * b * 0.22 * (1 - u * u);
      const l = c.createRadialGradient(px, py - cap * 0.3, 0, px, py, cap);
      l.addColorStop(0, `rgba(255,252,244,${a * 1.7})`);
      l.addColorStop(0.55, yaz(kar([255, 250, 240], gok[1], 0.35), a));
      l.addColorStop(1, yaz(gok[1], 0));
      c.fillStyle = l;
      c.fillRect(px - cap, py - cap, cap * 2, cap * 2);
    }
  }
}

/** Kırık sırt çizgisi (orta nokta kaydırma) + ışık alan yamaç + isteğe bağlı kar örtüsü. */
function sirt(c: Cizer, r: () => number, W: number, taban: number, yuk: number, renk: Renk, sivri: number, karli: number, beyaz: Renk, golge: Renk): void {
  let n = Array.from({ length: Math.max(4, Math.round(W / 150)) + 1 }, () => 0.35 + r() * 0.65);
  const kaba = n.length - 1;
  let s = 0.32 * sivri + 0.05;
  while (n.length < W / 4) {
    const y: number[] = [];
    for (let i = 0; i < n.length - 1; i++) y.push(n[i], (n[i] + n[i + 1]) / 2 + (r() - 0.5) * s);
    y.push(n[n.length - 1]);
    n = y;
    s *= 0.52;
  }
  if (sivri < 0.6) for (let k = 0; k < 6; k++) n = n.map((v, i) => (n[Math.max(0, i - 1)] + v * 2 + n[Math.min(n.length - 1, i + 1)]) / 4);
  const X = (i: number) => (i / (n.length - 1)) * W;
  const Y = (i: number) => taban - Math.max(0.05, n[i]) * yuk;
  const g = c.createLinearGradient(0, taban - yuk, 0, taban);
  g.addColorStop(0, yaz(renk));
  g.addColorStop(1, yaz(kar(renk, beyaz, 0.22)));
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(0, taban + 8);
  for (let i = 0; i < n.length; i++) c.lineTo(X(i), Y(i));
  c.lineTo(W, taban + 8);
  c.fill();
  // Gölgeli yamaçlar: her ana zirvenin ışık almayan yüzü tek parça koyulaşır.
  if (sivri > 0.6) for (let k = 0; k < kaba; k++) {
    const adim = (n.length - 1) / kaba;
    const i0 = Math.round(k * adim);
    const i1 = Math.round((k + 1) * adim);
    if (n[i1] >= n[i0]) continue;
    c.fillStyle = yaz(golge, 0.2);
    c.beginPath();
    for (let i = i0; i <= i1; i++) c.lineTo(X(i), Y(i));
    c.lineTo(X(i1), taban);
    c.lineTo(X(i0) + (X(i1) - X(i0)) * 0.45, taban);
    c.lineTo(X(i0) + (X(i1) - X(i0)) * 0.12, Y(i0) + (taban - Y(i0)) * 0.45);
    c.fill();
  }
  if (karli > 0) {
    c.fillStyle = yaz(beyaz, 0.8 * Math.min(1, karli + 0.2));
    c.beginPath();
    c.moveTo(X(0), Y(0));
    for (let i = 0; i < n.length; i++) c.lineTo(X(i), Y(i) - 0.4);
    for (let i = n.length - 1; i >= 0; i--) c.lineTo(X(i), Y(i) + Math.max(0, n[i] - (1 - karli * 0.55)) * yuk * (0.62 + 0.38 * Math.sin(i * 0.55) * Math.sin(i * 0.21)));
    c.fill();
  }
}

function kumDalgasi(c: Cizer, r: () => number, W: number, H: number, ufuk: number, t: Ton): void {
  for (let i = 0; i < 9; i++) {
    const u = (i + r() * 0.6) / 9;
    const y = ufuk + 10 + u * u * (H - ufuk) * 0.95;
    const a = 4 + u * 20;
    const f = r() * 6;
    const yol2 = (kay: number) => { for (let x = 0; x <= W; x += 10) c.lineTo(x, y + kay + Math.sin(x / (70 + u * 120) + f) * a + Math.sin(x / 41 + f * 2) * a * 0.2); };
    const g = c.createLinearGradient(0, y - a, 0, y + a * 2.4);
    g.addColorStop(0, yaz(t('#a8743a'), 0.34));
    g.addColorStop(1, yaz(t('#a8743a'), 0));
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(0, y + a * 3);
    yol2(0);
    c.lineTo(W, y + a * 3);
    c.fill();
    c.strokeStyle = yaz(t('#fff0c4'), 0.5);
    c.lineWidth = 1.1;
    c.beginPath();
    yol2(-0.6);
    c.stroke();
  }
}

function tarla(c: Cizer, r: () => number, W: number, ufuk: number, alanUst: number, t: Ton, p: Palet): void {
  for (let i = 0; i < 4; i++) {
    const x = r() * W;
    const y = ufuk + 9 + r() * (alanUst - ufuk) * 0.4;
    const g = 70 + r() * 120;
    const d = 5 + r() * 9;
    c.fillStyle = yaz(t(['#c9a94e', '#8f9f4a', '#a98548', p.leke][i], 0.2), 0.75);
    c.beginPath();
    c.moveTo(x, y); c.lineTo(x + g, y - 1); c.lineTo(x + g + d * 2.5, y + d); c.lineTo(x - d * 2, y + d);
    c.fill();
    c.strokeStyle = yaz(t(p.ot, 0.2), 0.35);
    c.lineWidth = 0.7;
    c.beginPath();
    for (let k = 1; k < 9; k++) { c.moveTo(x + (g * k) / 9, y); c.lineTo(x - d * 2 + ((g + d * 4.5) * k) / 9, y + d); }
    c.stroke();
  }
}

function yol(c: Cizer, r: () => number, W: number, H: number, ufuk: number, t: Ton, iklim: Iklim): void {
  const x0 = W * (0.25 + r() * 0.5);
  const x1 = W * (0.1 + r() * 0.8);
  const bukum = (r() - 0.5) * W * 0.5;
  c.beginPath();
  const N = 24;
  const nokta = (u: number): [number, number, number] => [x0 + (x1 - x0) * u + Math.sin(u * Math.PI) * bukum, ufuk + 8 + u * u * (H - ufuk), 2 + u * u * 34];
  for (let i = 0; i <= N; i++) { const [x, y, g] = nokta(i / N); c.lineTo(x - g, y); }
  for (let i = N; i >= 0; i--) { const [x, y, g] = nokta(i / N); c.lineTo(x + g, y); }
  c.fillStyle = yaz(t(iklim === 'kar' ? '#a9a9a6' : iklim === 'col' ? '#f0d7a2' : '#c2a672'), 0.4);
  c.fill();
}

function nehirCiz(c: Cizer, r: () => number, W: number, y: number, k: number, t: Ton, iklim: Iklim): void {
  const f = r() * 6;
  const kiyi = (x: number) => y + Math.sin(x / 120 + f) * k * 0.4 + Math.sin(x / 47 + f) * k * 0.1;
  const gen = (x: number) => k * (0.42 + 0.14 * Math.sin(x / 90 + f * 2));
  const serit = (ek: number, dolgu: string | CanvasGradient) => {
    c.beginPath();
    for (let x = -4; x <= W + 4; x += 8) c.lineTo(x, kiyi(x) - gen(x) - ek * 0.5);
    for (let x = W + 4; x >= -4; x -= 8) c.lineTo(x, kiyi(x) + gen(x) + ek);
    c.fillStyle = dolgu;
    c.fill();
  };
  serit(3.5, yaz(t(iklim === 'kar' ? '#f4f8fb' : iklim === 'col' ? '#a98448' : '#8d7a4c'), 0.9));
  const g = c.createLinearGradient(0, y - k, 0, y + k);
  g.addColorStop(0, yaz(t(iklim === 'kar' ? '#c4dbe6' : '#8fbdc9', 0.35)));
  g.addColorStop(1, yaz(t(iklim === 'kar' ? '#8fb3c6' : '#3f7a92')));
  serit(0, g);
  c.strokeStyle = 'rgba(245,250,250,.5)';
  c.lineWidth = 0.9;
  c.beginPath();
  for (let i = 0; i < W / 9; i++) { const x = r() * W; const yy = kiyi(x) + (r() - 0.5) * gen(x) * 1.5; const b = 4 + r() * 12; c.moveTo(x, yy); c.lineTo(x + b, yy); }
  c.stroke();
}

function kayaCiz(c: Cizer, r: () => number, x: number, y: number, b: number, t: Ton, karli: boolean): void {
  c.fillStyle = 'rgba(15,10,5,.22)';
  c.beginPath();
  c.ellipse(x + b * 0.25, y, b * 1.25, b * 0.3, 0, 0, Math.PI * 2);
  c.fill();
  const u = b * (0.7 + r() * 0.5);
  const sek = (n: number[], renk: Renk) => { c.fillStyle = yaz(renk); c.beginPath(); for (let i = 0; i < n.length; i += 2) c.lineTo(x + n[i] * b, y - n[i + 1] * u); c.fill(); };
  sek([-1, 0, -0.75, 0.6, -0.1, 1, 0.55, 0.75, 1, 0], t('#8b8376'));
  sek([0.05, 0, 0.1, 0.62, 0.55, 0.75, 1, 0], t('#615a52'));
  sek([-0.75, 0.6, -0.1, 1, 0.55, 0.75, 0.1, 0.62], t(karli ? '#ffffff' : '#b3aa9a'));
}

/** Ağaç: iklime göre çam, geniş yapraklı, huş, selvi, zeytin ya da hurma; ışık alan yanı açık boyanır. */
function agac(c: Cizer, r: () => number, x: number, y: number, b: number, h: Harita, t: Ton, p: Palet, pus: number): void {
  const z = r();
  const cam = h.iklim === 'kar' ? z < 0.72 : h.arazi === 'dag' ? z < 0.8 && h.iklim !== 'col' : (h.iklim === 'iliman' || h.iklim === 'sonbahar') && z < 0.28;
  const renk = cam && h.iklim === 'sonbahar' ? '#48603c' : p.agac[Math.floor(r() * p.agac.length)];
  const koyu = t(kar(hex(renk), hex('#101a18'), 0.35), pus);
  const orta = t(renk, pus);
  const acik = t(kar(hex(renk), hex('#fff0b0'), 0.3), pus);
  const govde = yaz(t('#4d3522', pus));
  if (b > 24) { c.fillStyle = 'rgba(15,10,5,.2)'; c.beginPath(); c.ellipse(x + b * 0.12, y, b * 0.34, b * 0.07, 0, 0, Math.PI * 2); c.fill(); }
  const top = (dx: number, dy: number, cap: number, rr: Renk) => { c.fillStyle = yaz(rr); c.beginPath(); c.arc(x + dx * b, y - dy * b, cap * b, 0, Math.PI * 2); c.fill(); };
  if (cam) {
    c.fillStyle = govde;
    c.fillRect(x - b * 0.03, y - b * 0.2, b * 0.06, b * 0.2);
    for (let i = 0; i < 5; i++) {
      const alt = y - b * (0.12 + i * 0.19);
      const g = b * (0.3 - i * 0.052);
      const ust = alt - b * 0.32;
      const dis = (sol: boolean, rr: string) => {
        c.fillStyle = rr;
        c.beginPath();
        c.moveTo(x, ust);
        const s = sol ? -1 : 1;
        c.lineTo(x + s * g, alt);
        c.lineTo(x + s * g * 0.62, alt - b * 0.035);
        c.lineTo(x + s * g * 0.36, alt + b * 0.015);
        c.lineTo(x, alt - b * 0.02);
        c.fill();
      };
      dis(true, yaz(h.iklim === 'kar' ? t('#dfe9ef', pus) : orta));
      dis(false, yaz(koyu));
    }
    return;
  }
  if (h.iklim === 'col') {
    // Hurma
    c.strokeStyle = yaz(t('#7a5730', pus));
    c.lineWidth = b * 0.06;
    c.lineCap = 'round';
    const e = (z - 0.5) * b * 0.4;
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + e * 0.2, y - b * 0.5, x + e, y - b * 0.85); c.stroke();
    for (let i = 0; i < 9; i++) {
      const a = Math.PI * (0.96 + (i / 8) * 1.08);
      c.strokeStyle = yaz(i % 2 ? orta : i < 4 ? acik : koyu);
      c.lineWidth = b * 0.05;
      c.beginPath();
      c.moveTo(x + e, y - b * 0.85);
      c.quadraticCurveTo(x + e + Math.cos(a) * b * 0.28, y - b * 0.95 + Math.sin(a) * b * 0.2, x + e + Math.cos(a) * b * 0.45, y - b * 0.7 + Math.sin(a) * b * 0.12);
      c.stroke();
    }
    return;
  }
  if (h.iklim === 'akdeniz' && z < 0.45) {
    // Selvi
    const sel = (kay: number, rr: Renk, g: number) => { c.fillStyle = yaz(rr); c.beginPath(); c.moveTo(x + kay, y - b * 1.12); c.quadraticCurveTo(x + b * g + kay, y - b * 0.4, x + kay, y - b * 0.06); c.quadraticCurveTo(x - b * g + kay, y - b * 0.4, x + kay, y - b * 1.12); c.fill(); };
    sel(0, koyu, 0.2);
    sel(-b * 0.025, orta, 0.13);
    return;
  }
  if (h.iklim === 'kar') {
    // Çıplak huş
    c.strokeStyle = yaz(t('#d9d4c8', pus));
    c.lineCap = 'round';
    c.lineWidth = b * 0.05;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - b * 0.95); c.stroke();
    c.strokeStyle = yaz(t('#6a5c50', pus));
    c.lineWidth = b * 0.02;
    c.beginPath();
    for (let i = 0; i < 9; i++) { const yy = y - b * (0.35 + i * 0.065); const s = i % 2 ? 1 : -1; c.moveTo(x, yy); c.lineTo(x + s * b * (0.26 - i * 0.018), yy - b * 0.2); }
    c.stroke();
    return;
  }
  const bodur = h.iklim === 'bozkir' || h.iklim === 'akdeniz' ? 0.72 : 1;
  c.fillStyle = govde;
  c.beginPath(); c.moveTo(x - b * 0.05, y); c.lineTo(x - b * 0.025, y - b * 0.5 * bodur); c.lineTo(x + b * 0.025, y - b * 0.5 * bodur); c.lineTo(x + b * 0.055, y); c.fill();
  const kume: [number, number, number][] = [[-0.2, 0.46, 0.17], [0.21, 0.45, 0.17], [0, 0.42, 0.18], [-0.13, 0.64, 0.18], [0.14, 0.62, 0.18], [0, 0.78, 0.17]];
  for (const [dx, dy, cap] of kume) top(dx, dy * bodur, cap * 1.08, koyu);
  for (const [dx, dy, cap] of kume) top(dx - 0.025, dy * bodur + 0.03, cap * 0.86, orta);
  for (const [dx, dy, cap] of kume.slice(3)) for (let i = 0; i < 3; i++) top(dx - 0.07 + r() * 0.08, dy * bodur + 0.05 + r() * 0.06, cap * 0.32, acik);
}
