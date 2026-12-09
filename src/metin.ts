// Metin yardımcıları: Türkçe küçük harf, kelimelere ayırma, bölüm etiketli sözleri ayrıştırma.

export const UNLULER = new Set(["a", "e", "ı", "i", "o", "ö", "u", "ü", "â", "î", "û"]);
export const KALIN_UNLULER = new Set(["a", "ı", "o", "u", "â", "û"]);

export function kucukHarf(s: string): string {
  return s.toLocaleLowerCase("tr-TR");
}

export function unluMu(h: string): boolean {
  return UNLULER.has(h);
}

/** Satırı kelimelere ayırır. Kesme işareti ve noktalama atılır, Türkçe küçük harfe çevrilir. */
export function kelimeler(satir: string): string[] {
  return kucukHarf(satir)
    .replace(/[’'`´]/g, "")
    .split(/[^a-zçğıöşüâîû]+/u)
    .filter((k) => k.length > 0);
}

export interface Bolum {
  /** Etiket olduğu gibi, örn. "Kıta 1", "Nakarat" */
  etiket: string;
  /** Etiketin normalleştirilmiş türü */
  tur: "kita" | "nakarat" | "kopru" | "giris" | "cikis" | "diger";
  satirlar: string[];
}

export function bolumTuru(etiket: string): Bolum["tur"] {
  const e = kucukHarf(etiket);
  if (/nakarat|chorus|hook/.test(e)) return "nakarat";
  if (/kıta|kita|verse|bölüm/.test(e)) return "kita";
  if (/köprü|kopru|bridge|ara/.test(e)) return "kopru";
  if (/giriş|giris|intro/.test(e)) return "giris";
  if (/çıkış|cikis|outro|final/.test(e)) return "cikis";
  return "diger";
}

/**
 * "[Kıta 1]" gibi köşeli parantez etiketleriyle bölünmüş sözleri ayrıştırır.
 * Etiket yoksa boş satırlarla ayrılan bloklar "Kıta N" sayılır.
 */
export function sozleriAyristir(soz: string): Bolum[] {
  const satirlar = soz.replace(/\r\n/g, "\n").split("\n");
  const etiketVar = satirlar.some((s) => /^\s*\[[^\]]+\]\s*$/.test(s));
  const bolumler: Bolum[] = [];

  if (etiketVar) {
    let aktif: Bolum | null = null;
    for (const ham of satirlar) {
      const s = ham.trim();
      const m = s.match(/^\[([^\]]+)\]$/);
      if (m) {
        aktif = { etiket: m[1].trim(), tur: bolumTuru(m[1]), satirlar: [] };
        bolumler.push(aktif);
      } else if (s.length > 0) {
        if (!aktif) {
          aktif = { etiket: "Giriş", tur: "diger", satirlar: [] };
          bolumler.push(aktif);
        }
        aktif.satirlar.push(s);
      }
    }
  } else {
    let blok: string[] = [];
    const bitir = () => {
      if (blok.length) {
        const n = bolumler.length + 1;
        bolumler.push({ etiket: `Kıta ${n}`, tur: "kita", satirlar: blok });
        blok = [];
      }
    };
    for (const ham of satirlar) {
      const s = ham.trim();
      if (s.length === 0) bitir();
      else blok.push(s);
    }
    bitir();
  }
  return bolumler.filter((b) => b.satirlar.length > 0);
}

/** Basit Türkçe stopword listesi (tekrar kontrolünde yok sayılır). */
export const DOLGU_KELIMELER = new Set([
  "ve", "ile", "bir", "bu", "şu", "o", "ben", "sen", "biz", "siz", "onlar", "de", "da", "ki", "mi", "mı",
  "mu", "mü", "ne", "gibi", "için", "ama", "çok", "daha", "en", "her", "hiç", "ya", "yine", "artık",
  "beni", "seni", "bana", "sana", "benim", "senin", "değil", "var", "yok", "diye", "kadar", "şimdi",
]);
