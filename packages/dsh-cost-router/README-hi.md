# dsh-cost-router

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness के लिए स्थानीय मॉडल लागत रूटिंग और बहीखाता प्लगइन।** मूल्य/गुणवत्ता नीति और शेष बजट के आधार पर उपयुक्त मॉडल चुनता है और अनुमानित खर्च को JSONL लॉग में जोड़ता है। यह कभी मॉडल कॉल नहीं करता, क्रेडेंशियल नहीं पढ़ता और प्रोफ़ाइल नहीं बदलता। स्वतंत्र सामुदायिक प्लगइन; **DeepSeek से संबद्ध नहीं**।

## त्वरित शुरुआत

```bash
dsh plugin --profile <name> add dsh-cost-router
# या स्थानीय फ़ोल्डर से इंस्टॉल करें
dsh plugin --profile <name> add ./packages/dsh-cost-router
```

संवाद में उपयोग करें:

> `complexity: "high"` और शेष बजट के लिए `route_model` चलाएं और `cost_record` से अनुमानित खर्च दर्ज करें।

हटाने के लिए:

```bash
dsh plugin --profile <name> remove dsh-cost-router
```

## पंजीकृत टूल

| टूल | उद्देश्य | मुख्य इनपुट / आउटपुट |
| --- | --- | --- |
| `route_model` | गुणवत्ता और शेष बजट के अनुसार मॉडल चयन | `tokensIn`, `tokensOut`, `complexity` (`low`/`medium`/`high` → 2/3/4 या 1–5), `budgetLeft`, वैकल्पिक `policyPath`; `model`, `estimatedCost`, `reason`, `alternatives` |
| `cost_record` | नीति मूल्य से खर्च गणना व JSONL प्रविष्टि | `model`, `tokensIn`, `tokensOut`, वैकल्पिक `recordsPath`/`policyPath`; प्रति 1,000 टोकन दर (अज्ञात मॉडल `0` और unpriced) |

## नीति, स्टेट और सीमाएं

- **रूटिंग क्रम**: बजट में गुणवत्ता पूरी करने वाला सबसे सस्ता मॉडल → बजट में उच्चतम गुणवत्ता → ओवररन कारण सहित सबसे सस्ता मॉडल; खाली सूची पर `default` (`0`)।
- **स्टेट फ़ाइलें**: `.dsh-cost/policy.json` व `.dsh-cost/records.jsonl` (प्रति कॉल ओवरराइड संभव); कोई मुद्रा रूपांतरण नहीं।
- **दायरा**: दरें उपयोगकर्ता अनुमान हैं, लाइव कोट नहीं। प्रदाता बजट प्रवर्तन, कॉल इंटरसेप्शन या `budgetLeft` का स्वचालित कटौती नहीं करता।

## संगतता और सुरक्षा

- **होस्ट व रनटाइम**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (`0.4.0-rc.1` सत्यापित), Node.js `^24.22.3 || >=26.13.1`।
- **आर्किटेक्चर व अनुमतियां**: Host-only, कोई नेटवर्क कॉल नहीं; `tools:register`, `fs:read`, `fs:write`।
- **अधिक दस्तावेज़**: [`docs/DETAIL.md`](docs/DETAIL.md) और [`docs/MARKET-en.md`](docs/MARKET-en.md) देखें।

## विकास और लाइसेंस

```bash
pnpm test
```

लाइसेंस: Apache-2.0 ([`LICENSE`](LICENSE))।
