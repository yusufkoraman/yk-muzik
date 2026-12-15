// Duygu haritası ve duygu tutarlılık kontrolü.
// Anlamı asıl dil modeli kurar; bu modül ona sayısal bir ayna tutar:
// hangi bölümde hangi duygu kelimeleri var, seçilen duyguyla çatışan kelime var mı.

import { kelimeler, kucukHarf, type Bolum } from "./metin.js";
import { jsonOku } from "./veri.js";

interface DuyguKaydi {
  tanim: string;
  kokler: string[];
  karsit: string[];
  imgeler: string[];
}
interface DuyguVerisi {
  duygular: Record<string, DuyguKaydi>;
  akislar: Record<string, string[]>;
}

export function duyguVerisi(): DuyguVerisi {
  return jsonOku<DuyguVerisi>("duygular.json");
}

export function duyguListesi(): string[] {
  return Object.keys(duyguVerisi().duygular);
}

function eslesir(kok: string, kel: string[], satirKucuk: string): boolean {
  if (kok.startsWith("=")) return kel.includes(kok.slice(1));
  if (kok.includes(" ")) return satirKucuk.includes(kok);
  return kel.some((k) => k.startsWith(kok));
}

/** Bir satırdaki duygu işaretleri: duygu → eşleşen kökler */
export function satirDuygulari(satir: string): Record<string, string[]> {
  const kel = kelimeler(satir);
  const kucuk = kucukHarf(satir);
  const sonuc: Record<string, string[]> = {};
  for (const [duygu, kayit] of Object.entries(duyguVerisi().duygular)) {
    const bulunan = kayit.kokler.filter((k) => eslesir(k, kel, kucuk)).map((k) => k.replace(/^=/, ""));
    if (bulunan.length) sonuc[duygu] = bulunan;
  }
  return sonuc;
}

export interface DuyguHaritasi {
  konu?: string;
  anaDuygu: string;
  bolumler: { bolum: string; duygu: string; tanim: string; imgeler: string[] }[];
  ipucu: string;
}

export function duyguHaritasiOlustur(anaDuygu: string, konu?: string, bolumAdlari?: string[]): DuyguHaritasi {
  const v = duyguVerisi();
  const ana = v.duygular[anaDuygu] ? anaDuygu : enYakinDuygu(anaDuygu);
  const akis = v.akislar[ana] ?? [ana, ana, ana];
  const adlar = bolumAdlari ?? ["Kıta 1", "Nakarat", "Kıta 2"];
  const bolumler = adlar.map((ad, i) => {
    const nakaratMi = /nakarat|chorus/i.test(ad);
    const d = nakaratMi ? ana : akis[Math.min(i, akis.length - 1)];
    const kayit = v.duygular[d];
    return { bolum: ad, duygu: d, tanim: kayit.tanim, imgeler: kayit.imgeler };
  });
  return {
    ...(konu ? { konu } : {}),
    anaDuygu: ana,
    bolumler,
    ipucu:
      "Nakarat ana duyguyu taşır ve iki kez tekrarlanır. Kıtalar hikâyeyi ilerletir: Kıta 1 durumu kurar, Kıta 2 bir şeyi değiştirir (zaman geçer, bir karar verilir). Duyguyu ve konuyu adıyla söyleme; imgeyle sezdir. Benzetme, mecaz ve deyim adayları için imge_oner aracını çağır ve tek bir imge alanında kal.",
  };
}

function enYakinDuygu(girdi: string): string {
  const g = kucukHarf(girdi);
  const v = duyguVerisi().duygular;
  for (const [d, k] of Object.entries(v)) {
    if (d.startsWith(g) || g.startsWith(d) || k.kokler.some((kok) => g.startsWith(kok.replace(/^=/, "")))) return d;
  }
  return "aşk";
}

export interface BolumDuyguRaporu {
  bolum: string;
  hedef?: string;
  tespit: Record<string, number>;
  baskin?: string;
  catisanSatirlar: { satir: number; metin: string; duygular: string[] }[];
  not?: string;
}

/** harita: bölüm etiketi → hedef duygu (opsiyonel) */
export function bolumDuygu(bolum: Bolum, hedef?: string): BolumDuyguRaporu {
  const v = duyguVerisi();
  const tespit: Record<string, number> = {};
  const catisan: BolumDuyguRaporu["catisanSatirlar"] = [];
  const karsitlar = hedef && v.duygular[hedef] ? new Set(v.duygular[hedef].karsit) : new Set<string>();

  bolum.satirlar.forEach((satir, i) => {
    const d = satirDuygulari(satir);
    for (const [duygu, kokler] of Object.entries(d)) tespit[duygu] = (tespit[duygu] ?? 0) + kokler.length;
    const catisanlar = Object.keys(d).filter((x) => karsitlar.has(x));
    const uyumlular = Object.keys(d).filter((x) => !karsitlar.has(x));
    // Satırda yalnızca karşıt duygu işaretleri varsa çatışma say
    if (catisanlar.length && uyumlular.length === 0) {
      catisan.push({ satir: i + 1, metin: satir, duygular: catisanlar });
    }
  });

  const sirali = Object.entries(tespit).sort((a, b) => b[1] - a[1]);
  const rapor: BolumDuyguRaporu = {
    bolum: bolum.etiket,
    ...(hedef ? { hedef } : {}),
    tespit,
    ...(sirali[0] ? { baskin: sirali[0][0] } : {}),
    catisanSatirlar: catisan,
  };
  if (!sirali.length) {
    rapor.not = "Bu bölümde sözlükteki duygu kelimelerinden hiçbiri yok. Duygu somut imgelerle anlatılıyorsa sorun değil; anlam belirsiz kalıyorsa bir duygu işareti ekle.";
  } else if (hedef && !tespit[hedef]) {
    rapor.not = `Hedef duygu "${hedef}" bu bölümde hiç işaretlenmemiş; baskın görünen "${sirali[0][0]}". Bilinçli bir geçiş değilse satırları hedef duyguya yaklaştır.`;
  }
  return rapor;
}

/** Bölümler arası kopukluk: ardışık bölümler birbirinin karşıt duygusuyla baskınsa uyarır. */
export function duyguGecisleri(raporlar: BolumDuyguRaporu[]): string[] {
  const v = duyguVerisi();
  const uyarilar: string[] = [];
  for (let i = 1; i < raporlar.length; i++) {
    const a = raporlar[i - 1].baskin;
    const b = raporlar[i].baskin;
    if (a && b && v.duygular[a]?.karsit.includes(b)) {
      uyarilar.push(
        `${raporlar[i - 1].bolum} (${a}) → ${raporlar[i].bolum} (${b}) geçişi sert. Arada bir köprü satırı ya da sebep göster.`,
      );
    }
  }
  return uyarilar;
}
