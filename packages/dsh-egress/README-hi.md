# dsh-egress

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness के लिए डोमेन और HTTP-विधि इग्रेस नीति व JSONL ऑडिट प्लगइन।** वर्कस्पेस नीति के विरुद्ध URL और HTTP विधि का मूल्यांकन कर `allow | deny | ask` निर्णय देता है और स्थानीय JSONL ऑडिट लॉग जोड़ता है। यह नीति निर्णय टूल है, नेटवर्क प्रॉक्सी नहीं। स्वतंत्र सामुदायिक प्लगइन; **DeepSeek से संबद्ध नहीं**।

## त्वरित शुरुआत

```bash
dsh plugin --profile <name> add dsh-egress
# या स्थानीय फ़ोल्डर से इंस्टॉल करें
dsh plugin --profile <name> add ./packages/dsh-egress
```

संवाद में उपयोग करें:

> `.dsh-egress/policy.json` के विरुद्ध `egress_check` चलाएं और `egress_audit` से हाल के निर्णय व शीर्ष होस्ट देखें।

हटाने के लिए:

```bash
dsh plugin --profile <name> remove dsh-egress
```

## पंजीकृत टूल

| टूल | उद्देश्य | मुख्य इनपुट / आउटपुट |
| --- | --- | --- |
| `egress_check` | नीति के विरुद्ध `{ url, method }` का मूल्यांकन | `{ url, method }` व वैकल्पिक `dryRun`; `allow`/`deny`/`ask` और मिलान नियम ID देता है और ऑडिट रिकॉर्ड जोड़ता है |
| `egress_audit` | स्थानीय इग्रेस ऑडिट लॉग का सारांश | `.dsh-egress/audit.jsonl` से क्रिया गिनती, शीर्ष होस्ट, विधियां और हालिया निर्णय लौटाता है |

## नीति, स्टेट और सीमाएं

- **प्राथमिकता**: `deny` > `ask` > `allow` > `default`; `*.example.org` मुख्य डोमेन व सभी उपडोमेन से मेल खाता है।
- **स्टेट फ़ाइलें**: `.dsh-egress/policy.json` और `.dsh-egress/audit.jsonl`।
- **दायरा**: यह शेल सबप्रोसेस ट्रैफ़िक, DNS या मॉडल-प्रदाता अनुरोधों को **इंटरसेप्ट नहीं** करता; प्रवर्तन हेतु फ़ेच से पहले `egress_check` कॉल करना आवश्यक है।

## संगतता और सुरक्षा

- **होस्ट व रनटाइम**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (`0.4.0-rc.1` सत्यापित), Node.js `^24.22.3 || >=26.13.1`।
- **आर्किटेक्चर व अनुमतियां**: Host-only, कोई नेटवर्क कॉल नहीं; `tools:register`, `fs:read`, `fs:write`।
- **अधिक दस्तावेज़**: [`docs/DETAIL.md`](docs/DETAIL.md) और [`docs/MARKET-en.md`](docs/MARKET-en.md) देखें।

## विकास और लाइसेंस

```bash
pnpm test
```

लाइसेंस: Apache-2.0 ([`LICENSE`](LICENSE))।
