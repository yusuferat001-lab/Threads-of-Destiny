/**
 * Büyük Girişim (v84) beklenen getiri ölçümü — bilgi amaçlı, hedef yüzde dayatmaz.
 * Çalıştır: cd server && npx tsx scripts/simulateGirisim.ts [N=20000] [meslek=Tüccar] [profil=dengeli|guvenli|riskli] [cag=Orta Çağ|Sanayi Devrimi]
 * v86: tüm değerler aralıktan çekilir; her simülasyon yeni bir karakterle (yeni tohum) çalışır, ortak adayı ve modüller de çekilir.
 *
 * Her yapılandırma (seviye × ortak tipi × modül × ulak stratejisi) için gerçek `game/girisim.ts` mantığı N kez oynatılır:
 *  - gerçekleşen başarı %, yatırılan toplam (sermaye payı + modül + ulak harcaması), ortalama net (kazanç − yatırım),
 *  - yatırım başına beklenen getiri ve YILLIK karşılığı (tefeci faizi %5–9 ile kıyas), p10/p90 net.
 * Dönem puanı her yıl dünya pazar büyümesi dağılımından çekilir (bolluk/durgunluk/kıtlık/savaş/veba karışımı).
 */
import { createCharacter, mesleğiSec } from "../src/game/stateManager";
import { girisimBaslat, girisimDonemPuani, girisimUlakCevapla, girisimYillikUygula, girisimDurumu } from "../src/game/girisim";
import { GIRISIM_ORTAK_PROFILLERI, girisimModulleri, girisimTuruBul, type GirisimMeslek, type GirisimProfil } from "../src/data/girisim";
import { aralikCek } from "../src/game/girisim";
import type { GirisimOrtakAdayi } from "../src/types";

const N = Number(process.argv[2] ?? 20000);
const MESLEK = (process.argv[3] ?? "Tüccar") as GirisimMeslek;
const PROFIL = (process.argv[4] ?? "dengeli") as GirisimProfil;
const CAG = process.argv[5] ?? "Orta Çağ";
const BOLGE = CAG === "Orta Çağ" ? "Fransa" : "İngiltere";
const BRUT = 200; // brüt yıllık gelir varsayımı (sermaye ölçeği; sonuçlar yatırıma oranlıdır)

/** Dünya pazar büyümesi (yıllık) dağılımı: bolluk/durgunluk/kıtlık/savaş/veba. */
const DONEM_DAGILIMI: [number, number][] = [
  [0.045, 0.3],
  [0.015, 0.3],
  [-0.025, 0.25],
  [-0.02, 0.1],
  [-0.045, 0.05],
];
function pazarCek(rnd: () => number): number {
  let r = rnd();
  for (const [v, p] of DONEM_DAGILIMI) {
    r -= p;
    if (r < 0) return v;
  }
  return DONEM_DAGILIMI[0][0];
}

type Strateji = "pahali" | "dengeli" | "ucuz";
const STRATEJILER: Strateji[] = ["pahali", "dengeli", "ucuz"];
const sikNo = (s: Strateji) => (s === "pahali" ? 0 : s === "dengeli" ? 1 : 2);

function ortakAdayi(profilId: string | null, i: number): GirisimOrtakAdayi | null {
  if (!profilId) return null;
  const p = GIRISIM_ORTAK_PROFILLERI.find((x) => x.id === profilId)!;
  const r = Math.random;
  return { id: `sim${i}`, ad: "Sim", profil: p.id, unvan_no: 0, oyuncu_payi: aralikCek(p.oyuncuPayi, r), prim: aralikCek(p.prim, r), ihanet: Math.max(2, aralikCek(p.ihanet, r)), basari: aralikCek(p.basari, r), ahlak: aralikCek(p.ahlak, r) };
}

interface Sonuc {
  basari: number;
  yatirim: number;
  net: number;
  yil: number;
}

function bir(seviye: 1 | 2, ortakProfil: string | null, moduller: string[], strateji: Strateji): Sonuc {
  const s = createCharacter(CAG, BOLGE, "kasaba");
  mesleğiSec(s, MESLEK);
  s.para = 1e6;
  const ortak = ortakAdayi(ortakProfil, 0);
  const g = girisimDurumu(s);
  // Havuz 6 aday olmalı (gorunenOrtaklar doğrulaması): aynı profilden 6 kopya, ilk 3'ü görünür.
  g.ortak_havuzu = ortak ? Array.from({ length: 6 }, (_, k) => ({ ...ortak, id: `sim${k}` })) : [];
  g.ortak_yili = s.yil;
  g.gorunen = ortak ? ["sim0", "sim1", "sim2"] : [];
  g.gorunen_yili = s.yil;
  const para0 = s.para;
  const tur = girisimTuruBul(MESLEK, seviye, s.cag, s.bolge, 0)!;
  tur.profil = PROFIL; // risk profili ölçüm için zorlanır
  girisimBaslat(s, { seviye, proje: 0, ortakId: ortak ? "sim0" : null, moduller }, BRUT, 1, Math.random);
  const baslangicYil = s.yil;
  const aktifRef = g.aktif;
  while (g.aktif) {
    s.yil += 1;
    const puan = girisimDonemPuani(s, pazarCek(Math.random));
    girisimYillikUygula(s, puan, Math.random);
    while (g.aktif?.bekleyen_ulak) girisimUlakCevapla(s, sikNo(strateji), Math.random);
  }
  const son = g.gecmis[g.gecmis.length - 1];
  // net = nakit farkı + kâr (gelir_birikimi, vergi öncesi); yatırım = sermaye payı + modül + ulak harcamaları
  const net = s.para - para0 + (s.gelir_birikimi ?? 0);
  const yatirim = son.sermaye + (aktifRef?.harcanan ?? 0);
  return { basari: son.basarili ? 1 : 0, yatirim, net, yil: s.yil - baslangicYil };
}

function yuzdelik(dizi: number[], p: number): number {
  const s = [...dizi].sort((a, b) => a - b);
  return s[Math.min(s.length - 1, Math.floor(p * s.length))];
}

function olc(seviye: 1 | 2, ortakProfil: string | null, moduller: string[], strateji: Strateji) {
  const sonuclar: Sonuc[] = [];
  for (let i = 0; i < N; i++) sonuclar.push(bir(seviye, ortakProfil, moduller, strateji));
  const basari = sonuclar.reduce((t, x) => t + x.basari, 0) / N;
  const ort = (f: (x: Sonuc) => number) => sonuclar.reduce((t, x) => t + f(x), 0) / N;
  const yatirimOrt = ort((x) => x.yatirim);
  const netOrt = ort((x) => x.net);
  const yilOrt = ort((x) => x.yil);
  const netler = sonuclar.map((x) => x.net);
  return {
    basari: Math.round(basari * 100),
    yatirim: Math.round(yatirimOrt),
    net: Math.round(netOrt * 10) / 10,
    getiriYuzde: Math.round((netOrt / yatirimOrt) * 100),
    yillikYuzde: Math.round((netOrt / yatirimOrt / yilOrt) * 1000) / 10,
    p10: Math.round(yuzdelik(netler, 0.1)),
    p90: Math.round(yuzdelik(netler, 0.9)),
  };
}

console.log(`Büyük Girişim ölçümü — meslek: ${MESLEK}, profil: ${PROFIL}, N=${N}, brüt gelir varsayımı ${BRUT}`);
console.log("seviye | ortak    | modül           | strateji | başarı% | yatırım | ort net | getiri% | yıllık% | p10 | p90");
const ortakSecenekleri: (string | null)[] = [null, ...GIRISIM_ORTAK_PROFILLERI.map((p) => p.id)];
const sunulan = girisimModulleri(MESLEK, CAG).map((m) => m.id);
const modulKumeleri: string[][] = [[], ["koruma"], ["kalite"], ["rusvet"], [sunulan[3]], sunulan];
for (const seviye of [1, 2] as const) {
  for (const ortak of ortakSecenekleri) {
    for (const modul of modulKumeleri) {
      for (const strateji of STRATEJILER) {
        const r = olc(seviye, ortak, modul, strateji);
        console.log(
          `${seviye}      | ${(ortak ?? "peşin").padEnd(8)} | ${(modul.join("+") || "-").padEnd(15)} | ${strateji.padEnd(8)} | ${String(r.basari).padStart(7)} | ${String(r.yatirim).padStart(7)} | ${String(r.net).padStart(7)} | ${String(r.getiriYuzde).padStart(7)} | ${String(r.yillikYuzde).padStart(7)} | ${String(r.p10).padStart(4)} | ${String(r.p90).padStart(4)}`
        );
      }
    }
  }
}
