# dsh-forget

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DSH के लिए स्थानीय डेटा प्रतिधारण और विस्मरण नियम निष्पादक (JSON / JSONL रिकॉर्ड की डिलीट व रिडैक्ट योजना और अनुप्रयोग)।

> **गैर-संबद्धता सूचना**: `dsh-forget` PerryLink द्वारा स्वतंत्र रूप से अनुरक्षित एक कम्युनिटी प्लगइन है और इसका DSH आधिकारिक प्रोजेक्ट से कोई आधिकारिक संबंध या अनुमोदन नहीं है।

## मुख्य विशेषताएँ

- **योजना पूर्वावलोकन (`forget_plan`)**: केवल-पठन मोड में नियमों का मूल्यांकन करके प्रत्येक रिकॉर्ड के लिए `delete` / `redact` / `keep`, गणना, `ageDays` और मिलान नियम ID लौटाता है।
- **सुरक्षित अनुप्रयोग (`forget_apply`)**: डिफ़ॉल्ट रूप से `dryRun: true` रहता है; `dryRun: false` देने पर ही `.dsh-forget/records.applied.json` (या निर्दिष्ट `outputPath`) में लिखता है और स्रोत फ़ाइल को ओवरराइट करने से इनकार करता है।
- **प्रथम-मिलान नियम तर्क**: पहला मेल खाने वाला नियम लागू होता है (`keep` अपवाद बना सकता है); `match.type` स्ट्रिंग/ऐरे/अनुपस्थित हो सकता है; `olderThanDays` `now` के सापेक्ष `>=` जांचता है (अमान्य टाइमस्टैम्प मेल नहीं खाते, `ageDays: -1`)।
- **मेटाडेटा-संरक्षित रिडैक्शन**: `redact` `id`, `type`, टाइमस्टैम्प, `tags`, `tenant` को सुरक्षित रखते हुए अन्य फ़ील्ड को `[REDACTED]` से बदलता है और `redactedFields` दर्ज करता है।

## इंस्टॉलेशन

```bash
dsh plugin --profile <name> add dsh-forget
```

मोनोरेपो स्थानीय पथ से इंस्टॉल करें:

```bash
dsh plugin --profile <name> add ./packages/dsh-forget
```

## टूल्स और स्टेट फ़ाइलें

- **`forget_plan`**: JSON ऐरे, `{ "records": [...] }`, ऑब्जेक्ट या JSONL इनपुट का मूल्यांकन करता है।
- **`forget_apply`**: नियम लागू कर नया आउटपुट लिखता है। डिफ़ॉल्ट स्टेट फ़ाइलें: `.dsh-forget/rules.json`, `.dsh-forget/records.json`, `.dsh-forget/records.applied.json`।

## आवश्यकताएँ और अनुमतियाँ

- **DSH संस्करण**: `>=0.3.0-rc.4 <0.5.0-0` (सत्यापित: `0.4.0-rc.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **पैकेज संस्करण**: `0.1.2`
- **अनुमतियाँ**: `tools:register`, `fs:read`, `fs:write`

## सीमाएँ और लाइसेंस

यह केवल एक स्थानीय रिकॉर्ड रूपांतरण टूल है—यह बैकअप, स्नैपशॉट या लॉग से सुरक्षित मिटाने या कानूनी अनुपालन की गारंटी नहीं देता। लाइसेंस: Apache-2.0।
