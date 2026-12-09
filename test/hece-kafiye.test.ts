import { describe, expect, it } from "vitest";
import { heceleri, satirAnaliz, bolumEslesme } from "../src/hece.js";
import { kelimeKafiye, satirKafiye, bolumKafiye, kafiyeBul } from "../src/kafiye.js";
import { sozleriAyristir } from "../src/metin.js";

describe("hece", () => {
  it.each([
    ["kapı", "ka-pı"],
    ["türkçe", "türk-çe"],
    ["korkmak", "kork-mak"],
    ["saat", "sa-at"],
    ["istasyon", "is-tas-yon"],
    ["gözlerin", "göz-le-rin"],
    ["bağlama", "bağ-la-ma"],
    ["tren", "tren"],
    ["ağlıyorum", "ağ-lı-yo-rum"],
  ])("%s → %s", (k, beklenen) => {
    expect(heceleri(k).join("-")).toBe(beklenen);
  });

  it("satır hece sayısı ve kaynaşma", () => {
    const a = satirAnaliz("Gece oldu, İstanbul'da yağmur var");
    expect(a.heceSayisi).toBe(11);
    expect(a.kaynasmaFirsati).toBe(2); // gece+oldu, oldu+istanbul
  });

  it("büyük İ ve I harflerini doğru küçültür", () => {
    expect(satirAnaliz("IRMAK İÇİN").heceSayisi).toBe(4);
  });

  it("kıta eşleşmesi", () => {
    const [k1, k2] = sozleriAyristir("[Kıta 1]\nbir iki üç dört\n[Kıta 2]\nbir iki üç dört beş altı yedi");
    expect(bolumEslesme(k1, k2).length).toBe(1);
  });
});

describe("kafiye", () => {
  it("tam kafiye + redif", () => {
    const s = kelimeKafiye("gözlerin", "sözlerin");
    expect(s.redif).toBe("lerin");
    expect(s.kafiye).toBe("öz");
    expect(s.tur).toBe("tam");
  });

  it("yarım kafiye", () => {
    expect(kelimeKafiye("dağ", "bağ").tur).toBe("tam");
    expect(kelimeKafiye("yar", "kır").tur).toBe("yarım");
  });

  it("zengin kafiye", () => {
    expect(kelimeKafiye("yollar", "dallar").redif).toBe("lar");
    expect(kelimeKafiye("akşam", "bakşam").tur).toBe("zengin");
  });

  it("redif kelime: son kelimeler aynıysa öncekine bakar", () => {
    const s = satirKafiye("Gözlerin geldi aklıma", "Sözlerin geldi aklıma");
    expect(s.redif).toContain("geldi aklıma");
    expect(s.kafiye).toBe("öz");
  });

  it("bölüm kafiye düzeni", () => {
    const [b] = sozleriAyristir(
      "[Kıta 1]\nBu şehirde kaldım yalnız\nSokaklar hep sensiz\nBir çay daha koy bana\nGitme daha erken",
    );
    const r = bolumKafiye(b);
    expect(r.duzen.length).toBe(4);
  });

  it("kafiye bulucu sık kelimeleri döndürür", () => {
    const sonuc = kafiyeBul("gözlerim", { limit: 10 });
    expect(sonuc.length).toBeGreaterThan(0);
    expect(sonuc.map((s) => s.kelime)).toContain("sözlerim");
  });
});
