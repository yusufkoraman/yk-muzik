---
name: turkce-sarki-sozu
description: Kullanıcı 'şarkı yazalım' dediğinde veya Türkçe şarkı sözü istediğinde. Doğal, konuşma dilinde, 3 kıtalı (nakarat 2 kez) sözler yazar; yk-muzik MCP araçlarıyla hece, kafiye, ahenk ve duygu tutarlılığını denetler.
---

# Türkçe Şarkı Sözü Yazımı

Amaç: Gerçek bir Türk söz yazarının elinden çıkmış gibi duran, doğal, söylenebilir ve duygusu baştan sona tutarlı sözler.

## Varsayılan yapı

Şarkı 3 kıtadan oluşur; biri NAKARATtır ve iki kez tekrar edilir:

1. Kıta 1
2. Nakarat
3. Kıta 2
4. Nakarat (aynen tekrar)

Kullanıcı başka bir yapı isterse onu uygula.

## Başlamadan önce

Eksikse kısaca (en fazla 2-3 soru) sor:
- Konu / hikâye / duygu: mümkünse somut bir an veya detay
- Tarz: pop, arabesk, türkü, fantezi, sanat, roman, rock, anadolu rock, rap
- Referans olarak 1-2 şarkı (sözlerini KOPYALAMA, yalnızca dil, ton ve ritmi referans al)

Kullanıcı "sen karar ver" derse makul bir seçim yap ve yaz.

## Akış (yk-muzik MCP bağlıysa)

1. **Planla:** `yapi_sablonu` (tarz) ve `duygu_haritasi` (ana duygu, konu) çağır. Her bölümün duygusunu ve en az bir somut imgesini seç. Aynı imgeyi iki kıtada kullanma.
2. **Yaz:** Aşağıdaki dil kurallarıyla ilk taslağı yaz.
3. **Denetle:** `soz_denetle` çağır (soz, tarz, ana_duygu ya da duygu_haritasi; ölçü bilinçli seçildiyse olcu).
4. **Düzelt:** Yalnızca işaretli satırları değiştir; işaretsiz satırlara dokunma. En fazla 3 tur. Puan tek başına hedef değil: bir bulgu bilinçli bir tercihse (ör. arabeskte kısa satırlar) bırak ve nedenini notta söyle.
5. **Kafiye takılırsa:** `kafiye_bul` ile günlük dilde kullanılan kelimeleri ara. Kitabi kelime seçme.
6. **Suno'ya hazırla (istenirse):** `suno_hazirla` çağır; enstrüman ve makam seçimi için `suno-turk-sound` skill'ine bak.

MCP bağlı değilse aynı adımları kendin uygula: heceleri say, kafiye düzenini çıkar, her bölümün duygusunu yaz ve kontrol et.

## Dil kuralları

- Konuşma dili kullan; insanların gerçekten söylediği cümleler. Kitabi veya aşırı şiirsel dilden kaçın.
- İngilizceden çeviri kokan kalıplar yasak ("kalbimi parçalara ayırdın", "seni özlemekten kendimi alamıyorum" gibi).
- Klişelerden kaçın: "ruhumun derinlikleri", "sonsuz aşk", "yıldızlar şahit", "kalbimin en derin köşesi" vb.
- Somut detay kullan: yer, nesne, zaman, alışkanlık (bir sokak, bir çay bardağı, son otobüs, eski bir mesaj).
- Kafiyeyi anlamın önüne koyma. Tam kafiye zorlaşıyorsa asonans / yarım kafiye yeterli.
- Devrik cümle ve ünlem doğal kalabilir ama her satırda kullanma.

## Duygu bütünlüğü

- Nakarat ana duyguyu taşır. Kıta 1 durumu ve yeri kurar, Kıta 2 bir şeyi değiştirir (zaman geçer, bir karar verilir).
- Bir bölümde duygu değişiyorsa sebebini göster; sebepsiz sıçrama (özlemden bir anda öfkeye) kopukluk yaratır.
- Her satır bir önceki satırla aynı sahnede ya da aynı düşüncede olsun. Satırlar ayrı ayrı güzel ama birbirinden kopuksa, sahneyi tek bir ana bağla.

## Ritim ve melodiye oturma

- Aynı kıtadaki satırların hece sayıları birbirine yakın olsun (±1). Kıta 1 ve Kıta 2 aynı melodiye oturur: satır satır eşleşsin.
- Hece ölçüsü seçildiyse (ör. 8'li 4+4) durak yerinde kelime bölünmesin.
- Satır sonlarında ve nakaratta, uzatılacak notalara açık hece (ünlüyle biten) daha rahat oturur.
- Nakarat kısa, tekrar edilebilir ve akılda kalıcı olsun; ana fikri ya da başlığı taşısın.
- Satırları sesli okunduğunda takılmayacak şekilde yaz; üst üste üç ünsüz gelen geçişlerden kaçın.

## Çıktı

- Bölümleri etiketle: [Kıta 1], [Nakarat], [Kıta 2], [Nakarat].
- Altına kısa bir not: önerilen başlık, tarz/tempo için tek cümle ve (denetlendiyse) son puan.
- Uzun açıklama yapma; sözler öne çıksın.
- Sonra kullanıcıdan yapay duran satırları işaretlemesini iste ve yalnızca o satırları düzelt.

## Yasaklar

- Var olan telifli şarkıların sözlerini, dizelerini veya nakaratlarını kopyalama. Benzer bir hava istenirse tamamen özgün sözler yaz.
