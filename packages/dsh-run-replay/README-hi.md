# dsh-run-replay

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> एजेंट ट्रेस से रीप्ले-योग्य टूल-कॉल रिग्रेशन योजना बनाने और SHA-256 परिणाम हैश से वास्तविक रन की तुलना करने वाला प्लगइन। यह PerryLink समुदाय का तृतीय-पक्ष प्लगइन है और आधिकारिक DSH प्रोजेक्ट से संबद्ध नहीं है।

- **संस्करण**: `0.1.3`
- **संगतता**: DSH `>=0.3.0-rc.4 <0.5.0-0` (`0.4.0-rc.1` पर सत्यापित), Node.js `^24.22.3 || >=26.13.1`
- **अनुमतियाँ**: `tools:register`, `fs:read`, `fs:write`
- **लाइसेंस**: Apache-2.0

## यह प्लगइन क्यों उपयोगी है

एजेंट टूल चेन के रिग्रेशन परीक्षण के लिए पिछले ट्रेस को दोहराने योग्य चरण-योजना में बदलना और नए रन के क्रम व आउटपुट की जाँच करना आवश्यक होता है। `dsh-run-replay` कैनोनिकल SHA-256 हैश के साथ टूल चरण निकालता है और वास्तविक रन से तुलना करके `missing`, `order`, `mismatch` तथा `unexpected` कॉल दिखाता है।

## क्षमताएँ और उपकरण

| उपकरण | उद्देश्य | मुख्य इनपुट और आउटपुट |
| --- | --- | --- |
| `replay_plan` | ट्रेस से रीप्ले-योग्य टूल चरण योजना बनाता है | `tracePath` या इनलाइन `events` लेता है; `tool`, `eventIndex`, `ts`, `args` (`keys`/`chars`/`preview`/`hash`) व `expected` (`status`/`resultHash`/`errorHash`) लौटाता है; `dryRun: true` न होने पर `.dsh-run-replay/plan.json` लिखता है |
| `replay_diff` | योजना की वास्तविक टूल कॉल/इवेंट्स से तुलना करता है | `planPath`/इनलाइन `plan` व `actualPath`/इनलाइन `actual` लेता है; `ok`, गिनती तथा `missing`, `order`, `mismatch`, `unexpected` लौटाता है (अपेक्षित हैश के विरुद्ध वास्तविक परिणाम न होने पर `missing-result`) |

JSON ऐरे, `{ events }`, एकल इवेंट या JSONL स्वीकार करता है; विकृत प्रविष्टियाँ गिनी व छोड़ी जाती हैं; हैश सॉर्टेड-की JSON का SHA-256 है।

## इंस्टॉलेशन और सेटअप

```bash
dsh plugin --profile <name> add dsh-run-replay
```

या स्थानीय monorepo निर्देशिका से इंस्टॉल करें:

```bash
dsh plugin --profile <name> add ./packages/dsh-run-replay
```

## त्वरित शुरुआत और कॉन्फ़िगरेशन

1. **योजना बनाएँ**: `.dsh-run-replay/trace.jsonl` (या `tracePath`/`events`) से `replay_plan` चलाकर `.dsh-run-replay/plan.json` बनाएँ।
2. **वास्तविक रन की तुलना करें**: टूल चलाने के बाद परिणाम `.dsh-run-replay/actual.json` में रखें और `replay_diff` चलाएँ।

डिफ़ॉल्ट स्टेट फ़ाइलें: `.dsh-run-replay/trace.jsonl`, `.dsh-run-replay/plan.json`, `.dsh-run-replay/actual.json`।

## सीमाएँ, सुरक्षा और दस्तावेज़

- **टूल पुनः निष्पादित नहीं करता**: केवल योजना बनाता और जाँचता है; निष्पादन कॉलकर्ता पर है। यह पर्यावरण चर नहीं पढ़ता और नेटवर्क/DB आइडम्पोटेंसी सिद्ध नहीं करता।
- **संरचनात्मक हैश सीमा**: केवल तर्क सारांश सहेजता है, पूर्ण तर्क नहीं; JSON प्रकार अंतर (`1` बनाम `"1"`) अलग हैश देते हैं।
- **अतिरिक्त दस्तावेज़**: [docs/DETAIL.md](docs/DETAIL.md), [docs/MARKET-zh.md](docs/MARKET-zh.md), [docs/MARKET-en.md](docs/MARKET-en.md) और [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md) देखें।
