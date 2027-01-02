# dsh-entity

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness के लिए हल्का एंटिटी रिज़ॉल्यूशन और मर्ज प्लगइन।** नाम, ईमेल, फ़ोन और संगठन को सामान्यीकृत कर टोकन/Jaccard स्कोरिंग से डुप्लिकेट रिकॉर्ड क्लस्टर करता है और प्रत्येक क्लस्टर को उपनामों सहित कैनोनिकल एंटिटी में मर्ज करता है। स्वतंत्र सामुदायिक प्लगइन; **DeepSeek से संबद्ध नहीं**।

## त्वरित शुरुआत

```bash
dsh plugin --profile <name> add dsh-entity
# या स्थानीय फ़ोल्डर से इंस्टॉल करें
dsh plugin --profile <name> add ./packages/dsh-entity
```

संवाद में उपयोग करें:

> `.dsh-entity/records.json` (`threshold: 0.7`) पर `entity_resolve` और फिर `entity_merge` चलाकर कैनोनिकल एंटिटी बनाएं।

हटाने के लिए:

```bash
dsh plugin --profile <name> remove dsh-entity
```

## पंजीकृत टूल

| टूल | उद्देश्य | मुख्य इनपुट / आउटपुट |
| --- | --- | --- |
| `entity_resolve` | डुप्लिकेट रिकॉर्ड की जोड़ी-दर-जोड़ी क्लस्टरिंग | `records`/`recordsPath` (डिफ़ॉल्ट `.dsh-entity/records.json`) व वैकल्पिक `threshold` (`0.7`); `clusters` और मिलान लिंक लौटाता है |
| `entity_merge` | प्रत्येक क्लस्टर को कैनोनिकल एंटिटी में मर्ज करना | `clusters` और रिकॉर्ड इनपुट; कैनोनिकल एंटिटी, उपनाम और अनमैच्ड ID लौटाता है |

## मिलान नियम और सीमाएं

- **स्कोरिंग**: सटीक ईमेल ≥ `0.95`, फ़ोन `0.85`, सामान्यीकृत नाम `0.80`; अन्यथा नाम (`0.7`), संगठन (`0.2`), ईमेल लोकल पार्ट (`0.1`) का भारित Jaccard।
- **डिफ़ॉल्ट इनपुट**: `.dsh-entity/records.json` पढ़ता है और स्रोत रिकॉर्ड कभी नहीं बदलता।
- **दायरा**: केवल निर्धारक शाब्दिक मिलान; टाइपो एडिट-डिस्टेंस, लिप्यंतरण, उपनाम या देश-कोड समतुल्यता समर्थित नहीं है; छोटे डेटासेट के लिए उपयुक्त।

## संगतता और सुरक्षा

- **होस्ट व रनटाइम**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (`0.4.0-rc.1` सत्यापित), Node.js `^24.22.3 || >=26.13.1`।
- **आर्किटेक्चर व अनुमतियां**: Host-only, स्टेटलेस रीड-ओनली, कोई नेटवर्क कॉल नहीं; केवल `tools:register`।
- **अधिक दस्तावेज़**: [`docs/DETAIL.md`](docs/DETAIL.md) और [`docs/MARKET-en.md`](docs/MARKET-en.md) देखें।

## विकास और लाइसेंस

```bash
pnpm test
```

लाइसेंस: Apache-2.0 ([`LICENSE`](LICENSE))।
