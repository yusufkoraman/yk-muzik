---
name: suno-turk-sound
description: Suno'da Türk sound'u (klarnet, keman, kanun, yaylılar, bağlama, ud, ney, makam, usul) için stil metni ve etiketli sözler hazırlarken kullan. yk-muzik MCP'deki suno_hazirla aracıyla birlikte çalışır.
---

# Suno için Türk Sound'u

Amaç: Suno'nun Türk müziğini Arap ya da genel "etnik" sound'a kaydırmadan, istenen enstrüman ve havayla üretmesi.

Suno'nun herkese açık resmi API'si yok. Bu yüzden çıktı her zaman kullanıcının Suno'ya yapıştıracağı metinlerdir:
1. **Style** kutusu metni
2. **Exclude Styles** kutusu metni
3. Custom Mode'a yapıştırılacak etiketli sözler

## Akış

1. Tarz, duygu, ana enstrüman (ilk yazılan ana enstrüman olur), varsa makam ve usulü belirle. Eksikse tarza göre öner.
2. `suno_hazirla` çağır (sözler varsa `soz` ile).
3. Ana stil metnini, iki alternatifi (sade ve zengin) ve hariç tutulacakları ver.
4. Kullanıcıya her denemede yalnızca bir şeyi değiştirmesini hatırlat ve sonucu sor. İyi çalışan ifadeleri `data/suno.json`'da `"durum": "denendi"` olarak işaretlemeyi öner.

## Tarz reçeteleri (başlangıç noktası, henüz test edilmedi)

| Tarz | Ana enstrüman | Diğerleri | Makam | Usul / tempo |
|---|---|---|---|---|
| Arabesk | yaylılar | keman, bağlama, darbuka | Hicaz | ağır 4/4, ~76 BPM |
| Roman havası | klarnet | darbuka, keman, kanun | Hicaz | 9/8 (2+2+2+3), ~120 BPM |
| Türkü | bağlama | kaval | Hüseyni | aksak 9/8, ~90 BPM |
| Fantezi | bağlama | yaylılar, darbuka, klarnet | Uşşak | 4/4, ~96 BPM |
| Sanat müziği / fasıl | kanun | ud, ney, keman | Nihavend | aksak semai 10/8, ~70 BPM |
| Pop | yaylılar | darbuka, kanun | duyguya göre | 4/4, ~100 BPM |
| Anadolu rock | elektro bağlama | elektro gitar, org | Hüseyni | 4/4, ~110 BPM |

## Enstrüman ifadeleri

- **Klarnet:** "Turkish G clarinet lead with expressive glissandos"; girişte "solo Turkish clarinet taksim"
- **Keman:** "Turkish violin with slides and ornaments"; girişte "emotional solo violin taksim"
- **Kanun:** "kanun zither with plucked tremolo runs"; girişte "solo kanun taksim, plucked runs"
- **Yaylılar:** "lush Turkish string section, unison melodies" (arabeskin imza sesi)
- **Bağlama:** "prominent bağlama saz, plucked"; girişte "bağlama saz solo"
- **Ud / ney / kaval / kemençe / davul zurna:** `data/suno.json` içinde

## Kurallar

- Style kutusunda en önemli şeyleri başa yaz: tarz, "sung in Turkish", ana enstrüman.
- "Middle Eastern", "Arabic" ya da yalnızca "Turkish" yazma; tarzı ve enstrümanı adıyla söyle.
- Exclude Styles kutusuna şunu öner: Arabic pop, Middle Eastern, Bollywood, Indian, Greek, flamenco, English lyrics.
- Sözleri ş, ç, ğ, ı, ö, ü harfleriyle yaz; Türkçe karakterler telaffuzu düzeltir.
- Enstrümanı hem Style kutusunda hem sözlerdeki `[Intro: ...]` ve `[Instrumental Break: ...]` etiketlerinde söyle.
- Suno çeyrek sesleri tam çalamaz; makam adı ton rengini yine de yönlendirir. Hicaz ve Nihavend en iyi tanınanlar. Bunu kullanıcıdan saklama.
- Sonuç kötüyse önce ana enstrümanı değiştir, sonra makamı, sonra tempoyu; hepsini birden değiştirme.

## Deneme notları

Bu bölüm gerçek denemelerle doldurulacak: hangi ifade hangi tarzda iyi sonuç verdi, hangisi Arap sound'una kaydı.
