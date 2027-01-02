# dsh-run-trace

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> DSH के लिए एजेंट रन ट्रेस का रीड-ओनली सारांश और विफलता वर्गीकरण प्लगइन। यह PerryLink समुदाय का तृतीय-पक्ष प्लगइन है और आधिकारिक DSH प्रोजेक्ट से संबद्ध नहीं है।

- **संस्करण**: `0.1.2`
- **संगतता**: DSH `>=0.3.0-rc.4 <0.5.0-0` (`0.4.0-rc.1` पर सत्यापित), Node.js `^24.22.3 || >=26.13.1`
- **अनुमतियाँ**: `tools:register`
- **लाइसेंस**: Apache-2.0

## यह प्लगइन क्यों उपयोगी है

लंबे एजेंट ट्रेस को पंक्ति-दर-पंक्ति पढ़ने से धीमे टूल, टोकन खर्च और बार-बार होने वाली त्रुटियों को पहचानना कठिन होता है। `dsh-run-trace` ट्रेस फ़ाइलों या इनलाइन इवेंट्स को रीड-ओनली रूप में पार्स करके कुल आँकड़े, पाँच सबसे धीमे टूल और श्रेणीबद्ध विफलताएँ दिखाता है।

## क्षमताएँ और उपकरण

| उपकरण | उद्देश्य | मुख्य इनपुट और आउटपुट |
| --- | --- | --- |
| `trace_summarize` | अवधि, टोकन, टूल कॉल और स्थिति गिनती का सारांश देता है | `tracePath` या इनलाइन `events` तथा वैकल्पिक `limit` (अंतिम N इवेंट्स) लेता है; `total`, `durationMs`, `tokensIn`, `tokensOut`, `toolCalls`, `failures`, `byStatus` और शीर्ष 5 `slowestTools` लौटाता है |
| `trace_failures` | विफल इवेंट्स को श्रेणी और गिनती सहित लौटाता है | `tracePath` या इनलाइन `events` तथा वैकल्पिक `limit` (डिफ़ॉल्ट `20`) लेता है; `category` (`timeout`/`permission`/`tool`/`model`/`context`/`unknown`) और `byCategory` लौटाता है |

JSON ऐरे, `{ events }`, एकल इवेंट या JSONL स्वीकार करता है; विकृत प्रविष्टियाँ `malformed` में गिनकर छोड़ दी जाती हैं।

## इंस्टॉलेशन और सेटअप

```bash
dsh plugin --profile <name> add dsh-run-trace
```

या स्थानीय monorepo निर्देशिका से इंस्टॉल करें:

```bash
dsh plugin --profile <name> add ./packages/dsh-run-trace
```

## त्वरित शुरुआत और कॉन्फ़िगरेशन

1. **ट्रेस सारांश**: `.dsh-run-trace/trace.jsonl` (या `tracePath`/`events`) पर `trace_summarize` चलाएँ।
2. **विफलता वर्गीकरण**: `trace_failures` से `timeout`/`permission`/`tool`/`model`/`context`/`unknown` का विवरण देखें।

डिफ़ॉल्ट रीड-ओनली पथ `.dsh-run-trace/trace.jsonl` है; डिस्क पर कोई फ़ाइल नहीं लिखी जाती।

## सीमाएँ, सुरक्षा और दस्तावेज़

- **कीवर्ड-आधारित ट्रायेज संकेत**: वर्गीकरण केवल कीवर्ड मिलान पर आधारित प्रारंभिक संकेत है, पूर्ण रूट-कॉज़ विश्लेषण नहीं।
- **रीड-ओनली दायरा**: स्वयं ट्रेस एकत्र नहीं करता, पेरेंट/चाइल्ड स्पैन सहसंबंधित नहीं करता और प्रदाता बिलिंग नहीं पढ़ता।
- **अतिरिक्त दस्तावेज़**: [docs/DETAIL.md](docs/DETAIL.md), [docs/MARKET-zh.md](docs/MARKET-zh.md), [docs/MARKET-en.md](docs/MARKET-en.md) और [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md) देखें।
