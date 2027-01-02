# dsh-tax-reconcile

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DSH (DeepSeek Shell) के लिए रीड-ओनली त्रि-पक्षीय कर मिलान प्लगइन, जो इनवॉइस नंबर (`no`) के आधार पर इनवॉइस, टैक्स फ़ाइलिंग और लेजर रिकॉर्ड का मिलान करके छूटी प्रविष्टियों व राशि/कर अंतर की पहचान करता है।

> **स्वतंत्रता सूचना**: यह PerryLink द्वारा अनुरक्षित एक स्वतंत्र सामुदायिक परियोजना है और इसका DeepSeek या आधिकारिक DSH टीम से कोई संबंध नहीं है।

## मुख्य क्षमताएँ

- **त्रि-पक्षीय मिलान (`tax_reconcile`)**: इनलाइन `invoices`/`filings`/`ledger` सरणियाँ या फ़ाइल पथ (`invoicesPath`/`filingsPath`/`ledgerPath`) स्वीकार करता है और `format: "json" | "csv"` आउटपुट देता है।
- **अंतर रिपोर्टिंग**: `{ no, date, amount, tax }` रिकॉर्ड पढ़ता है, `no` से मिलान करता है और `matched`, `missingInFiling`, `missingInLedger`, `amountDiffs`, `taxDiffs` (चिह्नित अंतर, डिफ़ॉल्ट सहनशीलता `0.01`) रिपोर्ट करता है।
- **अनाथ और डेटा गुणवत्ता गणना**: `orphanFilings`, `orphanLedger`, अमान्य रिकॉर्ड और डुप्लिकेट इनवॉइस नंबरों की गणना करता है।

## इंस्टॉलेशन और सेटअप

```bash
dsh plugin --profile <name> add dsh-tax-reconcile
# या स्थानीय monorepo क्लोन से इंस्टॉल करें
dsh plugin --profile <name> add ./packages/dsh-tax-reconcile
```

अनुमतियाँ: `tools:register`। संगतता: DSH `>=0.3.0-rc.4 <0.5.0-0` (`0.4.0-rc.1` पर सत्यापित), Node.js `^24.22.3 || >=26.13.1`।

## उपयोग उदाहरण

```json
{
  "tool": "tax_reconcile",
  "arguments": {
    "invoicesPath": ".dsh-tax/invoices.json",
    "filingsPath": ".dsh-tax/filings.json",
    "ledgerPath": ".dsh-tax/ledger.json",
    "format": "json"
  }
}
```

आप त्वरित जाँच के लिए इनलाइन सरणियाँ पास कर सकते हैं या समीक्षा हेतु `format: "csv"` चुन सकते हैं।

## इनपुट और सीमाएँ

- **रीड-ओनली डिफ़ॉल्ट**: डिफ़ॉल्ट रूप से `.dsh-tax/invoices.json`, `.dsh-tax/filings.json`, `.dsh-tax/ledger.json` पढ़ता है (सरणी या संबंधित कुंजी/`records` ऑब्जेक्ट; अनुपस्थित फ़ाइल खाली सरणी मानी जाती है) और डिस्क पर कुछ नहीं लिखता।
- **सीमाएँ**: केवल `no` से मिलान करता है (`date` की तुलना नहीं); इनवॉइस सेट संदर्भ है इसलिए अनाथ रिकॉर्ड केवल गिने जाते हैं; डुप्लिकेट में पहला रिकॉर्ड रखा जाता है; केवल सामान्य संख्याओं पर कार्य करता है (मुद्रा रूपांतरण, राउंडिंग नीति, कर-दर गणना या PDF/Office आयात नहीं); यह समीक्षा सहायक है, कर सलाह नहीं।

## दस्तावेज़ और लाइसेंस

- तकनीकी विवरण: `docs/DETAIL.md`
- मार्केट सामग्री: `docs/MARKET-zh.md`, `docs/MARKET-en.md`, `docs/SCREENSHOT-STORYBOARD.md`
- लाइसेंस: Apache-2.0
