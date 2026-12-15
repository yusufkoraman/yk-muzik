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

interface Sablon {
  kitaHece: number;
  nakaratHece: number;
  durak?: string;
  satirSayisi: number;
  not: string;
}

const SABLONLAR: Record<Tarz, Sablon> = {
  pop: { kitaHece: 9, nakaratHece: 8, durak: "4+4 / 5+4", satirSayisi: 4, not: "Nakarat kısa ve akılda kalıcı; başlık nakaratın ilk ya da son satırında geçsin." },
  arabesk: { kitaHece: 11, nakaratHece: 11, durak: "6+5", satirSayisi: 4, not: "Uzun, uzatılarak söylenen satırlar. Satır sonlarında açık hece (ünlüyle biten) iyi oturur. Sitem ve kader dili yaygın." },
  türkü: { kitaHece: 11, nakaratHece: 8, durak: "4+4+3 (11'li) / 4+4 (8'li)", satirSayisi: 4, not: "Hece ölçüsüne sadık kal; aaab ya da aaaa kafiye düzeni ve redif çok yaygın. Nakarat yerine bağlama (kavuştak) kısa olabilir." },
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
