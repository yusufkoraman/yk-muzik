// data/ klasöründeki dosyaları bir kez yükler.

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const VERI_DIZINI = join(dirname(fileURLToPath(import.meta.url)), "..", "data");

const onbellek = new Map<string, unknown>();

export function jsonOku<T>(dosya: string): T {
  if (!onbellek.has(dosya)) {
    onbellek.set(dosya, JSON.parse(readFileSync(join(VERI_DIZINI, dosya), "utf8")));
  }
  return onbellek.get(dosya) as T;
}

export interface KelimeKaydi {
  kelime: string;
  frekans: number;
}

let kelimeListesi: KelimeKaydi[] | null = null;

/** data/kelimeler.txt: "kelime frekans" satırları, sıklığa göre azalan. */
export function kelimeListesiOku(): KelimeKaydi[] {
  if (!kelimeListesi) {
    kelimeListesi = readFileSync(join(VERI_DIZINI, "kelimeler.txt"), "utf8")
      .split("\n")
      .filter(Boolean)
      .map((s) => {
        const [kelime, f] = s.split(" ");
        return { kelime, frekans: Number(f) };
      });
  }
  return kelimeListesi;
}
