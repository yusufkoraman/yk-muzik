// Suno için stil metni ve etiketli sözler üretir.
// Suno'nun herkese açık resmi API'si olmadığı için Suno çağrılmaz; çıktı Suno'ya yapıştırılır.

import { jsonOku } from "./veri.js";
import { sozleriAyristir, kucukHarf, type Bolum } from "./metin.js";
import { muzikOner, type TurOnerisi } from "./yore.js";

export interface SunoVerisi {
  tarzlar: Record<string, TarzKaydi>;
  enstrumanlar: Record<string, { stil: string; intro?: string; durum: string }>;
  makamlar: Record<string, { stil: string; duygular: string[] }>;
  duyguStil: Record<string, string>;
  haricTut: string;
  /** Suno'yu Arap sound'una kaydırdığı görülen ifadeler (küçük harf). */
  araplasmaRiski: string[];
  ipuclari: string[];
}

export interface TarzKaydi {
  stil: string;
  /** Dönem ve prodüksiyon tarifi (hazır tarzlarda). */
  ses?: string;
  vokal: string;
  enstrumanlar: string[];
  /** 0 = BPM yazma. */
  tempo: number;
  usul: string;
  /** Bu tarza özel, genel listeye eklenen Exclude Styles. */
  haricTut?: string;
  /** Sözlerdeki [Intro], [Instrumental Break] ve [Outro] etiketleri. */
  etiketler?: { intro?: string; ara?: string; cikis?: string };
  /** Analizi yapılan referans sanatçı (stil metnine girmez). */
  referans?: string;
  durum: string;
}

export function sunoVerisi(): SunoVerisi {
  return jsonOku<SunoVerisi>("suno.json");
}

export interface SunoGirdi {
  tarz: string;
  duygu?: string;
  enstrumanlar?: string[];
  makam?: string;
  usul?: string;
  tempo?: number;
  vokal?: string;
  soz?: string;
  /** Halk müziği türü (bozlak, horon, ağır zeybek...): makam, usul, tempo ve çalgıyı yoreler.json'dan doldurur. */
  halkTuru?: string;
  /** Yöre ya da il; halkTuru yoksa yörenin duyguya en uygun türü seçilir. */
  yore?: string;
}

export interface SunoCikti {
  stil: string;
  alternatifler: { ad: string; stil: string }[];
  haricTut: string;
  sozler?: string;
  bilinmeyenler: string[];
  /** Stil metninde Suno'yu Arap sound'una kaydırabilecek ifadeler. */
  uyarilar: string[];
  ipuclari: string[];
  /** Tarzın dayandığı referans sanatçı; Suno'ya yazılmaz. */
  referans?: string;
  halkMuzigi?: Pick<TurOnerisi, "tur" | "makamlar" | "usul" | "calgilar" | "baglamaTavri" | "kaynaklar">;
}

// Suno v4.5+ Style kutusu 1000 karaktere kadar alıyor; kısa ve öncelikli tutmak daha iyi sonuç veriyor.
const STIL_SINIRI = 300;

function anahtarBul<T>(sozluk: Record<string, T>, ad: string): string | undefined {
  const a = kucukHarf(ad.trim());
  if (sozluk[a]) return a;
  return Object.keys(sozluk).find((k) => k.startsWith(a) || a.startsWith(k));
}

function birlestir(parcalar: (string | undefined)[], sinir = STIL_SINIRI): string {
  const sonuc: string[] = [];
  let uzunluk = 0;
  for (const p of parcalar) {
    if (!p) continue;
    const ek = (sonuc.length ? 2 : 0) + p.length;
    if (uzunluk + ek > sinir) break;
    sonuc.push(p);
    uzunluk += ek;
  }
  return sonuc.join(", ");
}

const SUNO_ETIKET: Record<Bolum["tur"], string> = {
  kita: "Verse",
  nakarat: "Chorus",
  kopru: "Bridge",
  giris: "Intro",
  cikis: "Outro",
  diger: "Verse",
};

/** halkTuru ya da yöre verildiyse boş alanları halk müziği verisinden doldurur; kullanıcının verdiği değerler korunur. */
function halkMuzigiUygula(g: SunoGirdi, bilinmeyen: string[]): { g: SunoGirdi; oneri?: TurOnerisi; ekStil: string[] } {
  if (!g.halkTuru && !g.yore) return { g, ekStil: [] };
  const sonuc = muzikOner({ tur: g.halkTuru, yore: g.yore, duygu: g.duygu, soz: g.soz }, 1);
  bilinmeyen.push(...sonuc.bilinmeyenler);
  const oneri = sonuc.oneriler[0];
  if (!oneri) return { g, ekStil: [] };
  const serbest = oneri.usul.startsWith("serbest");
  const ekStil = [`${oneri.tur} (${oneri.cins})`];
  if (serbest) ekStil.push("free rhythm, rubato, no drums");
  if (/şelpe/i.test(oneri.baglamaTavri ?? "")) ekStil.push("fingerstyle bağlama (şelpe)");
  return {
    oneri,
    ekStil,
    g: {
      ...g,
      usul: g.usul ?? oneri.sunoUsul,
      tempo: g.tempo ?? oneri.tempo,
      enstrumanlar: g.enstrumanlar?.length ? g.enstrumanlar : oneri.calgilar,
    },
  };
}

export function sunoHazirla(girdi: SunoGirdi): SunoCikti {
  const v = sunoVerisi();
  const bilinmeyen: string[] = [];
  const halk = halkMuzigiUygula(girdi, bilinmeyen);
  const g = halk.g;
  const tarzAnahtar = anahtarBul(v.tarzlar, g.tarz);
  if (!tarzAnahtar) bilinmeyen.push(`tarz: ${g.tarz}`);
  const tarz: TarzKaydi = tarzAnahtar ? v.tarzlar[tarzAnahtar] : { stil: g.tarz, vokal: "", enstrumanlar: [], tempo: 0, usul: "", durum: "" };

  const enstAdlari = g.enstrumanlar?.length ? g.enstrumanlar : tarz.enstrumanlar;
  const enstrumanlar = enstAdlari.map((e) => {
    const k = anahtarBul(v.enstrumanlar, e);
    if (!k) bilinmeyen.push(`enstrüman: ${e}`);
    return k ? { ad: k, ...v.enstrumanlar[k], stil: v.enstrumanlar[k].stil.replace(/\s*\(.*\)$/, "") } : { ad: e, stil: e };
  });

  // Makam yalnızca kullanıcı isterse stile girer: Suno makam adlarını Arap makamlarıyla karıştırıyor.
  const makamAnahtar = g.makam ? anahtarBul(v.makamlar, g.makam) : undefined;
  if (g.makam && !makamAnahtar) bilinmeyen.push(`makam: ${g.makam}`);
  const makam = makamAnahtar ? v.makamlar[makamAnahtar].stil : g.makam;

  const duyguStil = g.duygu ? v.duyguStil[g.duygu] ?? g.duygu : undefined;
  const serbest = halk.oneri?.usul.startsWith("serbest") ?? false;
  const tempo = serbest ? undefined : g.tempo ?? (tarz.tempo || undefined);
  const usul = serbest ? undefined : g.usul ?? (tarz.usul || undefined);
  const vokal = g.vokal ?? tarz.vokal;
  const [ana, ...diger] = enstrumanlar;
  const turkce = /sung in Turkish/i.test(tarz.stil) ? undefined : "sung in Turkish";
  // Halk müziği türü verildiyse tarzın kendi ses tarifi (abdal tavrı vb.) yerine türün tarifi geçer.
  const ses = halk.oneri ? undefined : tarz.ses || undefined;

  const stil = birlestir([
    tarz.stil,
    turkce,
    ses,
    ...halk.ekStil,
    ana?.stil,
    ...diger.map((e) => e.stil),
    duyguStil,
    makam,
    vokal,
    usul,
    tempo ? `${tempo} BPM` : undefined,
  ]);

  const alternatifler = [
    { ad: "sade (az enstrüman, vokal önde)", stil: birlestir([tarz.stil, turkce, ana?.stil, duyguStil, "intimate, minimal arrangement", vokal]) },
    {
      ad: "zengin (dolu düzenleme)",
      stil: birlestir([tarz.stil, turkce, ses, ...enstrumanlar.map((e) => e.stil), duyguStil, "fuller arrangement", vokal, tempo ? `${tempo} BPM` : undefined]),
    },
  ];

  const kucuk = stil.toLocaleLowerCase("tr");
  const uyarilar = v.araplasmaRiski
    .filter((r) => kucuk.includes(r))
    .map((r) => `"${r.trim()}" Suno'yu Arap sound'una kaydırabilir; sonuç Arap gibi gelirse önce bunu çıkar.`);

  let sozler: string | undefined;
  if (g.soz) {
    const bolumler = sozleriAyristir(g.soz);
    const intro = tarz.etiketler?.intro ?? (ana && "intro" in ana && ana.intro ? ana.intro : ana?.stil);
    const parcalar: string[] = [];
    if (intro) parcalar.push(`[Intro: ${intro}]`);
    const sayac: Record<string, number> = {};
    bolumler.forEach((b, i) => {
      let etiket = SUNO_ETIKET[b.tur];
      if (etiket === "Verse") {
        sayac.Verse = (sayac.Verse ?? 0) + 1;
        etiket = `Verse ${sayac.Verse}`;
      }
      parcalar.push(`[${etiket}]\n${b.satirlar.join("\n")}`);
      // İlk nakarattan sonra enstrümantal ara: Türk sound'unun öne çıktığı yer
      if (b.tur === "nakarat" && i < bolumler.length - 1 && !parcalar.some((p) => p.startsWith("[Instrumental"))) {
        parcalar.push(`[Instrumental Break: ${tarz.etiketler?.ara ?? (diger[0] ?? ana)?.stil ?? "instrumental"}]`);
      }
    });
    parcalar.push(`[Outro: ${tarz.etiketler?.cikis ?? `${ana?.stil ?? "instrumental"}, fade out`}]`, "[End]");
    sozler = parcalar.join("\n\n");
  }

  return {
    stil,
    alternatifler,
    haricTut: tarz.haricTut ? `${v.haricTut}, ${tarz.haricTut}` : v.haricTut,
    ...(sozler ? { sozler } : {}),
    bilinmeyenler: bilinmeyen,
    uyarilar,
    ipuclari: v.ipuclari,
    ...(tarz.referans ? { referans: tarz.referans } : {}),
    ...(halk.oneri
      ? {
          halkMuzigi: {
            tur: halk.oneri.tur,
            makamlar: halk.oneri.makamlar,
            usul: halk.oneri.usul,
            calgilar: halk.oneri.calgilar,
            ...(halk.oneri.baglamaTavri ? { baglamaTavri: halk.oneri.baglamaTavri } : {}),
            kaynaklar: halk.oneri.kaynaklar,
          },
        }
      : {}),
  };
}
