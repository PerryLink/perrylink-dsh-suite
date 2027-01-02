# dsh-approval-rules

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness के लिए घोषणात्मक अनुमोदन नियम इंजन।** `.dsh-approval/rules.json` के आधार पर **deny > ask > allow** (डिफ़ॉल्ट `ask`) प्राथमिकता के साथ टूल कॉल का मूल्यांकन करता है। स्वतंत्र समुदाय प्लगइन — **DeepSeek से संबद्ध नहीं**।

## त्वरित शुरुआत

```bash
dsh plugin --profile <name> add dsh-approval-rules
# या स्थानीय चेकआउट से इंस्टॉल करें
dsh plugin --profile <name> add ./packages/dsh-approval-rules
```

बातचीत में अनुमोदन नीति का मूल्यांकन करें:

> `approval_evaluate` से टूल `wire_transfer`, जोखिम `high` और राशि `25000` का अनुमोदन निर्णय व मेल खाने वाले नियम जाँचें।

प्लगइन हटाएँ:

```bash
dsh plugin --profile <name> remove dsh-approval-rules
```

## पंजीकृत टूल्स

| टूल | उद्देश्य | मुख्य इनपुट / आउटपुट |
| --- | --- | --- |
| `approval_evaluate` | एकल टूल कॉल का अनुमोदन मूल्यांकन | `{ tool, risk, amount }` इनपुट; `deny > ask > allow` निर्णय और मेल खाने वाले नियम लौटाता है |
| `approval_rules` | सक्रिय अनुमोदन नियम देखें | `.dsh-approval/rules.json` से सभी नियम पढ़कर लौटाता है |

## नियम अर्थ और सीमाएँ

- **प्राथमिकता और डिफ़ॉल्ट**: एकाधिक नियम मेल खाने पर `deny > ask > allow` लागू होता है; कोई नियम न मिलने या फ़ाइल अनुपस्थित होने पर `ask` लौटता है।
- **फ़िल्टर (तार्किक AND)**: `tool` (एंकर ग्लॉब `*` / `?`), `risk` (न्यूनतम जोखिम), और `amountOver` (अनन्य निचली सीमा) समर्थित हैं।
- **दायरा सूचना**: केवल **परामर्शात्मक** निर्णय इंजन — यह `.dsh-approval/rules.json` को केवल पढ़ता है और होस्ट निष्पादन को जबरन रोकता नहीं है।

## संगतता और सुरक्षा सीमाएँ

- **होस्ट और रनटाइम**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (`0.4.1-alpha.1` पर सत्यापित), Node.js `^24.22.3 || >=26.13.1`।
- **आर्किटेक्चर और क्षमताएँ**: शुद्ध Host-only, रीड-ओनली नियम फ़ाइल, कोई नेटवर्क कॉल नहीं, केवल `tools:register` घोषित।
- **अतिरिक्त दस्तावेज़**: [`docs/DETAIL.md`](docs/DETAIL.md) और [`docs/MARKET-en.md`](docs/MARKET-en.md) देखें।

## विकास और लाइसेंस

```bash
pnpm test
```

लाइसेंस: Apache-2.0। [`LICENSE`](LICENSE) देखें।
