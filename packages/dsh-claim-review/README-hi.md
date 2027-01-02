# dsh-claim-review

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness के लिए चिकित्सा और बीमा दावा पूर्व-समीक्षा चेकलिस्ट प्लगइन।** आवश्यक दस्तावेज़, दावा प्रकार, राशि सीमा, तिथि तर्क और निदान मिलान की निर्धारक जाँच करता है तथा बैच सारांश देता है। स्वतंत्र समुदाय प्लगइन — **DeepSeek से संबद्ध नहीं**।

## त्वरित शुरुआत

```bash
dsh plugin --profile <name> add dsh-claim-review
# या स्थानीय चेकआउट से इंस्टॉल करें
dsh plugin --profile <name> add ./packages/dsh-claim-review
```

बातचीत में दावे की पूर्व-समीक्षा करें:

> `./claims/claim-001.json` पर `claim_check` चलाएँ और आवश्यक दस्तावेज़, राशि सीमा व निदान कोड जाँचें, फिर `claim_summary` से बैच सारांश निकालें।

प्लगइन हटाएँ:

```bash
dsh plugin --profile <name> remove dsh-claim-review
```

## पंजीकृत टूल्स

| टूल | उद्देश्य | मुख्य इनपुट / आउटपुट |
| --- | --- | --- |
| `claim_check` | एकल दावे की पूर्व-समीक्षा | `claim` / `claimPath` और वैकल्पिक `rules` / `rulesPath`; `critical` / `high` / `medium` मिलने पर `ok: false` लौटाता है |
| `claim_summary` | दावों के बैच का सारांश | `claims` / `claimsPath` से पास दर, गंभीरता विभाजन और समग्र निष्कर्ष लौटाता है |

## नियम और सीमाएँ

- **कॉन्फ़िगर करने योग्य नियम**: `requiredDocuments`, `allowedTypes`, `requireDiagnosis`, `diagnosisPatterns`, `diagnosisWhitelist`, `minAmount`, `maxAmount` और `maxSubmissionLagDays` समर्थित हैं।
- **गंभीरता गेटिंग**: किसी भी `critical`, `high` या `medium` निष्कर्ष पर `ok: false` चिह्नित करता है।
- **दायरा सूचना**: केवल निर्धारक **पूर्व-समीक्षा चेकलिस्ट** — दावा अधिनिर्णय नहीं; डुप्लिकेट या परिवर्तित दावों की जाँच के लिए `dsh-fraud` का उपयोग करें।

## संगतता और सुरक्षा सीमाएँ

- **होस्ट और रनटाइम**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (`0.4.1-alpha.1` पर सत्यापित), Node.js `^24.22.3 || >=26.13.1`।
- **आर्किटेक्चर और क्षमताएँ**: शुद्ध Host-only, स्टेटलेस रीड-ओनली, कोई नेटवर्क कॉल नहीं, केवल `tools:register` घोषित।
- **अतिरिक्त दस्तावेज़**: [`docs/DETAIL.md`](docs/DETAIL.md) और [`docs/MARKET-en.md`](docs/MARKET-en.md) देखें।

## विकास और लाइसेंस

```bash
pnpm test
```

लाइसेंस: Apache-2.0। [`LICENSE`](LICENSE) देखें।
