# dsh-sandbox-attest

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> कैनोनिकल JSON, SHA-256 डाइजेस्ट, पर्यावरण हैशिंग और टॉप-लेवल ड्रिफ़्ट पहचान के साथ सैंडबॉक्स कॉन्फ़िगरेशन अटेस्टेशन प्लगइन। यह PerryLink समुदाय का तृतीय-पक्ष प्लगइन है और आधिकारिक DSH प्रोजेक्ट से संबद्ध नहीं है।

- **संस्करण**: `0.1.2`
- **संगतता**: DSH `>=0.3.0-rc.4 <0.5.0-0` (`0.4.0-rc.1` पर सत्यापित), Node.js `^24.22.3 || >=26.13.1`
- **अनुमतियाँ**: `tools:register`, `fs:read`, `fs:write`
- **लाइसेंस**: Apache-2.0

## यह प्लगइन क्यों उपयोगी है

विभिन्न वातावरणों में एजेंट सैंडबॉक्स का ऑडिट करते समय कच्चे पर्यावरण चर उजागर किए बिना घोषित नीति का निर्धारक स्नैपशॉट सहेजना और ड्रिफ़्ट पकड़ना आवश्यक होता है। `dsh-sandbox-attest` कॉन्फ़िग को मानकीकृत करके SHA-256 डाइजेस्ट बनाता है और छह शीर्ष-स्तरीय फ़ील्ड पर तुलना करता है।

## क्षमताएँ और उपकरण

| उपकरण | उद्देश्य | मुख्य इनपुट और आउटपुट |
| --- | --- | --- |
| `sandbox_attest` | मानकीकृत अटेस्टेशन और SHA-256 डाइजेस्ट बनाता है | इनलाइन `config` या `configPath` और वैकल्पिक `outPath` लेता है; `attestation`, कैनोनिकल JSON, SHA-256 `hash` व चेतावनियाँ लौटाता है; `outPath` देने पर `{ attestation, canonical, hash }` लिखता है |
| `sandbox_drift` | बेसलाइन और वर्तमान सैंडबॉक्स स्नैपशॉट की तुलना करता है | `baseline`/`baselinePath` व `current`/`currentPath` (रॉ अटेस्टेशन या एनवलप) लेता है; बदले हुए टॉप-लेवल फ़ील्ड (`sandboxMode`, `network`, `filesystem`, `allowedTools`, `deniedTools`, `envHash`), पूर्व/पश्चात मान व वैधता लौटाता है |

मानकीकरण: `network`/`filesystem` संक्षिप्त रूप स्वीकार कर `mode` + क्रमबद्ध सूची में बदलते हैं; `allowedTools`/`deniedTools` डुप्लिकेट-रहित व क्रमबद्ध होते हैं; `envHash` `config.env` के कैनोनिकल JSON का SHA-256 है और कच्चा `env` कभी शामिल नहीं होता।

## इंस्टॉलेशन और सेटअप

```bash
dsh plugin --profile <name> add dsh-sandbox-attest
```

या स्थानीय monorepo निर्देशिका से इंस्टॉल करें:

```bash
dsh plugin --profile <name> add ./packages/dsh-sandbox-attest
```

## त्वरित शुरुआत और कॉन्फ़िगरेशन

1. **बेसलाइन अटेस्टेशन बनाएँ**: `sandbox_attest` को `config` (या `configPath`) और वैकल्पिक `outPath` (जैसे `.dsh-sandbox-attest/attestation.json`) के साथ कॉल करें।
2. **ड्रिफ़्ट जाँचें**: `sandbox_drift` से बेसलाइन और वर्तमान स्नैपशॉट की तुलना करें।

कोई स्टेट पथ हार्डकोड नहीं है; केवल `outPath` देने पर ही फ़ाइल लिखी जाती है।

## सीमाएँ, सुरक्षा और दस्तावेज़

- **सलाहकार रिकॉर्डिंग, प्रवर्तन नहीं**: लाइव सैंडबॉक्स को शुरू, जाँच या संशोधित नहीं करता और वास्तविक प्रक्रिया पर्यावरण नहीं पढ़ता; गलत स्नैपशॉट देने पर भी वैध दिखने वाला अटेस्टेशन बनेगा।
- **तुलना व विश्वास सीमाएँ**: केवल छह शीर्ष-स्तरीय फ़ील्ड की तुलना करता है और डिजिटल हस्ताक्षर, PKI या छेड़छाड़-रोधी भंडारण प्रदान नहीं करता।
- **अतिरिक्त दस्तावेज़**: [docs/DETAIL.md](docs/DETAIL.md), [docs/MARKET-zh.md](docs/MARKET-zh.md), [docs/MARKET-en.md](docs/MARKET-en.md) और [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md) देखें।
