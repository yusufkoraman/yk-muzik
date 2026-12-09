# yk-muzik

Türkçe şarkı sözü yazmak için bir **MCP sunucusu**. Sözleri Claude (ya da MCP destekleyen başka bir yapay zekâ) yazar; yk-muzik ona **ölçen ve kontrol eden araçlar** verir:

- **Hece ve ölçü:** satır satır hece sayısı, kıtaların aynı melodiye oturup oturmadığı, durak kontrolü
- **Kafiye ve redif:** kafiye düzeni (aaba, abab), yarım / tam / zengin kafiye, günlük dilde kafiye önerisi
- **Ses ahengi:** söylemesi zor ünsüz yığınları, nakaratta sert biten satırlar, gereksiz tekrar
- **Klişe:** "ruhumun derinlikleri" gibi klişeler ve İngilizceden çeviri kokan kalıplar
- **Duygu bütünlüğü:** bölüm bölüm duygu haritası, somut Türkçe imgeler, çatışan satırlar ve sert duygu geçişleri
- **Suno için Türk sound'u:** klarnet, keman, kanun, yaylılar, bağlama, ud, ney; makam ve usul ile stil metni ve etiketli sözler

> Suno'nun herkese açık resmi bir API'si olmadığı için yk-muzik Suno'yu çağırmaz. Suno'ya yapıştıracağın metinleri üretir.

## Araçlar

| Araç | Ne yapar |
|---|---|
| `yapi_sablonu` | Tarza göre bölüm sırası, satır sayısı, hedef hece ve durak |
| `duygu_haritasi` | Ana duyguya göre her bölümün duygusu ve imge önerileri |
| `hece_analiz` | Heceler, hece sayısı, açık/kapalı hece deseni, sapan satırlar |
| `kafiye_bul` | Bir kelimeye uyan, sık kullanılan kafiyeler |
| `kafiye_kontrol` | Bölümlerin kafiye düzeni ve redifleri |
| `ahenk_kontrol` | Söylemesi zor yerler |
| `cliche_kontrol` | Klişe ve çeviri kalıpları |
| `duygu_kontrol` | Duygu tutarlılığı ve geçişler |
| `soz_denetle` | Hepsini tek raporda verir, 0-100 puan |
| `suno_hazirla` | Suno Style metni, Exclude Styles, `[Intro: klarnet taksim]` gibi etiketli sözler |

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

- `turkce-sarki-sozu`: 3 kıtalı (nakarat 2 kez), konuşma dilinde söz yazımı ve araçlarla denetim akışı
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

`suno_hazirla` (tarz: roman, enstrümanlar: klarnet, kanun) → `Turkish Roman havası, Romani dance music, sung in Turkish, Turkish G clarinet lead with expressive glissandos, kanun zither with plucked tremolo runs, ...`

## Veriyi genişletmek

Tüm sözlükler `data/` altında düz JSON dosyalarıdır; kod bilmeden genişletilebilir:

- `duygular.json`: duygular, kökler, karşıt duygular, imgeler, duygu akışları
- `klisheler.json`: kaçınılacak kalıplar ve önerileri
- `suno.json`: tarzlar, enstrümanlar, makamlar. Suno'da denediğin ve iyi çalışan ifadeleri `"durum": "denendi"` olarak işaretle.

## Geliştirme

```bash
npm test      # vitest
npm run build # tsc
```

## Lisans

Kod MIT. `data/kelimeler.txt` CC BY-SA 4.0 (bkz. [NOTICE.md](NOTICE.md)).

---

**English:** yk-muzik is an MCP server that helps LLMs write Turkish song lyrics: syllable counting and meter, rhyme/redif analysis and suggestions, singability checks, cliché detection, emotional-arc consistency, and Suno style prompts for Turkish instruments (clarinet, violin, kanun, strings, bağlama) with makam and usul. Suno has no public API, so the server produces text to paste into Suno.
