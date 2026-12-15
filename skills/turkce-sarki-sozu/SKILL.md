---
name: turkce-sarki-sozu
description: Kullanıcı 'şarkı yazalım' dediğinde veya Türkçe şarkı sözü istediğinde. Doğal, konuşma dilinde, imgeli (benzetme, mecaz, kinaye), gerçek kafiyeli ve nazım biçimine oturan 3 kıtalı (nakarat 2 kez) sözler yazar; yk-muzik MCP ile hece, kafiye, biçim, imge ve duyguyu denetler.
---

# Türkçe Şarkı Sözü Yazımı

Amaç: Gerçek bir Türk söz yazarının elinden çıkmış gibi duran sözler. Doğal ve söylenebilir olmalı, gerçek kafiyesi olmalı, konusunu açık açık söylemek yerine imgeyle sezdirmeli.

Yapay zekâ sözlerinin en belirgin kusuru her şeyi olduğu gibi söylemesidir: "otogarda bekliyorum, seni özledim, ayrılık çok zor". Bu, çocuk yazmış gibi durur. Türk şarkısında duygu benzetmeyle, mecazla, kinayeyle ve deyimle taşınır.

## Varsayılan yapı (kullanıcının tercihi)

Şarkı 3 kıtadan oluşur; biri NAKARATtır ve iki kez tekrar edilir:

1. Kıta 1
2. Nakarat
3. Kıta 2
4. Nakarat (aynen tekrar)

Kullanıcı başka bir yapı isterse onu uygula.

## Başlamadan önce

Eksikse kısaca (en fazla 2-3 soru) sor:
- Konu, hikâye ya da duygu: mümkünse somut bir an
- Tarz: pop, arabesk, türkü, fantezi, sanat, roman, rock, anadolu rock, rap
- Referans olarak 1-2 şarkı (sözlerini KOPYALAMA, yalnızca dil, ton ve ritmi referans al)

Kullanıcı "sen karar ver" derse makul bir seçim yap ve yaz.

## Akış (yk-muzik MCP bağlıysa)

1. **Biçimi ve tarz rehberini al:** `yapi_sablonu` (tarz + bicim) çağır. pop, türkü ve arabeskte dönen `rehber` alanındaki dil, hitap, tema, imge alanları ve kaçınılacaklara uy; biçim verilmediyse `rehber.onerilenBicim`'i kullan. Biçimler: koşma (11'li, kıta abab/xaxa, nakarat aaxa), mani (7'li, aaxa), semai (8'li, abab), türkü (8'li, aaab + bağlama). Pop ve rock'ta da bir biçim seç; hece ve kafiye düzeni şarkıya omurga verir.
2. **Duyguyu ve imgeyi planla:** `duygu_haritasi` ve `imge_oner` (duygu, konu) çağır. Şarkı için TEK bir ana imge alanı seç (ev, kuş, yol, mevsim…). Her bölüm için bir imge, nakarat için bir kinaye ya da deyim belirle. `kacinilacakKelimeler` listesini not al.
3. **Kafiyeyi planla:** Nakaratın kafiye kelimelerini önce bul: `kafiye_bul` aracına seçtiğin imge alanını (`alan`) ver. Kafiye kelimeleri şarkının dünyasından gelirse anlamı bozmaz.
4. **Yaz:** Aşağıdaki kurallarla ilk taslağı yaz.
5. **Denetle:** `soz_denetle` çağır (soz, bicim, ana_duygu; gerekirse tarz, olcu).
6. **Düzelt:** Yalnızca işaretli satırları değiştir. Öncelik sırası: sezdirme > imge > biçim/kafiye > hece > ahenk. En fazla 3 tur. Bir bulgu bilinçli bir tercihse bırak ve nedenini notta söyle.
7. **Suno'ya hazırla (istenirse):** `suno_hazirla` çağır (aynı tarzla); Arap sound'una kaymaması için `suno-turk-sound` skill'ine bak.

MCP bağlı değilse aynı adımları kendin uygula: biçimi seç, heceleri say, kafiye düzenini çıkar, her bölümdeki imgeyi ve duyguyu yaz ve kontrol et.

## Tarza göre söz (referans analizi)

Ayrıntı: `docs/referans-analizi.md`. Sözleri KOPYALAMA; yalnızca dil, ton ve kurguyu referans al.

- **Pop (Serdar Ortaç çizgisi):** Bugünün konuşma dili, kısa ve sert cümleler, 7-8 hece. Hitap hep "sen". Gündelik bir eşya ya da deyim (poşet, kara kedi) başlık olur ve şarkının mecazını taşır; nakarat bu tek kelimeyi en az iki kez tekrarlar. Ton: sitemli ama dik, "sen kaybettin". Kader, felek, gönül, yâr gibi arabesk ve türkü kelimeleri kullanma.
- **Türkü (Neşet Ertaş çizgisi):** Yalın Anadolu Türkçesi, ağız özellikleri serbest. Yâre, gönüle, dünyaya seslen; aman, of, neredesin gibi nida ve sorular. Doğa imgeleri: dağ, yol, ceylan, turna, gül, ırmak. 8'li ya da 11'li hece, aaab ya da aaaa ve güçlü redif; nakarat yerine iki satırlık bağlama. Şehir eşyası (telefon, mesaj, otobüs) ve psikoloji kelimeleri yok. Az söyle, açıklama yapma.
- **Arabesk (Hakan Altun çizgisi):** Başlık bir duygu cümlesi ve nakaratın ilk satırı ("ağlama yüreğim" türünden). 10-12 hece, uzatılarak söylenen satırlar, satır sonları açık hece ve -sin, -dim redifleri. Hasret, bekleyiş, sadakat; sitem var ama yaralı. Kişi kendi yüreğine ve kadere de seslenir. Büyük sözleri somut bir sahneye bağla (gece, kapı, yağmur, masa). Argo yok.

## Söyleme, sezdir

- Konuyu adıyla söyleme. Gurbet şarkısında "gurbet, sıla, memleket, otogar"; ayrılık şarkısında "ayrılık, veda, terk" en fazla bir kez geçsin, tercihen hiç geçmesin. Dinleyici konuyu imgeden anlasın: "Adım yanlış okunur sokakta" gurbeti, "Kapıda unutulan anahtar" ayrılığı anlatır.
- Duyguyu adlandırma. "Özledim, üzgünüm, çok mutluyum, yalnızım" yazma; o duyguyu yaşatan anı ya da imgeyi yaz.
- Sahnenin eşyalarını sayma. Otogar, otobüs, bavul, peron arka arkaya dizildiğinde söz rapora döner. Tek, beklenmedik bir ayrıntı seç ve ona anlam yükle.
- Az söyle. Acıyı en iyi alttan alan cümle taşır: telefonda "Herkes iyi dedi, ben de uydum".

## Söz sanatları

- **Benzetme:** İki şey arasında sezilen TEK bir ortak özellik olmalı (ses ↔ kuş: titremesi; kardeş ↔ fidan: fark edilmeden büyümesi). Bağı bir cümleyle söyleyemiyorsan benzetme tutmaz.
- **Mecaz:** "gibi"siz benzetme. Daha güçlüdür: "Bayram sofrası sormuş yerimi".
- **Kişileştirme:** Cansız şeye insan fiili ver: sokak adını yanlış söyler, ses üşür, sofra sorar.
- **Kinaye ve deyim:** Türkçenin en güçlü aracı. Gözü yolda kalmak, ocağı tütmek, burnunda tütmek, kapıyı aralık bırakmak, yüreğine taş basmak, ekmeği bir yerde gönlü başka yerde olmak. Deyimi olduğu gibi değil, sahneye yerleştirerek kullan ("Ana, kapını aralık bırak").
- **Halk şiirinin kalıpları** kullanılabilir: turna haber taşır, kırlangıç geri döner, ocak aileyi, yol ömrü anlatır. Dizeleri değil imge geleneğini al.
- **Ölçü:** Her kıtada en az bir benzetme ya da mecaz, nakaratta bir kinaye ya da deyim olsun. Her satırda "gibi" kullanma, yapmacık durur.
- **Tutarlılık:** İmgeler tek bir dünyadan gelsin ve şarkı boyunca büyüsün (kapı → aralık kapı → rüzgâr). Her satırda başka bir dünyaya atlamak kopukluk yaratır.
- Klişelerden kaçın: "ruhumun derinlikleri", "sonsuz aşk", "yıldızlar şahit", "aşkın ateşi", "gözlerinde kayboldum" vb.

## Kafiye ve nazım biçimi

- Kafiye kökte olsun. Yalnızca ek tekrarı (gördüm ~ geldim), yalnızca son ünlünün benzemesi (ana ~ sıla) ya da yalnızca asonans zayıf kafiyedir. Kafiyenin kendisi gerçek bir ses benzerliği taşımalı: bırak ~ ırak ~ yaprak, bardakta ~ sokakta, duydum ~ uydum.
- Redif doğaldır ve güçlendirir (yer-imi ~ izler-imi). Ama tek başına kafiye yerine geçmez.
- Seçilen biçimin kafiye düzenine uy (abab, aaxa…). Kıta 1 ve Kıta 2 aynı düzende olsun.
- Kafiye için anlamı bozma; ama "kafiye zor" diye kafiyeden de vazgeçme. Önce imge alanından kafiye kelimesi ara, sonra satırı ona göre kur.

## Dil

- Konuşma dili kullan; insanların gerçekten söylediği cümleler. Kitabi ya da süslü dilden kaçın. İmgeli olmak süslü olmak demek değildir: imgeler gündelik hayattan gelsin (çay, kapı, telefon, sofra).
- İngilizceden çeviri kokan kalıplar yasak ("kalbimi parçalara ayırdın", "seni özlemekten kendimi alamıyorum" gibi).
- Devrik cümle ve ünlem doğal kalabilir ama her satırda kullanma.

## Duygu bütünlüğü

- Nakarat ana duyguyu taşır. Kıta 1 durumu kurar, Kıta 2 bir şeyi değiştirir (zaman geçer, bir karar verilir).
- Bir bölümde duygu değişiyorsa sebebini göster; sebepsiz sıçrama (özlemden bir anda öfkeye) kopukluk yaratır.
- Her satır bir önceki satırla aynı sahnede ya da aynı düşüncede olsun. Satırlar ayrı ayrı güzel ama birbirinden kopuksa, sahneyi tek bir ana bağla.

## Ritim ve melodiye oturma

- Biçimin hece ölçüsüne uy; aynı kıtadaki satırlar ±1 hece. Kıta 1 ve Kıta 2 satır satır eşleşsin.
- Durak yerinde kelime bölünmesin (11'li: 6+5 ya da 4+4+3; 8'li: 4+4; 7'li: 4+3).
- Satır sonlarında ve nakaratta, uzatılacak notalara açık hece (ünlüyle biten) daha rahat oturur.
- Nakarat kısa, tekrar edilebilir ve akılda kalıcı olsun; ana fikri ya da başlığı taşısın.
- Satırları sesli okunduğunda takılmayacak şekilde yaz; üst üste üç ünsüz gelen geçişlerden kaçın.

## Örnek (düz → imgeli)

Düz: "Otogarda sabah, çayım soğudu / Annem aradı, sesi titriyordu / Gurbet dedikleri bu muymuş ana"

İmgeli (10'lu, abab / aaxa):
```
Sabah erken çay soğur bardakta
Telde annemin sesi de üşür
Adım yanlış okunur sokakta
Cebimden bir avuç toprak düşer

Ana, kapını aralık bırak
Ekmeğim burda, yüreğim ırak
Kırlangıç gibi dönerim bir gün
Bekle beni, yeşerince yaprak
```
"Gurbet" kelimesi hiç geçmiyor; gurbet yanlış okunan addan, cepteki topraktan ve aralık kapıdan anlaşılıyor.

## Çıktı

- Bölümleri etiketle: [Kıta 1], [Nakarat], [Kıta 2], [Nakarat].
- Altına kısa bir not: önerilen başlık, biçim ve kafiye düzeni, ana imge, tarz/tempo için tek cümle ve (denetlendiyse) son puan.
- Uzun açıklama yapma; sözler öne çıksın.
- Sonra kullanıcıdan yapay ya da fazla açık duran satırları işaretlemesini iste ve yalnızca o satırları düzelt.

## Yasaklar

- Var olan telifli şarkıların sözlerini, dizelerini veya nakaratlarını kopyalama. Benzer bir hava istenirse tamamen özgün sözler yaz. Deyimler ve halk şiiri kalıpları ortak dilin malıdır; şarkı dizeleri değildir.
