# dsh-audit-stream

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness के लिए हैश-चेन्ड JSONL ऑडिट स्ट्रीम प्लगइन।** अखंडता सत्यापन, टेल रीडिंग और JSONL या सरल CEF एक्सपोर्ट के साथ केवल-जोड़ने योग्य SHA-256 हैश-चेन लॉग बनाए रखता है। स्वतंत्र समुदाय प्लगइन — **DeepSeek से संबद्ध नहीं**।

## त्वरित शुरुआत

```bash
dsh plugin --profile <name> add dsh-audit-stream
# या स्थानीय चेकआउट से इंस्टॉल करें
dsh plugin --profile <name> add ./packages/dsh-audit-stream
```

बातचीत में ऑडिट रिकॉर्ड जोड़ें और सत्यापित करें:

> `audit_append` से डिप्लॉयमेंट अनुमोदन इवेंट दर्ज करें, फिर `audit_tail` से अंतिम 5 प्रविष्टियाँ और हैश-चेन अखंडता जाँचें।

प्लगइन हटाएँ:

```bash
dsh plugin --profile <name> remove dsh-audit-stream
```

## पंजीकृत टूल्स

| टूल | उद्देश्य | मुख्य इनपुट / आउटपुट |
| --- | --- | --- |
| `audit_append` | SHA-256 हैश-चेन रिकॉर्ड जोड़ें | पिछली `prevHash` (प्रारंभिक 64 शून्य) से जुड़कर इवेंट लिखता है |
| `audit_tail` | अंतिम प्रविष्टियाँ पढ़ें व चेन जाँचें | हाल की N प्रविष्टियाँ और हैश-चेन सत्यापन स्थिति लौटाता है |
| `audit_export` | ऑडिट स्ट्रीम एक्सपोर्ट करें | JSONL या सरल CEF प्रारूप में निर्यात करता है |

## संग्रहण और सीमाएँ

- **डिफ़ॉल्ट पथ**: `.dsh-audit/stream.jsonl` (`streamPath` से बदला जा सकता है)।
- **छेड़छाड़-संकेतक (Tamper-evident)**: प्रत्येक पंक्ति पिछले हैश से जुड़ी रहती है जिससे पुरानी प्रविष्टियों में बदलाव पकड़ा जा सके।
- **दायरा सूचना**: यह केवल छेड़छाड़-संकेतक है, पूर्णतः अभेद्य नहीं — इसमें क्रिप्टोग्राफिक हस्ताक्षर, रिमोट एंकरिंग या फ़ाइल लॉकिंग नहीं है और अंत की पंक्तियाँ हटाने का पता केवल स्थानीय चेन से नहीं चलता।

## संगतता और सुरक्षा सीमाएँ

- **होस्ट और रनटाइम**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (`0.4.1-alpha.1` पर सत्यापित), Node.js `^24.22.3 || >=26.13.1`।
- **आर्किटेक्चर और क्षमताएँ**: शुद्ध Host-only, कोई नेटवर्क कॉल नहीं; `.dsh-audit/` के लिए `tools:register`, `fs:read`, `fs:write` घोषित।
- **अतिरिक्त दस्तावेज़**: [`docs/DETAIL.md`](docs/DETAIL.md) और [`docs/MARKET-en.md`](docs/MARKET-en.md) देखें।

## विकास और लाइसेंस

```bash
pnpm test
```

लाइसेंस: Apache-2.0। [`LICENSE`](LICENSE) देखें।
