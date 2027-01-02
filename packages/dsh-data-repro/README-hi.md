# dsh-data-repro

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness के लिए डेटा व कोड पुनरुत्पादकता (Reproducibility) मैनिफ़ेस्ट प्लगइन।** विश्लेषण इनपुट फ़ाइलों के SHA-256 हैश, पर्यावरण और कमांड को मैनिफ़ेस्ट में पिन करता है और गुम, बदली या अतिरिक्त फ़ाइलों का पता लगाता है। स्वतंत्र सामुदायिक प्लगइन; **DeepSeek से संबद्ध नहीं**।

## त्वरित शुरुआत

```bash
dsh plugin --profile <name> add dsh-data-repro
# या स्थानीय फ़ोल्डर से इंस्टॉल करें
dsh plugin --profile <name> add ./packages/dsh-data-repro
```

संवाद में उपयोग करें:

> `./analysis` पर `repro_pack` चलाकर SHA-256 मैनिफ़ेस्ट बनाएं और प्रकाशन से पहले `repro_check` से फ़ाइल परिवर्तन जांचें।

हटाने के लिए:

```bash
dsh plugin --profile <name> remove dsh-data-repro
```

## पंजीकृत टूल

| टूल | उद्देश्य | मुख्य इनपुट / आउटपुट |
| --- | --- | --- |
| `repro_pack` | डायरेक्टरी या फ़ाइल सूची से हैश्ड मैनिफ़ेस्ट बनाना | `dir` (या `files`), वैकल्पिक पथ/रिपोर्ट विकल्प; प्रति-फ़ाइल SHA-256 सहित `{ files, env, commands }` व वैकल्पिक Markdown रिपोर्ट |
| `repro_check` | मैनिफ़ेस्ट की वर्तमान डायरेक्टरी से तुलना | `manifestPath` या इनलाइन `manifest`; `missing`, `changed`, `extra` और सख्त `ok` लौटाता है |

## मैनिफ़ेस्ट, स्टेट और सीमाएं

- **पथ नियम**: सापेक्ष पथ `/` के साथ क्रमबद्ध होते हैं; `.git`, `node_modules`, `.dsh-*` छोड़े जाते हैं और `maxFiles` (`5000`) पर `truncated` रिपोर्ट होता है।
- **स्टेट फ़ाइल**: डिफ़ॉल्ट `.dsh-repro/manifest.json` (पैरामीटर से बदला जा सकता है)।
- **दायरा**: केवल इनपुट-अखंडता जांच — पूर्ण पुनरुत्पादकता प्रमाण **नहीं**; OS पैकेज, कंटेनर, DB स्नैपशॉट या रैंडम सीड नहीं पकड़ता और कमांड नहीं चलाता।

## संगतता और सुरक्षा

- **होस्ट व रनटाइम**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (`0.4.0-rc.1` सत्यापित), Node.js `^24.22.3 || >=26.13.1`।
- **आर्किटेक्चर व अनुमतियां**: Host-only, कोई नेटवर्क कॉल नहीं; `tools:register`, `fs:read`, `fs:write`।
- **अधिक दस्तावेज़**: [`docs/DETAIL.md`](docs/DETAIL.md) और [`docs/MARKET-en.md`](docs/MARKET-en.md) देखें।

## विकास और लाइसेंस

```bash
pnpm test
```

लाइसेंस: Apache-2.0 ([`LICENSE`](LICENSE))।
