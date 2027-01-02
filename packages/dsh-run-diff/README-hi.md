# dsh-run-diff

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> दो DSH रन के बीच चरणों, टोकन, अवधि, टूल उपयोग और विफलताओं के समग्र अंतर की तुलना करने वाला रीड-ओनली प्लगइन। यह PerryLink समुदाय का तृतीय-पक्ष प्लगइन है और आधिकारिक DSH प्रोजेक्ट से संबद्ध नहीं है।

- **संस्करण**: `0.1.3`
- **संगतता**: DSH `>=0.3.0-rc.4 <0.5.0-0` (`0.4.0-rc.1` पर सत्यापित), Node.js `^24.22.3 || >=26.13.1`
- **अनुमतियाँ**: `tools:register`
- **लाइसेंस**: Apache-2.0

## यह प्लगइन क्यों उपयोगी है

प्रॉम्प्ट बदलने, मॉडल स्विच करने या टूल अपडेट करने के बाद दो कच्ची ट्रेस फ़ाइलों की मैन्युअल तुलना करना कठिन होता है। `dsh-run-diff` इनलाइन ऐरे, `{ events }`, JSON या JSONL की रीड-ओनली तुलना करके समग्र अंतर और निरपेक्ष परिवर्तन के क्रम में `topChanges` दिखाता है।

## क्षमताएँ और उपकरण

| उपकरण | उद्देश्य | मुख्य इनपुट और आउटपुट |
| --- | --- | --- |
| `diff_runs` | दो रन के समग्र आँकड़ों, टूल वितरण और विफलताओं की तुलना करता है | `a`/`aPath` और `b`/`bPath` (डिफ़ॉल्ट `.dsh-run-diff/a.json` व `.dsh-run-diff/b.json`) लेता है; `steps`, `tokensIn`, `tokensOut`, `durationMs` डेल्टा, `tools.{added,removed,changed,unchanged}`, `failures.{added,removed,changed}` और निरपेक्ष अंतर से क्रमबद्ध `topChanges` लौटाता है |

त्रुटि सहनशीलता: अपठनीय JSONL पंक्तियाँ तुलना रोकने के बजाय `malformed` में गिनी जाती हैं; ऋणात्मक या गैर-संख्या मान `0` माने जाते हैं।

## इंस्टॉलेशन और सेटअप

```bash
dsh plugin --profile <name> add dsh-run-diff
```

या स्थानीय monorepo निर्देशिका से इंस्टॉल करें:

```bash
dsh plugin --profile <name> add ./packages/dsh-run-diff
```

## त्वरित शुरुआत और कॉन्फ़िगरेशन

1. **डिफ़ॉल्ट फ़ाइलें**: बेसलाइन और नए रन को `.dsh-run-diff/a.json` तथा `.dsh-run-diff/b.json` पर रखें और `diff_runs` कॉल करें।
2. **कस्टम इनपुट**: `a`/`aPath` व `b`/`bPath` में JSON, JSONL, ऐरे या `{ events }` पास करके डेल्टा और `topChanges` देखें।

यह पूर्णतः रीड-ओनली है, किसी वैश्विक कॉन्फ़िगरेशन की आवश्यकता नहीं है और डिस्क पर कुछ भी नहीं लिखता।

## सीमाएँ, सुरक्षा और दस्तावेज़

- **केवल समग्र आँकड़े**: ट्रेस को दोबारा चलाता या जारी नहीं रखता, ID से इवेंट जोड़ी नहीं बनाता, टाइमस्टैम्प संरेखित नहीं करता, प्रॉम्प्ट/आउटपुट टेक्स्ट डिफ़ नहीं करता, प्रति-टूल टोकन विभाजन नहीं करता और रिग्रेशन निर्णय नहीं देता।
- **शून्य लेखन**: केवल इनपुट पढ़ता है और कोई स्थानीय स्थिति नहीं लिखता।
- **अतिरिक्त दस्तावेज़**: [docs/DETAIL.md](docs/DETAIL.md), [docs/MARKET-zh.md](docs/MARKET-zh.md), [docs/MARKET-en.md](docs/MARKET-en.md) और [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md) देखें।
