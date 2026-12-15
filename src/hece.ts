// Türkçe hece bölme ve satır ölçüsü.
// Kural: her hecede bir ünlü vardır. İki ünlü arasındaki ünsüz öbeğinin yalnızca SON ünsüzü
// sonraki heceye geçer (ka-pı, Türk-çe, kork-mak). Kelime başı/sonu ünsüzleri ilk/son heceye kalır.

import { kelimeler, unluMu, type Bolum } from "./metin.js";

export function heceleri(kelime: string): string[] {
  const harfler = [...kelime];
  const unluIdx: number[] = [];
  harfler.forEach((h, i) => {
    if (unluMu(h)) unluIdx.push(i);
  });
  if (unluIdx.length <= 1) return [kelime];

  const sinirlar: number[] = []; // her sınır: yeni hecenin başladığı indeks
  for (let k = 0; k < unluIdx.length - 1; k++) {
    const a = unluIdx[k];
    const b = unluIdx[k + 1];
    const unsuzSayisi = b - a - 1;
    sinirlar.push(unsuzSayisi === 0 ? b : b - 1);
  }
  const sonuc: string[] = [];
  let bas = 0;
  for (const s of sinirlar) {
    sonuc.push(harfler.slice(bas, s).join(""));
    bas = s;
  }
  sonuc.push(harfler.slice(bas).join(""));
  return sonuc;
}

export function heceSayisi(kelime: string): number {
  return Math.max(1, [...kelime].filter(unluMu).length);
}

export interface SatirAnaliz {
  satir: string;
  heceler: string[][];
  heceSayisi: number;
  /** Şarkıda kelime sonu ünlü + kelime başı ünlü kaynaşabilir ("gece oldu" → "ge-ceol-du"). */
  kaynasmaFirsati: number;
  /** A = açık hece (ünlüyle biter), K = kapalı hece */
  desen: string;
  sonHeceAcik: boolean;
}

export function satirAnaliz(satir: string): SatirAnaliz {
  const kel = kelimeler(satir);
  const heceler = kel.map(heceleri);
  const duz = heceler.flat();
  let kaynasma = 0;
  for (let i = 0; i < kel.length - 1; i++) {
    const son = kel[i].at(-1)!;
    const ilk = kel[i + 1][0];
    if (unluMu(son) && unluMu(ilk)) kaynasma++;
  }
  const desen = duz.map((h) => (unluMu(h.at(-1)!) ? "A" : "K")).join("");
  return {
    satir,
    heceler,
    heceSayisi: duz.length,
    kaynasmaFirsati: kaynasma,
    desen,
    sonHeceAcik: desen.endsWith("A"),
  };
}

export interface BolumHeceRaporu {
  etiket: string;
  satirlar: { satir: string; hece: number; bolunmus: string; desen: string; uyari?: string }[];
  ortanca: number;
  sapanSatirlar: number;
}

function ortanca(sayilar: number[]): number {
  const s = [...sayilar].sort((a, b) => a - b);
  return s.length ? s[Math.floor((s.length - 1) / 2)] : 0;
}

/** Bölüm içindeki satırların hece sayılarını karşılaştırır. hedef verilirse ona, yoksa bölümün ortancasına göre. */
export function bolumHeceAnaliz(bolum: Bolum, hedef?: number, tolerans = 1): BolumHeceRaporu {
  const analizler = bolum.satirlar.map(satirAnaliz);
  const ref = hedef ?? ortanca(analizler.map((a) => a.heceSayisi));
  let sapan = 0;
  const satirlar = analizler.map((a) => {
    const fark = a.heceSayisi - ref;
    let uyari: string | undefined;
    if (Math.abs(fark) > tolerans) {
      // Kaynaşma ile hedefe inebiliyorsa daha yumuşak uyar
      if (fark > 0 && fark - a.kaynasmaFirsati <= tolerans) {
        uyari = `${a.heceSayisi} hece (hedef ${ref}); ${a.kaynasmaFirsati} ünlü kaynaşmasıyla söylenebilir ama sıkışık durabilir`;
      } else {
        uyari = `${a.heceSayisi} hece, hedef ${ref} (${fark > 0 ? "+" : ""}${fark})`;
      }
      sapan++;
    }
    return {
      satir: a.satir,
      hece: a.heceSayisi,
      bolunmus: a.heceler.map((h) => h.join("-")).join(" "),
      desen: a.desen,
      ...(uyari ? { uyari } : {}),
    };
  });
  return { etiket: bolum.etiket, satirlar, ortanca: ref, sapanSatirlar: sapan };
}

/** Aynı türdeki bölümlerin (ör. Kıta 1 ve Kıta 2) satır satır hece eşleşmesi: aynı melodiye oturmaları için. */
export function bolumEslesme(a: Bolum, b: Bolum, tolerans = 1): string[] {
  const uyarilar: string[] = [];
  if (a.satirlar.length !== b.satirlar.length) {
    uyarilar.push(
      `${a.etiket} ${a.satirlar.length} satır, ${b.etiket} ${b.satirlar.length} satır: aynı melodiye oturması için satır sayıları eşit olmalı`,
    );
  }
  const n = Math.min(a.satirlar.length, b.satirlar.length);
  for (let i = 0; i < n; i++) {
    const ha = satirAnaliz(a.satirlar[i]).heceSayisi;
    const hb = satirAnaliz(b.satirlar[i]).heceSayisi;
    if (Math.abs(ha - hb) > tolerans) {
      uyarilar.push(`${i + 1}. satır: ${a.etiket} ${ha} hece, ${b.etiket} ${hb} hece`);
    }
  }
  return uyarilar;
}

/**
 * Durak kontrolü: "4+4" gibi bir duraksa, durak noktasında kelime bitiyor mu?
 * Kelime durağın ortasına düşüyorsa melodide kelime bölünür.
 */
export function durakKontrol(satir: string, durak: string): { uygun: boolean; bolunenKelime?: string } {
  // "6+5 / 4+4+3" gibi alternatifler: satır herhangi birine uyuyorsa uygundur
  const alternatifler = durak.split("/").map((d) => d.trim().split("+").map((x) => Number(x.trim())));
  let ilkHata: string | undefined;
  for (const parcalar of alternatifler) {
    if (parcalar.some((x) => !Number.isFinite(x) || x <= 0)) return { uygun: true };
    const bolunen = durakBolunen(satir, parcalar);
    if (!bolunen) return { uygun: true };
    ilkHata ??= bolunen;
  }
  return { uygun: false, bolunenKelime: ilkHata };
}

function durakBolunen(satir: string, parcalar: number[]): string | undefined {
  const noktalar: number[] = [];
  let t = 0;
  for (const p of parcalar.slice(0, -1)) noktalar.push((t += p));
  let toplam = 0;
  for (const k of kelimeler(satir)) {
    const once = toplam;
    toplam += heceleri(k).length;
    for (const n of noktalar) {
      if (n > once && n < toplam) return k;
    }
  }
  return undefined;
}
