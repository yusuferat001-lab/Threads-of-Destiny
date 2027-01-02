/**
 * Hareketli sahnelerin ortak çizim parçaları (Canvas 2D; dış görsel ya da kütüphane yok).
 * Tüm figürler ayakları (0,0)'da, sağa bakar; yaklaşık 42 birim boyundadır.
 */
export type Cizer = CanvasRenderingContext2D;

export type Baslik = 'migfer' | 'sivri' | 'sarik' | 'kukulete' | 'kepi' | 'sako' | 'sapka' | 'fotr' | 'basortu' | 'takke' | 'fes' | 'mitra' | 'yok';
export type Silah = 'kilic' | 'mizrak' | 'yay' | 'tufek' | 'balta' | 'sopa' | 'cekic' | 'asa' | 'yok';
export type Poz = 'dur' | 'yuru' | 'kos' | 'savas' | 'siper' | 'nisan' | 'kac' | 'sevinc' | 'olu' | 'yarali' | 'dua' | 'secde' | 'vur';

export interface Kisi {
  giysi: string;
  giysi2?: string;
  pantolon?: string;
  ten: string;
  baslik: Baslik;
  baslikRenk?: string;
  silah?: Silah;
  kalkan?: 'uzun' | 'yuvarlak';
  kalkanRenk?: string;
  zirh?: boolean;
  /** Ayağa kadar uzun giysi (cübbe, elbise). */
  uzun?: boolean;
  pelerin?: string;
  sakal?: string;
  /** Sırtta/elde taşınan yük. */
  yuk?: 'cuval' | 'sandik' | 'sepet';
}

export const TENLER = ['#e0b48c', '#d3a077', '#c08a60', '#eac29c'];
const CIZGI = '#231811';
const CELIK = '#b9bec4';
const CELIK_KOYU = '#7d848c';
const AHSAP = '#6d4526';

/** Tohumlu rastgele: aynı savaş tekrar izlenince birebir aynı oynar. */
export function rastgeleUret(tohum: number): () => number {
  let a = tohum >>> 0 || 1;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function cizgi(c: Cizer, x1: number, y1: number, x2: number, y2: number, kalin: number, renk: string): void {
  c.beginPath();
  c.moveTo(x1, y1);
  c.lineTo(x2, y2);
  c.lineCap = 'round';
  c.lineWidth = kalin + 1.8;
  c.strokeStyle = CIZGI;
  c.stroke();
  c.lineWidth = kalin;
  c.strokeStyle = renk;
  c.stroke();
}

function dolgu(c: Cizer, renk: string, kalin = 1.1): void {
  c.fillStyle = renk;
  c.fill();
  if (kalin > 0) {
    c.lineWidth = kalin;
    c.strokeStyle = CIZGI;
    c.stroke();
  }
}

export function cokgen(c: Cizer, n: number[], renk: string, kalin = 1.1): void {
  c.beginPath();
  c.moveTo(n[0], n[1]);
  for (let i = 2; i < n.length; i += 2) c.lineTo(n[i], n[i + 1]);
  c.closePath();
  dolgu(c, renk, kalin);
}

export function golge(c: Cizer, x: number, y: number, r: number, opak = 0.28): void {
  c.fillStyle = `rgba(15,10,5,${opak})`;
  c.beginPath();
  c.ellipse(x, y, r, r * 0.28, 0, 0, Math.PI * 2);
  c.fill();
}

function silahCiz(c: Cizer, s: Silah): void {
  // El (0,0)'da; silah yukarı (−y) uzanır.
  switch (s) {
    case 'kilic':
      cokgen(c, [-1.2, -2, 1.2, -2, 1, -17, 0, -20, -1, -17], '#dfe3e6', 0.8);
      cizgi(c, -3.2, -2, 3.2, -2, 1.2, '#c9a24a');
      break;
    case 'mizrak':
      cizgi(c, 0, 12, 0, -28, 1.4, AHSAP);
      cokgen(c, [-2, -28, 0, -36, 2, -28], '#dfe3e6', 0.8);
      break;
    case 'yay':
      c.beginPath();
      c.arc(-6, 0, 13, -1.05, 1.05);
      c.lineWidth = 3;
      c.strokeStyle = CIZGI;
      c.stroke();
      c.lineWidth = 1.7;
      c.strokeStyle = AHSAP;
      c.stroke();
      c.beginPath();
      c.moveTo(0.4, -11.3);
      c.lineTo(-3.5, 0);
      c.lineTo(0.4, 11.3);
      c.lineWidth = 0.7;
      c.strokeStyle = '#efe6d0';
      c.stroke();
      break;
    case 'tufek':
      cizgi(c, 0, 7, 0, -20, 1.9, AHSAP);
      cizgi(c, 0, -8, 0, -23, 1.1, CELIK_KOYU);
      cokgen(c, [-0.8, -23, 0, -32, 0.8, -23], '#dfe3e6', 0.6);
      break;
    case 'balta':
      cizgi(c, 0, 4, 0, -16, 1.5, AHSAP);
      cokgen(c, [0, -17, 7, -19, 8, -10, 0, -12], CELIK, 0.9);
      break;
    case 'sopa':
      cizgi(c, 0, 3, 0, -15, 2.6, '#7a5230');
      break;
    case 'cekic':
      cizgi(c, 0, 2, 0, -11, 1.5, AHSAP);
      cokgen(c, [-5, -16, 5, -16, 5, -10, -5, -10], CELIK_KOYU, 0.9);
      break;
    case 'asa':
      cizgi(c, 0, 14, 0, -24, 1.5, '#b88a3a');
      c.beginPath();
      c.arc(0, -26, 3, 0, Math.PI * 2);
      dolgu(c, '#e6c17a', 0.8);
      break;
    default:
  }
}

function baslikCiz(c: Cizer, k: Kisi): void {
  const r = k.baslikRenk ?? CELIK;
  switch (k.baslik) {
    case 'migfer':
      c.beginPath();
      c.arc(0, -37, 6.2, Math.PI, 0);
      c.lineTo(6.2, -35);
      c.lineTo(-6.2, -35);
      c.closePath();
      dolgu(c, r);
      cizgi(c, 3.6, -36, 3.6, -32.5, 1, CELIK_KOYU);
      break;
    case 'sivri':
      c.beginPath();
      c.moveTo(-6.2, -36);
      c.quadraticCurveTo(-5, -43, 0, -48);
      c.quadraticCurveTo(5, -43, 6.2, -36);
      c.closePath();
      dolgu(c, r);
      cokgen(c, [-6, -36, -2, -36, -3, -29, -7, -30], CELIK_KOYU, 0.8);
      break;
    case 'sarik':
      c.beginPath();
      c.ellipse(0, -39.5, 7.2, 4.4, -0.08, 0, Math.PI * 2);
      dolgu(c, k.baslikRenk ?? '#f1e6cc');
      c.beginPath();
      c.arc(0, -43, 2.6, Math.PI, 0);
      dolgu(c, '#8a2a2a', 0.8);
      break;
    case 'takke':
      c.beginPath();
      c.arc(0, -37.5, 5.6, Math.PI, 0);
      c.closePath();
      dolgu(c, k.baslikRenk ?? '#f1e6cc');
      break;
    case 'fes':
      cokgen(c, [-5, -38, 5, -38, 4, -45.5, -4, -45.5], k.baslikRenk ?? '#9b2430');
      cizgi(c, 0, -45, -5, -40, 0.7, '#1d1712');
      break;
    case 'kukulete':
      c.beginPath();
      c.moveTo(5, -40);
      c.quadraticCurveTo(-1, -47, -8, -39);
      c.quadraticCurveTo(-9, -31, -5, -28);
      c.lineTo(0, -31);
      c.quadraticCurveTo(-3, -37, 5, -40);
      dolgu(c, r);
      break;
    case 'kepi':
      cokgen(c, [-5.6, -37, 5.6, -37, 4.6, -44, -5, -43], r);
      cokgen(c, [5, -37.6, 9.5, -36.4, 5, -35.8], '#1d1712', 0.6);
      break;
    case 'sako':
      cokgen(c, [-5.6, -37, 5.6, -37, 6.2, -48, -6.2, -48], r);
      cizgi(c, 0, -48, 0, -53, 1.8, '#e8dcc0');
      cokgen(c, [-1.6, -41, 0, -45, 1.6, -41, 0, -39], '#e6c17a', 0.5);
      break;
    case 'sapka':
      c.beginPath();
      c.ellipse(0, -38, 9, 2.4, 0, 0, Math.PI * 2);
      dolgu(c, r);
      c.beginPath();
      c.arc(0, -39, 5.2, Math.PI, 0);
      dolgu(c, r, 0.9);
      break;
    case 'fotr':
      c.beginPath();
      c.ellipse(0, -38, 8, 1.9, 0, 0, Math.PI * 2);
      dolgu(c, r);
      cokgen(c, [-4.8, -38.5, 4.8, -38.5, 5.2, -49, -5.2, -49], r);
      break;
    case 'mitra':
      cokgen(c, [-5.5, -37, 5.5, -37, 6, -44, 0, -52, -6, -44], k.baslikRenk ?? '#f1e6cc');
      cizgi(c, 0, -38, 0, -48, 1, '#c9a24a');
      break;
    case 'basortu':
      c.beginPath();
      c.moveTo(4, -40);
      c.quadraticCurveTo(-3, -45, -7, -37);
      c.lineTo(-7, -27);
      c.lineTo(-1, -29);
      c.quadraticCurveTo(-4, -36, 4, -40);
      dolgu(c, r);
      break;
    default:
      c.beginPath();
      c.arc(-0.6, -37.4, 5.6, Math.PI * 0.95, Math.PI * 1.98);
      c.quadraticCurveTo(-1, -38, -5.6, -33);
      c.closePath();
      dolgu(c, k.baslikRenk ?? '#3a2618', 0.8);
  }
}

/** Yerde yatan (kol, bacak hareketsiz) ve oturan yaralı figür ile ayakta tüm pozlar. */
export function kisiCiz(c: Cizer, k: Kisi, poz: Poz, faz: number, binici = false): void {
  c.save();
  c.lineJoin = 'round';
  if (poz === 'olu') {
    c.rotate(-Math.PI / 2);
    c.translate(1, 14);
  } else if (poz === 'yarali') {
    c.translate(0, 9);
  }
  const s = Math.sin(faz);
  const hareketli = poz === 'yuru' || poz === 'kos' || poz === 'kac';
  const egim = poz === 'kos' ? 0.16 : poz === 'kac' ? 0.22 : poz === 'savas' ? 0.06 + 0.1 * Math.max(0, s) : poz === 'siper' ? -0.03 : 0;
  const adim = hareketli ? s * (poz === 'yuru' ? 5.5 : 9) : poz === 'savas' ? 4 : poz === 'nisan' || poz === 'siper' ? 4 : 1.8;
  const zipla = poz === 'sevinc' ? Math.abs(s) * 5 : hareketli ? Math.abs(Math.cos(faz)) * 1.6 : 0;
  c.translate(0, -zipla);

  if (poz === 'secde') {
    // Diz çökmüş, öne eğilen beden: 'faz' eğimi verir.
    c.beginPath();
    c.ellipse(-3, -5, 10, 5.5, 0, 0, Math.PI * 2);
    dolgu(c, k.giysi);
    c.translate(-2, 11);
    c.rotate(Math.max(0, s) * 0.95);
  }

  if (k.pelerin && poz !== 'olu') {
    const sal = hareketli ? 6 + s * 2 : 2;
    cokgen(c, [-3, -31, 2, -31, -4 - sal * 0.4, -10, -9 - sal, -9], k.pelerin);
  }

  // Bacaklar
  if (!binici && poz !== 'secde') {
    const pan = k.pantolon ?? '#4a3524';
    if (k.uzun) {
      const e = hareketli ? s * 2.5 : 0;
      cokgen(c, [-6, -18, 6, -18, 8 + e, -1, -7.5 + e, -1], k.giysi);
      if (k.giysi2) cokgen(c, [0, -18, 2.6, -18, 3.4 + e, -1, 0.4 + e, -1], k.giysi2, 0);
    } else if (poz === 'yarali') {
      cizgi(c, 0, -15, 8, -11, 3.6, pan);
      cizgi(c, -1, -15, 9, -9.5, 3.6, pan);
    } else {
      cizgi(c, -1.6, -16, -1.6 - adim, -1.6, 3.6, pan);
      cizgi(c, 1.6, -16, 1.6 + adim, -1.6, 3.6, pan);
    }
  }

  c.save();
  c.translate(0, -16);
  c.rotate(egim);
  c.translate(0, 16);
  // Arka kol
  if (poz === 'dua') cizgi(c, -1, -28, 6, -26 - 5 * Math.max(0, s), 2.6, k.giysi);
  else if (poz === 'kac' || poz === 'sevinc') cizgi(c, -2, -28, poz === 'kac' ? -7 : -8, poz === 'kac' ? -20 - s * 5 : -39, 2.6, k.giysi);

  // Gövde
  cokgen(c, [-5.4, -30, 4.6, -30, 5.6, -17, 6.4, -11.5, -6.4, -11.5, -5.8, -17], k.zirh ? CELIK : k.giysi);
  if (k.zirh) {
    cokgen(c, [-4.4, -27, 3.8, -27, 4.6, -12, -4.8, -12], k.giysi, 0.7);
  } else if (k.giysi2) {
    cokgen(c, [-1.4, -30, 1.4, -30, 1.8, -12, -1.2, -12], k.giysi2, 0);
  }
  c.fillStyle = '#2a1a10';
  c.fillRect(-5.9, -18.4, 11.8, 2);

  // Baş
  c.beginPath();
  c.arc(0, -34.6, 5.3, 0, Math.PI * 2);
  dolgu(c, k.ten);
  if (k.sakal) {
    c.beginPath();
    c.arc(1, -33, 4.8, 0.05, Math.PI * 0.95);
    dolgu(c, k.sakal, 0.7);
  }
  c.fillStyle = CIZGI;
  c.fillRect(2.4, -35.8, 1.3, 1.6);
  baslikCiz(c, k);

  if (k.yuk && poz !== 'olu') {
    if (k.yuk === 'cuval') {
      c.beginPath();
      c.ellipse(-7, -27, 6, 7.5, 0.3, 0, Math.PI * 2);
      dolgu(c, '#c7a66f');
    } else if (k.yuk === 'sandik') {
      cokgen(c, [3, -25, 14, -25, 14, -16, 3, -16], '#8a5a30');
      cizgi(c, 3, -20.5, 14, -20.5, 0.8, '#c9a24a');
    } else {
      cokgen(c, [4, -20, 13, -20, 11.5, -13, 5.5, -13], '#a87a42');
    }
  }

  // Ön kol + silah
  const silah = k.silah ?? 'yok';
  let elX = 7;
  let elY = -21;
  let aci = 0.25;
  if (poz === 'savas') {
    // Kılıç/balta savurur, mızrak/süngü dürter.
    const v = Math.max(-0.3, s);
    if (silah === 'mizrak' || silah === 'tufek') {
      elX = 7 + v * 6;
      elY = -22;
      aci = 1.45;
    } else {
      elX = 6 + v * 4;
      elY = -27 + v * 6;
      aci = -0.5 + v * 1.9;
    }
  } else if (poz === 'nisan') {
    elX = 9;
    elY = -27;
    aci = silah === 'tufek' ? 1.52 : -0.18;
  } else if (poz === 'siper') {
    elX = 6;
    elY = -20;
    aci = silah === 'mizrak' || silah === 'tufek' ? 1.05 : 0.5;
  } else if (poz === 'kos') {
    elX = 7;
    elY = -23;
    aci = silah === 'mizrak' || silah === 'tufek' ? 1.25 : 0.7;
  } else if (poz === 'sevinc') {
    elX = 6;
    elY = -39;
    aci = 0.15 + s * 0.25;
  } else if (poz === 'kac') {
    elX = 7;
    elY = -22 + s * 5;
    aci = 1.9;
  } else if (poz === 'vur') {
    const v = (s + 1) / 2;
    elX = 6 + v * 5;
    elY = -36 + v * 15;
    aci = -0.7 + v * 2.2;
  } else if (poz === 'dua') {
    elX = 8;
    elY = -28 - 5 * Math.max(0, s);
  } else if (poz === 'yarali') {
    elX = 3;
    elY = -20;
  } else if (hareketli) {
    elX = 6;
    elY = -20;
    aci = 0.1 + s * 0.06;
  }
  if (silah !== 'yok' && poz !== 'olu' && poz !== 'yarali') {
    c.save();
    c.translate(elX, elY);
    c.rotate(aci);
    silahCiz(c, silah);
    c.restore();
  }
  cizgi(c, 1.5, -27.5, elX, elY, 2.7, k.zirh ? CELIK_KOYU : k.giysi);
  c.beginPath();
  c.arc(elX, elY, 1.9, 0, Math.PI * 2);
  dolgu(c, k.ten, 0.7);

  if (k.kalkan && poz !== 'olu' && poz !== 'kac' && poz !== 'yarali') {
    const kx = poz === 'siper' || poz === 'savas' ? 8 : 4;
    const ky = poz === 'siper' ? -23 : -19;
    if (k.kalkan === 'yuvarlak') {
      c.beginPath();
      c.ellipse(kx, ky, 5.8, 7, 0, 0, Math.PI * 2);
      dolgu(c, k.kalkanRenk ?? '#82202a', 1.2);
      c.beginPath();
      c.arc(kx, ky, 1.9, 0, Math.PI * 2);
      dolgu(c, '#e6c17a', 0.6);
    } else {
      c.beginPath();
      c.moveTo(kx - 5.4, ky - 7);
      c.lineTo(kx + 5.4, ky - 7);
      c.quadraticCurveTo(kx + 5.4, ky + 3, kx, ky + 10);
      c.quadraticCurveTo(kx - 5.4, ky + 3, kx - 5.4, ky - 7);
      dolgu(c, k.kalkanRenk ?? '#2b3a6b', 1.2);
      cizgi(c, kx, ky - 5, kx, ky + 6, 1, '#e6c17a');
    }
  }
  c.restore();
  c.restore();
}

export interface AtGorunum {
  renk: string;
  yele: string;
  ortu?: string;
}
/** Battaniyesine sarılmış uyuyan er; nefes alır, başının üstünde uyku harfleri yükselir. */
export function uykuCiz(c: Cizer, k: Kisi, t: number, faz: number): void {
  const nefes = Math.sin(t * 1.8 + faz) * 0.7;
  c.beginPath();
  c.ellipse(-15, -4, 5, 4.6, 0, 0, Math.PI * 2);
  dolgu(c, k.ten);
  c.beginPath();
  c.arc(-16.5, -5, 4.8, Math.PI * 0.6, Math.PI * 1.75);
  dolgu(c, '#3a2618', 0.7);
  c.beginPath();
  c.moveTo(-11, 0);
  c.quadraticCurveTo(-10, -9 - nefes, 0, -8.5 - nefes);
  c.quadraticCurveTo(13, -8, 19, -2.5);
  c.lineTo(18, 1);
  c.closePath();
  dolgu(c, faz % 2 < 1 ? '#7a5a3c' : '#5f6350');
  cizgi(c, -4, -7.6 - nefes, -3, 0, 1.4, k.giysi);
  const u = (t * 0.45 + faz) % 1;
  c.globalAlpha = 1 - u;
  c.fillStyle = '#f1e6cc';
  c.font = `bold ${7 + u * 5}px serif`;
  c.fillText('z', -14 + u * 7, -11 - u * 15);
  c.globalAlpha = 1;
}

/** At (isteğe bağlı binici). `kosu` 0 = durur; 1 = dörtnala. */
export function atCiz(c: Cizer, a: AtGorunum, faz: number, kosu: number, binici?: { kisi: Kisi; poz: Poz; faz: number }): void {
  const s = Math.sin(faz);
  const k = Math.cos(faz);
  const g = 11 * kosu;
  c.save();
  c.translate(0, -Math.abs(s) * 3 * kosu);
  c.lineJoin = 'round';
  cizgi(c, -11, -18, -12 - s * g, -2, 3.2, a.yele);
  cizgi(c, 11, -18, 12 + k * g, -2, 3.2, a.yele);
  // kuyruk
  c.beginPath();
  c.moveTo(-16, -25);
  c.quadraticCurveTo(-26, -24 + s * 3 * kosu, -23, -10);
  c.lineWidth = 4;
  c.strokeStyle = a.yele;
  c.stroke();
  c.beginPath();
  c.ellipse(0, -22, 17, 8.2, 0, 0, Math.PI * 2);
  dolgu(c, a.renk, 1.2);
  // boyun + baş
  cokgen(c, [9, -27, 19, -42, 25, -40, 17, -20], a.renk, 1.2);
  cokgen(c, [19, -44, 25, -43, 33, -35, 30, -32, 21, -36], a.renk, 1.2);
  cokgen(c, [9, -29, 17, -44, 20, -45, 14, -28], a.yele, 0.6);
  c.fillStyle = CIZGI;
  c.fillRect(25, -40, 1.6, 1.6);
  cizgi(c, -9, -17, -9 + s * g, -1.5, 3.4, a.renk);
  cizgi(c, 9, -17, 9 - k * g, -1.5, 3.4, a.renk);
  if (a.ortu) cokgen(c, [-13, -28, 9, -28, 11, -13, -15, -13], a.ortu);
  if (binici) {
    c.translate(-1, -13);
    cizgi(c, 1, -16, 4, -4, 3.6, binici.kisi.pantolon ?? '#4a3524');
    kisiCiz(c, binici.kisi, binici.poz, binici.faz, true);
  }
  c.restore();
}

export function sancakCiz(c: Cizer, x: number, y: number, boy: number, renk1: string, renk2: string, t: number): void {
  cizgi(c, x, y, x, y - boy, 1.8, AHSAP);
  const h = boy * 0.34;
  const w = boy * 0.46;
  c.beginPath();
  c.moveTo(x, y - boy);
  for (let i = 1; i <= 6; i++) c.lineTo(x + (w * i) / 6, y - boy + Math.sin(t * 5 - i * 0.9) * 2.2 * (i / 6));
  for (let i = 6; i >= 0; i--) c.lineTo(x + (w * i) / 6 - (i === 6 ? 4 : 0), y - boy + h + Math.sin(t * 5 - i * 0.9) * 2.2 * (i / 6));
  c.closePath();
  dolgu(c, renk1);
  c.fillStyle = renk2;
  c.beginPath();
  c.arc(x + w * 0.42, y - boy + h / 2 + Math.sin(t * 5 - 2.4), h * 0.22, 0, Math.PI * 2);
  c.fill();
}

export function cadirCiz(c: Cizer, x: number, y: number, g: number, renk: string, serit: string): void {
  golge(c, x, y, g * 0.62);
  cokgen(c, [x - g / 2, y, x, y - g * 0.78, x + g / 2, y], renk, 1.4);
  cokgen(c, [x - g * 0.3, y, x, y - g * 0.78, x - g * 0.12, y], serit, 0);
  cokgen(c, [x + g * 0.3, y, x, y - g * 0.78, x + g * 0.4, y], serit, 0);
  cokgen(c, [x - g * 0.09, y, x, y - g * 0.45, x + g * 0.12, y], '#2a1a10', 0.8);
}

export function agacCiz(c: Cizer, x: number, y: number, b: number, renk: string, cam = false): void {
  golge(c, x, y, b * 0.32);
  cizgi(c, x, y, x, y - b * 0.4, b * 0.07, '#4a3018');
  if (cam) {
    for (let i = 0; i < 3; i++) cokgen(c, [x - b * (0.3 - i * 0.07), y - b * (0.2 + i * 0.24), x, y - b * (0.62 + i * 0.22), x + b * (0.3 - i * 0.07), y - b * (0.2 + i * 0.24)], renk, 1);
  } else {
    c.beginPath();
    c.arc(x - b * 0.17, y - b * 0.52, b * 0.2, 0, Math.PI * 2);
    c.arc(x + b * 0.17, y - b * 0.5, b * 0.2, 0, Math.PI * 2);
    c.arc(x, y - b * 0.7, b * 0.24, 0, Math.PI * 2);
    c.fillStyle = renk;
    c.fill();
    c.fillStyle = 'rgba(255,240,180,0.14)';
    c.beginPath();
    c.arc(x + b * 0.06, y - b * 0.76, b * 0.13, 0, Math.PI * 2);
    c.fill();
  }
}

/** Titreyen alev (kamp ateşi, yanan çatı, ocak). */
export function atesCiz(c: Cizer, x: number, y: number, b: number, t: number): void {
  const kat: [string, number][] = [['#c8431c', 1], ['#ef8a2a', 0.68], ['#ffd873', 0.36]];
  kat.forEach(([renk, o], i) => {
    const s = Math.sin(t * 9 + i * 2 + x) * b * 0.09;
    c.beginPath();
    c.moveTo(x - b * 0.32 * o, y);
    c.quadraticCurveTo(x - b * 0.36 * o, y - b * 0.4 * o, x + s, y - b * (0.95 + 0.12 * Math.sin(t * 13 + x)) * o);
    c.quadraticCurveTo(x + b * 0.36 * o, y - b * 0.4 * o, x + b * 0.32 * o, y);
    c.closePath();
    c.fillStyle = renk;
    c.fill();
  });
}

export function dumanCiz(c: Cizer, x: number, y: number, b: number, t: number, renk = '70,62,56'): void {
  for (let i = 0; i < 5; i++) {
    const u = (t * 0.22 + i / 5) % 1;
    c.fillStyle = `rgba(${renk},${0.32 * (1 - u)})`;
    c.beginPath();
    c.arc(x + Math.sin(u * 5 + i) * b * 0.12 + u * b * 0.4, y - u * b, b * (0.08 + u * 0.17), 0, Math.PI * 2);
    c.fill();
  }
}

export function evCiz(c: Cizer, x: number, y: number, g: number, duvar = '#d9c39a', cati = '#8a3f28'): void {
  const h = g * 0.52;
  golge(c, x, y, g * 0.6);
  cokgen(c, [x - g / 2, y, x + g / 2, y, x + g / 2, y - h, x - g / 2, y - h], duvar, 1.3);
  cokgen(c, [x - g * 0.6, y - h, x - g * 0.32, y - h - g * 0.42, x + g * 0.32, y - h - g * 0.42, x + g * 0.6, y - h], cati, 1.3);
  cokgen(c, [x - g * 0.1, y, x - g * 0.1, y - h * 0.62, x + g * 0.12, y - h * 0.62, x + g * 0.12, y], '#4a2e18', 1);
  cokgen(c, [x + g * 0.22, y - h * 0.35, x + g * 0.38, y - h * 0.35, x + g * 0.38, y - h * 0.7, x + g * 0.22, y - h * 0.7], '#3a2c22', 1);
  cizgi(c, x - g * 0.3, y, x - g * 0.3, y - h, 1.6, AHSAP);
}

export function arabaCiz(c: Cizer, x: number, y: number, don: number, yuk: string, brandali = true): void {
  golge(c, x, y, 26);
  cokgen(c, [x - 24, y - 9, x + 22, y - 9, x + 25, y - 20, x - 26, y - 20], '#7d5230', 1.3);
  if (brandali) {
    c.beginPath();
    c.moveTo(x - 24, y - 20);
    c.quadraticCurveTo(x - 24, y - 43, x, y - 43);
    c.quadraticCurveTo(x + 23, y - 43, x + 23, y - 20);
    c.closePath();
    dolgu(c, yuk, 1.3);
    for (const o of [-10, 4]) cizgi(c, x + o, y - 42, x + o, y - 21, 0.7, 'rgba(90,60,30,.6)');
  } else {
    for (let i = 0; i < 4; i++) {
      c.beginPath();
      c.ellipse(x - 16 + i * 11, y - 23 - (i % 2) * 3, 7, 6, 0, 0, Math.PI * 2);
      dolgu(c, yuk);
    }
  }
  for (const o of [-14, 14]) {
    c.beginPath();
    c.arc(x + o, y - 8, 8, 0, Math.PI * 2);
    c.lineWidth = 3.4;
    c.strokeStyle = CIZGI;
    c.stroke();
    c.lineWidth = 2;
    c.strokeStyle = '#8f6236';
    c.stroke();
    for (let i = 0; i < 3; i++) {
      const a = don + (i * Math.PI) / 3;
      cizgi(c, x + o - Math.cos(a) * 7, y - 8 - Math.sin(a) * 7, x + o + Math.cos(a) * 7, y - 8 + Math.sin(a) * 7, 0.8, '#8f6236');
    }
  }
}

/** Ahşap gözetleme kulesi / taş burç. */
export function kuleCiz(c: Cizer, x: number, y: number, b: number, tas = false): void {
  const g = b * 0.34;
  golge(c, x, y, g);
  if (tas) {
    cokgen(c, [x - g / 2, y, x + g / 2, y, x + g * 0.44, y - b, x - g * 0.44, y - b], '#9a9186', 1.4);
    for (let i = 0; i < 4; i++) cokgen(c, [x - g * 0.55 + i * g * 0.31, y - b, x - g * 0.55 + i * g * 0.31 + g * 0.18, y - b, x - g * 0.55 + i * g * 0.31 + g * 0.18, y - b - g * 0.2, x - g * 0.55 + i * g * 0.31, y - b - g * 0.2], '#9a9186', 1);
    cokgen(c, [x - 2, y - b * 0.55, x + 2, y - b * 0.55, x + 2, y - b * 0.7, x - 2, y - b * 0.7], '#2a211a', 0);
  } else {
    cizgi(c, x - g / 2, y, x - g * 0.32, y - b * 0.7, 2.6, AHSAP);
    cizgi(c, x + g / 2, y, x + g * 0.32, y - b * 0.7, 2.6, AHSAP);
    cizgi(c, x - g * 0.45, y - b * 0.12, x + g * 0.36, y - b * 0.55, 1.6, AHSAP);
    cizgi(c, x + g * 0.45, y - b * 0.12, x - g * 0.36, y - b * 0.55, 1.6, AHSAP);
    cokgen(c, [x - g * 0.52, y - b * 0.68, x + g * 0.52, y - b * 0.68, x + g * 0.52, y - b * 0.84, x - g * 0.52, y - b * 0.84], '#80542f', 1.3);
    cokgen(c, [x - g * 0.66, y - b * 0.94, x, y - b * 1.12, x + g * 0.66, y - b * 0.94], '#5f3a20', 1.3);
  }
}

export function kaziklarCiz(c: Cizer, x: number, y0: number, y1: number, yon: number): void {
  for (let y = y0; y < y1; y += 17) {
    cizgi(c, x - yon * 6, y, x + yon * 11, y - 19, 2.8, '#80542f');
    cizgi(c, x + yon * 5, y + 1, x - yon * 1, y - 15, 2, '#6d4526');
  }
}

/** Yere bağlı ince yazı balonu yerine küçük, yükselen simge (para, nota…). */
export function yuzenSimge(c: Cizer, x: number, y: number, u: number, simge: string, boy = 13): void {
  c.globalAlpha = Math.max(0, 1 - u);
  c.font = `${boy}px serif`;
  c.textAlign = 'center';
  c.fillText(simge, x, y - u * 24);
  c.globalAlpha = 1;
}
export { cizgi as cubukCiz };
