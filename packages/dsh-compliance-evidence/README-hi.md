# dsh-compliance-evidence

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness के लिए अनुपालन साक्ष्य (Compliance Evidence) प्लगइन।** स्थानीय `*.jsonl` ऑडिट लॉग को SOC 2, ISO 27001 और MLPS नियंत्रणों से मैप कर SHA-256 हैश्ड साक्ष्य पैक और गैप रिपोर्ट बनाता है। स्वतंत्र सामुदायिक प्लगइन; **DeepSeek से संबद्ध नहीं**।

## त्वरित शुरुआत

```bash
dsh plugin --profile <name> add dsh-compliance-evidence
# या स्थानीय फ़ोल्डर से इंस्टॉल करें
dsh plugin --profile <name> add ./packages/dsh-compliance-evidence
```

संवाद में उपयोग करें:

> `./audit-logs` से SHA-256 साक्ष्य पैक बनाने के लिए `evidence_collect` और अंतर जांचने के लिए `evidence_gaps` चलाएं।

हटाने के लिए:

```bash
dsh plugin --profile <name> remove dsh-compliance-evidence
```

## पंजीकृत टूल

| टूल | उद्देश्य | मुख्य इनपुट / आउटपुट |
| --- | --- | --- |
| `evidence_collect` | `*.jsonl` लॉग स्कैन कर हैश्ड साक्ष्य पैक बनाना | `evidenceDir`, वैकल्पिक `controlsPath`/`outputPath`; SOC 2 / ISO 27001 / MLPS के 8 स्टार्टर नियंत्रणों से मैप कर प्रति-रिकॉर्ड SHA-256 `items`, पैक `sha256`, गिनती, `gaps` और `markdown` लौटाता है |
| `evidence_gaps` | साक्ष्य पैक के नियंत्रण अंतर दिखाना | `evidencePath` व वैकल्पिक `controlsPath`; कवर्ड, आंशिक और छूटे नियंत्रण लौटाता है |

## नियम, स्टेट और सीमाएं

- **नियंत्रण फ़ाइल**: सुझाया गया कस्टम पथ `.dsh-compliance-evidence/controls.json` है; `outputPath` न देने पर कोई फ़ाइल नहीं लिखी जाती।
- **स्टार्टर नियंत्रण**: शामिल 8 नियंत्रण केवल उदाहरण हैं जिनमें सभी `evidenceTypes` आवश्यक हैं।
- **दायरा**: केवल स्थानीय साक्ष्य व्यवस्थापक — यह प्रमाणन या ऑडिट राय **नहीं** है। डिजिटल हस्ताक्षर, TSA टाइमस्टैम्प या रिटेंशन प्रवर्तन नहीं करता।

## संगतता और सुरक्षा

- **होस्ट व रनटाइम**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (`0.4.0-rc.1` सत्यापित), Node.js `^24.22.3 || >=26.13.1`।
- **आर्किटेक्चर व अनुमतियां**: Host-only, कोई नेटवर्क कॉल नहीं; `tools:register`, `fs:read`, `fs:write`।
- **अधिक दस्तावेज़**: [`docs/DETAIL.md`](docs/DETAIL.md) और [`docs/MARKET-en.md`](docs/MARKET-en.md) देखें।

## विकास और लाइसेंस

```bash
pnpm test
```

लाइसेंस: Apache-2.0 ([`LICENSE`](LICENSE))।
