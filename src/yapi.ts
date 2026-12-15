// Tarza göre şarkı yapısı ve satır başına hedef hece.

export const TARZLAR = ["pop", "arabesk", "türkü", "rock", "rap", "fantezi", "sanat", "roman", "anadolu rock"] as const;
export type Tarz = (typeof TARZLAR)[number];

export const BICIMLER = ["koşma", "mani", "semai", "türkü"] as const;
export type Bicim = (typeof BICIMLER)[number];

export interface BicimTanimi {
  hece: number;
  durak: string;
  /** Kabul edilen kafiye düzenleri. Aynı harf kafiyeli satırlar, x serbest satır. */
  kita: string[];
  nakarat: string[];
  not: string;
}

export const BICIM_TANIMLARI: Record<Bicim, BicimTanimi> = {
  koşma: {
    hece: 11,
    durak: "6+5 / 4+4+3",
    kita: ["abab", "xaxa", "aaab"],
    nakarat: ["aaxa", "aaab", "aaaa"],
    not: "Halk şiirinin en yaygın biçimi. İlk dörtlük abab ya da xaxa; sonraki dörtlüklerde ilk üç satır kendi arasında, son satır ilk dörtlüğe bağlanır (cccb). Şarkıda nakarat bu bağlantıyı taşıyabilir. Redif çok yaygın ve doğal.",
  },
  mani: {
    hece: 7,
    durak: "4+3",
    kita: ["aaxa"],
    nakarat: ["aaxa"],
    not: "Dört satır, 7'li hece. 1, 2 ve 4. satırlar kafiyeli, 3. satır serbest. İlk iki satır çoğu zaman bir imge ya da ortam kurar; asıl söz son iki satırda söylenir.",
  },
  semai: {
    hece: 8,
    durak: "4+4",
    kita: ["abab", "xaxa", "aaab"],
    nakarat: ["aaxa", "aaab", "aaaa"],
    not: "8'li hece, ezgiyle söylenmeye en yatkın biçim. Kafiye düzeni koşma gibi; satırlar daha kısa ve akıcı.",
  },
  türkü: {
    hece: 8,
    durak: "4+4 / 4+4+3",
    kita: ["aaab", "aaaa", "abab", "xaxa"],
    nakarat: ["aaxa", "aaaa", "xaxa", "aaab"],
    not: "Kıtadan sonra tekrar eden bağlama (kavuştak) gelir. 8'li ya da 11'li hece; redif ve tekrar çok yaygın.",
  },
};

export interface TarzRehberi {
  /** Analizi yapılan referans sanatçı ve şarkılar (ayrıntı: docs/referans-analizi.md). */
  referans: string;
  dil: string;
  hitap: string;
  temalar: string;
  imgeAlanlari: string[];
  kafiye: string;
  nakarat: string;
  kacin: string[];
  onerilenBicim?: Bicim;
}

interface Sablon {
  kitaHece: number;
  nakaratHece: number;
  durak?: string;
  satirSayisi: number;
  not: string;
  rehber?: TarzRehberi;
}

/** pop, türkü ve arabesk için referans sanatçı analizinden çıkan söz rehberi. */
export const TARZ_REHBERLERI: Partial<Record<Tarz, TarzRehberi>> = {
  pop: {
    referans: "Serdar Ortaç: Karabiberim, Gitme, Şeytan, Poşet, Kara Kedi",
    dil: "Bugünün konuşma dili, gerekirse sokak dili. Kısa, sert cümleler. Gündelik bir eşya ya da deyim başlık olur ve şarkının mecazını taşır (poşet gibi atılmak, kara kedi gibi uğursuzluk).",
    hitap: "Hep 'sen'. Karşıdakine doğrudan konuşur.",
    temalar: "Sitem, kırgınlık ama dik duruş: 'sen kaybettin', 'bir daha olmaz'. Kendine acımaz, karşıdakini suçlar.",
    imgeAlanlari: ["gündelik eşya", "şehir gecesi", "batıl inanç ve deyim", "oyun ve kumar"],
    kafiye: "aabb ya da abab; kafiye kısa ve sert kelimelerde, kökte. Redif bol.",
    nakarat: "Tek kelimelik başlık nakaratın çekirdeği; en az iki kez tekrar edilir. 7-8 heceli kısa satırlar, birlikte söylenebilir.",
    kacin: ["kader, felek, çile, gönül, yâr gibi arabesk ve türkü kelimeleri", "uzun, süslü cümleler", "kendine acıma"],
    onerilenBicim: "semai",
  },
  türkü: {
    referans: "Neşet Ertaş: Gönül Dağı, Neredesin Sen, Zahidem, Doyamadım, Ah Yalan Dünya",
    dil: "Yalın Anadolu Türkçesi; ağız özellikleri serbest (gayri, n'eyleyim, gelir gider). Az kelimeyle büyük acı: açıklama yapma, durumu söyle ve geç.",
    hitap: "Yâr, gönül, dünya, ana, dost. Soru ve nida bol: aman, of, hey, neredesin.",
    temalar: "Ayrılık, yoksulluk, ölüm, kader, yâre hasret; dünyanın yalanlığı.",
    imgeAlanlari: ["dağ ve yol", "ceylan (ahu), turna", "gül ve bülbül", "ırmak ve pınar", "bozkır"],
    kafiye: "aaab ya da aaaa; redif çok güçlü. Kıtadan sonra kısa bir bağlama (kavuştak) tekrar eder.",
    nakarat: "Nakarat yerine iki satırlık bağlama: bir nida ve dörtlüğe bağlanan tek bir cümle.",
    kacin: ["telefon, mesaj, otobüs gibi şehir eşyası", "psikoloji kelimeleri (travma, depresyon)", "İngilizce kelime"],
    onerilenBicim: "türkü",
  },
  arabesk: {
    referans: "Hakan Altun: Hani Bekleyecektin, Ağlamak Yok Yüreğim, Nefesimsin, Yaralı Bir Aşkın Öyküsü, Küstüm Aşklara",
    dil: "Duygusal ama anlaşılır günlük dil; büyük sözleri somut bir sahneye bağla (gece, kapı, yağmur, masa). Teşbih, teşhis, nida ve tekrir sık.",
    hitap: "Gidene 'sen'; kişi kendi yüreğine, aşka ve kadere de seslenir ('ağlama yüreğim').",
    temalar: "Hasret, bekleyiş, sadakat, kırgınlık. Sitem var ama yaralı; pop'taki gibi dik değil.",
    imgeAlanlari: ["yürek ve nefes", "gece ve yağmur", "yol ve bekleyiş", "yara ve ilaç"],
    kafiye: "Tam ve zengin kafiye; ek ve kelime redifi (-sin, -dim). Satır sonları uzatılabilir açık hecelerle bitsin.",
    nakarat: "Başlık bir duygu cümlesi ve nakaratın ilk satırı. Satırlar 10-12 hece, uzatılarak söylenir.",
    kacin: ["sokak argosu ve şaka", "İngilizce kelime", "sebepsiz isyan; acının nedeni sahnede görünsün"],
    onerilenBicim: "koşma",
  },
};

const SABLONLAR: Record<Tarz, Sablon> = {
  pop: { kitaHece: 8, nakaratHece: 8, durak: "4+4", satirSayisi: 4, not: "Kısa, sert satırlar; tek kelimelik başlık nakaratta en az iki kez geçsin.", rehber: TARZ_REHBERLERI.pop },
  arabesk: { kitaHece: 11, nakaratHece: 11, durak: "6+5", satirSayisi: 4, not: "Uzun, uzatılarak söylenen satırlar. Satır sonlarında açık hece (ünlüyle biten) iyi oturur. Başlık bir duygu cümlesi olsun.", rehber: TARZ_REHBERLERI.arabesk },
  türkü: { kitaHece: 11, nakaratHece: 8, durak: "4+4+3 (11'li) / 4+4 (8'li)", satirSayisi: 4, not: "Hece ölçüsüne sadık kal; aaab ya da aaaa kafiye düzeni ve redif çok yaygın. Nakarat yerine bağlama (kavuştak) kısa olabilir.", rehber: TARZ_REHBERLERI.türkü },
  rock: { kitaHece: 9, nakaratHece: 8, satirSayisi: 4, not: "Güçlü, kısa nakarat; kapalı heceli vurgulu kelimeler ritme iyi oturur." },
  rap: { kitaHece: 14, nakaratHece: 10, satirSayisi: 8, not: "Hece sayısı esnek ama satır içi iç kafiye ve çok heceli kafiye (zengin kafiye) önemli. Kıtalar 8-16 satır olabilir." },
  fantezi: { kitaHece: 8, nakaratHece: 8, durak: "4+4", satirSayisi: 4, not: "Halk diline yakın, duygusal, nakarat coşkulu. Hece ölçüsü 8'li sık kullanılır." },
  sanat: { kitaHece: 11, nakaratHece: 11, durak: "6+5 ya da 4+4+3", satirSayisi: 4, not: "Daha edebi dil serbest; ama yine somut imge kullan. Nakarat yerine 'meyan' bölümü olabilir." },
  roman: { kitaHece: 8, nakaratHece: 7, durak: "4+4 / 4+3", satirSayisi: 4, not: "Oyun havası: kısa, ritmik satırlar, çok tekrar, ünlemler serbest. 9/8 usulüne oturan kısa heceler." },
  "anadolu rock": { kitaHece: 11, nakaratHece: 8, durak: "4+4+3 / 4+4", satirSayisi: 4, not: "Türkü yapısı rock enerjisiyle; hece ölçüsü ve redif türküden gelir." },
};

export interface YapiSablonu {
  tarz: Tarz;
  bicim?: { ad: Bicim; not: string };
  bolumler: { etiket: string; satir: number; hedefHece: number; durak?: string; kafiyeDuzeni?: string[] }[];
  not: string;
  /** pop, türkü ve arabesk için referans analizine dayanan dil, hitap, tema ve imge rehberi. */
  rehber?: TarzRehberi;
  genelKurallar: string[];
}

export function yapiSablonu(
  tarz: Tarz,
  secenek: { olcu?: number; satirSayisi?: number; bicim?: Bicim } = {},
): YapiSablonu {
  const s = SABLONLAR[tarz];
  const b = secenek.bicim ? BICIM_TANIMLARI[secenek.bicim] : undefined;
  const olcu = secenek.olcu ?? b?.hece;
  const kitaHece = olcu ?? s.kitaHece;
  const nakaratHece = olcu ?? s.nakaratHece;
  const satir = secenek.satirSayisi ?? (b ? 4 : s.satirSayisi);
  const durak = secenek.olcu ? durakOner(secenek.olcu) : b ? b.durak : s.durak;
  const kitaK = b ? { kafiyeDuzeni: b.kita } : {};
  const nakaratK = b ? { kafiyeDuzeni: b.nakarat } : {};
  return {
    tarz,
    ...(b ? { bicim: { ad: secenek.bicim!, not: b.not } } : {}),
    bolumler: [
      { etiket: "Kıta 1", satir, hedefHece: kitaHece, ...(durak ? { durak } : {}), ...kitaK },
      { etiket: "Nakarat", satir: 4, hedefHece: nakaratHece, ...(b ? { durak } : {}), ...nakaratK },
      { etiket: "Kıta 2", satir, hedefHece: kitaHece, ...(durak ? { durak } : {}), ...kitaK },
      { etiket: "Nakarat", satir: 4, hedefHece: nakaratHece, ...(b ? { durak } : {}), ...nakaratK },
    ],
    not: s.not,
    ...(s.rehber ? { rehber: s.rehber } : {}),
    genelKurallar: [
      "Kıta 1 ve Kıta 2 aynı melodiye oturur: satır sayıları ve satır satır hece sayıları eşit (±1) olmalı.",
      "Nakarat iki kez aynen tekrar edilir.",
      "Durak yerinde kelime bölünmemeli (ör. 4+4'te 4. heceden sonra kelime bitmeli).",
      "Uzatılacak notalara (satır sonu, nakarat) açık hece daha rahat oturur.",
      "Kafiye kökte olsun: yalnızca ek tekrarı (gördüm ~ geldim) ya da yalnızca son ünlünün benzemesi zayıf kafiyedir.",
    ],
  };
}

export function durakOner(olcu: number): string | undefined {
  const d: Record<number, string> = { 6: "3+3", 7: "4+3", 8: "4+4", 9: "5+4", 10: "5+5", 11: "6+5 / 4+4+3", 12: "6+6", 14: "7+7" };
  return d[olcu];
}
