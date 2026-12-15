// İmge ve söz sanatları: benzetme, mecaz, kişileştirme, kinaye ve deyim.
// Kod bir mecazı "anlayamaz"; yalnızca işaretleri (gibi, sanki, -cesine), sözlükteki imge ve deyimleri
// ve olası kişileştirmeleri (cansız bir şey + insan fiili) yakalar. Asıl imgeyi dil modeli kurar;
// bu modül ona düz kalan bölümleri, konuyu adıyla söyleyen kelimeleri ve duyguyu doğrudan söyleyen satırları gösterir.

import { kelimeler, kucukHarf, type Bolum } from "./metin.js";
import { jsonOku } from "./veri.js";

export const IMGE_TURLERI = ["benzetme", "mecaz", "kişileştirme", "kinaye", "deyim"] as const;
export type ImgeTuru = (typeof IMGE_TURLERI)[number];

export interface ImgeKaydi {
  imge: string;
  tur: ImgeTuru;
  alan: string;
  anlatir: string;
  duygular: string[];
  ortak?: string;
  kokler?: string[];
}

interface ImgeVerisi {
  alanlar: Record<string, { tanim: string; kelimeler: string[] }>;
  duygu_alanlari: Record<string, string[]>;
  konu_kelimeleri: Record<string, string[] | string>;
  duygu_adlari: { kokler: string[] };
  isaretler: { benzetme: string[]; benzetme_ekleri: string[]; insan_fiilleri: string[]; haric: string[] };
  imgeler: ImgeKaydi[];
}

export function imgeVerisi(): ImgeVerisi {
  return jsonOku<ImgeVerisi>("imgeler.json");
}

export function alanListesi(): string[] {
  return Object.keys(imgeVerisi().alanlar);
}

/** Noktalamasız, küçük harfli satır (ifade aramak için). */
function sade(s: string): string {
  return kelimeler(s).join(" ");
}

/** Kısa kökler (≤3 harf) gürültü yapmasın diye yalnızca kısa ekli hallerle eşleşir. */
function kokEslesir(kok: string, kel: string[], satirSade: string): boolean {
  const k = kucukHarf(kok);
  if (k.includes(" ")) return ` ${satirSade} `.includes(` ${k}`);
  return kel.some((w) => w.startsWith(k) && (k.length >= 4 || w.length <= k.length + 4));
}

/** Alan kelimesi (isim) satırda geçiyor mu: kök ve ekli halleri. */
function isimEslesir(isim: string, w: string): boolean {
  const i = kucukHarf(isim);
  if (!w.startsWith(i)) return false;
  if (i.length <= 2) return w.length <= i.length + 2;
  return i.length >= 4 ? w.length <= i.length + 6 : w.length <= i.length + 3;
}

export interface Figur {
  satir: number;
  tur: ImgeTuru | "olası kişileştirme";
  ifade: string;
}

/** Bir satırdaki söz sanatı işaretleri. */
export function satirFigurleri(satir: string, no = 1): Figur[] {
  const v = imgeVerisi();
  const kel = kelimeler(satir);
  const s = sade(satir);
  const sonuc: Figur[] = [];

  // Benzetme işaretleri
  for (const w of kel) {
    if (v.isaretler.benzetme.includes(w) || v.isaretler.benzetme_ekleri.some((e) => w.endsWith(e) && w.length > e.length + 2)) {
      sonuc.push({ satir: no, tur: "benzetme", ifade: w });
    }
  }

  // Sözlükteki imge ve deyimler (tüm kökler aynı satırda)
  for (const im of v.imgeler) {
    if (!im.kokler?.length) continue;
    if (im.kokler.every((k) => kokEslesir(k, kel, s))) {
      if (!sonuc.some((f) => f.tur === im.tur && f.ifade === im.imge)) sonuc.push({ satir: no, tur: im.tur, ifade: im.imge });
    }
  }

  // Olası kişileştirme: cansız bir varlık (alan kelimesi) ve ondan SONRA gelen bir insan fiili
  if (!sonuc.some((f) => f.tur === "kişileştirme")) {
    const isimler = Object.values(v.alanlar).flatMap((a) => a.kelimeler);
    const isimSira = kel.findIndex((w) => isimler.some((i) => isimEslesir(i, w)));
    const fiilSira =
      isimSira < 0
        ? -1
        : kel.findIndex(
            (w, j) =>
              j > isimSira && !v.isaretler.haric.some((h) => w.startsWith(h)) && v.isaretler.insan_fiilleri.some((f) => w.startsWith(f)),
          );
    if (fiilSira > 0) sonuc.push({ satir: no, tur: "olası kişileştirme", ifade: `${kel[isimSira]} … ${kel[fiilSira]}` });
  }
  return sonuc;
}

export interface BolumImgeRaporu {
  bolum: string;
  figurler: Figur[];
  figurluSatir: number;
  satirSayisi: number;
}

export function bolumImge(bolum: Bolum): BolumImgeRaporu {
  const figurler = bolum.satirlar.flatMap((s, i) => satirFigurleri(s, i + 1));
  return {
    bolum: bolum.etiket,
    figurler,
    figurluSatir: new Set(figurler.map((f) => f.satir)).size,
    satirSayisi: bolum.satirlar.length,
  };
}

export interface SezdirmeBulgusu {
  bolum: string;
  satir: number;
  tur: "konu kelimesi" | "duygu adı";
  ifade: string;
  konu?: string;
}

/** Konuyu adıyla söyleyen kelimeleri ve duyguyu doğrudan söyleyen ifadeleri bulur. */
export function bolumSezdirme(bolum: Bolum): SezdirmeBulgusu[] {
  const v = imgeVerisi();
  const sonuc: SezdirmeBulgusu[] = [];
  bolum.satirlar.forEach((satir, i) => {
    const kel = kelimeler(satir);
    const s = sade(satir);
    const adlar = new Set<string>();
    for (const kok of v.duygu_adlari.kokler) {
      if (kokEslesir(kok, kel, s)) {
        adlar.add(kok);
        sonuc.push({ bolum: bolum.etiket, satir: i + 1, tur: "duygu adı", ifade: kok });
      }
    }
    for (const [konu, liste] of Object.entries(v.konu_kelimeleri)) {
      if (!Array.isArray(liste)) continue;
      for (const kok of liste) {
        if ([...adlar].some((a) => a.startsWith(kucukHarf(kok)) || kucukHarf(kok).startsWith(a))) continue;
        if (kokEslesir(kok, kel, s)) sonuc.push({ bolum: bolum.etiket, satir: i + 1, tur: "konu kelimesi", ifade: kok, konu });
      }
    }
  });
  return sonuc;
}

export interface ImgeOnerisi {
  duygu: string;
  konu?: string;
  alanlar: { alan: string; tanim: string; kafiyeIcinKelimeler: string[] }[];
  adaylar: Omit<ImgeKaydi, "kokler" | "duygular">[];
  kacinilacakKelimeler: string[];
  secimKurallari: string[];
}

const SECIM_KURALLARI = [
  "Konuyu ve duyguyu adıyla söyleme (kacinilacakKelimeler). Dinleyici konuyu imgeden sezsin.",
  "Şarkı için TEK bir ana imge alanı seç ve şarkı boyunca o dünyada kal; imgeler birbirine bağlansın, rastgele dizilmesin.",
  "Bir benzetme ancak iki şey arasında sezilebilen tek bir ortak özellik varsa tutar ('ortak' alanına bak). Bağı bir cümleyle söyleyemiyorsan kullanma.",
  "Her kıtada en az bir imge, nakaratta bir kinaye ya da deyim olsun; ama her satırda benzetme yapma, yapmacık durur.",
  "Adayları olduğu gibi kopyalama: sahneye göre çekim ve kelime değiştir, kendi imgeni türet. Sözlük kılavuzdur, tek kaynak değil.",
  "Kafiye kelimelerini seçtiğin alanın kelimelerinden ara (kafiye_bul aracına alan ver); böylece kafiye anlamı bozmaz.",
];

export function imgeOner(
  duygu: string,
  secenek: { konu?: string; alan?: string; tur?: ImgeTuru; limit?: number } = {},
): ImgeOnerisi {
  const v = imgeVerisi();
  const d = kucukHarf(duygu);
  const konuKucuk = secenek.konu ? kucukHarf(secenek.konu) : "";
  // Konu metninde başka duygu adları geçiyorsa (ör. "gurbette özlem") onları da hesaba kat
  const duygular = new Set([d, ...Object.keys(v.duygu_alanlari).filter((x) => konuKucuk.includes(x))]);
  const alanSirasi = secenek.alan
    ? [secenek.alan]
    : [...new Set([...duygular].flatMap((x) => v.duygu_alanlari[x] ?? []))];
  const alanlar = (alanSirasi.length ? alanSirasi : Object.keys(v.alanlar)).filter((a) => v.alanlar[a]);

  const uygun = v.imgeler.filter(
    (im) =>
      im.duygular.some((x) => duygular.has(x)) &&
      (!secenek.tur || im.tur === secenek.tur) &&
      (!secenek.alan || im.alan === secenek.alan),
  );
  // Alanlara göre sırayla dağıt, böylece aday listesi tek alana yığılmaz
  const kovalar = new Map<string, ImgeKaydi[]>();
  for (const im of uygun) {
    const k = alanlar.includes(im.alan) ? im.alan : "_diger";
    kovalar.set(k, [...(kovalar.get(k) ?? []), im]);
  }
  const sira = [...alanlar, "_diger"];
  const secilen: ImgeKaydi[] = [];
  const limit = secenek.limit ?? 12;
  for (let tur = 0; secilen.length < limit; tur++) {
    let eklendi = false;
    for (const a of sira) {
      const im = kovalar.get(a)?.[tur];
      if (im && secilen.length < limit) {
        secilen.push(im);
        eklendi = true;
      }
    }
    if (!eklendi) break;
  }

  const kacin = [...duygular].flatMap((x) => {
    const l = v.konu_kelimeleri[x];
    return Array.isArray(l) ? l : [];
  });
  return {
    duygu,
    ...(secenek.konu ? { konu: secenek.konu } : {}),
    alanlar: alanlar.map((a) => ({ alan: a, tanim: v.alanlar[a].tanim, kafiyeIcinKelimeler: v.alanlar[a].kelimeler })),
    adaylar: secilen.map(({ kokler: _k, duygular: _d, ...r }) => r),
    kacinilacakKelimeler: [...new Set(kacin)],
    secimKurallari: SECIM_KURALLARI,
  };
}

/** Bir imge alanının kelimeleri (kafiye_bul'da öne çıkarmak için). */
export function alanKelimeleri(alan: string | string[]): string[] {
  const v = imgeVerisi();
  return (Array.isArray(alan) ? alan : [alan]).flatMap((a) => v.alanlar[a]?.kelimeler ?? []).map(kucukHarf);
}
