# dsh-context-atlas

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness के लिए संदर्भ संरचना मैप (Context Atlas) प्लगइन।** एक ट्रांसक्रिप्ट में भूमिका व अनुभाग के अनुसार टोकन खपत, दोहराए गए पैराग्राफ और दर्ज कॉम्पैक्शन इवेंट्स का विश्लेषण कर रीड-ओनली रिपोर्ट व सुझाव देता है। स्वतंत्र सामुदायिक प्लगइन; **DeepSeek से संबद्ध नहीं**।

## त्वरित शुरुआत

```bash
dsh plugin --profile <name> add dsh-context-atlas
# या स्थानीय फ़ोल्डर से इंस्टॉल करें
dsh plugin --profile <name> add ./packages/dsh-context-atlas
```

संवाद में उपयोग करें:

> `./data/transcript.json` (`top: 10`) पर `context_atlas` चलाकर भूमिका/अनुभाग टोकन, डुप्लिकेट और कॉम्पैक्शन इवेंट्स दिखाएं।

हटाने के लिए:

```bash
dsh plugin --profile <name> remove dsh-context-atlas
```

## पंजीकृत टूल

| टूल | उद्देश्य | मुख्य इनपुट / आउटपुट |
| --- | --- | --- |
| `context_atlas` | ट्रांसक्रिप्ट टोकन, डुप्लिकेट और कॉम्पैक्शन मैप | इनलाइन `transcript` या `transcriptPath` व वैकल्पिक `top` (डिफ़ॉल्ट `10`); `totalChars`, `totalTokens` (`chars / 4` ऊपर गोल), `byRole`, `bySection`, `duplicates` (शीर्ष 5), `compactionEvents` और कम से कम 3 `recommendations` |

## नियम और सीमाएं

- **लचीला इनपुट**: `messages[].content` स्ट्रिंग, संख्या या ब्लॉक ऐरे स्वीकार करता है; `events` में `compact`/`summar`/`truncat`/`prune`/`compress`/`condens` इवेंट पहचानता है।
- **अनुमान की सीमा**: टोकन गणना `chars / 4` अनुमान है (मॉडल टोकनाइज़र नहीं), इसलिए CJK या कोड में अंतर हो सकता है। डुप्लिकेट जांच 40+ वर्णों के सटीक मिलान तक सीमित है।
- **रीड-ओनली**: मूल ट्रांसक्रिप्ट को कभी संशोधित या कॉम्पैक्ट नहीं करता।

## संगतता और सुरक्षा

- **होस्ट व रनटाइम**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (`0.4.0-rc.1` सत्यापित), Node.js `^24.22.3 || >=26.13.1`।
- **आर्किटेक्चर व अनुमतियां**: Host-only, स्टेटलेस रीड-ओनली, कोई नेटवर्क कॉल नहीं; केवल `tools:register`।
- **अधिक दस्तावेज़**: [`docs/DETAIL.md`](docs/DETAIL.md) और [`docs/MARKET-en.md`](docs/MARKET-en.md) देखें।

## विकास और लाइसेंस

```bash
pnpm test
```

लाइसेंस: Apache-2.0 ([`LICENSE`](LICENSE))।
