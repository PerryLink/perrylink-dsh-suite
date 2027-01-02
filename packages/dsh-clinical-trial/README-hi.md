# dsh-clinical-trial

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness के लिए क्लिनिकल ट्रायल दस्तावेज़ पूर्व-जांच प्लगइन।** समीक्षा से पहले GCP / CTMS दस्तावेज़ पूर्णता, सूचित सहमति, तिथि तर्क, प्रतिकूल घटना (AE) लॉग, मॉनिटरिंग और खुले विचलन की जांच करता है। स्वतंत्र सामुदायिक प्लगइन; **DeepSeek से संबद्ध नहीं**।

## त्वरित शुरुआत

```bash
dsh plugin --profile <name> add dsh-clinical-trial
# या स्थानीय फ़ोल्डर से इंस्टॉल करें
dsh plugin --profile <name> add ./packages/dsh-clinical-trial
```

संवाद में उपयोग करें:

> `./data/trial.json` के GCP दस्तावेज़ों और AE लॉग के लिए `trial_check` और पूर्णता सारांश के लिए `trial_summary` चलाएं।

हटाने के लिए:

```bash
dsh plugin --profile <name> remove dsh-clinical-trial
```

## पंजीकृत टूल

| टूल | उद्देश्य | मुख्य इनपुट / आउटपुट |
| --- | --- | --- |
| `trial_check` | GCP/CTMS चेकलिस्ट, तिथियां और AE लॉग जांच | इनलाइन `trial` या `trialPath`; छूटे `protocol`/`icf`/`consent`/`aeLog`/`monitoring`/`deviation`, `signed: false`/`approved: false`, अवैध/भविष्य तिथियां, ICF तिथि से पहले सहमति, गंभीर AE रिपोर्ट कमी, देरी से मॉनिटरिंग व खुले विचलन दिखाता है |
| `trial_summary` | दस्तावेज़ पूर्णता सारांश | इनलाइन `trial` या `trialPath`; मौजूद/छूटी संख्या, पूर्णता प्रतिशत, छूटे दस्तावेज़ और गंभीरता गणना देता है |

## नियम और सीमाएं

- **चेकलिस्ट व तिथि तर्क**: 6 मुख्य दस्तावेज़ समूह, हस्ताक्षर/अनुमोदन फ़्लैग, संस्करण/अनुमोदन/विज़िट क्रम और AE/SAE रिपोर्टिंग क्रम की जांच करता है।
- **केवल पथ उपस्थिति**: दस्तावेज़ पथ केवल उपस्थिति के लिए जांचे जाते हैं, बाहरी फ़ाइलें खोली नहीं जातीं।
- **दायरा**: केवल दस्तावेज़ चेकलिस्ट पूर्व-जांच — यह GCP अनुपालन निष्कर्ष या चिकित्सीय सलाह **नहीं** है।

## संगतता और सुरक्षा

- **होस्ट व रनटाइम**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (`0.4.0-rc.1` सत्यापित), Node.js `^24.22.3 || >=26.13.1`।
- **आर्किटेक्चर व अनुमतियां**: Host-only, स्टेटलेस रीड-ओनली, कोई नेटवर्क कॉल नहीं; केवल `tools:register`।
- **अधिक दस्तावेज़**: [`docs/DETAIL.md`](docs/DETAIL.md) और [`docs/MARKET-en.md`](docs/MARKET-en.md) देखें।

## विकास और लाइसेंस

```bash
pnpm test
```

लाइसेंस: Apache-2.0 ([`LICENSE`](LICENSE))।
