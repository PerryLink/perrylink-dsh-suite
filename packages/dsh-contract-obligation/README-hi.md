# dsh-contract-obligation

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness के लिए अनुबंध दायित्व और समय-सीमा लेजर प्लगइन।** अनुबंध पाठ से दायित्व व समय-सीमा खंड निकालकर जिम्मेदार पक्ष और `dueAt` तिथि पहचानता है और स्थानीय JSON लेजर में ट्रैक करता है। स्वतंत्र सामुदायिक प्लगइन; **DeepSeek से संबद्ध नहीं**।

## त्वरित शुरुआत

```bash
dsh plugin --profile <name> add dsh-contract-obligation
# या स्थानीय फ़ोल्डर से इंस्टॉल करें
dsh plugin --profile <name> add ./packages/dsh-contract-obligation
```

संवाद में उपयोग करें:

> `./contracts/vendor.txt` पर `obligation_extract` चलाएं और `obligation_ledger` (`add`, `due`) से 14 दिनों के भीतर देय मदें देखें।

हटाने के लिए:

```bash
dsh plugin --profile <name> remove dsh-contract-obligation
```

## पंजीकृत टूल

| टूल | उद्देश्य | मुख्य इनपुट / आउटपुट |
| --- | --- | --- |
| `obligation_extract` | दायित्व व समय-सीमा खंडों का रीड-ओनली निष्कर्षण | `text` या `textPath`; `party`, `obligation`, `deadline`, `clause` और 1-आधारित `line` लौटाता है |
| `obligation_ledger` | स्थानीय JSON लेजर प्रबंधन व देय खोज | `action` (`add`/`list`/`due`), वैकल्पिक `ledgerPath`; `add` डुप्लिकेट हटाता है, `due` अगले `days` (डिफ़ॉल्ट `14`) में देय व अतिदेय मदें `daysLeft` क्रम में लौटाता है |

## नियम, स्टेट और सीमाएं

- **निष्कर्षण व लेजर**: चीनी/अंग्रेज़ी दायित्व शब्दों और तिथियों को रेजेक्स से पहचानकर डिफ़ॉल्ट `.dsh-contract/ledger.json` में सहेजता है।
- **सीमाएं**: रेजेक्स परोक्ष दायित्व चूक सकता है; पहला उल्लिखित पक्ष चुना जाता है; कार्यदिवस कैलेंडर दिवस के रूप में गिने जाते हैं।
- **दायरा**: `due` केवल फ़िल्टर है (कोई रिमाइंडर नहीं भेजता); PDF/DOCX/OCR या कानूनी सलाह **नहीं** है।

## संगतता और सुरक्षा

- **होस्ट व रनटाइम**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (`0.4.0-rc.1` सत्यापित), Node.js `^24.22.3 || >=26.13.1`।
- **आर्किटेक्चर व अनुमतियां**: Host-only, कोई नेटवर्क कॉल नहीं; `tools:register`, `fs:read`, `fs:write`।
- **अधिक दस्तावेज़**: [`docs/DETAIL.md`](docs/DETAIL.md) और [`docs/MARKET-en.md`](docs/MARKET-en.md) देखें।

## विकास और लाइसेंस

```bash
pnpm test
```

लाइसेंस: Apache-2.0 ([`LICENSE`](LICENSE))।
