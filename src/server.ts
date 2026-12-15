#!/usr/bin/env node
// yk-muzik MCP sunucusu (stdio).

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

import { sozleriAyristir } from "./metin.js";
import { bolumHeceAnaliz, bolumEslesme } from "./hece.js";
import { bolumKafiye, kafiyeBul } from "./kafiye.js";
import { bolumAhenk } from "./ahenk.js";
import { bolumKlise } from "./klise.js";
import { bolumDuygu, duyguGecisleri, duyguHaritasiOlustur, duyguListesi } from "./duygu.js";
import { yapiSablonu, TARZLAR, BICIMLER } from "./yapi.js";
import { imgeOner, alanListesi, IMGE_TURLERI } from "./imge.js";
import { sunoHazirla, sunoVerisi } from "./suno.js";
import { sozDenetle } from "./denetle.js";
import { muzikOner, turListesi, yoreVerisi, HAREKETLER } from "./yore.js";

const server = new McpServer({ name: "yk-muzik", version: "0.3.0" });

const json = (veri: unknown) => ({ content: [{ type: "text" as const, text: JSON.stringify(veri, null, 2) }] });

const SOZ = z
  .string()
  .describe("Şarkı sözleri. Bölümleri [Kıta 1], [Nakarat], [Kıta 2] gibi köşeli parantezle etiketle. / Lyrics with [Section] tags.");
const TARZ = z.enum(TARZLAR).describe("Tarz / genre");
const BICIM = z
  .enum(BICIMLER)
  .describe("Nazım biçimi: koşma (11'li, abab), mani (7'li, aaxa), semai (8'li, abab), türkü (8'li, aaab + bağlama). Hece ölçüsünü, durağı ve kafiye düzenini belirler. / Turkish folk verse form");
const DUYGU = z.string().describe(`Duygu / emotion. Örnekler: ${"aşk, ayrılık, özlem, gurbet, isyan, öfke, sitem, umut, kabulleniş, yalnızlık, coşku, nostalji"}`);

server.registerTool(
  "hece_analiz",
  {
    title: "Hece analizi / Syllable analysis",
    description:
      "Her satırın hecelerini, hece sayısını ve açık/kapalı hece desenini verir; hedeften sapan satırları ve kıtalar arası uyumsuzluğu işaretler. Counts Turkish syllables per line and flags lines that won't fit the melody.",
    inputSchema: { soz: SOZ, hedef_hece: z.number().int().min(3).max(20).optional().describe("Satır başına hedef hece / target syllables per line") },
  },
  async ({ soz, hedef_hece }) => {
    const bolumler = sozleriAyristir(soz);
    const kitalar = bolumler.filter((b) => b.tur === "kita");
    return json({
      bolumler: bolumler.map((b) => bolumHeceAnaliz(b, hedef_hece)),
      kitaEslesmesi: kitalar.slice(1).flatMap((k) => bolumEslesme(kitalar[0], k)),
    });
  },
);

server.registerTool(
  "yapi_sablonu",
  {
    title: "Yapı şablonu / Song structure template",
    description:
      "Tarza göre bölüm sırası, satır sayısı, satır başına hedef hece ve durak verir; biçim verilirse (koşma, mani, semai, türkü) her bölümün kafiye düzenini de verir. Yazmaya başlamadan önce çağır. Returns section layout, target syllables and (with a verse form) rhyme scheme.",
    inputSchema: {
      tarz: TARZ,
      bicim: BICIM.optional(),
      olcu: z.number().int().min(4).max(16).optional().describe("Hece ölçüsü (7, 8, 11...) / fixed syllable meter"),
      satir_sayisi: z.number().int().min(2).max(16).optional().describe("Kıta başına satır / lines per verse"),
    },
  },
  async ({ tarz, olcu, satir_sayisi, bicim }) => json(yapiSablonu(tarz, { olcu, satirSayisi: satir_sayisi, bicim })),
);

server.registerTool(
  "kafiye_bul",
  {
    title: "Kafiye bul / Find rhymes",
    description:
      "Bir kelimeyle kafiyeli, günlük dilde sık kullanılan Türkçe kelimeler önerir; redif ve kafiye kısmını ayırır. Alan verilirse (ev, kuş, yol...) şarkının imge dünyasındaki kelimeleri öne çıkarır, böylece kafiye anlamı bozmaz. Suggests common Turkish rhymes, optionally favoring words from the song's image field.",
    inputSchema: {
      kelime: z.string().describe("Kafiye aranacak kelime / word"),
      tur: z.enum(["yarım", "tam", "zengin"]).optional().describe("En az kafiye türü (varsayılan tam) / minimum rhyme strength"),
      hece: z.number().int().min(1).max(8).optional().describe("Sadece bu hece sayısındaki kelimeler / only words with this many syllables"),
      limit: z.number().int().min(1).max(100).optional(),
      alan: z
        .union([z.string(), z.array(z.string())])
        .optional()
        .describe(`İmge alanı, öne çıkarılacak kelimeler için: ${"ev, doğa, mevsim, kuş, yol, beden, zaman, ateş, su, eşya, şehir"}`),
    },
  },
  async ({ kelime, tur, hece, limit, alan }) => json(kafiyeBul(kelime, { tur, hece, limit, alan })),
);

server.registerTool(
  "kafiye_kontrol",
  {
    title: "Kafiye kontrolü / Rhyme scheme check",
    description: "Her bölümün kafiye düzenini (aaba, abab...), redifleri ve kafiyesiz satırları çıkarır. Detects rhyme scheme per section.",
    inputSchema: { soz: SOZ },
  },
  async ({ soz }) => json(sozleriAyristir(soz).map(bolumKafiye)),
);

server.registerTool(
  "ahenk_kontrol",
  {
    title: "Ses ahengi / Singability check",
    description:
      "Söylemesi zor ünsüz yığınlarını, çok uzun kelimeleri, nakaratta sert ünsüzle biten satırları ve gereksiz tekrarları bulur. Flags hard-to-sing spots.",
    inputSchema: { soz: SOZ },
  },
  async ({ soz }) => json(sozleriAyristir(soz).flatMap(bolumAhenk)),
);

server.registerTool(
  "cliche_kontrol",
  {
    title: "Klişe kontrolü / Cliché check",
    description: "Klişe ve İngilizceden çeviri kokan kalıpları yakalar, yerine ne düşünülebileceğini söyler. Catches clichés and translated-sounding phrases.",
    inputSchema: { soz: SOZ },
  },
  async ({ soz }) => json(sozleriAyristir(soz).flatMap(bolumKlise)),
);

server.registerTool(
  "duygu_haritasi",
  {
    title: "Duygu haritası / Emotion map",
    description:
      "Ana duyguya göre her bölümün duygusunu ve somut Türkçe imge önerilerini verir. Yazmadan önce çağır. Plans the emotional arc per section with concrete imagery.",
    inputSchema: {
      ana_duygu: DUYGU,
      konu: z.string().optional().describe("Şarkının konusu / topic"),
      bolumler: z.array(z.string()).optional().describe("Bölüm adları (varsayılan Kıta 1, Nakarat, Kıta 2)"),
    },
  },
  async ({ ana_duygu, konu, bolumler }) => json({ ...duyguHaritasiOlustur(ana_duygu, konu, bolumler), mevcutDuygular: duyguListesi() }),
);

server.registerTool(
  "imge_oner",
  {
    title: "İmge öner / Suggest imagery",
    description:
      "Duyguya (ve konuya) göre benzetme, mecaz, kişileştirme, kinaye ve deyim adayları önerir; imge alanlarını, kafiye için alan kelimelerini, kaçınılacak konu kelimelerini ve seçim kurallarını verir. Yazmadan önce çağır. Suggests similes, metaphors, personification and Turkish idioms by emotion.",
    inputSchema: {
      duygu: DUYGU,
      konu: z.string().optional().describe("Şarkının konusu / topic"),
      alan: z.string().optional().describe(`Tek bir imge alanıyla sınırla: ${"ev, doğa, mevsim, kuş, yol, beden, zaman, ateş, su, eşya, şehir"}`),
      tur: z.enum(IMGE_TURLERI).optional().describe("Sadece bu tür: benzetme, mecaz, kişileştirme, kinaye, deyim"),
      limit: z.number().int().min(1).max(50).optional(),
    },
  },
  async ({ duygu, konu, alan, tur, limit }) => json({ ...imgeOner(duygu, { konu, alan, tur, limit }), mevcutAlanlar: alanListesi() }),
);

server.registerTool(
  "duygu_kontrol",
  {
    title: "Duygu kontrolü / Emotion consistency",
    description:
      "Her bölümde hangi duygu kelimelerinin geçtiğini, hedef duyguyla çatışan satırları ve bölümler arası sert geçişleri bulur. Checks emotional consistency.",
    inputSchema: {
      soz: SOZ,
      harita: z.record(z.string(), z.string()).optional().describe('Bölüm → duygu, ör. {"Kıta 1":"özlem","Nakarat":"isyan"}'),
      ana_duygu: DUYGU.optional(),
    },
  },
  async ({ soz, harita, ana_duygu }) => {
    const bolumler = sozleriAyristir(soz);
    let h = harita;
    if (!h && ana_duygu) {
      const d = duyguHaritasiOlustur(ana_duygu, undefined, bolumler.map((b) => b.etiket));
      h = Object.fromEntries(d.bolumler.map((x) => [x.bolum, x.duygu]));
    }
    const raporlar = bolumler.map((b) => bolumDuygu(b, h?.[b.etiket]));
    return json({ bolumler: raporlar, gecisler: duyguGecisleri(raporlar) });
  },
);

server.registerTool(
  "soz_denetle",
  {
    title: "Söz denetimi / Full lyric audit",
    description:
      "Hece, yapı, kafiye, nazım biçimi, ahenk, klişe, imge (benzetme, mecaz, deyim), sezdirme (konuyu ve duyguyu adıyla söyleme) ve duygu kontrollerini tek raporda verir; öncelikli bulgular ve 0-100 puan. Yazdıktan sonra çağır, sadece işaretli satırları düzelt. Runs all checks at once.",
    inputSchema: {
      soz: SOZ,
      tarz: TARZ.optional(),
      bicim: BICIM.optional(),
      olcu: z.number().int().min(4).max(16).optional().describe("Hece ölçüsü / syllable meter"),
      ana_duygu: DUYGU.optional(),
      duygu_haritasi: z.record(z.string(), z.string()).optional(),
    },
  },
  async ({ soz, tarz, bicim, olcu, ana_duygu, duygu_haritasi }) =>
    json(sozDenetle({ soz, tarz, bicim, olcu, anaDuygu: ana_duygu, duyguHaritasi: duygu_haritasi })),
);

server.registerTool(
  "suno_hazirla",
  {
    title: "Suno'ya hazırla / Prepare for Suno",
    description:
      "Suno'nun Style kutusuna yapıştırılacak stil metnini, Exclude Styles metnini ve [Intro: ...] gibi etiketlenmiş sözleri üretir. Hazır tarzlar pop, türkü ve arabesk referans sanatçı analizine dayanır ve Arap sound'una kaydıran ifadeleri kullanmaz; riskli bir ifade istenirse uyarilar alanında söyler. Builds a Suno style prompt and tagged lyrics for Turkish sounds.",
    inputSchema: {
      tarz: z.string().optional().describe(`Tarz: ${Object.keys(sunoVerisi().tarzlar).join(", ")}. halk_turu verilirse varsayılan türkü.`),
      duygu: z.string().optional(),
      enstrumanlar: z.array(z.string()).optional().describe("İlk yazılan ana enstrüman olur / first is the lead"),
      makam: z.string().optional().describe(`Makam: ${Object.keys(sunoVerisi().makamlar).join(", ")}`),
      usul: z.string().optional().describe("Ör. 9/8, 4/4, aksak"),
      tempo: z.number().int().min(40).max(200).optional(),
      vokal: z.string().optional().describe("Ör. female vocal, emotional male vocal"),
      soz: SOZ.optional(),
      halk_turu: z.string().optional().describe(`Halk müziği türü; makam, usul, tempo ve çalgıyı kaynaklı veriden doldurur: ${turListesi().join(", ")}`),
      yore: z.string().optional().describe("Yöre ya da il (ege, teke, kırşehir, trabzon...)"),
    },
  },
  async ({ halk_turu, yore, tarz, ...g }) =>
    json(sunoHazirla({ ...g, tarz: tarz ?? (halk_turu || yore ? "türkü" : "pop"), halkTuru: halk_turu, yore })),
);

server.registerTool(
  "muzik_oner",
  {
    title: "Makam, usul ve yöre öner / Suggest makam, rhythm and regional style",
    description:
      "Sözün duygusuna, hece ölçüsüne ve yöresine göre halk müziği türü (bozlak, maya, zeybek, horon...), makam (dizi), usul, tempo, çalgılar ve bağlama tavrı (şelpe, çırpma, taktırma) önerir; her öneri akademik kaynak künyesiyle gelir. Söz verilirse duygu ve baskın hece sözden çıkarılır. Sonra suno_hazirla'ya halk_turu ile geçir. Suggests Turkish folk genre, makam, usul, instruments and playing style from lyrics, emotion and region, with sources.",
    inputSchema: {
      soz: SOZ.optional(),
      duygu: DUYGU.optional(),
      yore: z.string().optional().describe(`Yöre ya da il. Yöreler: ${Object.keys(yoreVerisi().yoreler).join(", ")}`),
      tur: z.string().optional().describe(`Belirli bir türü anlatmak için: ${turListesi().join(", ")}`),
      hareket: z.enum(HAREKETLER).optional().describe("ağır = uzun hava / ağır hava, oyun = oyun havası"),
    },
  },
  async (g) => json(muzikOner(g)),
);

server.registerPrompt(
  "sarki_yaz",
  {
    title: "Şarkı yaz",
    description: "Planla, yaz, denetle, düzelt, Suno'ya hazırla akışını başlatır.",
    argsSchema: {
      konu: z.string().describe("Konu ya da hikâye"),
      tarz: z.string().optional(),
      duygu: z.string().optional(),
      bicim: z.string().optional().describe("koşma, mani, semai, türkü"),
      enstrumanlar: z.string().optional().describe("Virgülle: klarnet, kanun, bağlama"),
    },
  },
  ({ konu, tarz, duygu, bicim, enstrumanlar }) => ({
    messages: [
      {
        role: "user",
        content: {
          type: "text",
          text: `Türkçe bir şarkı yazalım.
Konu: ${konu}
Tarz: ${tarz ?? "sen öner"}
Ana duygu: ${duygu ?? "konudan çıkar"}
Nazım biçimi: ${bicim ?? "tarza göre seç (koşma, mani, semai, türkü)"}
Enstrümanlar: ${enstrumanlar ?? "tarza göre öner"}

Adımlar:
1. yapi_sablonu (biçimle), duygu_haritasi ve imge_oner araçlarıyla bölümleri, hedef heceleri, kafiye düzenini, her bölümün duygusunu ve şarkının TEK ana imge alanını planla.
2. Sözleri [Kıta 1], [Nakarat], [Kıta 2], [Nakarat] etiketleriyle yaz. Konuşma dili; konuyu ve duyguyu adıyla söyleme, imgeyle sezdir; her kıtada en az bir benzetme ya da mecaz, nakaratta bir kinaye ya da deyim; kökte gerçek kafiye. Klişe yok, telifli söz yok.
3. soz_denetle ile (biçim vererek) denetle; yalnızca işaretli satırları düzelt. En fazla 3 tur.
4. suno_hazirla ile stil metnini ve etiketli sözleri çıkar.
5. Sonucu göster: sözler, Suno stil metni, hariç tutulacaklar ve kısa bir not.`,
        },
      },
    ],
  }),
);

server.registerPrompt(
  "suno_sound",
  {
    title: "Suno Türk sound'u",
    description: "Sadece Suno stil metni hazırlar (klarnet, keman, kanun, bağlama, makam, usul).",
    argsSchema: { tarz: z.string(), duygu: z.string().optional(), enstrumanlar: z.string().optional() },
  },
  ({ tarz, duygu, enstrumanlar }) => ({
    messages: [
      {
        role: "user",
        content: {
          type: "text",
          text: `suno_hazirla aracıyla "${tarz}" tarzında${duygu ? `, ${duygu} duygusunda` : ""} bir Suno stil metni hazırla${
            enstrumanlar ? `; enstrümanlar: ${enstrumanlar}` : ""
          }. Ana metni, iki alternatifi ve Exclude Styles kutusuna yazılacakları ver. Her denemede tek bir şeyi değiştirmemi hatırlat.`,
        },
      },
    ],
  }),
);

const transport = new StdioServerTransport();
await server.connect(transport);
