import { describe, expect, it } from "vitest";
import { yapiSablonu } from "../src/yapi.js";
import { satirFigurleri, bolumSezdirme, imgeOner } from "../src/imge.js";
import { desenKontrol, kafiyeBul, zayifKafiye, satirKafiye } from "../src/kafiye.js";
import { sozleriAyristir } from "../src/metin.js";
import { sozDenetle } from "../src/denetle.js";
import { durakKontrol } from "../src/hece.js";

const DUZ = `[Kıta 1]
Otogarda sabah, çayım bitti
Annem aradı, sesi titriyordu
Gurbet dedikleri buymuş ana
Seni çok özledim, çok üzgünüm`;

const IMGELI = `[Kıta 1]
Sabah erken çay soğur bardakta
Telde annemin sesi de üşür
Adım yanlış okunur sokakta
Cebimden bir avuç toprak düşer

[Nakarat]
Ana, kapını aralık bırak
Ekmeğim burda, yüreğim ırak
Kırlangıç gibi dönerim bir gün
Bekle beni, yeşerince yaprak`;

describe("imge", () => {
  it("benzetme işaretini ve -cesine ekini yakalar", () => {
    expect(satirFigurleri("Kırlangıç gibi dönerim bir gün").map((f) => f.tur)).toContain("benzetme");
    expect(satirFigurleri("Deli gibi değil, çocukçasına").some((f) => f.ifade === "çocukçasına")).toBe(true);
  });

  it("sözlükteki deyim ve kinayeyi yakalar", () => {
    expect(satirFigurleri("Gözüm yolda kaldı bir bahar daha").map((f) => f.ifade)).toContain("gözü yolda kalmak");
    expect(satirFigurleri("Ana, kapını aralık bırak").map((f) => f.tur)).toContain("kinaye");
  });

  it("olası kişileştirmeyi yakalar, düz cümleyi kişileştirme saymaz", () => {
    expect(satirFigurleri("Bu sokaklar adımı yanlış söylüyor").map((f) => f.tur)).toContain("olası kişileştirme");
    expect(satirFigurleri("Annem aradı, sesi titriyordu")).toEqual([]);
  });

  it("konu kelimesini ve duygu adını işaretler", () => {
    const z = bolumSezdirme(sozleriAyristir(DUZ)[0]);
    expect(z.filter((x) => x.tur === "konu kelimesi").map((x) => x.ifade)).toEqual(expect.arrayContaining(["otogar", "gurbet"]));
    expect(z.filter((x) => x.tur === "duygu adı").map((x) => x.ifade)).toEqual(expect.arrayContaining(["özledim", "üzgün"]));
  });

  it("imge_oner duyguya uygun, farklı alanlardan aday ve kaçınılacak kelimeler verir", () => {
    const o = imgeOner("gurbet", { limit: 8 });
    expect(o.adaylar).toHaveLength(8);
    expect(new Set(o.adaylar.map((a) => a.alan)).size).toBeGreaterThanOrEqual(3);
    expect(o.kacinilacakKelimeler).toContain("gurbet");
    expect(imgeOner("aşk", { tur: "deyim" }).adaylar.every((a) => a.tur === "deyim")).toBe(true);
  });
});

describe("biçim ve kafiye", () => {
  it("koşma şablonu 11'li ve kafiye düzenli", () => {
    const s = yapiSablonu("türkü", { bicim: "koşma" });
    expect(s.bolumler[0].hedefHece).toBe(11);
    expect(s.bolumler[0].kafiyeDuzeni).toContain("abab");
    expect(s.bicim?.ad).toBe("koşma");
  });

  it("zayıf kafiyeyi ayırır", () => {
    expect(zayifKafiye(satirKafiye("kaldı", "havladı"))).toBe(true);
    expect(zayifKafiye(satirKafiye("ana", "sıla"))).toBe(true);
    expect(zayifKafiye(satirKafiye("bırak", "yaprak"))).toBe(false);
    expect(zayifKafiye(satirKafiye("bardakta", "sokakta"))).toBe(false);
  });

  it("desen kontrolü abab ve aaxa", () => {
    const [kita, nakarat] = sozleriAyristir(IMGELI);
    expect(desenKontrol(kita, ["abab"]).uyuyor).toBe(true);
    expect(desenKontrol(nakarat, ["aaxa"]).uyuyor).toBe(true);
    const duz = sozleriAyristir(DUZ)[0];
    expect(desenKontrol(duz, ["abab"]).uyuyor).toBe(false);
  });

  it("kafiye_bul alan verilince imge dünyasındaki kelimeleri öne alır", () => {
    const ilk = kafiyeBul("bırak", { alan: "doğa", limit: 3 }).map((k) => k.kelime);
    expect(ilk).toContain("toprak");
  });

  it("durak alternatiflerinden birine uyan satırı kabul eder", () => {
    // 4+4+3'e uyar, 6+5'e uymaz
    expect(durakKontrol("Kapıyı aç da gireyim içeri", "6+5 / 4+4+3").uygun).toBe(true);
  });
});

describe("soz_denetle imge ve sezdirme", () => {
  it("düz sözde imge ve sezdirme bulguları, imgeli sözde yok", () => {
    const duz = sozDenetle({ soz: DUZ, anaDuygu: "gurbet" });
    expect(duz.bulgular.some((b) => b.alan === "imge")).toBe(true);
    expect(duz.bulgular.filter((b) => b.alan === "sezdirme").length).toBeGreaterThanOrEqual(3);

    const imgeli = sozDenetle({ soz: IMGELI, anaDuygu: "gurbet", bicim: "koşma" });
    expect(imgeli.bulgular.filter((b) => b.alan === "imge" || b.alan === "sezdirme" || b.alan === "biçim")).toEqual([]);
    expect(imgeli.bicim?.every((b) => b.uyuyor)).toBe(true);
  });
});

describe("tarz söz rehberi", () => {
  it("pop, türkü ve arabesk rehberle gelir", () => {
    for (const t of ["pop", "türkü", "arabesk"] as const) {
      const y = yapiSablonu(t);
      expect(y.rehber?.referans, t).toBeTruthy();
      expect(y.rehber?.onerilenBicim, t).toBeTruthy();
    }
    expect(yapiSablonu("rock").rehber).toBeUndefined();
  });
});
