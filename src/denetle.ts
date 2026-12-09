// Tüm kontrolleri tek raporda toplar.

import { sozleriAyristir, type Bolum } from "./metin.js";
import { bolumHeceAnaliz, bolumEslesme, durakKontrol } from "./hece.js";
import { bolumKafiye } from "./kafiye.js";
import { bolumAhenk } from "./ahenk.js";
import { bolumKlise } from "./klise.js";
import { bolumDuygu, duyguGecisleri } from "./duygu.js";
import { yapiSablonu, durakOner, type Tarz } from "./yapi.js";

export interface DenetimGirdi {
  soz: string;
  tarz?: Tarz;
  olcu?: number;
  anaDuygu?: string;
  /** Bölüm etiketi → hedef duygu, örn. {"Kıta 1": "özlem", "Nakarat": "isyan"} */
  duyguHaritasi?: Record<string, string>;
}

export interface Bulgu {
  oncelik: "yüksek" | "orta" | "düşük";
  bolum: string;
  satir?: number;
  alan: "hece" | "yapı" | "kafiye" | "ahenk" | "klişe" | "duygu";
  mesaj: string;
}

const CEZA: Record<Bulgu["oncelik"], number> = { yüksek: 6, orta: 3, düşük: 1 };

export function sozDenetle(g: DenetimGirdi) {
  const bolumler = sozleriAyristir(g.soz);
  const bulgular: Bulgu[] = [];
  const sablon = g.tarz ? yapiSablonu(g.tarz, { olcu: g.olcu }) : undefined;

  // Hedef hece yalnızca ölçü açıkça verilirse zorunlu; yoksa bölümün kendi ortancası esas alınır
  const hedefHece = (_b: Bolum) => g.olcu;
  const durak = g.olcu ? durakOner(g.olcu) : undefined;

  const nakaratlar = bolumler.filter((b) => b.tur === "nakarat");
  // Tekrar eden nakaratı bir kez denetle
  const benzersiz = bolumler.filter((b) => !(b.tur === "nakarat" && nakaratlar.indexOf(b) > 0));

  // Hece
  const heceRaporlari = benzersiz.map((b) => {
    const r = bolumHeceAnaliz(b, hedefHece(b));
    r.satirlar.forEach((s, i) => {
      if (s.uyari) bulgular.push({ oncelik: "orta", bolum: b.etiket, satir: i + 1, alan: "hece", mesaj: s.uyari });
      if (durak) {
        const d = durakKontrol(s.satir, durak);
        if (!d.uygun) {
          bulgular.push({ oncelik: "düşük", bolum: b.etiket, satir: i + 1, alan: "hece", mesaj: `"${d.bolunenKelime}" ${durak} durağının ortasına düşüyor` });
        }
      }
    });
    if (sablon && !g.olcu) {
      const tahmini = b.tur === "nakarat" ? sablon.bolumler[1].hedefHece : sablon.bolumler[0].hedefHece;
      if (Math.abs(r.ortanca - tahmini) > 2) {
        bulgular.push({ oncelik: "düşük", bolum: b.etiket, alan: "yapı", mesaj: `Satırlar ortalama ${r.ortanca} hece; ${g.tarz} için tipik olan ${tahmini}. Bilinçli bir seçimse sorun değil.` });
      }
    }
    return r;
  });

  // Yapı: kıtalar aynı melodiye oturmalı
  const kitalar = bolumler.filter((b) => b.tur === "kita");
  for (const k of kitalar.slice(1)) {
    for (const m of bolumEslesme(kitalar[0], k)) bulgular.push({ oncelik: "orta", bolum: k.etiket, alan: "yapı", mesaj: m });
  }
  for (const n of nakaratlar.slice(1)) {
    if (n.satirlar.join("\n") !== nakaratlar[0].satirlar.join("\n")) {
      bulgular.push({ oncelik: "düşük", bolum: n.etiket, alan: "yapı", mesaj: "Nakarat tekrarı ilk nakarattan farklı. Bilinçli bir değişiklik değilse aynı tut." });
    }
  }

  // Kafiye
  const kafiyeRaporlari = benzersiz.map((b) => {
    const r = bolumKafiye(b);
    if (r.not) bulgular.push({ oncelik: "orta", bolum: b.etiket, alan: "kafiye", mesaj: `${r.not} (şu an: ${r.duzen})` });
    return r;
  });

  // Ahenk ve klişe
  for (const b of benzersiz) {
    for (const a of bolumAhenk(b)) {
      const oncelik = a.tur === "tekrar" || a.tur === "sert bitiş" ? "orta" : "düşük";
      bulgular.push({ oncelik, bolum: a.bolum, ...(a.satir ? { satir: a.satir } : {}), alan: "ahenk", mesaj: a.mesaj });
    }
    for (const k of bolumKlise(b)) {
      bulgular.push({ oncelik: "yüksek", bolum: k.bolum, satir: k.satir, alan: "klişe", mesaj: `"${k.ifade}" (${k.tur}). ${k.oneri}` });
    }
  }

  // Duygu
  // Açık harita verilirse her bölüm kendi hedefine göre; yalnızca ana duygu verilirse tüm bölümler ona göre
  // ve sadece çatışmalar raporlanır (otomatik akış dayatılmaz).
  const acikHarita = Boolean(g.duyguHaritasi);
  const harita: Record<string, string> | undefined =
    g.duyguHaritasi ?? (g.anaDuygu ? Object.fromEntries(benzersiz.map((b) => [b.etiket, g.anaDuygu!])) : undefined);
  const duyguRaporlari = benzersiz.map((b) => {
    const r = bolumDuygu(b, harita?.[b.etiket]);
    for (const c of r.catisanSatirlar) {
      bulgular.push({ oncelik: "yüksek", bolum: b.etiket, satir: c.satir, alan: "duygu", mesaj: `Satır hedef duyguyla (${r.hedef}) çatışan duygu taşıyor: ${c.duygular.join(", ")}` });
    }
    if (r.not && r.hedef && acikHarita) bulgular.push({ oncelik: "orta", bolum: b.etiket, alan: "duygu", mesaj: r.not });
    return r;
  });
  for (const m of duyguGecisleri(duyguRaporlari)) bulgular.push({ oncelik: "orta", bolum: "geçiş", alan: "duygu", mesaj: m });

  const puan = Math.max(0, 100 - bulgular.reduce((t, b) => t + CEZA[b.oncelik], 0));
  const sira = { yüksek: 0, orta: 1, düşük: 2 };
  bulgular.sort((a, b) => sira[a.oncelik] - sira[b.oncelik]);

  return {
    puan,
    ozet: puan >= 85 ? "İyi durumda; sadece işaretli satırlara bak." : puan >= 65 ? "Birkaç satırın düzeltilmesi gerekiyor." : "Yapı ya da duygu tarafında ciddi kopukluk var.",
    bulgular,
    hece: heceRaporlari,
    kafiye: kafiyeRaporlari.map((r) => ({ bolum: r.etiket, duzen: r.duzen, kafiyesizSatirlar: r.kafiyesizSatirlar })),
    duygu: duyguRaporlari.map((r) => ({ bolum: r.bolum, hedef: r.hedef, baskin: r.baskin, tespit: r.tespit })),
    ...(sablon ? { sablon: sablon.bolumler } : {}),
    hatirlatma: "Puan yalnızca ölçülebilir şeylere bakar. Anlamın, imgenin ve duygunun doğal olup olmadığına sesli okuyarak karar ver; sadece işaretli satırları değiştir.",
  };
}
