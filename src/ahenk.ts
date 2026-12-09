// Ses ahengi: söylemesi zor yerler, gereksiz tekrarlar, satır sonu ses yapısı.

import { kelimeler, unluMu, DOLGU_KELIMELER, type Bolum } from "./metin.js";
import { satirAnaliz } from "./hece.js";

export interface AhenkUyarisi {
  bolum: string;
  satir?: number;
  tur: "ünsüz yığını" | "tekrar" | "sert bitiş" | "uzun kelime";
  mesaj: string;
}

const SERT_UNSUZLER = new Set(["p", "ç", "t", "k"]);

function unsuzYiginlari(satir: string): string[] {
  // Kelime sınırlarını da hesaba katarak (söylerken birleşir) 3+ ünsüz yan yana gelen yerler
  const kel = kelimeler(satir);
  const sorunlar: string[] = [];
  for (let i = 0; i < kel.length; i++) {
    const ic = kel[i].match(/[^aeıioöuüâîû]{3,}/gu);
    if (ic) sorunlar.push(`"${kel[i]}" içinde ${ic.join(", ")}`);
    if (i < kel.length - 1) {
      const son = kel[i].match(/[^aeıioöuüâîû]+$/u)?.[0] ?? "";
      const bas = kel[i + 1].match(/^[^aeıioöuüâîû]+/u)?.[0] ?? "";
      if (son.length + bas.length >= 3) sorunlar.push(`"${kel[i]} ${kel[i + 1]}" geçişinde ${son}+${bas}`);
    }
  }
  return sorunlar;
}

export function bolumAhenk(bolum: Bolum): AhenkUyarisi[] {
  const uyarilar: AhenkUyarisi[] = [];
  bolum.satirlar.forEach((satir, i) => {
    for (const y of unsuzYiginlari(satir)) {
      uyarilar.push({ bolum: bolum.etiket, satir: i + 1, tur: "ünsüz yığını", mesaj: `Söylemesi zor: ${y}` });
    }
    for (const k of kelimeler(satir)) {
      if ([...k].filter(unluMu).length >= 6) {
        uyarilar.push({
          bolum: bolum.etiket,
          satir: i + 1,
          tur: "uzun kelime",
          mesaj: `"${k}" çok uzun (${[...k].filter(unluMu).length} hece); melodide tek nefeste zor durabilir`,
        });
      }
    }
  });

  // Nakaratta satır sonları uzatılarak söylenir: sert ünsüzle (p, ç, t, k) biten satırları işaretle
  if (bolum.tur === "nakarat") {
    bolum.satirlar.forEach((satir, i) => {
      const a = satirAnaliz(satir);
      const son = kelimeler(satir).at(-1)?.at(-1);
      if (!a.sonHeceAcik && son && SERT_UNSUZLER.has(son)) {
        uyarilar.push({
          bolum: bolum.etiket,
          satir: i + 1,
          tur: "sert bitiş",
          mesaj: `Satır "${son}" ile bitiyor; nakaratta uzatılacak notaya açık hece (ünlüyle biten) daha rahat oturur`,
        });
      }
    });
  }

  // Aynı bölümde 3+ kez geçen içerik kelimeleri (nakarat hariç: orada tekrar istenir)
  if (bolum.tur !== "nakarat") {
    const sayac = new Map<string, number>();
    bolum.satirlar.flatMap(kelimeler).forEach((k) => {
      if (!DOLGU_KELIMELER.has(k) && k.length > 2) sayac.set(k, (sayac.get(k) ?? 0) + 1);
    });
    for (const [k, n] of sayac) {
      if (n >= 3) uyarilar.push({ bolum: bolum.etiket, tur: "tekrar", mesaj: `"${k}" bu bölümde ${n} kez geçiyor` });
    }
  }
  return uyarilar;
}
