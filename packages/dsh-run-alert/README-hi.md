# dsh-run-alert

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> रन मीट्रिक्स स्नैपशॉट के लिए रीड-ओनली पॉइंट-इन-टाइम अलर्ट मूल्यांकन और नियम सत्यापन प्लगइन। यह PerryLink समुदाय का तृतीय-पक्ष प्लगइन है और आधिकारिक DSH प्रोजेक्ट से संबद्ध नहीं है।

- **संस्करण**: `0.1.2`
- **संगतता**: DSH `>=0.3.0-rc.4 <0.5.0-0` (`0.4.0-rc.1` पर सत्यापित), Node.js `^24.22.3 || >=26.13.1`
- **अनुमतियाँ**: `tools:register`
- **लाइसेंस**: Apache-2.0

## यह प्लगइन क्यों उपयोगी है

बैच रन या CI जाँच के बाद बिना भारी मॉनिटरिंग स्टैक लगाए विफलता दर, लागत, अवधि या टोकन सीमा की जाँच करने के लिए `dsh-run-alert` उपयोगी है। यह `.dsh-alert/rules.json` को रीड-ओनली रूप में पढ़ता है, दिए गए `metrics` पर एकल-समय विंडो औसत मूल्यांकन करता है और `triggered`, कारण सहित `untriggered`, तथा `invalid` नियमों को अलग दिखाता है।

## क्षमताएँ और उपकरण

| उपकरण | उद्देश्य | मुख्य इनपुट और आउटपुट |
| --- | --- | --- |
| `alert_check` | रन मीट्रिक्स स्नैपशॉट पर नियमों का मूल्यांकन करता है | `metrics` (स्केलर, ऐरे, `{ values }` या `{ samples }`) और वैकल्पिक नियम पथ लेता है; `triggered`, कारण सहित `untriggered`, छोड़े गए `invalid` नियम (गैर-घातक) और `summary` लौटाता है |
| `alert_rules` | नियम फ़ाइल की सूची दिखाता या सत्यापित करता है | `action: "list"` या `"validate"` लेता है; नियम सूची या सत्यापन निष्कर्ष लौटाता है |

समर्थित नियम फ़ील्ड: `metric` (`failureRate` 0–1, `cost`, `durationMs`, `tokens`), `op` (`>`, `<`, `>=`), सीमित संख्या `threshold`, और धनात्मक पूर्णांक `window` (डिफ़ॉल्ट `1`, अंतिम `window` संख्यात्मक नमूनों का औसत; स्केलर में सदैव `samples: 1`)। अमान्य नियमों को कारण सहित छोड़ दिया जाता है।

## इंस्टॉलेशन और सेटअप

```bash
dsh plugin --profile <name> add dsh-run-alert
```

या स्थानीय monorepo निर्देशिका से इंस्टॉल करें:

```bash
dsh plugin --profile <name> add ./packages/dsh-run-alert
```

## त्वरित शुरुआत और कॉन्फ़िगरेशन

1. **नियम सत्यापित करें**: `.dsh-alert/rules.json` बनाएँ और `alert_rules` (`action: "validate"` या `"list"`) चलाएँ।
2. **मीट्रिक्स जाँचें**: अपने रन `metrics` के साथ `alert_check` कॉल करें और `triggered`, `untriggered`, `invalid` व `summary` देखें।

`.dsh-alert/rules.json` को केवल पढ़ा जाता है (फ़ाइल न मिलने या अमान्य होने पर पूर्ण पथ सहित त्रुटि देता है) और डिस्क पर कुछ भी नहीं लिखा जाता।

## सीमाएँ, सुरक्षा और दस्तावेज़

- **केवल एकल-समय मूल्यांकन**: इसमें इतिहास, कूलडाउन, डिडुप्लीकेशन, हिस्टेरेसिस या अधिकतम/परसेंटाइल (max/percentile) नियम नहीं हैं।
- **कोई बाहरी सूचना नहीं**: Slack, ईमेल या वेबहुक अलर्ट नहीं भेजता; केवल संरचित परिणाम लौटाता है।
- **अतिरिक्त दस्तावेज़**: [docs/DETAIL.md](docs/DETAIL.md), [docs/MARKET-zh.md](docs/MARKET-zh.md), [docs/MARKET-en.md](docs/MARKET-en.md) और [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md) देखें।
