---
name: suno-turk-sound
description: Suno'da Türk sound'u için (pop, türkü, arabesk hazır tarzları; bağlama, yaylılar, klarnet, keman; usul ve yöre tavrı) Arap sound'una kaymayan stil metni ve etiketli sözler hazırlarken kullan. yk-muzik MCP'deki suno_hazirla ve muzik_oner araçlarıyla çalışır.
---

# Suno için Türk Sound'u

Amaç: Suno'nun Türk müziğini Arap pop'una ya da genel "Orta Doğu" sound'una kaydırmadan üretmesi.

Suno'nun herkese açık resmi API'si yok. Çıktı her zaman kullanıcının Suno'ya yapıştıracağı metinlerdir:
1. **Style** kutusu metni
2. **Exclude Styles** kutusu metni (her zaman doldur)
3. Custom Mode'a yapıştırılacak etiketli sözler

## Hazır tarzlar

Üç hazır tarz, referans sanatçının 5 şarkısının analizine dayanır (ayrıntı ve kaynaklar: `docs/referans-analizi.md`). Sanatçı adı Suno'ya yazılmaz; Suno kabul etmez.

| Tarz | Referans | Style (duygusuz hali) |
|---|---|---|
| Pop | Serdar Ortaç | `2000s Turkish pop, sung in Turkish, minor-key dance pop, synth and string hook, punchy drums, confident male pop vocal, catchy repetitive chorus, 4/4, 118 BPM` |
| Türkü | Neşet Ertaş | `Anatolian folk, türkü, sung in Turkish, Central Anatolian abdal style, sparse acoustic recording, no drums, bağlama saz lead, plucked, raw high male folk vocal, free-rhythm intro then steady folk groove` |
| Arabesk | Hakan Altun | `Turkish arabesk ballad, 2000s fantezi, sung in Turkish, big Turkish string orchestra, piano, solo violin answers, powerful emotional male vocal, slow 4/4, 76 BPM` |

Exclude Styles (hepsinde): `Arabic, Middle Eastern, Egyptian, khaleeji, belly dance, Bollywood, Indian, Greek, flamenco, English lyrics` ve tarza göre `oud, darbuka, qanun` (türküde ayrıca `drum kit, synth, orchestra`).

## Akış

1. Tarzı belirle. pop, türkü ya da arabesk ise hazır tarzı kullan; enstrüman, makam ve usul verme.
2. Söz bir türkü ya da uzun hava havasındaysa önce `muzik_oner` çağır, önerilen türü `suno_hazirla`'ya `halk_turu` olarak ver. Makam bilgisi `halkMuzigi` alanında gelir; stil metnine girmez.
3. `suno_hazirla` çağır (sözler varsa `soz` ile).
4. Ana stil metnini, iki alternatifi (sade ve zengin), Exclude Styles metnini ve etiketli sözleri ver. `uyarilar` doluysa kullanıcıya söyle.
5. Kullanıcıya her denemede yalnızca bir şeyi değiştirmesini hatırlat ve sonucu sor. Türk gibi gelen ifadeleri `data/suno.json`'da `"durum": "denendi"` yap; Arap'a kaydıranları `araplasmaRiski` listesine ekle.

## Arap sound'una kaydıran ifadeler

Bunları Style kutusuna yazma:
- "Middle Eastern", "oriental", "Arabic", "belly dance"
- makam tarifleri ("augmented second") ve makam adları; Suno çeyrek sesleri çalamıyor ve makam adlarını Arap makamlarıyla karıştırıyor. Kullanıcı özellikle isterse yaz ama uyar.
- "melismatic" vokal
- darbuka, kanun, ud: Türk müziğinin de çalgıları ama Suno bunları Arap müziğiyle eşleştiriyor. Bunun yerine bağlama, yaylı orkestra, keman, klarnet, piyano kullan.

## Halk müziği: makam, usul ve yöre

Kaynaklı veri `data/yoreler.json` içinde. Özet:
- **Ayak makam değildir.** Kerem, Garip gibi ayak adlarını makam yerine kullanma.
- **Uzun havada davul yok.** Serbest ritimli türlerde Style'a "free rhythm, rubato, no drums" girer, BPM verilmez.
- **Duygudan makama kesin kural yok.** Önce yöre ve türe göre seç.
- Aynı türkü farklı icracılarda farklı dizilerde çalınabiliyor (Gönül Dağı'nın aralıkları Hicaz-ı Kudemâ ve Garip Hicaz'a benziyor; Tilavel ve Gönül 2025). Makamı Suno'ya yazmak yerine sound'u tarif etmek daha güvenli.

## Kurallar

- Style kutusunda en önemli şeyleri başa yaz: tarz, "sung in Turkish", ana enstrüman.
- Sözleri ş, ç, ğ, ı, ö, ü harfleriyle yaz.
- Enstrümanı hem Style kutusunda hem sözlerdeki `[Intro: ...]` ve `[Instrumental Break: ...]` etiketlerinde söyle.
- Sonuç Arap gibi gelirse önce `uyarilar`daki ifadeyi çıkar, sonra Exclude Styles'ı kontrol et, sonra ana enstrümanı değiştir. Hepsini birden değiştirme.

## Deneme notları

Bu bölüm gerçek denemelerle doldurulacak: hangi ifade hangi tarzda Türk gibi geldi, hangisi Arap sound'una kaydı.
