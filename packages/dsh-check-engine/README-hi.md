# dsh-check-engine

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness के लिए घोषणात्मक नियम-पैक जाँच इंजन।** अंतर्निहित (`tender`, `ehs`) या कस्टम `*.json` नियम पैक के साथ पाठ दस्तावेज़ों और JSON ऑब्जेक्ट्स की जाँच कर संरचित निष्कर्ष व वैकल्पिक SARIF 2.1.0 आउटपुट देता है। स्वतंत्र समुदाय प्लगइन — **DeepSeek से संबद्ध नहीं**।

## त्वरित शुरुआत

```bash
dsh plugin --profile <name> add dsh-check-engine
# या स्थानीय चेकआउट से इंस्टॉल करें
dsh plugin --profile <name> add ./packages/dsh-check-engine
```

बातचीत में नियम पैक चलाएँ:

> उपलब्ध पैक देखने के लिए `check_packs` चलाएँ, फिर `tender` पैक और `format: "sarif"` के साथ `check_run` चलाएँ।

प्लगइन हटाएँ:

```bash
dsh plugin --profile <name> remove dsh-check-engine
```

## पंजीकृत टूल्स

| टूल | उद्देश्य | मुख्य इनपुट / आउटपुट |
| --- | --- | --- |
| `check_run` | पाठ या JSON पर नियम पैक चलाएँ | `packId` / `packPath`, `text` / `data`, वैकल्पिक `format: "sarif"`; निष्कर्ष या SARIF 2.1.0 लौटाता है |
| `check_packs` | अंतर्निहित व स्थानीय नियम पैक सूचीबद्ध करें | अंतर्निहित `tender`, `ehs` और कस्टम `*.json` नियम पैक लौटाता है |

## नियम मोड और सीमाएँ

- **पाठ नियम मोड**: `required`, `forbidden` और `extract` समर्थित हैं।
- **JSON फ़ील्ड नियम**: `required`, `min`, `max`, `equals` और `pattern` समर्थित हैं।
- **दायरा सूचना**: परिणाम केवल **मानव समीक्षा के संकेत** हैं — कानूनी या EHS अनुपालन प्रमाणन का विकल्प नहीं।

## संगतता और सुरक्षा सीमाएँ

- **होस्ट और रनटाइम**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (`0.4.1-alpha.1` पर सत्यापित), Node.js `^24.22.3 || >=26.13.1`।
- **आर्किटेक्चर और क्षमताएँ**: शुद्ध Host-only, स्टेटलेस रीड-ओनली, कोई नेटवर्क कॉल नहीं, केवल `tools:register` घोषित।
- **अतिरिक्त दस्तावेज़**: [`docs/DETAIL.md`](docs/DETAIL.md) और [`docs/MARKET-en.md`](docs/MARKET-en.md) देखें।

## विकास और लाइसेंस

```bash
pnpm test
```

लाइसेंस: Apache-2.0। [`LICENSE`](LICENSE) देखें।
