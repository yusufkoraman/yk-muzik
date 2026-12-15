import { describe, expect, it } from "vitest";
import { muzikOner, yoreBul, yoreVerisi } from "../src/yore.js";
import { sunoHazirla, sunoVerisi } from "../src/suno.js";

describe("yoreler.json bütünlüğü", () => {
  const v = yoreVerisi();
  it("her türün kaynağı tanımlı ve yöresi bilinen bir yöre", () => {
    for (const [ad, t] of Object.entries(v.turler)) {
      expect(t.kaynak.length, ad).toBeGreaterThan(0);
      for (const k of t.kaynak) expect(v.kaynaklar[k], `${ad}: ${k}`).toBeDefined();
      for (const y of t.yoreler) expect(v.yoreler[y], `${ad}: ${y}`).toBeDefined();
    }
  });
  it("türlerin makamları ve çalgıları suno.json'da var", () => {
    const s = sunoVerisi();
    for (const [ad, t] of Object.entries(v.turler)) {
      for (const [m] of t.diziler) expect(s.makamlar[m], `${ad}: ${m}`).toBeDefined();
      for (const c of t.calgilar) expect(s.enstrumanlar[c], `${ad}: ${c}`).toBeDefined();
    }
  });
  it("duygulardaki türler tanımlı", () => {
    for (const [d, k] of Object.entries(v.duygular)) {
      if (typeof k === "string") continue;
      for (const t of k.turler) expect(v.turler[t], `${d}: ${t}`).toBeDefined();
    }
  });
});

describe("yoreBul", () => {
  it("yöre adını ve ili tanır", () => {
    expect(yoreBul("Kırşehir")).toBe("orta anadolu");
    expect(yoreBul("trabzon")).toBe("karadeniz");
    expect(yoreBul("güneydoğu")).toBe("güneydoğu anadolu");
    expect(yoreBul("ege")).toBe("ege");
    expect(yoreBul("mars")).toBeUndefined();
  });
});

describe("muzikOner", () => {
  it("Kırşehir + ayrılık → bozlak, Kürdi önde (kaynaktaki sayıma göre)", () => {
    const r = muzikOner({ duygu: "ayrılık", yore: "kırşehir" });
    const ilk = r.oneriler[0];
    expect(ilk.tur).toBe("bozlak");
    expect(ilk.makamlar[0]).toMatchObject({ makam: "kürdi", eserSayisi: 53 });
    expect(ilk.usul).toMatch(/serbest/);
    expect(ilk.kaynaklar[0].url).toMatch(/^https:\/\//);
  });
  it("Karadeniz + coşku → horon, 7/8, kemençe", () => {
    const ilk = muzikOner({ duygu: "coşku", yore: "rize" }).oneriler[0];
    expect(ilk.tur).toBe("horon");
    expect(ilk.sunoUsul).toBe("7/8");
    expect(ilk.calgilar).toContain("kemençe");
  });
  it("Ege ağır zeybek 9/4 ve zeybek tavrı (çırpma)", () => {
    const ilk = muzikOner({ yore: "aydın", hareket: "ağır" }).oneriler[0];
    expect(ilk.tur).toBe("ağır zeybek");
    expect(ilk.sunoUsul).toBe("9/4");
    expect(ilk.baglamaTavri).toMatch(/çırpma/);
  });
  it("oyun hareketi uzun havaları eler", () => {
    const r = muzikOner({ duygu: "coşku", hareket: "oyun" });
    expect(r.oneriler.every((o) => o.cins !== "uzun hava")).toBe(true);
  });
  it("sözden duygu ve baskın hece çıkarır", () => {
    const soz = `[Kıta 1]\nGurbet elde yalnız kaldım\nSılam uzak yolum uzak\nAnam beni bekler durur\nHer gece gözümde ışık`;
    const r = muzikOner({ soz });
    expect(r.cikarim.duyguKaynagi).toBe("söz");
    expect(r.cikarim.baskinHece).toBe(8);
    expect(r.oneriler.length).toBeGreaterThan(0);
  });
  it("Teke tavrı şelpeyi anar, ayak adı makam yerine geçmez", () => {
    const r = muzikOner({ tur: "teke zeybeği" });
    expect(r.oneriler[0].baglamaTavri).toMatch(/şelpe/i);
    expect(r.notlar.join(" ")).toMatch(/makamla birebir aynı değildir/);
  });
  it("bilinmeyen yöre ve tür raporlanır", () => {
    const r = muzikOner({ yore: "mars", tur: "polka" });
    expect(r.bilinmeyenler).toHaveLength(2);
  });
  it("girdi yoksa öneri yok, not var", () => {
    const r = muzikOner({});
    expect(r.oneriler).toHaveLength(0);
    expect(r.notlar.join(" ")).toMatch(/en az birini/);
  });
});

describe("suno_hazirla + halk müziği", () => {
  it("bozlak: serbest ritim, BPM ve usul yok; makam stile değil bilgiye girer", () => {
    const s = sunoHazirla({ tarz: "türkü", halkTuru: "bozlak" });
    expect(s.stil).not.toMatch(/makam/);
    expect(s.halkMuzigi?.makamlar[0].makam).toBe("kürdi");
    expect(s.stil).toMatch(/free rhythm/);
    expect(s.stil).not.toMatch(/BPM|9\/8/);
    expect(s.halkMuzigi?.tur).toBe("bozlak");
  });
  it("kullanıcının makamı korunur", () => {
    const s = sunoHazirla({ tarz: "türkü", halkTuru: "bozlak", makam: "hicaz" });
    expect(s.stil).toMatch(/Hicaz makam/);
    expect(s.stil).not.toMatch(/Kürdi makam/);
  });
  it("horon: kemençe, 7/8", () => {
    const s = sunoHazirla({ tarz: "türkü", yore: "trabzon", duygu: "coşku" });
    expect(s.stil).toMatch(/kemençe/);
    expect(s.stil).toMatch(/7\/8/);
  });
  it("halk müziği verilmeyince halkMuzigi yok", () => {
    const s = sunoHazirla({ tarz: "arabesk" });
    expect(s.halkMuzigi).toBeUndefined();
  });
});

describe("hazır tarzlar: pop, türkü, arabesk", () => {
  const RISK = /middle eastern|arabic|oriental|belly|augmented|melism|darbuka|kanun|qanun|oud|makam/i;
  for (const tarz of ["pop", "türkü", "arabesk"]) {
    it(`${tarz}: Arap sound'una kaydıran ifade yok, kısa, sanatçı adı yok`, () => {
      const s = sunoHazirla({ tarz, duygu: "ayrılık" });
      expect(s.stil).not.toMatch(RISK);
      for (const a of s.alternatifler) expect(a.stil).not.toMatch(RISK);
      expect(s.stil).toMatch(/sung in Turkish/);
      expect(s.stil.length).toBeLessThanOrEqual(300);
      expect(s.uyarilar).toEqual([]);
      expect(s.referans).toBeTruthy();
      expect(s.stil).not.toContain(s.referans!.split(":")[0]);
      expect(s.haricTut).toMatch(/Arabic/);
      expect(s.haricTut).toMatch(/darbuka/);
    });
  }
  it("türkü: davul yok, bağlama önde, BPM yok", () => {
    const s = sunoHazirla({ tarz: "türkü", soz: "[Kıta 1]\na\n\n[Nakarat]\nb" });
    expect(s.stil).toMatch(/no drums/);
    expect(s.stil).toMatch(/bağlama/);
    expect(s.stil).not.toMatch(/BPM/);
    expect(s.sozler).toContain("[Intro: solo bağlama, free rhythm]");
  });
  it("kullanıcı riskli bir şey isterse uyarır", () => {
    const s = sunoHazirla({ tarz: "arabesk", makam: "hicaz", enstrumanlar: ["kanun"] });
    expect(s.stil).toMatch(/Hicaz/);
    expect(s.uyarilar.length).toBeGreaterThan(0);
  });
});
