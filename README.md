# yk-muzik

Türkçe şarkı sözü yazmak için bir **MCP sunucusu**. Sözleri Claude (ya da MCP destekleyen başka bir yapay zekâ) yazar; yk-muzik ona **ölçen ve kontrol eden araçlar** verir:

- **Hece ve ölçü:** satır satır hece sayısı, kıtaların aynı melodiye oturup oturmadığı, durak kontrolü
- **Kafiye ve redif:** kafiye düzeni (aaba, abab), yarım / tam / zengin kafiye, günlük dilde kafiye önerisi
- **Ses ahengi:** söylemesi zor ünsüz yığınları, nakaratta sert biten satırlar, gereksiz tekrar
- **Klişe:** "ruhumun derinlikleri" gibi klişeler ve İngilizceden çeviri kokan kalıplar
- **Nazım biçimi:** koşma, mani, semai ve türkü dörtlüğü; hece ölçüsü, durak ve kafiye düzeni (abab, aaxa…) kontrolü, zayıf kafiye (yalnızca ek ya da ünlü benzerliği) uyarısı
- **İmge ve söz sanatları:** duyguya göre benzetme, mecaz, kişileştirme, kinaye ve deyim önerileri; düz kalan bölümleri bulma
- **Sezdirme:** konuyu ("gurbet", "otogar") ya da duyguyu ("özledim", "üzgünüm") adıyla söyleyen satırları işaretleme
- **Duygu bütünlüğü:** bölüm bölüm duygu haritası, çatışan satırlar ve sert duygu geçişleri
- **Makam, usul ve yöre önerisi:** sözün duygusuna, hece ölçüsüne ve yöresine göre halk müziği türü (bozlak, maya, zeybek, horon...), makam, usul, çalgı ve bağlama tavrı; her öneri akademik kaynağıyla
- **Suno için Türk sound'u:** pop, türkü ve arabesk için referans sanatçı analizine dayanan, Arap sound'una kaymayan hazır stil metinleri ve etiketli sözler ([analiz](docs/referans-analizi.md))

> Suno'nun herkese açık resmi bir API'si olmadığı için yk-muzik Suno'yu çağırmaz. Suno'ya yapıştıracağın metinleri üretir.

## Araçlar

| Araç | Ne yapar |
|---|---|
| `yapi_sablonu` | Tarza ve nazım biçimine göre bölüm sırası, satır sayısı, hedef hece, durak ve kafiye düzeni |
| `duygu_haritasi` | Ana duyguya göre her bölümün duygusu ve imge önerileri |
| `imge_oner` | Duyguya göre benzetme, mecaz, kişileştirme, kinaye ve deyim adayları; imge alanları ve kaçınılacak konu kelimeleri |
| `hece_analiz` | Heceler, hece sayısı, açık/kapalı hece deseni, sapan satırlar |
| `kafiye_bul` | Bir kelimeye uyan, sık kullanılan kafiyeler; `alan` verilirse şarkının imge dünyasındaki kelimeler önce |
| `kafiye_kontrol` | Bölümlerin kafiye düzeni ve redifleri |
| `ahenk_kontrol` | Söylemesi zor yerler |
| `cliche_kontrol` | Klişe ve çeviri kalıpları |
| `duygu_kontrol` | Duygu tutarlılığı ve geçişler |
| `soz_denetle` | Hepsini (biçim, imge ve sezdirme dahil) tek raporda verir, 0-100 puan |
| `muzik_oner` | Söze, duyguya ve yöreye göre tür, makam, usul, çalgı ve bağlama tavrı (kaynaklı) |
| `suno_hazirla` | Suno Style metni, Exclude Styles, `[Intro: klarnet taksim]` gibi etiketli sözler |

`suno_hazirla`'ya `halk_turu` (ör. `bozlak`, `ağır zeybek`, `horon`) ya da `yore` (ör. `kırşehir`, `ege`) verirsen makam, usul, tempo ve çalgıları bu veriden doldurur. Senin verdiğin değerler her zaman önceliklidir.

Prompt'lar: `sarki_yaz` (planla → yaz → denetle → düzelt → Suno) ve `suno_sound`.

## Kurulum

Node.js 20 veya üzeri gerekir.

```bash
git clone https://github.com/<kullanici-adi>/yk-muzik.git
cd yk-muzik
npm install
npm run build
```

### Claude Desktop

`claude_desktop_config.json` dosyasına ekle (yolu kendi bilgisayarına göre değiştir):

```json
{
  "mcpServers": {
    "yk-muzik": {
      "command": "node",
      "args": ["/tam/yol/yk-muzik/dist/server.js"]
    }
  }
}
```

### Claude Code

```bash
claude mcp add yk-muzik -- node /tam/yol/yk-muzik/dist/server.js
```

## Skill'ler

`skills/` klasöründe Claude için iki skill var:

- `turkce-sarki-sozu`: 3 kıtalı (nakarat 2 kez), konuşma dilinde, imgeli ve nazım biçimine oturan söz yazımı; araçlarla denetim akışı
- `suno-turk-sound`: Suno'da Türk enstrümanları, makam ve usul için reçeteler

Claude'da Ayarlar → Skills bölümünden klasörü zip'leyip yükleyebilirsin.

## Örnek

```
[Kıta 1]
Otogarda sabah oldu yine
Elimde bir çay soğuyor
...
```

`soz_denetle` → `{ "puan": 92, "bulgular": [ { "bolum": "Kıta 2", "alan": "yapı", "mesaj": "1. satır: Kıta 1 10 hece, Kıta 2 8 hece" } ... ] }`

`muzik_oner` (duygu: ayrılık, yöre: Kırşehir) → `bozlak`, serbest ritim, makamlar: Kürdi (53 eser), Muhayyerkürdi (44), Hicaz (16), bağlama; kaynak: Yılmaz ve Mak (2024)

`suno_hazirla` (tarz: arabesk, duygu: ayrılık) → `Turkish arabesk ballad, 2000s fantezi, sung in Turkish, big Turkish string orchestra, piano, solo violin answers, heartbroken, melancholic, powerful emotional male vocal, slow 4/4, 76 BPM`

## Veriyi genişletmek

Tüm sözlükler `data/` altında düz JSON dosyalarıdır; kod bilmeden genişletilebilir:

- `duygular.json`: duygular, kökler, karşıt duygular, imgeler, duygu akışları
- `imgeler.json`: imge alanları, duygu → alan eşleşmesi, benzetme/mecaz/kinaye/deyim sözlüğü, konu kelimeleri ve duygu adları. Her imgede `ortak` (benzetmenin bağı) ve `kokler` (sözde yakalamak için) alanları var.
- `klisheler.json`: kaçınılacak kalıplar ve önerileri
- `yoreler.json`: halk müziği türleri, yöreler ve iller, makam (dizi) dağılımları, usuller, çalgılar, bağlama tavırları ve kaynak künyeleri. Eklediğin her bilgiye kaynak yaz; kaynaksızsa `"guven": "genel"` yap.
- `suno.json`: tarzlar, enstrümanlar, makamlar. Suno'da denediğin ve iyi çalışan ifadeleri `"durum": "denendi"` olarak işaretle.

## Geliştirme

```bash
npm test      # vitest
npm run build # tsc
```

## Lisans

Kod MIT. `data/kelimeler.txt` CC BY-SA 4.0 (bkz. [NOTICE.md](NOTICE.md)).

---

**English:** yk-muzik is an MCP server that helps LLMs write Turkish song lyrics: syllable counting and meter, rhyme/redif analysis and suggestions, singability checks, cliché detection, folk verse forms (koşma, mani, semai, türkü), imagery and idiom suggestions (similes, metaphors, kinaye), flagging lines that state the topic or emotion outright, emotional-arc consistency, folk genre/makam/usul/regional style suggestions backed by Turkish ethnomusicology papers, and Suno style prompts for Turkish instruments (clarinet, violin, kanun, strings, bağlama) with makam and usul. Suno has no public API, so the server produces text to paste into Suno.
