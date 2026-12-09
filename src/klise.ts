// Klişe ve çeviri kokan kalıpları yakalar.

import { kucukHarf, type Bolum } from "./metin.js";
import { jsonOku } from "./veri.js";

interface KliseVerisi {
  kaliplar: { ifade: string; tur: string; oneri: string }[];
}

export interface KliseBulgusu {
  bolum: string;
  satir: number;
  ifade: string;
  tur: string;
  oneri: string;
}

function sade(s: string): string {
  return kucukHarf(s).replace(/[’'`´.,!?;:"…-]/g, "").replace(/\s+/g, " ");
}

export function bolumKlise(bolum: Bolum): KliseBulgusu[] {
  const { kaliplar } = jsonOku<KliseVerisi>("klisheler.json");
  const sonuc: KliseBulgusu[] = [];
  bolum.satirlar.forEach((satir, i) => {
    const s = sade(satir);
    for (const k of kaliplar) {
      if (s.includes(sade(k.ifade))) sonuc.push({ bolum: bolum.etiket, satir: i + 1, ...k });
    }
  });
  return sonuc;
}
