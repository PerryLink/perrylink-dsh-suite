# dsh-profile-migrate

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> DSH प्रोफ़ाइल फ़ाइलों के लिए मानकीकृत एक्सपोर्ट, डिफ़-आधारित इम्पोर्ट और संरचना सत्यापन प्लगइन। यह PerryLink समुदाय का तृतीय-पक्ष प्लगइन है और आधिकारिक DSH प्रोजेक्ट से संबद्ध नहीं है।

- **संस्करण**: `0.1.3`
- **संगतता**: DSH `>=0.3.0-rc.4 <0.5.0-0` (`0.4.0-rc.1` पर सत्यापित), Node.js `^24.22.3 || >=26.13.1`
- **अनुमतियाँ**: `tools:register`, `fs:read`, `fs:write`
- **लाइसेंस**: Apache-2.0

## यह प्लगइन क्यों उपयोगी है

मशीनों या वातावरणों के बीच DSH प्रोफ़ाइल JSON को मैन्युअल रूप से कॉपी करने पर स्थानीय प्लगइन संस्करण या कॉन्फ़िग परिवर्तन अनजाने में ओवरराइट हो सकते हैं। `dsh-profile-migrate` प्रोफ़ाइल को `version: 1` स्नैपशॉट में मानकीकृत करता है और लिखने से पहले `added`, `removed`, `changed` और `conflict` अंतर स्पष्ट रूप से दिखाता है।

## क्षमताएँ और उपकरण

| उपकरण | उद्देश्य | मुख्य इनपुट और आउटपुट |
| --- | --- | --- |
| `profile_export` | प्रोफ़ाइल स्नैपशॉट को मानकीकृत और सत्यापित करता है | `input` या `inputPath` तथा वैकल्पिक `outPath` लेता है; `{ version: 1, plugins: [...], settings: {} }` लौटाता है और आवश्यकतानुसार `outPath` पर लिखता है |
| `profile_import` | एक्सपोर्टेड और वर्तमान प्रोफ़ाइल की तुलना और विलय करता है | `exported`/`exportPath` व `current`/`currentPath` लेता है; `added`, `removed`, `changed`, `conflict`, `unchanged` लौटाता है; केवल `dryRun: false` और `currentPath` देने पर ही डिस्क पर लिखता है |
| `profile_check` | प्रोफ़ाइल संरचना की वैधता जाँचता है | प्रोफ़ाइल ऑब्जेक्ट या पथ लेता है; `{ path, message }` त्रुटियाँ लौटाता है |

डिफ़ नियम: `changed` का अर्थ है समान नाम और संस्करण लेकिन भिन्न `enabled` या `config`; `conflict` का अर्थ है समान नाम पर दो भिन्न ज्ञात संस्करण (मानव समीक्षा तक वर्तमान संस्करण सुरक्षित रखा जाता है)।

## इंस्टॉलेशन और सेटअप

```bash
dsh plugin --profile <name> add dsh-profile-migrate
```

या स्थानीय monorepo निर्देशिका से इंस्टॉल करें:

```bash
dsh plugin --profile <name> add ./packages/dsh-profile-migrate
```

## त्वरित शुरुआत और कॉन्फ़िगरेशन

1. **सत्यापन और एक्सपोर्ट**: स्रोत फ़ाइल पर `profile_check` चलाएँ, फिर `profile_export` से मानकीकृत स्नैपशॉट बनाएँ।
2. **पहले पूर्वावलोकन, फिर विलय**: `profile_import` से `exportPath` और `currentPath` की तुलना करें, `conflict` जांचें, और तैयार होने पर `dryRun: false` के साथ लिखें।

किसी वैश्विक कॉन्फ़िगरेशन की आवश्यकता नहीं है; केवल कॉलकर्ता द्वारा दिए गए पथ ही पढ़े या लिखे जाते हैं।

## सीमाएँ, सुरक्षा और दस्तावेज़

- **केवल कॉलकर्ता-प्रदत्त पथ**: DSH के लाइव प्रोफ़ाइल स्टोर को पढ़ता/लिखता नहीं है, प्लगइन डाउनलोड नहीं करता, `settings` टकराव स्वचालित रूप से हल नहीं करता और राइट रोलबैक नहीं देता।
- **टकराव सुरक्षा**: संस्करण टकराव होने पर वर्तमान संस्करण को बरकरार रखा जाता है।
- **अतिरिक्त दस्तावेज़**: [docs/DETAIL.md](docs/DETAIL.md), [docs/MARKET-zh.md](docs/MARKET-zh.md), [docs/MARKET-en.md](docs/MARKET-en.md) और [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md) देखें।
