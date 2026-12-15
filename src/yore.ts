// Söze, duyguya ve yöreye göre halk müziği türü, makam (dizi), usul, çalgı ve bağlama tavrı önerir.
// Veri: data/yoreler.json (kaynaklı). Suno ifadeleri: data/suno.json.

import { jsonOku } from "./veri.js";
import { kucukHarf, sozleriAyristir } from "./metin.js";
import { satirAnaliz } from "./hece.js";
import { satirDuygulari } from "./duygu.js";
import type { SunoVerisi } from "./suno.js";

interface TurKaydi {
  cins: "uzun hava" | "oyun havası" | "türkü";
  yoreler: string[];
  usul: string;
  sunoUsul?: string;
  tempo?: number;
  diziler: [string, number][];
  konular?: Record<string, number>;
  hece: number[];
  karakter: string;
  calgilar: string[];
  tavir?: string;
  guven: "kaynak" | "genel";
  kaynak: string[];
}

interface YoreVerisi {
  kaynaklar: Record<string, { kunye: string; url: string }>;
  ayaklar: { not: string } & Record<string, { yakin: string[]; aciklama: string; kaynak: string } | string>;
  turler: Record<string, TurKaydi>;
  yoreler: Record<string, { iller: string[]; not?: string }>;
  duygular: { not: string } & Record<string, { turler: string[]; dayanak: "konu" | "genel" } | string>;
}

export function yoreVerisi(): YoreVerisi {
  return jsonOku<YoreVerisi>("yoreler.json");
}

export const HAREKETLER = ["ağır", "oyun"] as const;
export type Hareket = (typeof HAREKETLER)[number];

export interface OneriGirdi {
  duygu?: string;
  /** Yöre adı (ege, teke...) ya da il (kırşehir, trabzon...) */
  yore?: string;
  /** Tür adı (bozlak, horon...) verilirse doğrudan o tür anlatılır. */
  tur?: string;
  /** ağır = uzun hava / ağır havalar, oyun = oyun havaları */
  hareket?: Hareket;
  soz?: string;
}

export interface TurOnerisi {
  tur: string;
  cins: string;
  puan: number;
  nedenler: string[];
  yoreler: string[];
  makamlar: { makam: string; eserSayisi?: number; ayakAdi?: string }[];
  usul: string;
  sunoUsul?: string;
  tempo?: number;
  calgilar: string[];
  baglamaTavri?: string;
  karakter: string;
  heceOlcusu: number[];
  sunoStil: string;
  guven: "kaynak" | "genel";
  kaynaklar: { kunye: string; url: string }[];
}

export interface OneriCikti {
  cikarim: { duygu?: string; duyguKaynagi?: "girdi" | "söz"; yore?: string; baskinHece?: number; hareket?: Hareket };
  oneriler: TurOnerisi[];
  bilinmeyenler: string[];
  notlar: string[];
}

/** Yöre adını ya da ili yöre anahtarına çevirir. */
export function yoreBul(ad: string): string | undefined {
  const v = yoreVerisi();
  const a = kucukHarf(ad.trim());
  if (v.yoreler[a]) return a;
  const yore = Object.keys(v.yoreler).find((k) => k.startsWith(a) || a.startsWith(k.split(" ")[0]));
  if (yore) return yore;
  return Object.entries(v.yoreler).find(([, y]) => y.iller.includes(a))?.[0];
}

function turBul(ad: string): string | undefined {
  const v = yoreVerisi();
  const a = kucukHarf(ad.trim());
  if (v.turler[a]) return a;
  return Object.keys(v.turler).find((k) => k.startsWith(a) || a.startsWith(k));
}

function ayakAdi(makam: string): string | undefined {
  const { ayaklar } = yoreVerisi();
  const bulunan = Object.entries(ayaklar).filter(
    ([k, a]) => k !== "not" && typeof a !== "string" && a.yakin.includes(makam),
  );
  return bulunan.length ? bulunan.map(([k]) => k).join(" / ") : undefined;
}

function sozCikarimi(soz: string): { baskinHece?: number; duygu?: string } {
  const satirlar = sozleriAyristir(soz).flatMap((b) => b.satirlar);
  if (!satirlar.length) return {};
  const sayac = new Map<number, number>();
  const duyguSayac = new Map<string, number>();
  for (const s of satirlar) {
    const n = satirAnaliz(s).heceSayisi;
    sayac.set(n, (sayac.get(n) ?? 0) + 1);
    for (const [d, kokler] of Object.entries(satirDuygulari(s))) duyguSayac.set(d, (duyguSayac.get(d) ?? 0) + kokler.length);
  }
  const enCok = <K>(m: Map<K, number>) => [...m.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
  return { baskinHece: enCok(sayac), duygu: enCok(duyguSayac) };
}

function heceUyar(olculer: number[], hece: number): boolean {
  return olculer.some((o) => Math.abs(o - hece) <= 1);
}

function sunoStilKur(tur: string, t: TurKaydi): string {
  const s = jsonOku<SunoVerisi>("suno.json");
  const parcalar: string[] = [`Turkish folk, ${tur === "türkü" ? "türkü" : `${tur} (${t.cins})`}`, "sung in Turkish"];
  for (const c of t.calgilar.slice(0, 2)) parcalar.push(s.enstrumanlar[c]?.stil ?? c);
  if (/şelpe/i.test(t.tavir ?? "")) parcalar.push(s.enstrumanlar["şelpe bağlama"].stil);
  const ilkMakam = t.diziler[0]?.[0];
  if (ilkMakam && s.makamlar[ilkMakam]) parcalar.push(s.makamlar[ilkMakam].stil);
  if (t.usul.startsWith("serbest")) parcalar.push("free rhythm, rubato, no drums");
  else if (t.sunoUsul) parcalar.push(`${t.sunoUsul} meter`);
  if (t.tempo) parcalar.push(`${t.tempo} BPM`);
  return parcalar.join(", ");
}

export function muzikOner(g: OneriGirdi, adet = 3): OneriCikti {
  const v = yoreVerisi();
  const bilinmeyen: string[] = [];
  const notlar: string[] = [v.ayaklar.not];

  const yore = g.yore ? yoreBul(g.yore) : undefined;
  if (g.yore && !yore) bilinmeyen.push(`yöre: ${g.yore} (bilinen: ${Object.keys(v.yoreler).join(", ")})`);
  const istenenTur = g.tur ? turBul(g.tur) : undefined;
  if (g.tur && !istenenTur) bilinmeyen.push(`tür: ${g.tur} (bilinen: ${Object.keys(v.turler).join(", ")})`);

  const soz = g.soz ? sozCikarimi(g.soz) : {};
  const duygu = g.duygu ? kucukHarf(g.duygu.trim()) : soz.duygu;
  const duyguKaydi = duygu ? v.duygular[duygu] : undefined;
  if (duygu && (!duyguKaydi || typeof duyguKaydi === "string")) bilinmeyen.push(`duygu: ${duygu}`);
  const duyguTurleri = duyguKaydi && typeof duyguKaydi !== "string" ? duyguKaydi.turler : [];
  if (duyguKaydi && typeof duyguKaydi !== "string" && duyguKaydi.dayanak === "genel") {
    notlar.push(`'${duygu}' duygusundan türe geçiş yaygın yoruma dayanıyor, kaynakla doğrulanmadı.`);
  }

  const adaylar = istenenTur ? [istenenTur] : Object.keys(v.turler);
  const oneriler: TurOnerisi[] = adaylar.map((ad) => {
    const t = v.turler[ad];
    let puan = 0;
    const nedenler: string[] = [];
    if (istenenTur) nedenler.push("istenen tür");
    if (yore && t.yoreler.includes(yore)) {
      puan += 3;
      nedenler.push(`${yore} yöresinin türü`);
    }
    const di = duyguTurleri.indexOf(ad);
    if (di >= 0) {
      puan += 3 - Math.min(di, 2) * 0.5;
      nedenler.push(`'${duygu}' duygusuna uygun`);
    }
    if (g.hareket) {
      const agirMi = t.cins === "uzun hava" || ad === "ağır zeybek";
      if ((g.hareket === "ağır") === agirMi) {
        puan += 1.5;
        nedenler.push(g.hareket === "ağır" ? "ağır hava" : "oyun havası");
      } else puan -= 2;
    }
    if (soz.baskinHece && heceUyar(t.hece, soz.baskinHece)) {
      puan += 1;
      nedenler.push(`sözün ${soz.baskinHece}'li hece ölçüsüne uygun`);
    }
    if (t.guven === "kaynak") puan += 0.25;
    return {
      tur: ad,
      cins: t.cins,
      puan,
      nedenler,
      yoreler: t.yoreler,
      makamlar: t.diziler.slice(0, 4).map(([makam, n]) => ({
        makam,
        ...(n ? { eserSayisi: n } : {}),
        ...(ayakAdi(makam) ? { ayakAdi: ayakAdi(makam) } : {}),
      })),
      usul: t.usul,
      ...(t.sunoUsul ? { sunoUsul: t.sunoUsul } : {}),
      ...(t.tempo ? { tempo: t.tempo } : {}),
      calgilar: t.calgilar,
      ...(t.tavir ? { baglamaTavri: t.tavir } : {}),
      karakter: t.karakter,
      heceOlcusu: t.hece,
      sunoStil: sunoStilKur(ad, t),
      guven: t.guven,
      kaynaklar: t.kaynak.map((k) => v.kaynaklar[k]).filter(Boolean),
    };
  });

  oneriler.sort((a, b) => b.puan - a.puan);
  const secilen = istenenTur ? oneriler : oneriler.filter((o) => o.nedenler.length).slice(0, adet);
  if (!secilen.length) notlar.push("Duygu, yöre ya da söz verilmedi; öneri için en az birini ver.");
  if (secilen.some((o) => !o.makamlar.length)) notlar.push("Bazı türler için kaynakta dizi verisi yok; makamı yakın türden ya da kulaktan seç.");
  if (secilen.some((o) => o.makamlar.length && o.makamlar.every((m) => !m.eserSayisi))) {
    notlar.push("Eser sayısı olmayan makamlar kaynakta sayısız, sıralı olmadan geçiyor.");
  }
  notlar.push("Suno çeyrek sesleri tam çalamaz; makam adı ezginin rengini yönlendirir ama birebir makam beklemeyin.");

  return {
    cikarim: {
      ...(duygu ? { duygu, duyguKaynagi: g.duygu ? "girdi" : "söz" } : {}),
      ...(yore ? { yore } : {}),
      ...(soz.baskinHece ? { baskinHece: soz.baskinHece } : {}),
      ...(g.hareket ? { hareket: g.hareket } : {}),
    } as OneriCikti["cikarim"],
    oneriler: secilen,
    bilinmeyenler: bilinmeyen,
    notlar,
  };
}

export function turListesi(): string[] {
  return Object.keys(yoreVerisi().turler);
}
