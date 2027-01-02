# dsh-data-contract

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness के लिए JSON डेटा कॉन्ट्रैक्ट सत्यापन व अंतर प्लगइन।** फ़ील्ड नियमों के विरुद्ध JSON ऑब्जेक्ट या ऐरे को सत्यापित करता है और रोलआउट से पहले दो कॉन्ट्रैक्ट संस्करणों का अंतर दिखाता है। स्वतंत्र सामुदायिक प्लगइन; **DeepSeek से संबद्ध नहीं**।

## त्वरित शुरुआत

```bash
dsh plugin --profile <name> add dsh-data-contract
# या स्थानीय फ़ोल्डर से इंस्टॉल करें
dsh plugin --profile <name> add ./packages/dsh-data-contract
```

संवाद में उपयोग करें:

> `./data/users.json` के लिए `contract_validate` और `v1.json` बनाम `v2.json` के लिए `contract_diff` चलाएं।

हटाने के लिए:

```bash
dsh plugin --profile <name> remove dsh-data-contract
```

## पंजीकृत टूल

| टूल | उद्देश्य | मुख्य इनपुट / आउटपुट |
| --- | --- | --- |
| `contract_validate` | फ़ील्ड कॉन्ट्रैक्ट से JSON डेटा सत्यापन | `data`/`dataPath` व `contract`/`contractPath` (डिफ़ॉल्ट `.dsh-data-contract/contract.json`); `findings` और श्रेणी सारांश लौटाता है |
| `contract_diff` | दो कॉन्ट्रैक्ट संस्करणों की तुलना | `a`/`aPath` व `b`/`bPath`; जोड़े गए, हटाए गए और बदले गए फ़ील्ड लौटाता है |

## नियम और सीमाएं

- **समर्थित नियम**: `integer`, `number`, `string`, `boolean`, `required`, `min`/`max`, `pattern`, `enum`; अनिवार्य फ़ील्ड का अभाव, `null` या खाली स्ट्रिंग `missing` माना जाता है।
- **डिफ़ॉल्ट पथ**: `.dsh-data-contract/contract.json` (रीड-ओनली, कोई स्टेट फ़ाइल नहीं लिखी जाती)।
- **दायरा**: केवल शीर्ष-स्तरीय फ़ील्ड जांचता है; नेस्टेड कॉन्ट्रैक्ट, JSON Schema, टाइप कोअर्शन या क्रॉस-फ़ील्ड नियम समर्थित नहीं हैं और अज्ञात फ़ील्ड अनदेखे किए जाते हैं।

## संगतता और सुरक्षा

- **होस्ट व रनटाइम**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (`0.4.0-rc.1` सत्यापित), Node.js `^24.22.3 || >=26.13.1`।
- **आर्किटेक्चर व अनुमतियां**: Host-only, स्टेटलेस रीड-ओनली, कोई नेटवर्क कॉल नहीं; केवल `tools:register`।
- **अधिक दस्तावेज़**: [`docs/DETAIL.md`](docs/DETAIL.md) और [`docs/MARKET-en.md`](docs/MARKET-en.md) देखें।

## विकास और लाइसेंस

```bash
pnpm test
```

लाइसेंस: Apache-2.0 ([`LICENSE`](LICENSE))।
