# dsh-data-guard

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness के लिए स्थानीय संवेदनशील डेटा पहचान और रिडैक्शन प्लगइन।** पाठ को सहेजने या साझा करने से पहले फ़ोन नंबर, ईमेल, आईडी कार्ड, बैंक कार्ड और API की स्थानीय रेजेक्स से पहचानकर `[REDACTED:TYPE]` से बदलता है। कोई भी डेटा मशीन से बाहर नहीं जाता। स्वतंत्र सामुदायिक प्लगइन; **DeepSeek से संबद्ध नहीं**।

## त्वरित शुरुआत

```bash
dsh plugin --profile <name> add dsh-data-guard
# या स्थानीय फ़ोल्डर से इंस्टॉल करें
dsh plugin --profile <name> add ./packages/dsh-data-guard
```

संवाद में उपयोग करें:

> `./notes/export.txt` के लिए `data_scan` और फिर `data_redact` चलाकर रिडैक्ट किया पाठ प्राप्त करें।

हटाने के लिए:

```bash
dsh plugin --profile <name> remove dsh-data-guard
```

## पंजीकृत टूल

| टूल | उद्देश्य | मुख्य इनपुट / आउटपुट |
| --- | --- | --- |
| `data_scan` | पाठ में संवेदनशील पहचानकर्ता खोजना | इनलाइन `text` या `textPath`; `{ type, severity, start, end, match }` सूची, प्रकार/गंभीरता गिनती और उच्चतम गंभीरता |
| `data_redact` | मिलान को `[REDACTED:TYPE]` से बदलना | इनलाइन `text` या `textPath`; रिडैक्ट पाठ और प्रतिस्थापन संख्या |

## नियम, कॉन्फ़िग और सीमाएं

- **अंतर्निहित नियम**: `phone`, `email`, `id_card`, `api_key`, `bank_card` (`id_card`/`api_key` critical, `phone`/`bank_card` high, `email` medium); ओवरलैप नियम क्रम से हल होते हैं।
- **कस्टम नियम**: वैकल्पिक रीड-ओनली `.dsh-dataguard/rules.json` मौजूद होने पर अंतर्निहित पैक को बदलता है; प्लगइन कोई फ़ाइल नहीं लिखता।
- **दायरा**: यह केवल ह्यूरिस्टिक रेजेक्स गार्ड है; चेकसम/Luhn सत्यापन, इमेज/PDF स्कैन या स्वचालित इंटरसेप्शन नहीं करता।

## संगतता और सुरक्षा

- **होस्ट व रनटाइम**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (`0.4.0-rc.1` सत्यापित), Node.js `^24.22.3 || >=26.13.1`।
- **आर्किटेक्चर व अनुमतियां**: Host-only, स्टेटलेस रीड-ओनली, कोई नेटवर्क कॉल नहीं; केवल `tools:register`।
- **अधिक दस्तावेज़**: [`docs/DETAIL.md`](docs/DETAIL.md) और [`docs/MARKET-en.md`](docs/MARKET-en.md) देखें।

## विकास और लाइसेंस

```bash
pnpm test
```

लाइसेंस: Apache-2.0 ([`LICENSE`](LICENSE))।
