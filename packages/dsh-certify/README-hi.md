# dsh-certify

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness के लिए स्टैटिक प्लगइन पैकेजिंग स्कोरकार्ड।** स्थानीय प्लगइन निर्देशिका का 7 भारित जाँचों पर मूल्यांकन कर 0–100 स्कोर, ग्रेड (A≥90, B≥80, C≥70, D≥60, F<60) और `findings` लौटाता है। स्वतंत्र समुदाय प्लगइन — **DeepSeek से संबद्ध नहीं**।

## त्वरित शुरुआत

```bash
dsh plugin --profile <name> add dsh-certify
# या स्थानीय चेकआउट से इंस्टॉल करें
dsh plugin --profile <name> add ./packages/dsh-certify
```

बातचीत में किसी स्थानीय प्लगइन का मूल्यांकन करें:

> `./packages/dsh-8d` पर `certify_plugin` चलाएँ और भारित विवरण, ग्रेड व निष्कर्ष दिखाएँ।

प्लगइन हटाएँ:

```bash
dsh plugin --profile <name> remove dsh-certify
```

## पंजीकृत टूल्स

| टूल | उद्देश्य | मुख्य इनपुट / आउटपुट |
| --- | --- | --- |
| `certify_plugin` | प्लगइन पर स्टैटिक पैकेजिंग स्कोरकार्ड चलाएँ | `pluginDir` इनपुट; 0–100 स्कोर, ग्रेड (A–F), 7 भारित जाँचें और `findings` आउटपुट |

## स्कोरिंग और सीमाएँ

- **7 भारित जाँचें (100 अंक)**: `package.json` (25), `README` (15), `LICENSE` (10), टेस्ट (15), आइकन (10), `locale` (10), और `cordis.patch.yml` (15)।
- **ग्रेड**: A (≥90), B (≥80), C (≥70), D (≥60), F (<60)।
- **दायरा सूचना**: केवल स्टैटिक **पैकेजिंग स्कोरकार्ड** — कोड निष्पादित नहीं करता, सिमलिंक का अनुसरण नहीं करता और सुरक्षा ऑडिट का विकल्प **नहीं** है।

## संगतता और सुरक्षा सीमाएँ

- **होस्ट और रनटाइम**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (`0.4.1-alpha.1` पर सत्यापित), Node.js `^24.22.3 || >=26.13.1`।
- **आर्किटेक्चर और क्षमताएँ**: शुद्ध Host-only, स्टेटलेस रीड-ओनली, कोई नेटवर्क कॉल नहीं, केवल `tools:register` घोषित।
- **अतिरिक्त दस्तावेज़**: [`docs/DETAIL.md`](docs/DETAIL.md) और [`docs/MARKET-en.md`](docs/MARKET-en.md) देखें।

## विकास और लाइसेंस

```bash
pnpm test
```

लाइसेंस: Apache-2.0। [`LICENSE`](LICENSE) देखें।
