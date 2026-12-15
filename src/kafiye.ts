// Kafiye ve redif analizi.
// Türkçe yazıldığı gibi okunduğu için kafiye, kelime sonlarındaki ortak harflerle ölçülür.
// Redif: ortak sondaki aynı görevli ek(ler) ya da aynı kelime. Kafiye: rediften önceki ortak ses(ler).
//   yarım kafiye = 1 ses, tam kafiye = 2 ses, zengin kafiye = 3+ ses.

import { kelimeler, type Bolum } from "./metin.js";
import { heceSayisi } from "./hece.js";
import { kelimeListesiOku } from "./veri.js";
import { alanKelimeleri } from "./imge.js";

const I = ["ı", "i", "u", "ü"];
const A = ["a", "e"];
const D = ["d", "t"];
const C = ["c", "ç"];

// Büyük harfler ses uyumu yer tutucusudur: I (ı/i/u/ü), A (a/e), D (d/t), C (c/ç), G (k/ğ)
const EK_KALIPLARI = [
  "lArInIz", "lArInI", "lArIn", "lArI", "lAr",
  "lArIm", "lArImIz", "lArImA", "lArInA", "lArA", "lArDA", "lArDAn",
  "DInIz", "DIlAr", "DIm", "DIn", "DIk", "DI",
  "mIşIm", "mIşsIn", "mIş",
  "Iyorum", "Iyorsun", "Iyoruz", "Iyor", "yorum", "yorsun", "yor",
  "AcAğIm", "AcAksIn", "AcAk", "yAcAk", "yAcAğIm",
  "sInIz", "sIn", "Im", "In", "Iz", "ImIz", "InIz", "nIn", "In",
  "DAn", "DA", "yA", "yI", "yIm", "ylA", "lA", "sIz", "lIk", "lI", "CA", "ken", "yken",
  "mAz", "mAk", "mAm", "mAdIn", "mA", "sAm", "sAn", "sA", "mIsIn", "mI",
];

function genislet(kalip: string): string[] {
  let sonuc = [""];
  for (const h of kalip) {
    const secenek =
      h === "I" ? I : h === "A" ? A : h === "D" ? D : h === "C" ? C : h === "G" ? ["k", "ğ"] : [h];
    sonuc = sonuc.flatMap((s) => secenek.map((x) => s + x));
  }
  return sonuc;
}

const EKLER = [...new Set(EK_KALIPLARI.flatMap(genislet))].sort((a, b) => b.length - a.length);

export function ortakSon(a: string, b: string): string {
  const x = [...a];
  const y = [...b];
  let i = 0;
  while (i < x.length && i < y.length && x[x.length - 1 - i] === y[y.length - 1 - i]) i++;
  return i === 0 ? "" : x.slice(x.length - i).join("");
}

export type KafiyeTuru = "yok" | "sadece redif" | "asonans" | "yarım" | "tam" | "zengin";

export interface KafiyeSonucu {
  tur: KafiyeTuru;
  kafiye: string;
  redif: string;
}

function sonUnlu(s: string): string {
  const h = [...s].reverse().find((x) => "aeıioöuüâîû".includes(x));
  return h ?? "";
}

/** İki satır sonu kelimesini karşılaştırır. */
export function kelimeKafiye(a: string, b: string): KafiyeSonucu {
  if (a === b) return { tur: "sadece redif", kafiye: "", redif: a };
  let ortak = ortakSon(a, b);
  if (!ortak) return { tur: "yok", kafiye: "", redif: "" };
  let redif = "";
  // Ekleri sondan soy; ama kelimelerin kendisini tamamen yutma.
  let degisti = true;
  while (degisti && ortak.length > 0) {
    degisti = false;
    for (const ek of EKLER) {
      if (ortak.endsWith(ek) && ek.length <= ortak.length) {
        const kalanA = a.length - redif.length - ek.length;
        const kalanB = b.length - redif.length - ek.length;
        if (kalanA < 2 || kalanB < 2) continue;
        redif = ek + redif;
        ortak = ortak.slice(0, ortak.length - ek.length);
        degisti = true;
        break;
      }
    }
  }
  const n = [...ortak].length;
  if (n === 0 && redif) {
    // Rediften önceki son ünlüler aynıysa (sevdim ~ verdim) kulağa kafiyeli gelir: asonans
    const onceA = sonUnlu(a.slice(0, a.length - redif.length));
    const onceB = sonUnlu(b.slice(0, b.length - redif.length));
    if (onceA && onceA === onceB) return { tur: "asonans", kafiye: onceA, redif };
  }
  const tur: KafiyeTuru = n === 0 ? (redif ? "sadece redif" : "yok") : n === 1 ? "yarım" : n === 2 ? "tam" : "zengin";
  return { tur, kafiye: ortak, redif };
}

/** Satır sonlarını karşılaştırır. Son kelimeler aynıysa (redif kelime) bir önceki kelimeye bakar. */
export function satirKafiye(s1: string, s2: string): KafiyeSonucu {
  const k1 = kelimeler(s1);
  const k2 = kelimeler(s2);
  if (!k1.length || !k2.length) return { tur: "yok", kafiye: "", redif: "" };
  let i = 1;
  const redifKelimeler: string[] = [];
  while (i <= Math.min(k1.length, k2.length) && k1[k1.length - i] === k2[k2.length - i]) {
    redifKelimeler.unshift(k1[k1.length - i]);
    i++;
  }
  if (i > Math.min(k1.length, k2.length)) {
    return { tur: "sadece redif", kafiye: "", redif: redifKelimeler.join(" ") };
  }
  const sonuc = kelimeKafiye(k1[k1.length - i], k2[k2.length - i]);
  return {
    ...sonuc,
    redif: [sonuc.redif, ...redifKelimeler].filter(Boolean).join(" "),
  };
}

function kafiyeli(s: KafiyeSonucu): boolean {
  // Yarım kafiye de Türk şiirinde kafiye sayılır (ana ~ sıla ~ daha)
  return s.tur !== "yok";
}

export interface BolumKafiyeRaporu {
  etiket: string;
  duzen: string;
  eslesmeler: { satirlar: [number, number]; tur: KafiyeTuru; kafiye: string; redif: string }[];
  kafiyesizSatirlar: number[];
  not?: string;
}

export function bolumKafiye(bolum: Bolum): BolumKafiyeRaporu {
  const harfler = "abcdefghijklmnopqrstuvwxyz";
  const atanan: string[] = [];
  const eslesmeler: BolumKafiyeRaporu["eslesmeler"] = [];
  let sonraki = 0;
  bolum.satirlar.forEach((satir, i) => {
    for (let j = 0; j < i; j++) {
      const s = satirKafiye(bolum.satirlar[j], satir);
      if (kafiyeli(s)) {
        atanan[i] = atanan[j];
        eslesmeler.push({ satirlar: [j + 1, i + 1], ...s });
        return;
      }
    }
    atanan[i] = harfler[sonraki++] ?? "x";
  });
  const sayac = new Map<string, number>();
  atanan.forEach((h) => sayac.set(h, (sayac.get(h) ?? 0) + 1));
  const kafiyesiz = atanan.map((h, i) => (sayac.get(h) === 1 ? i + 1 : 0)).filter(Boolean);
  const rapor: BolumKafiyeRaporu = { etiket: bolum.etiket, duzen: atanan.join(""), eslesmeler, kafiyesizSatirlar: kafiyesiz };
  if (bolum.satirlar.length >= 4 && kafiyesiz.length > bolum.satirlar.length / 2) {
    rapor.not = "Satırların çoğu kafiyesiz. Pop ve türküde genelde aaba, abab ya da aaaa düzeni kullanılır.";
  }
  return rapor;
}

function sonEk(k: string): string {
  return EKLER.find((ek) => k.endsWith(ek) && k.length - ek.length >= 2) ?? "";
}

export interface KafiyeAday {
  kelime: string;
  tur: KafiyeTuru;
  kafiye: string;
  redif: string;
  hece: number;
  /** Kelime, istenen imge alanından (ev, kuş, yol...) geliyorsa true */
  alanda?: boolean;
}

const MIN_SES: Record<"yarım" | "tam" | "zengin", number> = { yarım: 1, tam: 2, zengin: 3 };

/** Kelime listesinden kafiyeli kelimeler önerir; günlük kullanımı yüksek olanlar önce. */
export function kafiyeBul(
  hedef: string,
  secenek: { tur?: "yarım" | "tam" | "zengin"; hece?: number; limit?: number; alan?: string | string[] } = {},
): KafiyeAday[] {
  const kelime = kelimeler(hedef).at(-1);
  if (!kelime) return [];
  const minSes = MIN_SES[secenek.tur ?? "tam"];
  const limit = secenek.limit ?? 30;
  const alanKok = secenek.alan ? alanKelimeleri(secenek.alan) : [];
  const alandaMi = (k: string) =>
    alanKok.some((a) => k.startsWith(a) && k.length <= a.length + (a.length >= 4 ? 5 : 3));
  const adaylar: (KafiyeAday & { puan: number })[] = [];
  for (const { kelime: k, frekans } of kelimeListesiOku()) {
    if (k === kelime || k.endsWith(kelime) || kelime.endsWith(k)) continue;
    const ortak = ortakSon(k, kelime);
    if ([...ortak].length < minSes) continue;
    if (secenek.hece && heceSayisi(k) !== secenek.hece) continue;
    const s = kelimeKafiye(kelime, k);
    const kafiyeSes = [...s.kafiye].length;
    if (k.length < 3 || (k.length === 3 && frekans < 5000)) continue; // altyazı gürültüsü
    if (kafiyeSes === 0 && s.tur !== "asonans") continue;
    // Kök kafiyesi (redif dışında) olanlar, uzun ortak son ve sık kullanılanlar önde.
    // Adayın kafiyesi yalnızca kendi ekinden geliyorsa (yar ~ insanlar) zayıf kafiye sayılır.
    const ortakUz = [...ortak].length;
    const adayEk = sonEk(k);
    const hedefEk = sonEk(kelime);
    const zayif =
      (adayEk.length >= ortakUz && adayEk !== hedefEk) || // kafiye yalnızca adayın ekinden
      (hedefEk.length >= ortakUz && !s.redif && s.tur !== "asonans"); // kafiye yalnızca hedefin ekinden
    const kafiyePuan = s.tur === "asonans" ? 5 : kafiyeSes * 10;
    const alanda = alanKok.length > 0 && alandaMi(k);
    const puan = kafiyePuan + ortakUz * 3 + Math.log10(frekans + 1) - (zayif ? 15 : 0) + (alanda ? 12 : 0);
    adaylar.push({ kelime: k, tur: s.tur, kafiye: s.kafiye, redif: s.redif, hece: heceSayisi(k), ...(alanda ? { alanda } : {}), puan });
  }
  return adaylar
    .sort((a, b) => b.puan - a.puan)
    .slice(0, limit)
    .map(({ puan: _p, ...r }) => r);
}

/** Kafiye var ama zayıf mı: yalnızca ek tekrarı, yalnızca ünlü benzerliği ya da tek ünlüden ibaret yarım kafiye. */
export function zayifKafiye(s: KafiyeSonucu): boolean {
  if (s.tur === "sadece redif" || s.tur === "asonans") return true;
  return s.tur === "yarım" && /^[aeıioöuüâîû]$/.test(s.kafiye);
}

export interface DesenSonucu {
  desen: string;
  uyuyor: boolean;
  /** Kafiyeli olması gerekip olmayan satır çiftleri */
  eksik: [number, number][];
  /** Kafiyeli ama zayıf çiftler */
  zayif: { satirlar: [number, number]; tur: KafiyeTuru; kelimeler: string }[];
}

/**
 * Bölümü kafiye desenlerine (abab, aaxa...) karşı dener; en iyi uyanı döndürür.
 * Bölüm desenden uzunsa desen her dörtlüğe ayrı uygulanır.
 */
export function desenKontrol(bolum: Bolum, desenler: string[]): DesenSonucu {
  const sonuclar = desenler.map((desen) => {
    const eksik: [number, number][] = [];
    const zayif: DesenSonucu["zayif"] = [];
    const n = desen.length;
    for (let bas = 0; bas + n <= bolum.satirlar.length; bas += n) {
      const gruplar = new Map<string, number[]>();
      [...desen].forEach((h, i) => {
        if (h !== "x") gruplar.set(h, [...(gruplar.get(h) ?? []), bas + i]);
      });
      for (const idx of gruplar.values()) {
        for (const j of idx.slice(1)) {
          const i = idx[0];
          const s = satirKafiye(bolum.satirlar[i], bolum.satirlar[j]);
          const cift: [number, number] = [i + 1, j + 1];
          if (!kafiyeli(s)) eksik.push(cift);
          else if (zayifKafiye(s)) {
            const son = (x: string) => kelimeler(x).at(-1) ?? "";
            zayif.push({ satirlar: cift, tur: s.tur, kelimeler: `${son(bolum.satirlar[i])} ~ ${son(bolum.satirlar[j])}` });
          }
        }
      }
    }
    return { desen, uyuyor: eksik.length === 0, eksik, zayif };
  });
  sonuclar.sort((a, b) => a.eksik.length - b.eksik.length || a.zayif.length - b.zayif.length);
  return sonuclar[0];
}
