// Tüm kontrolleri tek raporda toplar.

import { sozleriAyristir, type Bolum } from "./metin.js";
import { bolumHeceAnaliz, bolumEslesme, durakKontrol } from "./hece.js";
import { bolumKafiye, desenKontrol, zayifKafiye, type DesenSonucu } from "./kafiye.js";
import { bolumImge, bolumSezdirme } from "./imge.js";
import { bolumAhenk } from "./ahenk.js";
import { bolumKlise } from "./klise.js";
import { bolumDuygu, duyguGecisleri } from "./duygu.js";
import { yapiSablonu, durakOner, BICIM_TANIMLARI, type Tarz, type Bicim } from "./yapi.js";

export interface DenetimGirdi {
  soz: string;
  tarz?: Tarz;
  olcu?: number;
  /** Nazım biçimi: hece ölçüsünü, durağı ve kafiye düzenini belirler */
  bicim?: Bicim;
  anaDuygu?: string;
  /** Bölüm etiketi → hedef duygu, örn. {"Kıta 1": "özlem", "Nakarat": "isyan"} */
  duyguHaritasi?: Record<string, string>;
}

export interface Bulgu {
  oncelik: "yüksek" | "orta" | "düşük";
  bolum: string;
  satir?: number;
  alan: "hece" | "yapı" | "kafiye" | "biçim" | "ahenk" | "klişe" | "duygu" | "imge" | "sezdirme";
  mesaj: string;
}

const CEZA: Record<Bulgu["oncelik"], number> = { yüksek: 6, orta: 3, düşük: 1 };

export function sozDenetle(g: DenetimGirdi) {
  const bolumler = sozleriAyristir(g.soz);
  const bulgular: Bulgu[] = [];
  const bicim = g.bicim ? BICIM_TANIMLARI[g.bicim] : undefined;
  const olcu = g.olcu ?? bicim?.hece;
  const sablon = g.tarz ? yapiSablonu(g.tarz, { olcu: g.olcu, bicim: g.bicim }) : undefined;

  // Hedef hece yalnızca ölçü (ya da biçim) verilirse zorunlu; yoksa bölümün kendi ortancası esas alınır
  const hedefHece = (_b: Bolum) => olcu;
  const durak = g.olcu ? durakOner(g.olcu) : bicim?.durak;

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
    if (sablon && !olcu) {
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
    if (r.not && !bicim) bulgular.push({ oncelik: "orta", bolum: b.etiket, alan: "kafiye", mesaj: `${r.not} (şu an: ${r.duzen})` });
    if (!bicim) {
      for (const e of r.eslesmeler) {
        if (zayifKafiye(e)) {
          bulgular.push({
            oncelik: "düşük",
            bolum: b.etiket,
            satir: e.satirlar[1],
            alan: "kafiye",
            mesaj: `${e.satirlar[0]}. ve ${e.satirlar[1]}. satırın kafiyesi zayıf (${e.tur}${e.redif ? `, redif "${e.redif}"` : ""}). Kökte de ortak ses ara; kafiye_bul'a imge alanını ver.`,
          });
        }
      }
    }
    return r;
  });

  // Nazım biçimi: kafiye düzeni
  const bicimRaporlari: (DesenSonucu & { bolum: string })[] = [];
  if (bicim && g.bicim) {
    for (const b of benzersiz) {
      if (b.tur !== "kita" && b.tur !== "nakarat") continue;
      const desenler = b.tur === "nakarat" ? bicim.nakarat : bicim.kita;
      const r = desenKontrol(b, desenler);
      bicimRaporlari.push({ bolum: b.etiket, ...r });
      if (!r.uyuyor) {
        const ciftler = r.eksik.map(([x, y]) => `${x}-${y}`).join(", ");
        bulgular.push({
          oncelik: "orta",
          bolum: b.etiket,
          alan: "biçim",
          mesaj: `${g.bicim} düzenine (${desenler.join(" / ")}) uymuyor. En yakın düzen ${r.desen}; kafiyelenmesi gereken satırlar: ${ciftler}.`,
        });
      }
      for (const z of r.zayif) {
        bulgular.push({
          oncelik: "orta",
          bolum: b.etiket,
          satir: z.satirlar[1],
          alan: "kafiye",
          mesaj: `${z.kelimeler}: zayıf kafiye (${z.tur}). Yalnızca ek ya da ünlü benzerliği yetmez; kökte ortak ses bul (kafiye_bul, alan ile).`,
        });
      }
    }
  }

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

  // İmge: her bölümde en az bir söz sanatı; ama her satırda benzetme değil
  const imgeRaporlari = benzersiz.map((b) => {
    const r = bolumImge(b);
    if ((b.tur === "kita" || b.tur === "nakarat") && r.figurluSatir === 0) {
      bulgular.push({
        oncelik: "orta",
        bolum: b.etiket,
        alan: "imge",
        mesaj: "Bu bölümde hiç benzetme, mecaz, kişileştirme ya da deyim yakalanmadı; satırlar düz anlatım gibi. Bir satırı imgeye çevir (imge_oner). Araç gözden kaçırmış olabilir: bilinçli bir mecaz varsa bırak.",
      });
    }
    const benzetme = r.figurler.filter((f) => f.tur === "benzetme").length;
    if (benzetme >= 3 && benzetme >= r.satirSayisi - 1) {
      bulgular.push({ oncelik: "düşük", bolum: b.etiket, alan: "imge", mesaj: "Neredeyse her satırda 'gibi' benzetmesi var; yapmacık durur. Bazılarını mecaza (gibi'siz) ya da düz ama güçlü bir ayrıntıya çevir." });
    }
    return r;
  });

  // Sezdirme: konu ve duygu adıyla söylenmesin
  const sezdirme = benzersiz.flatMap(bolumSezdirme);
  for (const z of sezdirme.filter((x) => x.tur === "duygu adı")) {
    bulgular.push({ oncelik: "orta", bolum: z.bolum, satir: z.satir, alan: "sezdirme", mesaj: `"${z.ifade}" duyguyu adıyla söylüyor. Söyleme, göster: bu duyguyu yaşatan bir an ya da imge yaz.` });
  }
  const konuK = sezdirme.filter((x) => x.tur === "konu kelimesi");
  for (const z of konuK) {
    bulgular.push({
      oncelik: konuK.length >= 2 ? "orta" : "düşük",
      bolum: z.bolum,
      satir: z.satir,
      alan: "sezdirme",
      mesaj: `"${z.ifade}" konuyu (${z.konu}) adıyla söylüyor${konuK.length >= 2 ? ` (şarkıda ${konuK.length} konu kelimesi var)` : ""}. Konu kelimeleri en fazla bir kez geçsin, tercihen hiç; konuyu imgeyle sezdir.`,
    });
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
    imge: imgeRaporlari.map((r) => ({ bolum: r.bolum, figurluSatir: r.figurluSatir, figurler: r.figurler })),
    sezdirme,
    ...(bicimRaporlari.length ? { bicim: bicimRaporlari.map((r) => ({ bolum: r.bolum, desen: r.desen, uyuyor: r.uyuyor, eksik: r.eksik, zayif: r.zayif })) } : {}),
    ...(sablon ? { sablon: sablon.bolumler } : {}),
    hatirlatma: "Puan yalnızca ölçülebilir şeylere bakar. İmge tespiti işaretlere ve sözlüğe dayanır, mecazı gerçekten anlamaz. Anlamın, imgenin ve duygunun doğal olup olmadığına sesli okuyarak karar ver; sadece işaretli satırları değiştir.",
  };
}
