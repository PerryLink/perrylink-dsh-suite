# dsh-clinical-pathway

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness के लिए क्लिनिकल पाथवे जांच प्लगइन।** मानक क्लिनिकल पाथवे की वास्तविक रिकॉर्ड से तुलना कर पूर्णता, चरण क्रम और दिन के विचलन की जांच करता है और छूटे कारणों के लिए प्लेसहोल्डर जोड़ता है। स्वतंत्र सामुदायिक प्लगइन; **DeepSeek से संबद्ध नहीं**।

## त्वरित शुरुआत

```bash
dsh plugin --profile <name> add dsh-clinical-pathway
# या स्थानीय फ़ोल्डर से इंस्टॉल करें
dsh plugin --profile <name> add ./packages/dsh-clinical-pathway
```

संवाद में उपयोग करें:

> `pathway_check` से `./data/pathway.json` और `./data/actual.json` की जांच करें और `pathway_variance` से दिनों का विचलन निकालें।

हटाने के लिए:

```bash
dsh plugin --profile <name> remove dsh-clinical-pathway
```

## पंजीकृत टूल

| टूल | उद्देश्य | मुख्य इनपुट / आउटपुट |
| --- | --- | --- |
| `pathway_check` | पूर्णता, छूटे चरण और क्रम त्रुटि जांच | `pathway`/`pathwayPath` व `actual`/`actualPath` इनपुट; पूर्ण, छूटे, वैकल्पिक-छूटे, अनपेक्षित आइटम, `orderIssues`, देरी, पूर्णता दर और `ok` आउटपुट |
| `pathway_variance` | दिन विचलन और कारण प्लेसहोल्डर गणना | `pathway`/`pathwayPath`, `actual`/`actualPath`, वैकल्पिक `toleranceDays` (डिफ़ॉल्ट `0`); `on-time`/`delayed`/`early`, `reasonPlaceholder`, `unexplained`, `totalDeviationDays`, `totalDelayDays` आउटपुट |

## नियम और सीमाएं

- **जांच तर्क**: अनिवार्य चरण छूटने, क्रम विरोध या अज्ञात `stepId` पर `ok: false` मिलता है; केवल देरी से `ok` असत्य नहीं होता।
- **विचलन व कारण**: दिन 0 से अपेक्षित दिन गिने जाते हैं; कारण न होने पर `reasonPlaceholder: "<variance reason not recorded>"` और `unexplained` जुड़ता है।
- **दायरा**: केवल प्रशासनिक रिकॉर्ड विचलन जांच हेतु — यह क्लिनिकल निर्णय या चिकित्सा सलाह **नहीं** है। ब्रांचिंग पाथवे या शिफ्ट कैलेंडर समर्थित नहीं हैं।

## संगतता और सुरक्षा

- **होस्ट व रनटाइम**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (`0.4.0-rc.1` सत्यापित), Node.js `^24.22.3 || >=26.13.1`।
- **आर्किटेक्चर व अनुमतियां**: Host-only, स्टेटलेस रीड-ओनली, कोई बाहरी नेटवर्क कॉल नहीं; केवल `tools:register`।
- **अधिक दस्तावेज़**: [`docs/DETAIL.md`](docs/DETAIL.md) और [`docs/MARKET-en.md`](docs/MARKET-en.md) देखें।

## विकास और लाइसेंस

```bash
pnpm test
```

लाइसेंस: Apache-2.0 ([`LICENSE`](LICENSE))।
